import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from models.visitor import VisitorCount

router = APIRouter(tags=["visitors"])


class ConnectionManager:
    def __init__(self) -> None:
        self.active_connections: set[WebSocket] = set()
        self.lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket) -> int:
        await websocket.accept()
        async with self.lock:
            self.active_connections.add(websocket)
            count = len(self.active_connections)
        await self.broadcast(count)
        return count

    async def disconnect(self, websocket: WebSocket) -> None:
        async with self.lock:
            self.active_connections.discard(websocket)
            count = len(self.active_connections)
        await self.broadcast(count)

    async def broadcast(self, count: int) -> None:
        message = VisitorCount(count=count).model_dump()
        async with self.lock:
            connections = tuple(self.active_connections)
        disconnected: list[WebSocket] = []
        for connection in connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)
        if disconnected:
            async with self.lock:
                for connection in disconnected:
                    self.active_connections.discard(connection)


manager = ConnectionManager()


@router.websocket("/ws/visitors")
async def visitors_websocket(websocket: WebSocket) -> None:
    await manager.connect(websocket)
    try:
        while True:
            # Keep the connection alive and detect clients that close unexpectedly.
            await websocket.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect(websocket)
