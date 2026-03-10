import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getGroups, createGroup } from "../api/groups";
import { getMembers } from "../api/members";
import { useAuth } from "../context/AuthContext";

export default function Groups() {
    const { user } = useAuth();
    const [groups, setGroups] = useState([]);
    const [members, setMembers] = useState([]);
    const [name, setName] = useState("");
    const [selectedMemberIds, setSelectedMemberIds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    const isAdmin = user?.is_admin;

    useEffect(() => {
        fetchAll();
        if (isAdmin) getMembers().then(setMembers);
    }, [isAdmin]);

    const fetchAll = () => getGroups().then(setGroups);

    const toggleMember = (id) => {
        setSelectedMemberIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const submit = async (e) => {
        e.preventDefault();
        setErr("");
        setLoading(true);
        try {
            await createGroup({ name, member_ids: selectedMemberIds });
            setName("");
            setSelectedMemberIds([]);
            fetchAll();
        } catch (e) {
            setErr(e.message || "Failed to create group");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div style={{ marginBottom: "1.5rem" }}>
                <h1 style={{ fontSize: "1.8rem", fontWeight: 800 }}>Book Groups</h1>
                <p className="muted text-sm">Join a group to start reading together and voting on books.</p>
            </div>

            <div className="split">
                {/* Group list */}
                <div>
                    {groups.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📚</div>
                            <p>No groups yet. {isAdmin ? "Create one!" : "Ask an admin to create a group."}</p>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                            {groups.map((g) => (
                                <Link key={g.id} to={`/groups/${g.id}`} className="card" style={{ textDecoration: "none", color: "inherit", display: "block" }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                                        <h3 style={{ margin: 0 }}>{g.name}</h3>
                                        <div className="meta" style={{ margin: 0 }}>
                                            <span className="badge">{g.members.length} members</span>
                                            {g.active_book && (
                                                <span className="badge badge-accent">Reading: {g.active_book.name}</span>
                                            )}
                                        </div>
                                    </div>
                                    {g.members.length > 0 && (
                                        <p className="muted text-sm" style={{ marginTop: "0.4rem" }}>
                                            {g.members.slice(0, 5).map((m) => m.name).join(", ")}
                                            {g.members.length > 5 && ` +${g.members.length - 5} more`}
                                        </p>
                                    )}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Admin create form */}
                {isAdmin && (
                    <div className="card" style={{ alignSelf: "start" }}>
                        <div className="section-title">Create Group</div>
                        <form onSubmit={submit}>
                            <div className="form-group">
                                <label>Group name</label>
                                <input
                                    required
                                    value={name}
                                    placeholder="e.g. The Classics Circle"
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label>Add members</label>
                                <div style={{ maxHeight: 160, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                                    {members.map((m) => (
                                        <label key={m.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", padding: "0.2rem 0" }}>
                                            <input
                                                type="checkbox"
                                                checked={selectedMemberIds.includes(m.id)}
                                                onChange={() => toggleMember(m.id)}
                                                style={{ width: "auto" }}
                                            />
                                            <span className="text-sm">{m.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            {err && <div className="alert alert-error mb-2">{err}</div>}
                            <button className="btn btn-primary w-full" style={{ justifyContent: "center" }} disabled={loading} type="submit">
                                {loading ? "Creating..." : "Create group"}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
