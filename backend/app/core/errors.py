class AppError(Exception):
    status_code = 500
    code = "unexpected_error"
    message = "Something went wrong. Please try again."

    def __init__(self, detail: str = "") -> None:
        super().__init__(detail or self.message)


class TooManyQuestionsError(AppError):
    status_code = 429
    code = "too_many_questions"
    message = "You're asking very quickly. Please wait a minute and try again."


class QuotaReachedError(AppError):
    status_code = 429
    code = "quota_reached"
    message = "The free question limit has been reached for now. Please try again later."


class ServiceNotConfiguredError(AppError):
    status_code = 503
    code = "service_not_configured"
    message = "The answer service isn't set up yet. Its API key is missing or not accepted."


class ServiceUnavailableError(AppError):
    status_code = 503
    code = "service_unavailable"
    message = "The answer service isn't responding right now. Please try again in a moment."
