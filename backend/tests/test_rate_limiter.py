import pytest

from app.core.errors import TooManyQuestionsError
from app.services.rate_limiter import RateLimiter


class Clock:
    now = 0.0

    def __call__(self) -> float:
        return self.now


def test_blocks_one_visitor_until_the_window_passes():
    clock = Clock()
    limiter = RateLimiter(limit=2, window_seconds=60, clock=clock)
    limiter.check("a")
    limiter.check("a")
    with pytest.raises(TooManyQuestionsError):
        limiter.check("a")
    limiter.check("b")
    clock.now = 60
    limiter.check("a")


def test_forgets_visitors_who_left():
    clock = Clock()
    limiter = RateLimiter(limit=1, window_seconds=60, clock=clock)
    for number in range(100):
        limiter.check(str(number))
    clock.now = 61
    limiter.check("new")
    assert list(limiter._requests) == ["new"]
