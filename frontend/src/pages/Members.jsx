import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMembers } from "../api/members";

export default function Members() {
  const [members, setMembers] = useState([]);

  useEffect(() => { getMembers().then(setMembers); }, []);

  return (
    <div className="container">
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800 }}>Members</h1>
        <p className="muted text-sm">{members.length} reader{members.length !== 1 ? "s" : ""} in the club</p>
      </div>

      {members.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <p>No members yet.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {members.map((m) => (
            <Link key={m.id} to={`/members/${m.id}`} className="member-row">
              <div className="member-avatar">{m.name.charAt(0).toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{m.name}</div>
                {m.email && <div className="muted text-sm">{m.email}</div>}
              </div>
              {m.is_admin && <span className="badge badge-accent">Admin</span>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
