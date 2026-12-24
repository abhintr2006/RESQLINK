import asyncio
import json
import time
from unittest.mock import AsyncMock, Mock

import anyio
import pytest
from fastapi import WebSocket
from httpx import AsyncClient

from app.core.deps import authenticate_token
from app.main import create_app
from app.routers.ws import manager, websocket_endpoint
from app.services.location import lock_location

pytestmark = pytest.mark.asyncio


def headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


async def test_new_patient_profile(client: AsyncClient):
    payload = {"username": "new_patient", "password": "test-pass", "displayName": "New Patient"}
    for role in ("admin", "hospital"):
        denied = await client.post("/api/auth/signup", json={**payload, "role": role})
        assert denied.status_code == 403

    created = await client.post("/api/auth/signup", json=payload)
    auth = headers(created.json()["access_token"])
    profile = (await client.get("/api/bootstrap", headers=auth)).json()["patientProfile"]
    assert profile["name"] == "New Patient"
    assert profile["bloodGroup"] == ""
    for field in ("allergies", "chronicConditions", "currentMedications", "emergencyContacts"):
        assert profile[field] == []

    saved = await client.patch("/api/patient-profile", headers=auth, json={"data": {"bloodGroup": "A+"}})
    assert saved.json()["bloodGroup"] == "A+"
    denied = await client.patch("/api/patient-profile", headers=auth, json={"data": {"username": "other"}})
    assert denied.status_code == 422


async def test_patient_alert_visibility_and_events(client: AsyncClient, patient_token: str, hospital_token: str):
    signup = await client.post("/api/auth/signup", json={
        "username": "second_patient", "password": "test-pass", "displayName": "Second Patient",
    })
    other_token = signup.json()["access_token"]
    owner = Mock(spec=WebSocket)
    other = Mock(spec=WebSocket)
    manager.connect(owner, authenticate_token(patient_token)[0])
    manager.connect(other, authenticate_token(other_token)[0])
    try:
        now = int(time.time() * 1000)
        location = {"latitude": 12.98, "longitude": 77.61, "accuracy": 9, "timestamp": now, "provider": "GPS_HARDWARE"}
        created = await client.post("/api/sos", headers=headers(patient_token), json={
            "currentLocation": location, "previousLocation": {**location, "timestamp": now - 1000},
        })
        alert = created.json()
        assert alert["location"] == location
        assert alert["locationLockState"]["isLocked"]
        alert_id = alert["id"]
        url = f"/api/alerts/{alert_id}"
        assert (await client.get(url, headers=headers(patient_token))).status_code == 200
        assert (await client.get(url, headers=headers(other_token))).status_code == 404
        assert (await client.post(f"{url}/cancel", headers=headers(other_token))).status_code == 404
        denied = await client.patch(f"{url}/status", headers=headers(other_token), json={"status": "RESOLVED"})
        assert denied.status_code == 403
        for path in ("/api/alerts", "/api/bootstrap"):
            data = (await client.get(path, headers=headers(other_token))).json()
            assert data["activeAlert"] is None
            assert data["alertHistory"] == []
        assert data["auditLogs"] == data["hospitalAdmissions"] == []

        dispatched = await client.post(
            f"/api/hospitals/inbound/{alert_id}/accept-and-dispatch", headers=headers(hospital_token),
        )
        assert dispatched.status_code == 200
        cancelled = await client.post(f"{url}/cancel", headers=headers(patient_token))
        assert cancelled.status_code == 200
        events = [json.loads(call.args[0]) for call in owner.send_text.await_args_list]
        assert [frame["event"] for frame in events] == ["alert_created", "alert_dispatched", "alert_status_updated"]
        assert events[0]["data"]["id"] == alert_id
        assert events[1]["data"]["status"] == "DISPATCHED"
        assert events[2]["data"]["status"] == "CANCELLED"
        other.send_text.assert_not_awaited()
    finally:
        manager.disconnect(owner)
        manager.disconnect(other)


async def test_unverified_locations():
    preset, result = lock_location(12.88, 77.52)
    assert preset["provider"] == "MANUAL_PRESET"
    assert not result.is_locked and not result.samples
    now = int(time.time() * 1000)
    point = {"latitude": 12.95, "longitude": 77.61, "accuracy": 5, "provider": "GPS_HARDWARE", "timestamp": now}
    for previous in (None, point, {**point, "timestamp": now - 1000, "accuracy": 100},
                     {**point, "timestamp": now - 1000, "latitude": 12.96}):
        coord, result = lock_location(12.88, 77.52, point, previous)
        assert coord == point and not result.is_locked


async def test_invalid_socket_never_receives_events():
    socket = AsyncMock(spec=WebSocket)
    socket.receive_text.return_value = "invalid"
    await websocket_endpoint(socket)
    socket.close.assert_awaited_once_with(code=4401)
    socket.send_json.assert_not_awaited()


async def test_websocket_handshake(patient_token: str):
    app = create_app()
    to_app_send, to_app_recv = anyio.create_memory_object_stream(8)
    from_app_send, from_app_recv = anyio.create_memory_object_stream(8)

    scope = {
        "type": "websocket",
        "asgi": {"version": "3.0", "spec_version": "2.3"},
        "http_version": "1.1",
        "scheme": "ws",
        "path": "/api/ws",
        "raw_path": b"/api/ws",
        "root_path": "",
        "query_string": b"",
        "headers": [],
        "client": ("127.0.0.1", 0),
        "server": ("testserver", 80),
        "subprotocols": [],
    }

    await to_app_send.send({"type": "websocket.connect"})

    async def run_asgi():
        await app(scope, to_app_recv.receive, from_app_send.send)

    task = asyncio.create_task(run_asgi())
    try:
        accept_msg = await from_app_recv.receive()
        assert accept_msg["type"] == "websocket.accept"
        await to_app_send.send({"type": "websocket.receive", "text": patient_token})
        ready_msg = await from_app_recv.receive()
        assert json.loads(ready_msg["text"]) == {"event": "ready"}
        await to_app_send.send({"type": "websocket.receive", "text": "ping"})
        await to_app_send.send({"type": "websocket.disconnect", "code": 1000})
        await asyncio.wait_for(task, timeout=2.0)
    finally:
        if not task.done():
            task.cancel()
        await to_app_send.aclose()
        await to_app_recv.aclose()
        await from_app_send.aclose()
        await from_app_recv.aclose()
