"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell, Field, inputCls } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/api/client";

type ForgotResponse = {
  message: string;
  modoDesarrollo?: boolean;
  codigo?: string;
  aviso?: string;
};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    setLoading(true);
    try {
      const res = await api<ForgotResponse>("/auth/forgot-password", {
        method: "POST",
        body: { email: email.trim() },
      });

      if (res.codigo) {
        // Modo desarrollo sin SMTP: se muestra el código para poder probar
        toast.push("success", "Código generado (modo desarrollo).");
        router.push(
          `/recuperar/codigo?email=${encodeURIComponent(email.trim())}&code=${encodeURIComponent(res.codigo)}`,
        );
        return;
      }

      toast.push("success", res.message);
      router.push(`/recuperar/codigo?email=${encodeURIComponent(email.trim())}`);
    } catch (e2) {
      const msg = e2 instanceof ApiError ? e2.message : "No se pudo procesar la solicitud.";
      setError(msg);
      toast.push("error", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Recuperación de contraseña"
      subtitle="Ingresa tu correo y te enviaremos un código de verificación."
      footer={
        <>
          <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
            Volver a iniciar sesión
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

        <Field label="Correo electrónico" required>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            autoComplete="email"
            autoFocus
            className={inputCls}
          />
        </Field>

        <div className="rounded-lg bg-blue-50 px-3.5 py-3 text-xs leading-relaxed text-blue-800">
          Si el correo está registrado en MiniStock, recibirás un mensaje con un código de
          verificación de 6 dígitos. Caduca en 15 minutos.
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Enviando código…" : "Enviar código de verificación"}
        </button>
      </form>
    </AuthShell>
  );
}
