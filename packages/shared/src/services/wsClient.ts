import { AlertStatus, EmergencyAlert, Hospital, Responder } from '../types';

export type ResqLinkWsEvent =
  | { event: 'alert_created'; data: EmergencyAlert }
  | { event: 'alert_dispatched'; data: {
      alertId: string;
      status: 'DISPATCHED';
      dispatchedAt: string;
      assignedResponder: Responder;
      assignedHospital: Hospital;
      estimatedArrivalMinutes: number;
    } }
  | { event: 'alert_status_updated'; data: { alertId: string; status: AlertStatus } }
  | { event: 'responder_updated'; data: { responder: Responder } }
  | { event: 'hospital_updated'; data: Hospital };

export function updateAlertHistory(history: EmergencyAlert[], frame: ResqLinkWsEvent): EmergencyAlert[] {
  if (frame.event === 'alert_created') {
    if (!frame.data.id || history.some((alert) => alert.id === frame.data.id)) return history;
    return [frame.data, ...history];
  }
  if (frame.event !== 'alert_status_updated' && frame.event !== 'alert_dispatched') return history;
  return history.map((alert) => {
    if (alert.id !== frame.data.alertId) return alert;
    if (frame.event === 'alert_status_updated') return { ...alert, status: frame.data.status };
    const { status, dispatchedAt, assignedResponder, assignedHospital, estimatedArrivalMinutes } = frame.data;
    return {
      ...alert, status, assignedResponder, assignedHospital, estimatedArrivalMinutes,
      statusTimestamps: { ...alert.statusTimestamps, dispatchedAt },
    };
  });
}

export interface ResqLinkWsOptions {
  getToken: () => Promise<string | null> | string | null;
  wsUrl: string;
  onEvent: (frame: ResqLinkWsEvent) => void;
  onStatusChange?: (connected: boolean) => void;
}

/**
 * Strip trailing `/` characters without backtracking regexes.
 */
export function stripTrailingSlashes(value: string): string {
  let end = value.length;
  while (end > 0 && value.charCodeAt(end - 1) === 47) {
    end -= 1;
  }
  return value.slice(0, end);
}

/**
 * Derive the FastAPI `/api/ws` WebSocket URL from an HTTP(S) API base URL.
 */
export function buildWsUrlFromApiBase(apiBaseUrl: string): string {
  const clean = stripTrailingSlashes(apiBaseUrl);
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

      socket.onopen = async () => {
        try {
          const token = await this.options.getToken();
          if (this.ws !== socket || this.stopped) return;
          if (!token) return this.disconnect();
          socket.send(token);
        } catch {
          socket.close();
        }
      };

      socket.onmessage = (event) => {
        if (this.ws !== socket || this.stopped) return;
        let parsed: ResqLinkWsEvent | { event: 'ready' };
        try {
          parsed = JSON.parse(String(event.data));
        } catch {
          return;
        }
        if (parsed?.event === 'ready') {
          this.attempt = 0;
          this.options.onStatusChange?.(true);
          this.pingTimer = setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) socket.send('ping');
          }, 25000);
        } else if (parsed?.data) {
          this.options.onEvent(parsed);
        }
      };

      socket.onclose = (event) => {
        if (this.ws !== socket) return;
        this.ws = null;
        this.clearTimers();
        this.options.onStatusChange?.(false);
        if (event.code !== 4401) this.scheduleReconnect();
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
