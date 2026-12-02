"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { AuthShell, Field, inputCls } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/api/client";

function RecoveryCodeForm() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const initialCode = searchParams.get("code") ?? "";

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState(initialCode);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const devCode = initialCode || null;

  function validate(): string {
    if (!email.trim()) return "El correo es obligatorio.";
    if (!/^\d{6}$/.test(code.trim())) return "El código de verificación debe tener 6 dígitos.";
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
      const res = await api<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: {
          email: email.trim(),
          code: code.trim(),
          password,
          confirmPassword,
        },
      });
      toast.push("success", res.message);
      router.push("/login");
    } catch (e2) {
      const msg = e2 instanceof ApiError ? e2.message : "No se pudo restablecer la contraseña.";
      setError(msg);
      toast.push("error", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Recuperación de contraseña"
      subtitle="Ingresa el código que recibiste y elige una nueva contraseña."
      footer={
        <>
          <Link href="/recuperar" className="font-semibold text-blue-600 hover:text-blue-700">
            Reenviar código
          </Link>
          {" · "}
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

        {devCode ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
            <strong>Modo desarrollo:</strong> tu código es{" "}
            <span className="font-mono text-sm font-bold tracking-widest">{devCode}</span>
            {email ? (
              <>
                {" "}
                para <span className="font-semibold">{email}</span>
              </>
            ) : null}
            . Configura <code className="font-mono">SMTP_HOST</code> en el backend para enviarlo por
            correo real.
          </div>
        ) : null}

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

        <Field label="Código de verificación" required>
          <input
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            autoComplete="one-time-code"
            className={`${inputCls} text-center font-mono text-lg tracking-[0.3em]`}
          />
          <p className="mt-1 text-[11px] text-zinc-400">
            Enviamos un código de 6 dígitos a tu correo. Caduca en 15 minutos.
          </p>
        </Field>

        <Field label="Nueva contraseña" required>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            className={inputCls}
          />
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
          {loading ? "Restableciendo…" : "Restablecer contraseña"}
        </button>
      </form>
    </AuthShell>
  );
}

export default function RecoveryCodePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
          Cargando…
        </div>
      }
    >
      <RecoveryCodeForm />
    </Suspense>
  );
}
