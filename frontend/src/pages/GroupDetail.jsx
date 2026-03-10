import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getGroup, addMember, removeMember, setActiveBook, getGroupVotes, createVote, castVote, closeVote } from "../api/groups";
import { getMembers } from "../api/members";
import { getBooks } from "../api/books";
import { useAuth } from "../context/AuthContext";

function VotePanel({ vote, groupId, currentUser, onUpdate }) {
    const [selected, setSelected] = useState(null);
    const [starRating, setStarRating] = useState(null);
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState("");

    const isAdmin = currentUser?.is_admin;

    const handleCast = async () => {
        setErr("");
        setBusy(true);
        try {
            const payload = vote.vote_type === "rating" ? { rating: starRating } : { book_id: selected };
            await castVote(groupId, vote.id, payload);
            onUpdate();
        } catch (e) {
            setErr(e.message);
        } finally {
            setBusy(false);
        }
    };

    const handleClose = async () => {
        setBusy(true);
        try {
            await closeVote(groupId, vote.id);
            onUpdate();
        } catch (e) {
            setErr(e.message);
        } finally {
            setBusy(false);
        }
    };

    const maxVotes = vote.candidates?.length
        ? Math.max(...vote.candidates.map((c) => c.vote_count), 1)
        : 1;

    const canVote = vote.is_open && currentUser;

    return (
        <div className={`vote-card ${vote.is_open ? "open" : "closed"}`}>
            <div className="vote-header">
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <span className={`badge ${vote.vote_type === "rating" ? "badge-warning" : "badge-accent"}`}>
                        {vote.vote_type === "rating" ? "Rating vote" : "Next book vote"}
                    </span>
                    <span className="muted text-xs">{vote.total_casts} cast</span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                    {!vote.is_open && vote.avg_rating != null && (
                        <span className="badge badge-warning">Avg: {vote.avg_rating}/5</span>
                    )}
                    {vote.is_open ? (
                        <span className="badge badge-success">Open</span>
                    ) : (
                        <span className="badge">Closed</span>
                    )}
                    {vote.is_open && isAdmin && (
                        <button className="btn btn-danger btn-sm" onClick={handleClose} disabled={busy}>
                            Close
                        </button>
                    )}
                </div>
            </div>

            {vote.vote_type === "next_book" && (
                <div className="vote-candidates">
                    {vote.candidates.map((c) => (
                        <div
                            key={c.id}
                            className={`candidate-row${selected === c.book_id ? " selected" : ""}`}
                            onClick={() => canVote && setSelected(c.book_id)}
                            style={{ cursor: canVote ? "pointer" : "default" }}
                        >
                            <div className="candidate-info">
                                <strong>{c.book_name}</strong>
                                <small>{c.book_author}</small>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <span className="text-sm muted">{c.vote_count}</span>
                                <div className="vote-bar-wrap">
                                    <div className="vote-bar-bg">
                                        <div className="vote-bar" style={{ width: `${Math.round((c.vote_count / maxVotes) * 100)}%` }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {vote.vote_type === "rating" && vote.is_open && (
                <div>
                    <p className="muted text-sm mb-2">Rate this book 1–5:</p>
                    <div className="star-row">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button
                                key={n}
                                className={`star-btn${starRating === n ? " selected" : ""}`}
                                onClick={() => setStarRating(n)}
                            >
                                {n}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {vote.vote_type === "rating" && !vote.is_open && (
                <p className="muted text-sm">
                    Average: <strong style={{ color: "#fde68a" }}>{vote.avg_rating != null ? `${vote.avg_rating} / 5` : "No ratings"}</strong>
                </p>
            )}

            {err && <div className="alert alert-error mt-2">{err}</div>}

            {canVote && (
                <div className="actions" style={{ marginTop: "0.8rem" }}>
                    <button
                        className="btn btn-primary btn-sm"
                        disabled={busy || (vote.vote_type === "next_book" && !selected) || (vote.vote_type === "rating" && !starRating)}
                        onClick={handleCast}
                    >
                        {busy ? "Submitting..." : "Submit vote"}
                    </button>
                </div>
            )}
        </div>
    );
}

export default function GroupDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const [group, setGroup] = useState(null);
    const [votes, setVotes] = useState([]);
    const [allMembers, setAllMembers] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [meetBook, setMeetBook] = useState("");
    const [selectedAddMember, setSelectedAddMember] = useState("");
    const [voteType, setVoteType] = useState("next_book");
    const [candidateIds, setCandidateIds] = useState([]);
    const [createErr, setCreateErr] = useState("");
    const [creating, setCreating] = useState(false);

    const isAdmin = user?.is_admin;

    const loadGroup = () => getGroup(id).then(setGroup);
    const loadVotes = () => getGroupVotes(id).then(setVotes);

    useEffect(() => {
        loadGroup();
        loadVotes();
        getMembers().then(setAllMembers);
        getBooks().then(setAllBooks);
    }, [id]);

    const handleRefresh = () => { loadGroup(); loadVotes(); };

    const handleStartMeet = async () => {
        if (!meetBook) return;
        await setActiveBook(id, Number(meetBook));
        setMeetBook("");
        loadGroup();
    };

    const handleAddMember = async () => {
        if (!selectedAddMember) return;
        await addMember(id, Number(selectedAddMember));
        setSelectedAddMember("");
        loadGroup();
    };

    const handleRemoveMember = async (memberId) => {
        await removeMember(id, memberId);
        loadGroup();
    };

    const toggleCandidate = (bookId) => {
        setCandidateIds((prev) =>
            prev.includes(bookId) ? prev.filter((x) => x !== bookId) : [...prev, bookId]
        );
    };

    const handleCreateVote = async () => {
        setCreateErr("");
        if (voteType === "next_book" && candidateIds.length < 2) {
            setCreateErr("Select at least 2 candidate books");
            return;
        }
        setCreating(true);
        try {
            await createVote(id, { vote_type: voteType, candidate_book_ids: candidateIds });
            setCandidateIds([]);
            loadVotes();
        } catch (e) {
            setCreateErr(e.message);
        } finally {
            setCreating(false);
        }
    };

    if (!group) return <div className="container"><p className="muted">Loading...</p></div>;

    const memberIds = new Set(group.members.map((m) => m.id));
    const openVotes = votes.filter((v) => v.is_open);
    const closedVotes = votes.filter((v) => !v.is_open);

    return (
        <div className="container">
            {/* Group header */}
            <div style={{ marginBottom: "1.5rem" }}>
                <h1 style={{ fontSize: "1.8rem", fontWeight: 800 }}>{group.name}</h1>
                <div className="meta">
                    <span className="badge">{group.members.length} members</span>
                    {group.active_book && (
                        <span className="badge badge-accent">Reading: {group.active_book.name}</span>
                    )}
                </div>
            </div>

            {/* Meet panel */}
            <div className="meet-panel">
                <div className="section-title">Current Meet</div>
                {group.active_book ? (
                    <div className="meet-book">
                        <div className="meet-book-cover" />
                        <div>
                            <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>{group.active_book.name}</div>
                            <div className="muted text-sm">{group.active_book.author}</div>
                        </div>
                    </div>
                ) : (
                    <p className="muted text-sm" style={{ marginBottom: "0.8rem" }}>No active book set for this meet.</p>
                )}
                {isAdmin && (
                    <div className="meet-actions">
                        <select value={meetBook} onChange={(e) => setMeetBook(e.target.value)} style={{ flex: 1, minWidth: 0 }}>
                            <option value="">Select book to set as meet book...</option>
                            {allBooks.map((b) => (
                                <option key={b.id} value={b.id}>{b.name} — {b.author}</option>
                            ))}
                        </select>
                        <button className="btn btn-primary btn-sm" onClick={handleStartMeet} disabled={!meetBook}>
                            Set meet book
                        </button>
                    </div>
                )}
            </div>

            <div className="split">
                {/* Main column: votes */}
                <div>
                    <div className="section-title">Active Votes</div>
                    {openVotes.length === 0 ? (
                        <div className="empty-state" style={{ padding: "1.5rem 0", textAlign: "left" }}>
                            <p className="muted">No open votes. {isAdmin ? "Start one in the sidebar." : "Wait for an admin to open a vote."}</p>
                        </div>
                    ) : (
                        openVotes.map((v) => (
                            <VotePanel key={v.id} vote={v} groupId={id} currentUser={user} onUpdate={handleRefresh} />
                        ))
                    )}

                    {closedVotes.length > 0 && (
                        <>
                            <div className="section-title" style={{ marginTop: "1.5rem" }}>Past Votes</div>
                            {closedVotes.map((v) => (
                                <VotePanel key={v.id} vote={v} groupId={id} currentUser={user} onUpdate={handleRefresh} />
                            ))}
                        </>
                    )}
                </div>

                {/* Sidebar */}
                <div>
                    {/* Admin: start vote */}
                    {isAdmin && (
                        <div className="card" style={{ marginBottom: "1.2rem" }}>
                            <div className="section-title">Start a Vote</div>
                            <div className="form-group">
                                <label>Vote type</label>
                                <select value={voteType} onChange={(e) => { setVoteType(e.target.value); setCandidateIds([]); }}>
                                    <option value="next_book">Choose next book</option>
                                    <option value="rating">Rate current book</option>
                                </select>
                            </div>
                            {voteType === "next_book" && (
                                <div className="form-group">
                                    <label>Candidate books</label>
                                    <div style={{ maxHeight: 160, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                                        {allBooks.map((b) => (
                                            <label key={b.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                                                <input
                                                    type="checkbox"
                                                    checked={candidateIds.includes(b.id)}
                                                    onChange={() => toggleCandidate(b.id)}
                                                    style={{ width: "auto" }}
                                                />
                                                <span className="text-sm">{b.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {createErr && <div className="alert alert-error mb-2">{createErr}</div>}
                            <button
                                className="btn btn-primary btn-sm w-full"
                                style={{ justifyContent: "center" }}
                                onClick={handleCreateVote}
                                disabled={creating}
                            >
                                {creating ? "Starting..." : "Start vote"}
                            </button>
                        </div>
                    )}

                    {/* Members */}
                    <div className="card">
                        <div className="section-title">Members</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.8rem" }}>
                            {group.members.map((m) => (
                                <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        <div className="member-avatar" style={{ width: 32, height: 32, fontSize: "0.8rem" }}>
                                            {m.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="text-sm">{m.name}</span>
                                        {m.is_admin && <span className="badge badge-accent" style={{ fontSize: "0.7rem", padding: "2px 6px" }}>Admin</span>}
                                    </div>
                                    {isAdmin && (
                                        <button className="btn btn-ghost btn-sm" onClick={() => handleRemoveMember(m.id)}>
                                            Remove
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        {isAdmin && (
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                                <select value={selectedAddMember} onChange={(e) => setSelectedAddMember(e.target.value)} style={{ flex: 1, minWidth: 0 }}>
                                    <option value="">Add member...</option>
                                    {allMembers.filter((m) => !memberIds.has(m.id)).map((m) => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                                <button className="btn btn-primary btn-sm" onClick={handleAddMember} disabled={!selectedAddMember}>
                                    Add
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
