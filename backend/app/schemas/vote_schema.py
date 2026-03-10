from datetime import datetime

from pydantic import BaseModel


class VoteCreate(BaseModel):
    candidate_book_ids: list[int] = []
    # "next_book" or "rating"
    vote_type: str = "next_book"


class CandidateOut(BaseModel):
    id: int
    book_id: int
    book_name: str
    book_author: str
    vote_count: int = 0

    class Config:
        from_attributes = True


class VoteOut(BaseModel):
    id: int
    group_id: int
    created_by_id: int
    is_open: bool
    vote_type: str
    created_at: datetime
    candidates: list[CandidateOut] = []
    total_casts: int = 0
    avg_rating: float | None = None

    class Config:
        from_attributes = True


class VoteCastPayload(BaseModel):
    book_id: int | None = None
    rating: int | None = None


class CloseVoteResponse(BaseModel):
    winning_book_id: int | None = None
    avg_rating: float | None = None
