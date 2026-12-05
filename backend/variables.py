"""PoultryPoint monitoring variables for the Python backend.

The demo defaults mirror src/data/mockData.ts, and the reading keys match
HistoricalReading in src/types/dashboard.ts. The thresholds are for simulation
and software testing.
"""

from typing import Final, TypedDict


class HistoricalReading(TypedDict):
    time: str
    temperature: float
    humidity: float
    sound: int
    movement: int


class DemoThresholds(TypedDict):
    tempMin: float
    tempMax: float
    humidityMin: float
    humidityMax: float
    soundAlert: int
    movementAlert: int


METRIC_UNITS: Final = {
    "temperature": "°C",
    "humidity": "%",
    "sound": "activity score",
    "movement": "activity score",
}

ACTIVITY_SCORE_MIN: Final = 0
ACTIVITY_SCORE_MAX: Final = 100

# Temperature and humidity alerts use a band. Activity alerts use a score
# strictly above the listed threshold.
DEMO_THRESHOLDS: Final[DemoThresholds] = {
    "tempMin": 22.0,
    "tempMax": 30.0,
    "humidityMin": 50,
    "humidityMax": 70,
    "soundAlert": 75,
    "movementAlert": 80,
}

DEMO_READING: Final[HistoricalReading] = {
    "time": "12:00",
    "temperature": 29.4,
    "humidity": 61,
    "sound": 45,
    "movement": 55,
}
