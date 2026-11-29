"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { IconPackage } from "@/components/Icons";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/lib/api";
import { setSession } from "@/lib/session";
import type { SessionUser } from "@/lib/types";

type LoginResponse = { token: string; user: SessionUser };

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("El usuario y la contraseña son obligatorios.");
      return;
    }

    setLoading(true);
    try {
      const res = await api<LoginResponse>("/auth/login", {
        method: "POST",
        body: { username: username.trim(), password },
      });
      setSession(res.token, res.user);
      toast.push("success", `Bienvenido(a), ${res.user.fullName}`);
      router.replace("/dashboard");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "No se pudo iniciar sesión.";
      setError(msg);
      toast.push("error", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-zinc-100 via-white to-blue-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
            <IconPackage width={30} height={30} />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900">MiniStock</h1>
          <p className="mt-1 text-sm text-zinc-500">Control de inventario para tu negocio</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-7 shadow-xl shadow-zinc-900/5">
          <h2 className="text-xl font-bold text-zinc-900">Iniciar sesión</h2>
          <p className="mt-1 text-sm text-zinc-500">Ingresa con tu usuario y contraseña.</p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
                {error}
              </div>
            ) : null}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-zinc-700">Usuario</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="admin"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-zinc-700">Contraseña</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Verificando…" : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-5 rounded-lg bg-zinc-50 px-3.5 py-3 text-center text-xs text-zinc-500">
            Acceso de demostración:{" "}
            <span className="font-semibold text-zinc-700">admin</span> /{" "}
            <span className="font-semibold text-zinc-700">admin123</span>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400">MiniStock v1.0 · Control de Inventario</p>
      </div>
    </div>
  );
}
