import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { client } from "./client";

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContext {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthCtx = createContext<AuthContext | null>(null);

function getError(res: { error?: { value: unknown } | null }): string | null {
  if (!res.error?.value) return null;
  if (typeof res.error.value === "string") return res.error.value;
  if (typeof res.error.value === "object" && res.error.value !== null) {
    const v = res.error.value as Record<string, unknown>;
    if (typeof v.error === "string") return v.error;
  }
  return "Request failed";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    client.auth.me.get()
      .then((res) => {
        if (res.error) { setUser(null); return; }
        const u = res.data as unknown as User;
        setUser(u);
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    const res = await client.auth.login.post({ email, password });
    const err = getError(res);
    if (err) { setError(err); throw new Error(err); }
    const u = (res.data as unknown as { user: User }).user;
    setUser(u);
  }, []);

  const register = useCallback(async (email: string, name: string, password: string) => {
    setError(null);
    const res = await client.auth.register.post({ email, name, password });
    const err = getError(res);
    if (err) { setError(err); throw new Error(err); }
    const u = (res.data as unknown as { user: User }).user;
    setUser(u);
  }, []);

  const logout = useCallback(async () => {
    await client.auth.logout.post();
    setUser(null);
  }, []);

  return (
    <AuthCtx.Provider value={{ user, loading, error, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth(): AuthContext {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
