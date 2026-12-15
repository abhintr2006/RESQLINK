from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from app.services.dispatch import haversine_meters


@dataclass
class LocationLockResult:
    is_locked: bool
    samples: list[dict[str, Any]]
    final_coordinate: dict[str, Any] | None
    confidence_score: int
    lock_duration_ms: int
    attempt_count: int

    def to_dict(self) -> dict[str, Any]:
        return {
            "isLocked": self.is_locked,
            "samples": self.samples,
            "finalCoordinate": self.final_coordinate,
            "confidenceScore": self.confidence_score,
            "lockDurationMs": self.lock_duration_ms,
            "attemptCount": self.attempt_count,
        }


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def lock_location(
    base_lat: float,
    base_lng: float,
    supplied_coord: dict[str, Any] | None = None,
    previous_coord: dict[str, Any] | None = None,
) -> tuple[dict[str, Any], LocationLockResult]:
    current = supplied_coord or {
        "latitude": base_lat, "longitude": base_lng, "accuracy": -1,
        "timestamp": int(datetime.now(timezone.utc).timestamp() * 1000),
        "provider": "MANUAL_PRESET",
    }
    if current["provider"] == "MANUAL_PRESET":
        return current, LocationLockResult(False, [], None, 0, 0, 0)

    samples = []
    duration = 0
    readings = [previous_coord, current] if previous_coord else [current]
    for index, reading in enumerate(readings, start=1):
        sample = {
            "sampleIndex": index,
            "coordinate": reading,
            "passedConsistency": reading["provider"] == "GPS_HARDWARE" and 0 < reading["accuracy"] <= 40,
            "timeAcquired": _now_iso(),
        }
        if index == 2 and previous_coord is not None:
            delta = haversine_meters(
                previous_coord["latitude"], previous_coord["longitude"],
                current["latitude"], current["longitude"],
            )
            duration = current["timestamp"] - previous_coord["timestamp"]
            sample["deltaFromPrevious"] = round(delta, 2)
            sample["passedConsistency"] &= delta <= 25 and 0 < duration <= 15000
        samples.append(sample)

    age = int(datetime.now(timezone.utc).timestamp() * 1000) - current["timestamp"]
    locked = len(samples) == 2 and abs(age) <= 60000 and all(s["passedConsistency"] for s in samples)
    confidence = max(85, min(99, round(100 - current["accuracy"] * 0.8))) if locked else 0
    return current, LocationLockResult(
        locked, samples, current if locked else None, confidence, max(0, duration), len(samples)
    )
