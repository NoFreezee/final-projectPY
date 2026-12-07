from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from crud.ad import delete_ad, get_ad, update_ad
from crud.user import get_user
from database import get_db
from dependencies import get_current_admin
from models.ad import Ad
from models.user import User
from schemas.ad import AdOut, AdUpdate

router = APIRouter(prefix="/api/admin", tags=["admin"])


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


@router.put("/ads/{ad_id}", response_model=AdOut)
def admin_update_ad(
    ad_id: int,
    ad_in: AdUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    ad = get_ad(db, ad_id)
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    updated = update_ad(db, ad_id, ad_in)
    owner = get_user(db, updated.owner_id)
    return ad_to_out(updated, owner.username if owner else "unknown")


@router.delete("/ads/{ad_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_ad(
    ad_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    ad = get_ad(db, ad_id)
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    delete_ad(db, ad_id)
    return None
