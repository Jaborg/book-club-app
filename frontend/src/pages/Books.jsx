import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks, createBook } from "../api/books";
import { useAuth } from "../context/AuthContext";

export default function Books() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [name, setName] = useState("");
  const [author, setAuthor] = useState("");
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState("");
  const [showForm, setShowForm] = useState(false);

  const load = () => getBooks().then(setBooks);

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setAdding(true);
    try {
      await createBook({ name, author });
      setName("");
      setAuthor("");
      setShowForm(false);
      load();
    } catch (e) {
      setErr(e.message || "Failed to add book");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800 }}>Books</h1>
          <p className="muted text-sm">The club's book catalogue — suggest and vote on what to read next.</p>
        </div>
        {user && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm((p) => !p)}>
            {showForm ? "Cancel" : "+ Add book"}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: "1.5rem", maxWidth: 480 }}>
          <div className="section-title">Add a Book</div>
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Title</label>
              <input required value={name} placeholder="Book title" onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Author</label>
              <input required value={author} placeholder="Author name" onChange={(e) => setAuthor(e.target.value)} />
            </div>
            {err && <div className="alert alert-error mb-2">{err}</div>}
            <button className="btn btn-primary btn-sm" disabled={adding} type="submit">
              {adding ? "Adding..." : "Add book"}
            </button>
          </form>
        </div>
      )}

      {books.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📖</div>
          <p>No books yet. {user ? "Add the first one!" : "Sign in to suggest a book."}</p>
        </div>
      ) : (
        <div className="grid">
          {books.map((b) => (
            <Link key={b.id} to={`/books/${b.id}`} className="card" style={{ textDecoration: "none", color: "inherit" }}>
              <div className="card-row">
                <div className="cover" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ marginBottom: "0.2rem" }}>{b.name}</h3>
                  <p>{b.author}</p>
                  {b.member && <p className="text-xs muted">Added by {b.member.name}</p>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
