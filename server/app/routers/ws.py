from __future__ import annotations

import asyncio
import json
import time
from typing import Any

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect

from app.core.deps import authenticate_token
from app.schemas.auth import CurrentUser

router = APIRouter()


class ConnectionManager:
    def __init__(self) -> None:
        self._connections: dict[WebSocket, CurrentUser] = {}

    def connect(self, ws: WebSocket, user: CurrentUser) -> None:
        self._connections[ws] = user

    def disconnect(self, ws: WebSocket) -> None:
        self._connections.pop(ws, None)

    async def broadcast(self, event: str, payload: Any, *, owner: str | None = None) -> None:
        message = json.dumps({"event": event, "data": payload})
        targets = [
            ws for ws, user in self._connections.items()
            if event == "hospital_updated" or user.role != "patient" or user.username == owner
        ]
        for ws in targets:
            try:
                await ws.send_text(message)
            except (WebSocketDisconnect, OSError, RuntimeError):
                self.disconnect(ws)


manager = ConnectionManager()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        token = await asyncio.wait_for(websocket.receive_text(), timeout=10)
        user, expires = authenticate_token(token)
        await websocket.send_json({"event": "ready"})
        manager.connect(websocket, user)
        while True:
            await asyncio.wait_for(websocket.receive_text(), timeout=expires - time.time())
    except (HTTPException, asyncio.TimeoutError):
        await websocket.close(code=4401)
    except WebSocketDisconnect:
        pass
    finally:
        manager.disconnect(websocket)
