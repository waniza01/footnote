from app.schemas.question import Passage, QuestionRequest

HANDBOOK = [
    ("Joining", "Membership costs $30 a year. Students and people over 65 pay $15."),
    (
        "Borrowing tools",
        "You can borrow up to five tools at a time. Hand tools are lent for seven days, "
        "and power tools for three days.",
    ),
    ("Borrowing tools", "Collect and return tools at the front desk on Tuesday or Saturday."),
]


def handbook_passages() -> list[Passage]:
    return [
        Passage(id=f"handbook:{index}", text=text, section=section, location=f"Page {index + 2}")
        for index, (section, text) in enumerate(HANDBOOK)
    ]


def ask(question: str = "How long can I keep a drill?", **overrides: object) -> QuestionRequest:
    return QuestionRequest(
        question=question, **{"passages": handbook_passages(), "history": [], **overrides}
    )
