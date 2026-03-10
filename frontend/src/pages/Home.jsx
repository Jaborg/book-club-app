import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <div className="container">
        <div className="home-hero">
          <h1>FatDogReads</h1>
          <p>Read together. Vote on the next book. Rate what you've read. Track your club's journey.</p>
          <div className="home-ctas">
            {user ? (
              <Link to="/groups" className="btn btn-primary btn-lg">My Groups</Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">Get started</Link>
                <Link to="/login" className="btn btn-ghost btn-lg">Sign in</Link>
              </>
            )}
            <Link to="/books" className="btn btn-ghost btn-lg">Browse books</Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginTop: "1rem" }}>
          {[
            { icon: "📖", title: "Active Reads", desc: "Your group sets the current book everyone is reading." },
            { icon: "🗳️", title: "Vote Together", desc: "Democratically choose the next read with group polls." },
            { icon: "⭐", title: "Rate Books", desc: "Rate finished books and see the group's collective score." },
            { icon: "👥", title: "Group Meets", desc: "Organise meet sessions and keep everyone on the same page." },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="card" style={{ textAlign: "center", padding: "1.5rem" }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{icon}</div>
              <h3 style={{ marginBottom: "0.4rem" }}>{title}</h3>
              <p className="muted text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}