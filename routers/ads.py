from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from crud.ad import create_ad, delete_ad, get_ad, get_ads, update_ad
from crud.user import get_user
from database import get_db
from dependencies import get_current_admin, get_current_user, get_current_user_optional
from models.ad import Ad
from models.user import User
from schemas.ad import AdCreate, AdOut, AdUpdate

router = APIRouter(prefix="/api/ads", tags=["ads"])


class ConnectionManager:
    def __init__(self) -> None:
        self.active_connections: list[WebSocket] = []
        self.lock = None

    async def _ensure_lock(self):
        import asyncio

        if self.lock is None:
            self.lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket):
        await self._ensure_lock()
        await websocket.accept()
        async with self.lock:
            self.active_connections.append(websocket)

    async def disconnect(self, websocket: WebSocket):
        await self._ensure_lock()
        async with self.lock:
            if websocket in self.active_connections:
                self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        await self._ensure_lock()
        async with self.lock:
            connections = tuple(self.active_connections)
        dead = []
        for connection in connections:
            try:
                await connection.send_json(message)
            except Exception:
                dead.append(connection)
        if dead:
            async with self.lock:
                for connection in dead:
                    if connection in self.active_connections:
                        self.active_connections.remove(connection)


manager = ConnectionManager()


def ad_to_out(ad: Ad, owner_username: str) -> AdOut:
    return AdOut(
        id=ad.id,
        title=ad.title,
        description=ad.description,
        price=ad.price,
        category=ad.category,
        owner_id=ad.owner_id,
        owner_username=owner_username,
        is_active=bool(ad.is_active),
        created_at=ad.created_at,
    )


@router.get("", response_model=list[AdOut])
async def list_ads(
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    ads = get_ads(db)
    if current_user is None or not current_user.is_admin:
        ads = [a for a in ads if a.is_active == 1]
    result = []
    for ad in ads:
        owner = get_user(db, ad.owner_id)
        result.append(ad_to_out(ad, owner.username if owner else "unknown"))
    return result


@router.post("", response_model=AdOut, status_code=201)
async def create_ad_endpoint(
    ad_in: AdCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ad = create_ad(db, ad_in, current_user.id)
    owner_username = current_user.username
    out = ad_to_out(ad, owner_username)
    await manager.broadcast({"type": "ad_created", "ad": out.model_dump()})
    return out


@router.get("/{ad_id}", response_model=AdOut)
async def get_ad_endpoint(
    ad_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    ad = get_ad(db, ad_id)
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    if ad.is_active == 0 and (
        current_user is None
        or (current_user.id != ad.owner_id and not current_user.is_admin)
    ):
        raise HTTPException(status_code=404, detail="Ad not found")
    owner = get_user(db, ad.owner_id)
    return ad_to_out(ad, owner.username if owner else "unknown")


@router.put("/{ad_id}", response_model=AdOut)
async def update_ad_endpoint(
    ad_id: int,
    ad_in: AdUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ad = get_ad(db, ad_id)
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    if ad.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions"
        )
    updated = update_ad(db, ad_id, ad_in)
    owner = get_user(db, updated.owner_id)
    out = ad_to_out(updated, owner.username if owner else "unknown")
    await manager.broadcast({"type": "ad_updated", "ad": out.model_dump()})
    return out


@router.delete("/{ad_id}", status_code=204)
async def delete_ad_endpoint(
    ad_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ad = get_ad(db, ad_id)
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    if ad.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions"
        )
    delete_ad(db, ad_id)
    await manager.broadcast({"type": "ad_deleted", "ad_id": ad_id})
    return None


@router.websocket("/ws")
async def ads_websocket(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect(websocket)
