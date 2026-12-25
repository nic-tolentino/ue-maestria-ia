"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  KeyRound,
  Link2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteRemoteSyncProfile,
  generateFriendlySyncKey,
  isValidClientSyncKey,
  normalizeClientSyncKey,
  performDeviceSync,
  saveSyncConfig,
  type SyncConfig,
} from "@/lib/sync-client";
import type { StudyProgressStore } from "@/lib/study-srs";

interface SyncModalProps {
  config: SyncConfig | null;
  prefillKey?: string | null;
  studyStore: StudyProgressStore;
  onConfigChange: (next: SyncConfig | null) => void;
  onStudySynced: (merged: StudyProgressStore) => void;
  onClose: () => void;
}

export function SyncModal({
  config,
  prefillKey,
  studyStore,
  onConfigChange,
  onStudySynced,
  onClose,
}: SyncModalProps) {
  const [setupMode, setSetupMode] = useState<"create" | "link">(
    prefillKey ? "link" : "create",
  );
  const [draftKey, setDraftKey] = useState<string>(
    () => prefillKey ?? generateFriendlySyncKey(),
  );
  const [linkKeyInput, setLinkKeyInput] = useState<string>(prefillKey ?? "");
  const [syncStudy, setSyncStudy] = useState<boolean>(
    config ? config.syncStudy : true,
  );
  const [syncGrades, setSyncGrades] = useState<boolean>(
    config ? config.syncGrades : true,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const runSync = async (nextConfig: SyncConfig) => {
    setBusy(true);
    setError(null);
    setStatusMsg(null);
    const res = await performDeviceSync(nextConfig, studyStore);
    setBusy(false);

    if (!res.ok) {
      setError(res.error ?? "Error al sincronizar.");
      return;
    }

    const updated: SyncConfig = {
      ...nextConfig,
      syncKey: normalizeClientSyncKey(nextConfig.syncKey),
      lastSyncedAt: res.updatedAt ?? new Date().toISOString(),
    };
    onConfigChange(updated);
    if (res.mergedStudy) {
      onStudySynced(res.mergedStudy);
    }
    setStatusMsg(
      res.remoteExisted
        ? "Sincronizado y fusionado con tu copia en la nube."
        : "Sincronización activada y primera copia guardada.",
    );
  };

  const handleActivateNew = async () => {
    const candidate: SyncConfig = {
      syncKey: draftKey,
      syncStudy,
      syncGrades,
      lastSyncedAt: null,
    };
    await runSync(candidate);
  };

  const handleLinkExisting = async () => {
    const clean = normalizeClientSyncKey(linkKeyInput);
    if (!isValidClientSyncKey(clean)) {
      setError(
        "El código debe tener al menos 12 caracteres (letras, números o guiones).",
      );
      return;
    }
    const candidate: SyncConfig = {
      syncKey: clean,
      syncStudy,
      syncGrades,
      lastSyncedAt: null,
    };
    await runSync(candidate);
  };

  const handleToggleScope = async (
    field: "syncStudy" | "syncGrades",
    val: boolean,
  ) => {
    const nextStudy = field === "syncStudy" ? val : syncStudy;
    const nextGrades = field === "syncGrades" ? val : syncGrades;
    if (!nextStudy && !nextGrades) {
      setError("Debes dejar al menos una opción marcada (Estudio o Notas).");
      return;
    }
    setError(null);
    setSyncStudy(nextStudy);
    setSyncGrades(nextGrades);

    if (config) {
      const updated: SyncConfig = {
        ...config,
        syncStudy: nextStudy,
        syncGrades: nextGrades,
      };
      saveSyncConfig(updated);
      onConfigChange(updated);
      await runSync(updated);
    }
  };

  const handleCopy = async (kind: "code" | "link", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(kind);
      setTimeout(() => setCopiedType((c) => (c === kind ? null : c)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDisconnect = () => {
    saveSyncConfig(null);
    onConfigChange(null);
    setStatusMsg(
      "Dispositivo desconectado. Tus datos siguen guardados localmente aquí.",
    );
    setConfirmDelete(false);
  };

  const handleDeleteCloud = async () => {
    if (!config) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    setError(null);
    const res = await deleteRemoteSyncProfile(config.syncKey);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "No se pudo borrar la copia en la nube.");
      return;
    }
    saveSyncConfig(null);
    onConfigChange(null);
    setConfirmDelete(false);
    setStatusMsg(
      "Copia borrada de la nube. Tus datos locales en este navegador siguen intactos.",
    );
  };

  const pairingLink =
    typeof window !== "undefined" && config
      ? `${window.location.origin}/study?sync=${encodeURIComponent(config.syncKey)}`
      : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Sincronización anónima entre dispositivos"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                config
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {config ? (
                <Cloud className="h-5 w-5" />
              ) : (
                <CloudOff className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-950">
                Sincronización anónima (opcional)
              </h2>
              <p className="text-xs text-slate-500">
                Mantén tu progreso entre móvil y portátil sin perder datos de
                caché
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Privacy & How-it-works transparency card */}
        <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-xs leading-relaxed text-emerald-950">
          <div className="mb-1 flex items-center gap-1.5 font-bold">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>Cómo funciona y por qué es 100 % anónimo</span>
          </div>
          <ul className="space-y-1 text-emerald-900">
            <li>
              • <strong>Sin cuentas ni correos:</strong> no pedimos nombre,
              email ni contraseña.
            </li>
            <li>
              • <strong>Código secreto hasheado:</strong> el servidor solo
              guarda la huella <code>SHA-256</code> de tu código aleatorio; nadie
              puede asociarlo contigo.
            </li>
            <li>
              • <strong>Fusión segura:</strong> al sincronizar móvil y portátil
              se conserva siempre el repaso más reciente de cada tarjeta.
            </li>
          </ul>
        </div>

        {/* User chooses WHICH data to sync */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Elige qué datos quieres sincronizar
          </p>
          <div className="space-y-2 text-xs">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={syncStudy}
                disabled={busy}
                onChange={(e) => handleToggleScope("syncStudy", e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-sm accent-slate-900"
              />
              <span>
                <strong className="text-slate-900">
                  Progreso de estudio (FSRS)
                </strong>
                <span className="block text-slate-500">
                  Tarjetas repasadas, intervalos FSRS, racha y temas recientes.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={syncGrades}
                disabled={busy}
                onChange={(e) =>
                  handleToggleScope("syncGrades", e.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded-sm accent-slate-900"
              />
              <span>
                <strong className="text-slate-900">
                  Mis notas personales
                </strong>
                <span className="block text-slate-500">
                  Calificaciones guardadas en la pestaña Curso y Asignaturas.
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Active vs Setup Body */}
        {config ? (
          <div className="mt-4 space-y-3">
            {prefillKey &&
              normalizeClientSyncKey(prefillKey) !==
                normalizeClientSyncKey(config.syncKey) && (
                <div className="rounded-xl border border-indigo-300 bg-indigo-50 p-3.5 text-xs text-indigo-950">
                  <p className="font-bold">
                    Enlace de otro código detectado:{" "}
                    <code className="font-mono">{prefillKey}</code>
                  </p>
                  <p className="mt-1 text-indigo-900">
                    Este dispositivo usa actualmente{" "}
                    <code className="font-mono">{config.syncKey}</code>. Puedes
                    cambiar al código del enlace fusionando tus datos locales.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runSync({
                        syncKey: normalizeClientSyncKey(prefillKey),
                        syncStudy,
                        syncGrades,
                        lastSyncedAt: null,
                      })
                    }
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    <span>
                      {busy
                        ? "Cambiando y fusionando..."
                        : "Cambiar y fusionar con este código"}
                    </span>
                  </button>
                </div>
              )}

            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Tu código privado de sincronización
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  Activo
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-bold text-slate-900">
                <span className="truncate">{config.syncKey}</span>
                <button
                  type="button"
                  onClick={() => handleCopy("code", config.syncKey)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {copiedType === "code" ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2 text-[11px] text-slate-500">
                Guarda este código en tu gestor de contraseñas o copia el enlace
                para abrirlo en tu móvil y vincularlo en 1 toque.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy("link", pairingLink)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100"
                >
                  {copiedType === "link" ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>¡Enlace copiado!</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Copiar enlace para móvil</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runSync(config)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`}
                  />
                  <span>Sincronizar ahora</span>
                </button>
              </div>

              {config.lastSyncedAt && (
                <p className="mt-2.5 text-[11px] text-slate-400">
                  Última sincronización:{" "}
                  {new Date(config.lastSyncedAt).toLocaleString("es-ES", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}{" "}
                  ·{" "}
                  <strong className="font-mono text-slate-600">
                    {Object.keys(studyStore.cards).length} tarjetas
                  </strong>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={handleDisconnect}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Desconectar este dispositivo
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteCloud}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  confirmDelete
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "text-rose-700 hover:bg-rose-50"
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {confirmDelete
                    ? "Confirmar borrado en la nube"
                    : "Borrar copia en la nube"}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {/* Switch between Creating a new code vs Linking existing */}
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setSetupMode("create");
                  setError(null);
                }}
                className={`rounded-lg py-1.5 transition ${
                  setupMode === "create"
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Crear código nuevo
              </button>
              <button
                type="button"
                onClick={() => {
                  setSetupMode("link");
                  setError(null);
                }}
                className={`rounded-lg py-1.5 transition ${
                  setupMode === "link"
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Ya tengo un código
              </button>
            </div>

            {setupMode === "create" ? (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Código generado aleatoriamente:
                  </span>
                  <button
                    type="button"
                    onClick={() => setDraftKey(generateFriendlySyncKey())}
                    className="text-[11px] font-semibold text-indigo-700 hover:underline"
                  >
                    Generar otro
                  </button>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-bold text-slate-900">
                  <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate">{draftKey}</span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleActivateNew}
                  className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {busy
                    ? "Activando sincronización..."
                    : "Activar sincronización con este código"}
                </button>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Pega el código de tu otro dispositivo:
                  <input
                    type="text"
                    value={linkKeyInput}
                    onChange={(e) => setLinkKeyInput(e.target.value)}
                    placeholder="ej. sol-lince-4829-k7m2"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </label>
                <button
                  type="button"
                  disabled={busy || !linkKeyInput.trim()}
                  onClick={handleLinkExisting}
                  className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {busy
                    ? "Vinculando y fusionando..."
                    : "Vincular y fusionar datos"}
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
            {error}
          </p>
        )}
        {statusMsg && (
          <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  );
}
