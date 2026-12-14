"use client";

import { useEffect } from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Info,
  Link2Off,
  PlayCircle,
  User,
  X,
} from "lucide-react";
import { getModule, MODULE_COLORS } from "@/data/modules";
import { getTranslations } from "@/lib/i18n";
import {
  formatDateHeading,
  formatLocalTimeRange,
  isDifferentFromMadridTz,
  resolveMeetingLink,
  resolveRecordings,
} from "@/lib/schedule";
import type {
  ClassSession,
  Locale,
  SessionComment,
  Stream,
  StreamFilter,
} from "@/types/calendar";
import { CommentThread } from "./CommentThread";
import { StreamBadge } from "./StreamBadge";

interface SessionDrawerProps {
  session: ClassSession;
  comments: SessionComment[];
  streamFilter: StreamFilter;
  locale: Locale;
  adminSecret?: string | null;
  onClose: () => void;
  onOpenUnit?: (moduleId: string) => void;
  onCommentCreated: (comment: SessionComment) => void;
  onCommentUpdated: (comment: SessionComment) => void;
  onCommentDeleted?: (commentId: string) => void;
}

export function SessionDrawer({
  session,
  comments,
  streamFilter,
  locale,
  adminSecret,
  onClose,
  onOpenUnit,
  onCommentCreated,
  onCommentUpdated,
  onCommentDeleted,
}: SessionDrawerProps) {
  const t = getTranslations(locale);
  const mod = getModule(session.moduleId);
  const colors = MODULE_COLORS[mod.color];
  const showLocalTz = isDifferentFromMadridTz();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const title =
    locale === "en"
      ? session.titleEn || session.title || mod.nameEn || mod.name
      : session.title || mod.name;

  const moduleDescription =
    locale === "en" ? mod.descriptionEn : mod.descriptionEs;
  const sessionNotes = locale === "en" ? session.notesEn : session.notesEs;

  // Put the student's chosen stream first, while still showing both M11 and M12 link cards
  const orderedStreams: Stream[] =
    streamFilter === "M12" ? ["M12", "M11"] : ["M11", "M12"];

  const streamLinksBlock = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
      {orderedStreams.map((stream) => {
        const link = resolveMeetingLink(session, stream, comments);
        const recordings = resolveRecordings(session, stream, comments);
        const isPreferred = streamFilter === stream;
        const professor = mod.professors?.[stream];

        return (
          <div
            key={stream}
            className={`rounded-2xl border p-4 ${
              isPreferred
                ? stream === "M11"
                  ? "border-indigo-300 bg-indigo-50/40 ring-1 ring-indigo-200"
                  : "border-teal-300 bg-teal-50/40 ring-1 ring-teal-200"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <StreamBadge stream={stream} locale={locale} size="sm" />
              {professor && (
                <span className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-slate-600">
                  <User className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate">{professor}</span>
                </span>
              )}
            </div>

            {link ? (
              <div className="mt-2.5">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition ${
                    stream === "M11"
                      ? "bg-indigo-600 hover:bg-indigo-700"
                      : "bg-teal-600 hover:bg-teal-700"
                  }`}
                >
                  <span>
                    {t.heroJoinTeams} ({stream})
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {link.source === "session" && t.linkSourceSession}
                  {link.source === "recurring" && t.linkSourceRecurring}
                  {link.source === "student" &&
                    `${t.linkSourceStudent} ${link.sharedBy}`}
                </p>
              </div>
            ) : (
              <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                <Link2Off className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{t.heroLinkPending}</span>
              </div>
            )}

            {recordings.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {recordings.map((rec, idx) => {
                  const partLabel =
                    locale === "en"
                      ? rec.labelEn || rec.labelEs
                      : rec.labelEs || rec.labelEn;
                  return (
                    <div key={`${stream}-rec-${idx}`}>
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
                      >
                        <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {t.watchRecording}
                          {partLabel ? ` · ${partLabel}` : ""} ({stream})
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                      {rec.source === "student" && rec.sharedBy && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          {t.linkSourceStudent} {rec.sharedBy}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const notesBlock =
    moduleDescription || sessionNotes ? (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600">
        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-800">
          <Info className="h-3.5 w-3.5 text-slate-400" />
          <span>{sessionNotes ? t.sessionNotes : t.moduleNotes}</span>
        </div>
        {sessionNotes && <p className="text-slate-700">{sessionNotes}</p>}
        {moduleDescription && (
          <p className={sessionNotes ? "mt-2 text-slate-500" : ""}>
            {moduleDescription}
          </p>
        )}
      </div>
    ) : null;

  const studyGuidesBlock =
    session.studyGuides && session.studyGuides.length > 0 ? (
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-950">
          <BookOpen className="h-3.5 w-3.5 text-amber-700" />
          <span>{t.studyGuidesTitle}</span>
        </div>
        <div className="space-y-2">
          {session.studyGuides.map((guide) => {
            const label =
              locale === "en" ? guide.labelEn || guide.labelEs : guide.labelEs;
            return (
              <a
                key={guide.url}
                href={guide.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-2xs transition hover:border-amber-300 hover:bg-amber-50/60"
              >
                <span className="truncate">
                  {label}
                  {guide.author && (
                    <span className="ml-1.5 font-normal text-slate-500">
                      ({t.studyGuideBy} {guide.author})
                    </span>
                  )}
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-700" />
              </a>
            );
          })}
        </div>
      </div>
    ) : null;

  const commentsBlock = (
    <CommentThread
      sessionId={session.id}
      comments={comments}
      preferredStream={streamFilter}
      locale={locale}
      adminSecret={adminSecret}
      onCommentCreated={onCommentCreated}
      onCommentUpdated={onCommentUpdated}
      onCommentDeleted={onCommentDeleted}
    />
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-0 backdrop-blur-xs sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[90vh] sm:max-w-4xl sm:rounded-2xl sm:border sm:border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Overlay Header */}
        <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {mod.id !== "tbd" && onOpenUnit ? (
                  <button
                    type="button"
                    onClick={() => onOpenUnit(mod.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition hover:opacity-80 ${colors.badge}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${colors.dot}`} />
                    {mod.code}
                  </button>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${colors.badge}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${colors.dot}`} />
                    {mod.code}
                  </span>
                )}
                {mod.canvasUrl && (
                  <a
                    href={mod.canvasUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    <span>Canvas</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
                {session.status === "cancelled" && (
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                    {t.statusCancelled}
                  </span>
                )}
              </div>

              <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
                {title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {locale === "en" && mod.nameEn ? mod.nameEn : mod.name}
              </p>

              {/* Inline Date & Time Meta Strip */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {formatDateHeading(session.date, locale)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  <span>
                    {session.startTime}–{session.endTime}{" "}
                    <span className="text-xs text-slate-400">
                      ({t.heroMadridTime})
                    </span>
                  </span>
                </span>
                {showLocalTz && (
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                    {t.heroYourTime}: {formatLocalTimeRange(session)}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Overlay Body */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/40">
          <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
            {/* Left Column: Stream Links + Study Guides + Notes */}
            <div className="space-y-4 lg:col-span-5">
              {streamLinksBlock}
              {studyGuidesBlock}
              {notesBlock}
            </div>

            {/* Right Column: Comments */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                {commentsBlock}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
