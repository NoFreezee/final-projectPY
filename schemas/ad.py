from pydantic import BaseModel


class AdCreate(BaseModel):
    title: str
    description: str
    price: str
    category: str


class AdUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    price: str | None = None
    category: str | None = None
    is_active: bool | None = None


class AdOut(BaseModel):
    id: int
    title: str
    description: str
    price: str
    category: str
    owner_id: int
    owner_username: str
    is_active: bool
    created_at: str | None = None

    class Config:
        from_attributes = True


class AdEvent(BaseModel):
    type: str  # "ad_created" | "ad_updated" | "ad_deleted"
    ad: AdOut | None = None
    ad_id: int | None = None
