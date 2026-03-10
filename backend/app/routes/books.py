from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import crud
from app.database import get_db
from app.exceptions import ensure_exists
from app.models.book_model import Book
from app.schemas.book_schema import BookCreate, BookOut
from app.schemas.general_schema import CreateResponse
from app.utilities import get_current_member

router = APIRouter(prefix="/books", tags=["books"])


@router.get("/", response_model=list[BookOut])
async def read_root(db: Session = Depends(get_db)):
    return sorted(db.query(Book).all(), key=lambda b: b.name)


@router.get("/{book_id}", response_model=BookOut)
async def get_book(book_id: int, db: Session = Depends(get_db)):
    book = crud.get_by_id(db, Book, book_id)
    return ensure_exists(book, "Book")


@router.post("/create_book", response_model=CreateResponse, status_code=201)
async def create_book(
    book: BookCreate,
    db: Session = Depends(get_db),
    current_member=Depends(get_current_member),
):
    crud.create_book(
        db, name=book.name, author=book.author, member_id=current_member.id
    )
    return {"message": "Book created successfully"}
