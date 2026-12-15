import { AlertStatus, EmergencyAlert, Hospital, Responder } from '../types';

export type ResqLinkWsEvent =
  | { event: 'alert_created'; data: { alert: EmergencyAlert } }
  | { event: 'alert_status_updated'; data: { alertId: string; status: AlertStatus } }
  | { event: 'responder_updated'; data: { responder: Responder } }
  | { event: 'hospital_updated'; data: { hospital: Hospital } };

export interface ResqLinkWsOptions {
  wsUrl: string;
  onEvent: (frame: ResqLinkWsEvent) => void;
  onStatusChange?: (connected: boolean) => void;
}

/**
 * Derive the FastAPI `/api/ws` WebSocket URL from an HTTP(S) API base URL.
 */
export function buildWsUrlFromApiBase(apiBaseUrl: string): string {
  const clean = apiBaseUrl.replace(/\/+$/, '');
  const wsBase = clean.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');
  return wsBase.endsWith('/api') ? `${wsBase}/ws` : `${wsBase}/api/ws`;
}

/**
 * Lightweight reconnectable WebSocket client for FastAPI `/api/ws`.
 */
export class ResqLinkWebSocket {
  private ws: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private stopped = false;
  private attempt = 0;

  constructor(private readonly options: ResqLinkWsOptions) {}

  public connect(): void {
    this.stopped = false;
    this.openSocket();
  }

  public disconnect(): void {
    this.stopped = true;
    this.clearTimers();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.options.onStatusChange?.(false);
  }

  private clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private openSocket(): void {
    if (this.stopped) return;
    try {
      const socket = new WebSocket(this.options.wsUrl);
      this.ws = socket;

      socket.onopen = () => {
        this.attempt = 0;
        this.options.onStatusChange?.(true);
        this.pingTimer = setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send('ping');
          }
        }, 25000);
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(String(event.data)) as ResqLinkWsEvent;
          if (parsed && typeof parsed.event === 'string') {
            this.options.onEvent(parsed);
          }
        } catch {
          // Ignore malformed frames so the live stream stays open.
        }
      };

      socket.onclose = () => {
        this.clearTimers();
        this.options.onStatusChange?.(false);
        this.scheduleReconnect();
      };

      socket.onerror = () => {
        socket.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.stopped) return;
    const delayMs = Math.min(30000, 1000 * Math.pow(2, this.attempt));
    this.attempt += 1;
    this.reconnectTimer = setTimeout(() => this.openSocket(), delayMs);
  }
}
