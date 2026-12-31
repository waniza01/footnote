import time
from collections import defaultdict, deque
from collections.abc import Callable

from app.core.errors import TooManyQuestionsError


class RateLimiter:
    def __init__(
        self,
        limit: int,
        window_seconds: float = 60,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._limit = limit
        self._window_seconds = window_seconds
        self._clock = clock
        self._requests: defaultdict[str, deque[float]] = defaultdict(deque)

    def check(self, visitor: str) -> None:
        now = self._clock()
        self._forget_before(now - self._window_seconds)
        if len(self._requests[visitor]) >= self._limit:
            raise TooManyQuestionsError
        self._requests[visitor].append(now)

    def _forget_before(self, cutoff: float) -> None:
        for visitor, times in list(self._requests.items()):
            while times and times[0] <= cutoff:
                times.popleft()
            if not times:
                del self._requests[visitor]
