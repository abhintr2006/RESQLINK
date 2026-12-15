"""Run the local API and Vite together from the repository root."""

import os
import shutil
import signal
import socket
import subprocess
import sys
import time
from http.client import HTTPConnection, HTTPException

WINDOWS = os.name == "nt"
API_HOST = "127.0.0.1"
API_PORT = 8000
FRONTEND_HOST = "localhost"
FRONTEND_PORT = 3000


def create_kill_on_close_job():
    """Create a Windows Job Object that terminates child processes if demo.py dies."""
    if not WINDOWS:
        return None
    try:
        import ctypes
        from ctypes import wintypes

        kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)

        class JOBOBJECT_BASIC_LIMIT_INFORMATION(ctypes.Structure):
            _fields_ = [
                ("PerProcessUserTimeLimit", ctypes.c_int64),
                ("PerJobUserTimeLimit", ctypes.c_int64),
                ("LimitFlags", wintypes.DWORD),
                ("MinimumWorkingSetSize", ctypes.c_size_t),
                ("MaximumWorkingSetSize", ctypes.c_size_t),
                ("ActiveProcessLimit", wintypes.DWORD),
                ("Affinity", ctypes.c_size_t),
                ("PriorityClass", wintypes.DWORD),
                ("SchedulingClass", wintypes.DWORD),
            ]

        class IO_COUNTERS(ctypes.Structure):
            _fields_ = [
                ("ReadOperationCount", ctypes.c_uint64),
                ("WriteOperationCount", ctypes.c_uint64),
                ("OtherOperationCount", ctypes.c_uint64),
                ("ReadTransferCount", ctypes.c_uint64),
                ("WriteTransferCount", ctypes.c_uint64),
                ("OtherTransferCount", ctypes.c_uint64),
            ]

        class JOBOBJECT_EXTENDED_LIMIT_INFORMATION(ctypes.Structure):
            _fields_ = [
                ("BasicLimitInformation", JOBOBJECT_BASIC_LIMIT_INFORMATION),
                ("IoInfo", IO_COUNTERS),
                ("ProcessMemoryLimit", ctypes.c_size_t),
                ("JobMemoryLimit", ctypes.c_size_t),
                ("PeakProcessMemoryUsed", ctypes.c_size_t),
                ("PeakJobMemoryUsed", ctypes.c_size_t),
            ]

        job = kernel32.CreateJobObjectW(None, None)
        if not job:
            return None

        info = JOBOBJECT_EXTENDED_LIMIT_INFORMATION()
        # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE (0x2000)
        info.BasicLimitInformation.LimitFlags = 0x2000
        job_object_extended_limit_information = 9
        ok = kernel32.SetInformationJobObject(
            job,
            job_object_extended_limit_information,
            ctypes.byref(info),
            ctypes.sizeof(info),
        )
        if not ok:
            kernel32.CloseHandle(job)
            return None
        return job
    except Exception:
        return None


def assign_to_job(job, process):
    """Best-effort assignment of a subprocess to the Windows Job Object."""
    if not WINDOWS or not job:
        return
    try:
        import ctypes

        ctypes.WinDLL("kernel32", use_last_error=True).AssignProcessToJobObject(
            job, int(process._handle)
        )
    except Exception:
        pass


def is_port_in_use(hosts, port):
    """Return True if any TCP listener is accepting connections on any given host:port."""
    targets = []
    for host in hosts:
        try:
            infos = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
        except OSError:
            continue
        for family, socktype, proto, _, sockaddr in infos:
            key = (family, sockaddr)
            if key not in {(f, s) for f, _, _, s in targets}:
                targets.append((family, socktype, proto, sockaddr))

    for family, socktype, proto, sockaddr in targets:
        try:
            with socket.socket(family, socktype, proto) as sock:
                sock.settimeout(0.25)
                if sock.connect_ex(sockaddr) == 0:
                    return True
        except OSError:
            continue
    return False


def ensure_ports_available():
    """Fail fast before starting servers if demo ports are already occupied."""
    busy = []
    if is_port_in_use([API_HOST], API_PORT):
        busy.append(f"{API_HOST}:{API_PORT} (Backend API)")
    if is_port_in_use([FRONTEND_HOST, "127.0.0.1", "::1"], FRONTEND_PORT):
        busy.append(f"{FRONTEND_HOST}:{FRONTEND_PORT} (Frontend)")
    if busy:
        ports_text = " and ".join(busy)
        sys.exit(
            f"Port already in use: {ports_text}.\n"
            "Another RESQLINK demo or local server is already running. "
            "Stop it first before running 'make demo'."
        )


def start(command, job=None, **options):
    if WINDOWS:
        options["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP
    else:
        options["start_new_session"] = True
    process = subprocess.Popen(command, **options)
    assign_to_job(job, process)
    return process


def stop(process):
    if process.poll() is not None:
        return
    if WINDOWS:
        subprocess.run(
            ["taskkill", "/PID", str(process.pid), "/T", "/F"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    else:
        try:
            os.killpg(process.pid, signal.SIGTERM)
        except ProcessLookupError:
            return
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()


def wait_for_api(backend):
    deadline = time.monotonic() + 60
    while time.monotonic() < deadline:
        if backend.poll() is not None:
            sys.exit("Backend exited during startup. Check the Uvicorn output above.")
        connection = HTTPConnection(API_HOST, API_PORT, timeout=1)
        try:
            connection.request("GET", "/api/health")
            if connection.getresponse().status == 200:
                return
        except (OSError, HTTPException):
            pass
        finally:
            connection.close()
        time.sleep(0.25)
    sys.exit(f"Backend health check timed out at http://{API_HOST}:{API_PORT}/api/health")


def main():
    manager = shutil.which(sys.argv[1])
    if not manager:
        sys.exit(f"Cannot find {sys.argv[1]} on PATH")
    ensure_ports_available()

    signal.signal(signal.SIGTERM, lambda *_: sys.exit(1))
    if hasattr(signal, "SIGBREAK"):
        signal.signal(signal.SIGBREAK, lambda *_: sys.exit(1))

    job = create_kill_on_close_job()
    processes = []
    try:
        backend = start(
            [sys.executable, "-m", "uvicorn", "app.main:app", "--reload", "--port", str(API_PORT)],
            job=job,
            cwd="server",
        )
        processes.append(backend)
        wait_for_api(backend)
        # Use Vite's local /api proxy even when .env contains the hosted demo URL.
        frontend = start(
            [manager, *sys.argv[2:], "run", "dev", "--host", FRONTEND_HOST, "--strictPort"],
            job=job,
            env={**os.environ, "VITE_API_BASE_URL": ""},
        )
        processes.append(frontend)
        print(
            "\nRESQLINK local demo\n"
            f"  Frontend:    http://{FRONTEND_HOST}:{FRONTEND_PORT}\n"
            f"  Backend API: http://{API_HOST}:{API_PORT}\n"
            f"  API docs:    http://{API_HOST}:{API_PORT}/docs\n"
            f"  WebSocket:   ws://{API_HOST}:{API_PORT}/api/ws\n\n"
            "Demo accounts\n"
            "  Dispatcher: admin / admin123\n"
            "  Hospital:   hospital / hospital123\n"
            "  Patient:    patient / patient123\n\n"
            "Press Ctrl+C to stop both servers.\n",
            flush=True,
        )
        while all(process.poll() is None for process in processes):
            time.sleep(0.5)
        sys.exit("A demo server stopped. Check the output above.")
    except KeyboardInterrupt:
        print("\nStopping RESQLINK...")
    finally:
        for process in reversed(processes):
            stop(process)


if __name__ == "__main__":
    main()
