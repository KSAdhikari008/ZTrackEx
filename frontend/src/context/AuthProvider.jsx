import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import { authMe } from "../services/authService";

export function AuthProvider({ children }) {

  const [user, setUser] = useState({ status: "loading" });

  const checkAuth = useCallback(async () => {
    try {
      const response = await authMe();
      setUser({ ...response.data?.user, status: "authenticated" });
      return "authenticated";
    } catch (err) {
      if (!err.response) {
        console.error("Network error while checking authentication:", err);
        setUser({ status: "server error" });
        return "server error";
      } else if (err.response.status === 401) {
        setUser({ status: "unauthenticated" });
        return "unauthenticated";
      } else if (err.response.status === 429) {
        setUser({ status: "rate limited" });
        return "rate limited";
      } else {
        console.error("Error while checking authentication:", err);
        setUser({ status: "server error" });
        return "server error";
      }
    }
  }, []);

  useEffect(() => {
    async function initializeAuth() {
      await checkAuth();
    }

    initializeAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ user, setUser, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}
