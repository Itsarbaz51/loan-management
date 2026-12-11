"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, Lock, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await login({ email, password });

      if (result.user.role !== "ADMIN") {
        throw new Error("Admin access required");
      }

      router.replace("/dashboard");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-5">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">
        <div className="flex justify-center mb-5">
          <div className="bg-blue-700 text-white p-4 rounded-xl">
            <Landmark size={32} />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center">MicroFinance</h1>

        <p className="text-center text-slate-500 mt-2 mb-8">
          Super Admin Login
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium">Email Address</label>

            <div className="relative mt-2">
              <Mail
                className="absolute left-3 top-3 text-slate-400"
                size={19}
              />

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border rounded-lg py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="admin@example.com"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>

            <div className="relative mt-2">
              <Lock
                className="absolute left-3 top-3 text-slate-400"
                size={19}
              />

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border rounded-lg py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-600 bg-red-50 p-3 rounded-lg text-sm">
              {error}
            </p>
          )}

          <button
            disabled={loading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-8">
          Secure Centralized Microfinance Platform
        </p>
      </div>
    </main>
  );
}
