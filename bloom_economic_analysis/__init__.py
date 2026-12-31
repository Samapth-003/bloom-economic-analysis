"""Public API of the Economic Analysis module."""

from .domain import Record, analyze
from .runtime import validate_batch

MODULE = "09"
VERSION = "0.1.0"


def run(rows):
    """Validate a batch and compute the same summary used by the service."""
    return analyze(validate_batch(Record, rows))


__all__ = ["Record", "analyze", "run", "MODULE", "VERSION"]
