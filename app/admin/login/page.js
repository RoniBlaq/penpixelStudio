
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/login`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setError(
          result.message || "Unable to log in. Please check your details."
        );
        return;
      }

      if (!result.token) {
        setError("Login failed because no authentication token was returned.");
        return;
      }

      // Temporary login storage for local development.
      // We'll replace this with secure, server-managed authentication
      // before using the dashboard in production.
      sessionStorage.setItem("penpixel_admin_token", result.token);
      sessionStorage.setItem(
        "penpixel_admin_user",
        JSON.stringify(result.user)
      );

      router.push("/admin/dashboard");
    } catch {
      setError(
        "Cannot connect to the server. Make sure the Laravel backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5f0] px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-[#e7e2d8] bg-white p-6 shadow-sm sm:p-9">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#a47c43]">
            PenPixel Studio
          </p>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#172b3a]">
            Admin Login
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Sign in to manage your photography studio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your admin email"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#a47c43] focus:ring-2 focus:ring-[#a47c43]/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#a47c43] focus:ring-2 focus:ring-[#a47c43]/20"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#172b3a] px-4 py-3 font-medium text-white transition hover:bg-[#29485d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-gray-400">
          Authorised studio administrators only.
        </p>
      </section>
    </main>
  );
}
