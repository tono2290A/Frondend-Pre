"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell, Field, inputCls } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/api/client";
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
    <AuthShell
      title="Iniciar sesión"
      subtitle="Ingresa con tu usuario y contraseña."
      footer={
        <div className="flex flex-col gap-2">
          <span>
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="font-semibold text-blue-600 hover:text-blue-700">
              Crear cuenta
            </Link>
          </span>
          <Link
            href="/recuperar"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            ¿Olvidaste tu contraseña? Recuperar contraseña
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <Field label="Usuario" required>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            placeholder="admin"
            className={inputCls}
          />
        </Field>

        <Field label="Contraseña" required>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="••••••••"
            className={inputCls}
          />
        </Field>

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
    </AuthShell>
  );
}
