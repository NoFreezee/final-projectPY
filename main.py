from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from config import CORS_ORIGINS
from database import Base, engine, SessionLocal
from routers import admin, ads, auth, users
from routers.ads import manager
from security import get_password_hash
from crud.user import get_user_by_username, create_user
from schemas.user import UserCreate

# Создаём таблицы
Base.metadata.create_all(bind=engine)

# Создаём админа по умолчанию, если его ещё нет
db: Session = SessionLocal()
if not get_user_by_username(db, "admin"):
    create_user(
        db,
        UserCreate(
            email="admin@example.com",
            username="admin",
            password="admin123",
        ),
    )
    admin_user = get_user_by_username(db, "admin")
    if admin_user:
        admin_user.is_admin = True
        db.commit()
db.close()

app = FastAPI(title="Доска объявлений · Real-time")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(ads.router)
app.include_router(users.router)
app.include_router(admin.router)


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.websocket("/ws/ads")
async def ads_websocket(websocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except Exception:
        await manager.disconnect(websocket)

