import { useAuth } from "../lib/auth";
import { useNavigate } from "react-router";

export default function Home() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 dark:bg-gray-950 px-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Waterbiller</h1>
        <p className="text-gray-600 dark:text-gray-400">You are not signed in.</p>
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/login")}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Sign in
          </button>
          <button
            onClick={() => navigate("/register")}
            className="rounded-lg border border-gray-300 dark:border-gray-600 px-6 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Register
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 dark:bg-gray-950 px-4">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Waterbiller</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Welcome back, <span className="font-semibold">{user.name}</span>!
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-500">{user.email}</p>
      <button
        onClick={async () => {
          await logout();
          navigate("/");
        }}
        className="rounded-lg border border-red-300 dark:border-red-800 px-6 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
      >
        Sign out
      </button>
    </div>
  );
}
