from pydantic import Field

from .runtime import BaseRecord, Short


class Record(BaseRecord):
    indicator: Short
    period: str = Field(pattern=r"^[0-9]{4}-(0[1-9]|1[0-2])$")
    value: float = Field(ge=-1e12, le=1e12)
    unit: Short


def analyze(rows):
    """Changes are in the original unit, in percentage points for percent series."""
    series = {}
    for r in rows:
        series.setdefault((r.entity, r.indicator, r.unit), {}).setdefault(
            r.period, r.value
        )
    out = []
    for (entity, indicator, unit), history in series.items():
        periods = sorted(history, reverse=True)
        current = history[periods[0]]
        out.append(
            dict(
                entity=entity,
                indicator=indicator,
                unit=unit,
                period=periods[0],
                value=current,
                change=round(current - history[periods[1]], 6)
                if len(periods) > 1
                else None,
            )
        )
    return out
