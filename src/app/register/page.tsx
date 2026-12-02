"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell, Field, inputCls } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/api/client";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate(): string {
    if (!fullName.trim()) return "El nombre completo es obligatorio.";
    if (username.trim().length < 3) return "El usuario debe tener al menos 3 caracteres.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
      return "Ingresa un correo electrónico válido.";
    if (password.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
    if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(password)) {
      return "La contraseña debe contener al menos una letra.";
    }
    if (!/\d/.test(password)) return "La contraseña debe contener al menos un número.";
    if (password !== confirmPassword) return "Las contraseñas no coinciden.";
    return "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setLoading(true);
    try {
      const res = await api<{ message: string }>("/auth/register", {
        method: "POST",
        body: {
          fullName: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        },
      });
      toast.push("success", res.message);
      router.push("/login");
    } catch (e2) {
      const msg = e2 instanceof ApiError ? e2.message : "No se pudo crear la cuenta.";
      setError(msg);
      toast.push("error", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Crear cuenta"
      subtitle="Regístrate para empezar a controlar tu inventario."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
            Iniciar sesión
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <Field label="Nombre completo" required>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ana García"
            autoComplete="name"
            className={inputCls}
          />
        </Field>

        <Field label="Usuario" required>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            placeholder="ana.garcia"
            autoComplete="username"
            className={inputCls}
          />
        </Field>

        <Field label="Correo electrónico" required>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            autoComplete="email"
            className={inputCls}
          />
        </Field>

        <Field label="Contraseña" required>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            className={inputCls}
          />
          <p className="mt-1 text-[11px] text-zinc-400">
            Mínimo 8 caracteres, con al menos una letra y un número.
          </p>
        </Field>

        <Field label="Confirmar contraseña" required>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repite tu contraseña"
            autoComplete="new-password"
            className={inputCls}
          />
        </Field>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </form>
    </AuthShell>
  );
}
