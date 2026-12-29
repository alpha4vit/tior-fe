"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) {
      router.refresh();
      return;
    }
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setError(data.error ?? "Не удалось войти");
  };

  return (
    <div
      className="flex min-h-[100svh] items-center justify-center bg-[#111113] px-4 text-white"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE }}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1A1A1D] p-6 sm:p-8"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E07A22]/40 bg-[#E07A22]/10 text-[#E07A22]">
          <Lock size={20} strokeWidth={1.5} aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold tracking-tight">Админ-панель TIOR</h1>
        <p className="mt-1 text-sm leading-relaxed text-white/50">
          Введите пароль, чтобы управлять каталогом и коллекциями заборов.
        </p>

        <label className="mt-6 block font-mono text-[10px] uppercase tracking-wider text-white/45">
          Пароль
        </label>
        <div className="relative mt-1.5">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
            autoComplete="current-password"
            className="w-full rounded-lg border border-white/10 bg-[#111113] py-2.5 pl-3 pr-11 text-base text-white placeholder:text-white/25 focus:border-[#E07A22] focus:outline-none sm:text-sm"
            placeholder="••••••••"
          />
          <div className="absolute inset-y-0 right-1 flex items-center">
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              onMouseDown={(event) => event.preventDefault()}
              aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
              aria-pressed={showPassword}
              className="flex h-9 w-9 touch-manipulation select-none items-center justify-center rounded-md text-white/40 transition-colors hover:text-white/80 active:text-white/80"
            >
              {showPassword ? (
                <EyeOff size={15} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Eye size={15} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs text-red-400">
            {error}
          </p>
        )}

        <motion.button
          type="submit"
          disabled={loading || !password}
          whileTap={{ scale: 0.97 }}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E07A22] px-4 py-2.5 text-sm font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] disabled:opacity-50"
        >
          {loading ? "Проверка…" : "Войти"}
          {!loading && <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />}
        </motion.button>
      </motion.form>
    </div>
  );
}
