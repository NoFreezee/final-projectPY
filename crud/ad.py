from sqlalchemy.orm import Session

from models.ad import Ad
from schemas.ad import AdCreate, AdUpdate


def get_ad(db: Session, ad_id: int) -> Ad | None:
    return db.query(Ad).filter(Ad.id == ad_id).first()


def get_ads(db: Session, skip: int = 0, limit: int = 100) -> list[Ad]:
    return db.query(Ad).offset(skip).limit(limit).all()


def create_ad(db: Session, ad_in: AdCreate, owner_id: int) -> Ad:
    from datetime import datetime, timezone

    db_ad = Ad(
        title=ad_in.title,
        description=ad_in.description,
        price=ad_in.price,
        category=ad_in.category,
        owner_id=owner_id,
        is_active=1,
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.add(db_ad)
    db.commit()
    db.refresh(db_ad)
    return db_ad


def update_ad(db: Session, ad_id: int, ad_in: AdUpdate) -> Ad | None:
    db_ad = get_ad(db, ad_id)
    if not db_ad:
        return None
    for field, value in ad_in.model_dump(exclude_unset=True).items():
        if field == "is_active" and isinstance(value, bool):
            setattr(db_ad, field, 1 if value else 0)
        elif value is not None:
            setattr(db_ad, field, value)
    db.commit()
    db.refresh(db_ad)
    return db_ad


def delete_ad(db: Session, ad_id: int) -> bool:
    db_ad = get_ad(db, ad_id)
    if not db_ad:
        return False
    db.delete(db_ad)
    db.commit()
    return True
