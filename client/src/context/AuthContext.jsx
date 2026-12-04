import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem("token");

    if (!token) return;

    api
      .get("/auth/me")
      .then((res) => {
        if (isMounted) {
          setUser(res.data.data.user);
        }
      })
      .catch(() => {
        localStorage.removeItem("token");
        if (isMounted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const authenticate = useCallback(async (endpoint, payload) => {
    const res = await api.post(endpoint, payload);
    const { user: authUser, token } = res.data.data;
    localStorage.setItem("token", token);
    setUser(authUser);
    return authUser;
  }, []);

  const login = useCallback(
    (credentials) => authenticate("/auth/login", credentials),
    [authenticate],
  );

  const register = useCallback(
    (formData) => authenticate("/auth/register", formData),
    [authenticate],
  );

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}