from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field

EmergencyCategory = Literal[
    "CARDIAC", "TRAUMA_ACCIDENT", "STROKE", "RESPIRATORY",
    "ELDERLY_FALL", "MATERNAL_CRITICAL", "GENERAL_MEDICAL",
]
AlertStatus = Literal[
    "IDLE", "ACQUIRING_LOCATION", "LOCATION_LOCKED", "ALERTING",
    "CONFIRMED", "DISPATCHED", "EN_ROUTE", "ON_SCENE", "RESOLVED", "CANCELLED",
]
NetworkTier = Literal["5G_HIGH_SPEED", "3G_SPOTTY", "2G_SMS_FALLBACK"]
LanguageCode = Literal[
    "en", "hi", "kn", "ta", "te", "ml", "mr", "bn", "gu", "pa",
    "or", "as", "ur", "sa", "kok", "mai", "mni", "ne", "brx",
    "doi", "ks", "sat", "sd",
]


class GeoCoordinate(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    accuracy: float = Field(default=-1, ge=-1, allow_inf_nan=False)
    timestamp: int = 0
    provider: Literal["GPS_HARDWARE", "CELL_TRIANGULATION", "WIFI_NETWORK", "MANUAL_PRESET"] = "GPS_HARDWARE"


class PresetLocation(BaseModel):
    name: str
    ward: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    isPeripheral: bool
    pincode: str


class SosRequest(BaseModel):
    category: EmergencyCategory = "CARDIAC"
    networkTier: NetworkTier = "5G_HIGH_SPEED"
    language: LanguageCode = "en"
    selectedPreset: PresetLocation | None = None
    currentLocation: GeoCoordinate | None = None
    previousLocation: GeoCoordinate | None = None
    citizenName: str = "Citizen"
    citizenPhone: str = ""


class StatusUpdate(BaseModel):
    status: AlertStatus


class AlertOut(BaseModel):
    """Serialised alert returned to the frontend — keeps camelCase field names."""
    id: str
    shortCode: str
    timestamp: str
    category: str
    description: str
    citizenName: str
    citizenPhone: str
    location: dict[str, Any]
    locationLockState: dict[str, Any]
    status: str
    statusTimestamps: dict[str, Any]
    networkUsed: str
    fallbackSMSUsed: bool
    smsPayloadRaw: str | None = None
    assignedResponder: dict[str, Any] | None = None
    assignedHospital: dict[str, Any] | None = None
    estimatedArrivalMinutes: int
    aiTriage: dict[str, Any]
    equityMetadata: dict[str, Any]
