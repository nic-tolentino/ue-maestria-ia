"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Link2Off,
  MessageSquare,
  PlayCircle,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { getModule, MODULE_COLORS } from "@/data/modules";
import { getSessionSummary } from "@/data/session-summaries";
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
  SessionSummary,
  SessionSummaryPoint,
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

/**
 * Lightweight, XSS-safe inline markdown renderer supporting:
 * `inline code`, **bold**, and *italic*.
 */
function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md border border-slate-200/80 bg-slate-100 px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {renderInlineMarkdown(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {renderInlineMarkdown(part.slice(1, -1))}
        </em>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function normalizePoint(item: string | SessionSummaryPoint): SessionSummaryPoint {
  return typeof item === "string" ? { text: item } : item;
}

function SessionSummaryPanel({
  summary,
  streamFilter,
  locale,
}: {
  summary: SessionSummary;
  streamFilter: StreamFilter;
  locale: Locale;
}) {
  const t = getTranslations(locale);

  return (
    <div className="space-y-5">
      {/* Header & M12 Provenance */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/80">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-bold text-slate-900">
                {t.summarySectionTitle}
              </h4>
              <StreamBadge stream={summary.stream} locale={locale} size="sm" />
            </div>
            <p className="text-xs text-slate-500">{t.summaryM12Origin}</p>
          </div>
        </div>
      </div>

      {/* Gentle caveat if student is filtering to M11 */}
      {streamFilter === "M11" && (
        <div className="flex items-start gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-indigo-900">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
          <span>{t.summaryM11Notice}</span>
        </div>
      )}

      {/* Executive One-Liner Callout */}
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/80 via-white to-slate-50/60 p-4 shadow-2xs">
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-800">
          <Sparkles className="h-3.5 w-3.5 text-teal-600" />
          <span>{t.summaryOneLinerLabel}</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-800">
          {renderInlineMarkdown(summary.oneLiner)}
        </p>
      </div>

      {/* Key Topics */}
      <div className="space-y-3">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {t.summaryKeyPointsTitle}
        </h5>

        <div className="space-y-3">
          {summary.topics.map((topic, tIdx) => (
            <section
              key={topic.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-600">
                  {tIdx + 1}
                </span>
                <h6 className="text-sm font-bold text-slate-900">
                  {topic.title}
                </h6>
                {topic.tag && (
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                    {topic.tag}
                  </span>
                )}
              </div>

              <ul className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-slate-700">
                {topic.points.map((rawPoint, pIdx) => {
                  const point = normalizePoint(rawPoint);
                  return (
                    <li key={pIdx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                      <div className="min-w-0 flex-1">
                        <span>{renderInlineMarkdown(point.text)}</span>
                        {point.subpoints && point.subpoints.length > 0 && (
                          <ul className="mt-1.5 space-y-1.5 border-l-2 border-slate-200 pl-3 text-[12.5px] text-slate-600">
                            {point.subpoints.map((sub, sIdx) => (
                              <li key={sIdx}>
                                {renderInlineMarkdown(sub)}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      {summary.nextSteps.length > 0 && (
        <div className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
            <ArrowRight className="h-3.5 w-3.5 text-amber-700" />
            <span>{summary.nextStepsTitle || t.summaryNextStepsTitle}</span>
          </div>
          <ul className="space-y-1.5 text-[13px] leading-relaxed text-amber-950/90">
            {summary.nextSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{renderInlineMarkdown(step)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Canvas Materials */}
      {summary.resources.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <BookOpen className="h-3.5 w-3.5 text-red-600" />
              <span>{t.summaryResourcesTitle}</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400">
              {t.summaryCanvasLoginHint}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {summary.resources.map((res) => (
              <a
                key={res.url + res.label}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs transition hover:border-red-200 hover:bg-red-50/40 hover:text-red-900"
              >
                <span className="line-clamp-2 leading-snug">{res.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-red-600" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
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
  const summary = getSessionSummary(session.id);

  // Mobile tab switch when a summary is available so reading vs. links/comments stays effortless
  const [mobileTab, setMobileTab] = useState<"summary" | "details">("summary");

  useEffect(() => {
    setMobileTab("summary");
  }, [session.id]);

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
  const visibleCommentCount = comments.filter((c) => c.reportCount < 3).length;

  // Put the student's chosen stream first, while still showing both M11 and M12 link cards
  const orderedStreams: Stream[] =
    streamFilter === "M12" ? ["M12", "M11"] : ["M11", "M12"];

  const streamLinksBlock = (
    <div
      className={`grid grid-cols-1 gap-3 ${
        summary ? "sm:grid-cols-2 lg:grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-1"
      }`}
    >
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
        className={`flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl sm:rounded-2xl sm:border sm:border-slate-200 ${
          summary
            ? "sm:h-[92vh] sm:max-w-6xl"
            : "sm:h-auto sm:max-h-[90vh] sm:max-w-4xl"
        }`}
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
                {summary && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                    <FileText className="h-3 w-3" />
                    <span>
                      {t.summaryBadgeShort} {summary.stream}
                    </span>
                  </span>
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

          {/* Mobile Tab Switcher when Summary exists */}
          {summary && (
            <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileTab("summary")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mobileTab === "summary"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="h-3.5 w-3.5 text-teal-600" />
                <span>
                  {t.summaryTabSummary} {summary.stream}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("details")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mobileTab === "details"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5 text-slate-500" />
                <span>{t.summaryTabDetails}</span>
                {visibleCommentCount > 0 && (
                  <span className="rounded-full bg-slate-900 px-1.5 py-0.2 text-[10px] font-bold text-white">
                    {visibleCommentCount}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Overlay Body */}
        {summary ? (
          <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/40">
            <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
              {/* Main Column: M12 Class Summary */}
              <div
                className={`space-y-5 lg:col-span-7 xl:col-span-8 ${
                  mobileTab === "details" ? "hidden lg:block" : ""
                }`}
              >
                <SessionSummaryPanel
                  summary={summary}
                  streamFilter={streamFilter}
                  locale={locale}
                />
                {notesBlock}
              </div>

              {/* Right Rail: Join / Recording Cards + Comments */}
              <div
                className={`space-y-5 lg:col-span-5 xl:col-span-4 ${
                  mobileTab === "summary" ? "hidden lg:block" : ""
                }`}
              >
                {streamLinksBlock}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  {commentsBlock}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/40">
            <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
              {/* Left Column: Stream Links + Notes */}
              <div className="space-y-4 lg:col-span-5">
                {streamLinksBlock}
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
        )}
      </div>
    </div>
  );
}
