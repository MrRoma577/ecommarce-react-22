import { createContext, useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";

export const UserContext = createContext();

/** Normalize any user payload into { _id, name, email, phone, role } */
function normalizeUser(raw) {
  if (!raw) return null;
  return {
    _id: raw._id || raw.id || raw.userId || null,
    name: raw.name || "",
    email: raw.email || "",
    phone: raw.phone || "",
    role: raw.role || "user",
    createdAt: raw.createdAt || null,
  };
}

export default function UserContextProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    try {
      return raw ? normalizeUser(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  });

  // If token exists but user is missing OR missing _id → fetch from API
  useEffect(() => {
    if (!token) return;
    if (user && user._id) return; // already fine

    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get("/auth/verifyToken");
        // Routemisr returns { decoded: { id, ... } } — normalize handles it
        const fetched = normalizeUser(data?.decoded || data?.user || data);
        if (!cancelled && fetched && fetched._id) {
          setUser(fetched);
          localStorage.setItem("user", JSON.stringify(fetched));
        } else if (!cancelled) {
          // could not build a valid user → clear session
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setToken(null);
          setUser(null);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setToken(null);
          setUser(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, user]);

  function saveToken(newToken, newUser = null) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    if (newUser) {
      const normalized = normalizeUser(newUser);
      localStorage.setItem("user", JSON.stringify(normalized));
      setUser(normalized);
    }
  }

  function removeToken() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  return (
    <UserContext.Provider value={{ token, user, saveToken, removeToken }}>
      {children}
    </UserContext.Provider>
  );
}