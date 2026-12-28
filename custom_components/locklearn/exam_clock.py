"""Wake up when an exam ends, whether a page is open or not (ADR-0073)."""

from __future__ import annotations

import logging
from collections.abc import Callable
from datetime import datetime, timedelta

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_point_in_utc_time

from .core.exam_papers import RETRY, ExamPaperService

_LOGGER = logging.getLogger(__name__)
# Just past the end, so that the exam is over for the service too.
_MARGIN = timedelta(milliseconds=200)


class ExamClock:
    """Keep one timer, on the first exam to end."""

    def __init__(self, hass: HomeAssistant, papers: ExamPaperService) -> None:
        self._hass = hass
        self._papers = papers
        self._unsub: Callable[[], None] | None = None
        self._closed = False

    async def async_start(self) -> None:
        """Close the exams that ended while Home Assistant was off, then wait."""
        self._papers.on_change = self._rearm
        await self._run()

    @callback
    def _rearm(self) -> None:
        if not self._closed:
            self._hass.async_create_task(self._run(), "locklearn exam clock")

    async def _wake(self, _now: datetime) -> None:
        self._unsub = None
        await self._run()

    async def _run(self) -> None:
        if self._closed:
            return
        try:
            wake_at = await self._papers.async_close_due()
        except Exception:
            _LOGGER.exception("The exam clock failed")
            wake_at = datetime.now().astimezone() + RETRY
        if self._unsub is not None:
            self._unsub()
            self._unsub = None
        if wake_at is not None and not self._closed:
            self._unsub = async_track_point_in_utc_time(self._hass, self._wake, wake_at + _MARGIN)

    def close(self) -> None:
        """Stop waiting. What ends meanwhile is closed at the next start."""
        self._closed = True
        self._papers.on_change = None
        if self._unsub is not None:
            self._unsub()
            self._unsub = None
