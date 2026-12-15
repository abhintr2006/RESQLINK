from __future__ import annotations

from typing import Any

from fastapi import APIRouter
from sqlalchemy import select

from app.core.deps import AdminOrPatient, AdminUser, DbSession
from app.db.models import PatientProfile
from app.schemas.auth import CurrentUser
from app.schemas.patient import ProfileUpdate

router = APIRouter(prefix="/api", tags=["patient"])


def profile_dict(p: PatientProfile) -> dict[str, Any]:
    return {
        "abhaId": p.abha_id or "", "name": p.name, "age": p.age, "gender": p.gender,
        "bloodGroup": p.blood_group or "", "allergies": p.allergies,
        "chronicConditions": p.chronic_conditions, "currentMedications": p.current_medications,
        "emergencyContacts": p.emergency_contacts, "organDonor": p.organ_donor,
        "preferredHospital": p.preferred_hospital,
    }


async def load_profile(user: CurrentUser, db: DbSession) -> PatientProfile:
    profile = await db.scalar(select(PatientProfile).where(PatientProfile.username == user.username))
    if profile is None:
        return PatientProfile(
            username=user.username, name=user.displayName, allergies=[], chronic_conditions=[],
            current_medications=[], emergency_contacts=[], organ_donor=False,
        )
    return profile


@router.get("/patient-profile")
async def get_profile(user: AdminOrPatient, db: DbSession) -> dict[str, Any]:
    profile = await load_profile(user, db)
    return profile_dict(profile)


@router.patch("/patient-profile")
async def update_profile(body: ProfileUpdate, user: AdminOrPatient, db: DbSession) -> dict[str, Any]:
    profile = await load_profile(user, db)
    for key, value in body.data.model_dump(exclude_unset=True).items():
        setattr(profile, key, value)
    db.add(profile)
    await db.flush()
    return profile_dict(profile)


@router.post("/reset")
async def reset_data(user: AdminUser, db: DbSession) -> dict[str, Any]:
    """Re-seed the database to a clean demo state (admin convenience)."""
    from app.services.seed import seed_database
    await seed_database(db)
    return {"ok": True}
