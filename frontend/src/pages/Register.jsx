import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register, login } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { signIn } = useAuth();

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await register(name, email, password);
            const data = await login(email, password);
            await signIn(data);
            navigate("/groups");
        } catch (err) {
            setError(err.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrap">
            <div className="auth-card">
                <h2>Join FatDogReads</h2>
                <p className="sub">Create your free account to join a book club</p>

                <form onSubmit={submit}>
                    <div className="form-group">
                        <label>Display name</label>
                        <input
                            required
                            type="text"
                            value={name}
                            placeholder="Your name"
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            required
                            type="email"
                            value={email}
                            placeholder="you@example.com"
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            required
                            type="password"
                            value={password}
                            placeholder="At least 6 characters"
                            minLength={6}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    {error && <div className="alert alert-error">{error}</div>}

                    <button className="btn btn-primary w-full" style={{ marginTop: "1.2rem", justifyContent: "center" }} disabled={loading} type="submit">
                        {loading ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
