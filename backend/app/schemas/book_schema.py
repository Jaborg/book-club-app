from datetime import datetime

from pydantic import BaseModel, Field

from .member_schema import MemberOut


class BookBase(BaseModel):
    name: str
    author: str
    member_id: int | None = None
    original_due_date: datetime | None = Field(
        None, description="The original due date chosen"
    )
    revised_due_date: datetime | None = Field(
        None, description="The revised due date chosen"
    )
    rating: str | None = Field(None, description="The book rating")


class BookOut(BaseModel):
    id: int
    name: str
    author: str
    rating: str | None = None
    original_due_date: datetime | None = None
    member: MemberOut | None = None

    class Config:
        from_attributes = True


class BookCreate(BaseModel):
    name: str
    author: str


class BookPayload(BaseModel):
    book_id: int
