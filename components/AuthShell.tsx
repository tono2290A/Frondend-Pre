"use client";

import { type ReactNode } from "react";
import { IconPackage } from "@/components/Icons";

const inputCls =
  "w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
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
          <h2 className="text-xl font-bold text-zinc-900">{title}</h2>
          <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
          <div className="mt-5">{children}</div>
        </div>

        {footer ? (
          <div className="mt-5 text-center text-sm text-zinc-600">{footer}</div>
        ) : null}

        <p className="mt-6 text-center text-xs text-zinc-400">
          MiniStock v1.0 · Control de Inventario
        </p>
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-zinc-700">
        {label} {required ? <span className="text-red-500">*</span> : null}
      </span>
      {children}
    </label>
  );
}

export { inputCls };
