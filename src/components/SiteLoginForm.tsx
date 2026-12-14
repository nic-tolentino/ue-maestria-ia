"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  GraduationCap,
  Languages,
  Lock,
} from "lucide-react";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/types/calendar";

const LOCALE_STORAGE_KEY = "ue-ai-locale";

interface SiteLoginFormProps {
  nextPath: string;
  isConfigured: boolean;
  isDevFallback: boolean;
}

export function SiteLoginForm({
  nextPath,
  isConfigured,
  isDevFallback,
}: SiteLoginFormProps) {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>("es");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "es" || saved === "en") {
        setLocale(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleLocale() {
    const next: Locale = locale === "es" ? "en" : "es";
    setLocale(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }

  const t = getTranslations(locale);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password.trim() || submitting || !isConfigured) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        if (res.status === 429) {
          setError(t.siteGateTooManyAttempts);
        } else if (res.status === 503) {
          setError(t.siteGateNotConfigured);
        } else {
          setError(t.siteGateInvalidPassword);
        }
        return;
      }

      router.replace(nextPath || "/");
      router.refresh();
    } catch {
      setError(t.siteGateNetworkError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-4 flex items-center justify-end">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <Languages className="h-3.5 w-3.5 text-slate-500" />
            <span>{locale === "es" ? "EN" : "ES"}</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                {t.appTitle}
              </h1>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-red-600" />
              <h2 className="text-sm font-bold text-slate-900">
                {t.siteGateTitle}
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {t.siteGateSubtitle}
            </p>
          </div>

          {!isConfigured && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{t.siteGateNotConfigured}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="site-password"
                className="block text-xs font-semibold text-slate-700"
              >
                {t.siteGatePasswordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="site-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.siteGatePasswordPlaceholder}
                  disabled={!isConfigured || submitting}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:bg-white focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!isConfigured || submitting || !password.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              <span>
                {submitting ? t.siteGateSubmitting : t.siteGateSubmit}
              </span>
            </button>
          </form>

          {isDevFallback && (
            <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
              {t.siteGateDevHint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
