import { createContext, useContext, useEffect, useState } from "react";
import { decodeJwt } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      const decoded = decodeJwt(token);
      if (decoded?.sub) {
        fetch(`/api/members/${decoded.sub}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => setUser(data))
          .catch(() => setUser(null))
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const signIn = async (tokenData) => {
    localStorage.setItem("access_token", tokenData.access_token);
    const decoded = decodeJwt(tokenData.access_token);
    if (decoded?.sub) {
      const member = await fetch(`/api/members/${decoded.sub}`).then((r) => r.json());
      setUser(member);
      return member;
    }
    return null;
  };

  const signOut = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
