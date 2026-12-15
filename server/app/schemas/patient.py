from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class Contact(BaseModel):
    id: str
    name: str
    relation: str
    phone: str
    notifyOnSOS: bool


class ProfilePatch(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, extra="forbid")

    name: str = Field(default="", max_length=128)
    abha_id: str | None = Field(default=None, max_length=64)
    age: int | None = Field(default=None, ge=0)
    gender: Literal["Male", "Female", "Other"] | None = None
    blood_group: str | None = Field(default=None, max_length=16)
    allergies: list[str] = Field(default_factory=list)
    chronic_conditions: list[str] = Field(default_factory=list)
    current_medications: list[str] = Field(default_factory=list)
    emergency_contacts: list[Contact] = Field(default_factory=list)
    organ_donor: bool = False
    preferred_hospital: str | None = Field(default=None, max_length=16)


class ProfileUpdate(BaseModel):
    data: ProfilePatch
