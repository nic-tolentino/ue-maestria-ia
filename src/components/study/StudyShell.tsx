"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Brain,
  ChevronDown,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  Code2,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  Shuffle,
  Users,
} from "lucide-react";
import { MODULE_COLORS, MODULES } from "@/data/modules";
import { STUDY_COURSE_OUTLINES, STUDY_TOPICS } from "@/data/study";
import {
  buildDailyQueue,
  createEmptyStore,
  getSectionMetrics,
  getTopicMetrics,
  gradeStudyCard,
  loadStudyStore,
  recordTopicViewed,
  saveStudyStore,
  type MasteryStatus,
  type StudyGrade,
  type StudyProgressStore,
} from "@/lib/study-srs";
import {
  loadSyncConfig,
  performDeviceSync,
  type SyncConfig,
} from "@/lib/sync-client";
import type { StudyTopic } from "@/types/study";
import { FsrsInfoModal } from "./FsrsInfoModal";
import { StudyDashboard } from "./StudyDashboard";
import { SyncModal } from "./SyncModal";
import {
  TopicPracticeModal,
  type PracticeQueueItem,
} from "./TopicPracticePanel";
import { TopicVisual } from "./TopicVisuals";

interface StudyShellProps {
  initialTopicId?: string;
  initialSyncKey?: string;
}

type MainView = "dashboard" | "topic";

interface ActivePracticeSession {
  key: string;
  mode: "daily" | "topic";
  title: string;
  items: PracticeQueueItem[];
}

function scorePillClass(status: MasteryStatus): string {
  switch (status) {
    case "Dominado":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "Consolidando":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "Aprendiendo":
      return "border-amber-200 bg-amber-50 text-amber-900";
    default:
      return "border-slate-200 bg-slate-50 text-slate-500";
  }
}

export function StudyShell({
  initialTopicId,
  initialSyncKey,
}: StudyShellProps) {
  const initialTopic = STUDY_TOPICS.find((t) => t.id === initialTopicId);

  const [store, setStore] = useState<StudyProgressStore>(() =>
    createEmptyStore(),
  );
  const [syncConfig, setSyncConfig] = useState<SyncConfig | null>(null);
  const [showSyncModal, setShowSyncModal] = useState<boolean>(false);
  const [prefillSyncKey, setPrefillSyncKey] = useState<string | null>(
    initialSyncKey ?? null,
  );
  const [showFsrsInfo, setShowFsrsInfo] = useState<boolean>(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mainView, setMainView] = useState<MainView>(
    initialTopic ? "topic" : "dashboard",
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    initialTopic?.id ?? STUDY_TOPICS[0].id,
  );
  const [expandedCourses, setExpandedCourses] = useState<
    Record<string, boolean>
  >(() => ({ [initialTopic?.courseId ?? "ml"]: true }));
  const [practiceSession, setPracticeSession] =
    useState<ActivePracticeSession | null>(null);

  // Hydrate FSRS store + optional Sync config from localStorage on client mount
  useEffect(() => {
    const loaded = loadStudyStore();
    const effectiveStore = initialTopic
      ? recordTopicViewed(loaded, initialTopic.id)
      : loaded;
    if (initialTopic) saveStudyStore(effectiveStore);
    setStore(effectiveStore);

    const savedSync = loadSyncConfig();
    setSyncConfig(savedSync);

    // Handle ?sync=<key> pairing link: open Sync modal prefilled & clean URL
    if (initialSyncKey && initialSyncKey.trim().length > 0) {
      setPrefillSyncKey(initialSyncKey.trim());
      setShowSyncModal(true);
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete("sync");
        window.history.replaceState({}, "", url.toString());
      } catch {
        // ignore history errors
      }
      return;
    }

    // If sync is already enabled, silently pull & merge latest state on load
    if (savedSync && (savedSync.syncStudy || savedSync.syncGrades)) {
      performDeviceSync(savedSync, effectiveStore).then((res) => {
        if (res.ok) {
          setSyncConfig({
            ...savedSync,
            lastSyncedAt: res.updatedAt ?? savedSync.lastSyncedAt,
          });
          if (res.mergedStudy) {
            setStore(res.mergedStudy);
          }
        }
      });
    }
  }, [initialTopic, initialSyncKey]);

  const scheduleBackgroundSync = useCallback(
    (nextStore: StudyProgressStore) => {
      if (!syncConfig || !syncConfig.syncStudy) return;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        performDeviceSync(syncConfig, nextStore).then((res) => {
          if (res.ok) {
            setSyncConfig((cur) =>
              cur
                ? { ...cur, lastSyncedAt: res.updatedAt ?? cur.lastSyncedAt }
                : cur,
            );
          }
        });
      }, 1200);
    },
    [syncConfig],
  );

  const activeTopic: StudyTopic = useMemo(
    () => STUDY_TOPICS.find((t) => t.id === selectedTopicId) ?? STUDY_TOPICS[0],
    [selectedTopicId],
  );

  const activeModule = useMemo(
    () => MODULES.find((m) => m.id === activeTopic.courseId),
    [activeTopic.courseId],
  );

  const colors = activeModule
    ? MODULE_COLORS[activeModule.color]
    : MODULE_COLORS.indigo;

  const dailyQueue = useMemo(
    () => buildDailyQueue(STUDY_TOPICS, store),
    [store],
  );

  const activeTopicMetrics = useMemo(
    () => getTopicMetrics(activeTopic, store),
    [activeTopic, store],
  );

  const glossaryMetrics = useMemo(
    () => getSectionMetrics(activeTopic, "glosario", store),
    [activeTopic, store],
  );

  const handleGradeCard = useCallback(
    (cardId: string, grade: StudyGrade) => {
      setStore((prev) => {
        const next = gradeStudyCard(prev, cardId, grade);
        saveStudyStore(next);
        scheduleBackgroundSync(next);
        return next;
      });
    },
    [scheduleBackgroundSync],
  );

  const handleImportStore = useCallback(
    (next: StudyProgressStore) => {
      saveStudyStore(next);
      setStore(next);
      scheduleBackgroundSync(next);
    },
    [scheduleBackgroundSync],
  );

  const toggleCourse = (courseId: string) => {
    setExpandedCourses((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  const launchDailyPractice = useCallback(() => {
    const queue = buildDailyQueue(STUDY_TOPICS, store);
    if (queue.length === 0) return;
    setPracticeSession({
      key: `daily-${Date.now()}`,
      mode: "daily",
      title: "Práctica diaria · Repaso espaciado FSRS",
      items: queue,
    });
  }, [store]);

  const launchTopicPractice = useCallback(
    (topic: StudyTopic, sectionId?: string) => {
      const cards = sectionId
        ? topic.cards.filter((c) => c.sectionId === sectionId)
        : topic.cards;
      if (cards.length === 0) return;

      let title = `Tema ${topic.topicNumber} · ${topic.title}`;
      if (sectionId === "glosario") {
        title = `Glosario · Tema ${topic.topicNumber}`;
      } else if (sectionId) {
        const sec = topic.sections.find((s) => s.id === sectionId);
        if (sec) title = `Apartado ${sec.number} · ${sec.title}`;
      }

      setPracticeSession({
        key: `${topic.id}-${sectionId ?? "all"}-${Date.now()}`,
        mode: "topic",
        title,
        items: cards.map((card) => ({ topic, card })),
      });
    },
    [],
  );

  const handleOpenTopic = useCallback(
    (topic: StudyTopic, mode: "summary" | "practice" = "summary") => {
      setSelectedTopicId(topic.id);
      setMainView("topic");
      setExpandedCourses((prev) => ({ ...prev, [topic.courseId]: true }));
      setStore((prev) => {
        const next = recordTopicViewed(prev, topic.id);
        saveStudyStore(next);
        scheduleBackgroundSync(next);
        return next;
      });
      if (mode === "practice") {
        launchTopicPractice(topic);
      }
    },
    [launchTopicPractice, scheduleBackgroundSync],
  );

  const handleSelectCourseFromDashboard = useCallback(
    (courseId: string) => {
      setExpandedCourses((prev) => ({ ...prev, [courseId]: true }));
      const firstTopic = STUDY_TOPICS.find((t) => t.courseId === courseId);
      if (firstTopic) {
        handleOpenTopic(firstTopic, "summary");
      }
    },
    [handleOpenTopic],
  );

  const handleJumpToSection = useCallback(
    (topic: StudyTopic, sectionId: string) => {
      setPracticeSession(null);
      handleOpenTopic(topic, "summary");
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      });
    },
    [handleOpenTopic],
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portal</span>
            </Link>
            <button
              type="button"
              onClick={() => setMainView("dashboard")}
              className="flex items-center gap-2.5 text-left transition hover:opacity-85"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-sm font-bold leading-tight text-slate-900 sm:text-base">
                  Centro de Estudio · Máster en IA
                </h1>
                <p className="text-[11px] text-slate-500">
                  Asignatura → Unidad → Tema (PDF) · Español con términos clave
                  en inglés
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSyncModal(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                syncConfig
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              title="Sincronización anónima opcional entre dispositivos"
            >
              {syncConfig ? (
                <Cloud className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <CloudOff className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{syncConfig ? "Sincronizado" : "Sincronizar"}</span>
            </button>

            {dailyQueue.length > 0 && (
              <button
                type="button"
                onClick={launchDailyPractice}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-red-700"
              >
                <Brain className="h-3.5 w-3.5" />
                <span>Práctica diaria ({dailyQueue.length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <button
            type="button"
            onClick={() => setMainView("dashboard")}
            className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-xs font-bold shadow-xs transition ${
              mainView === "dashboard"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
            }`}
          >
            <span className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              <span>Inicio · Resumen y progreso</span>
            </span>
            {dailyQueue.length > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  mainView === "dashboard"
                    ? "bg-red-500 text-white"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {dailyQueue.length} hoy
              </span>
            )}
          </button>

          {/* Collapsible 1st Semester Courses */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              1º Semestre · Asignaturas
            </p>

            <div className="space-y-2">
              {STUDY_COURSE_OUTLINES.map((outline) => {
                const mod = MODULES.find((m) => m.id === outline.courseId);
                if (!mod) return null;
                const modColors = MODULE_COLORS[mod.color];
                const isExpanded = Boolean(expandedCourses[outline.courseId]);
                const courseTopics = STUDY_TOPICS.filter(
                  (t) => t.courseId === outline.courseId,
                );

                return (
                  <div
                    key={outline.courseId}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCourse(outline.courseId)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${modColors.dot}`}
                        />
                        <span className="truncate text-xs font-bold text-slate-900">
                          {mod.shortName}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          courseTopics.length > 0
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {courseTopics.length > 0
                          ? `${courseTopics.length} ${courseTopics.length === 1 ? "tema" : "temas"}`
                          : `${outline.units.length} uds`}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 p-2.5">
                        {outline.units.map((unit) => {
                          const unitTopics = courseTopics.filter(
                            (t) => t.unitNumber === unit.unitNumber,
                          );
                          const hasContent = unitTopics.length > 0;

                          return (
                            <div
                              key={unit.unitNumber}
                              className={`rounded-lg border p-2.5 ${
                                hasContent
                                  ? "border-slate-200 bg-white"
                                  : "border-dashed border-slate-200 bg-white/60"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-[11px] font-bold text-slate-800">
                                  U{unit.unitNumber} · {unit.title}
                                </p>
                                {!hasContent && (
                                  <span className="shrink-0 rounded-sm bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-500">
                                    Pendiente
                                  </span>
                                )}
                              </div>

                              {hasContent ? (
                                <div className="mt-2 space-y-1">
                                  {unitTopics.map((topic) => {
                                    const isActive =
                                      mainView === "topic" &&
                                      topic.id === activeTopic.id;
                                    const m = getTopicMetrics(topic, store);
                                    return (
                                      <button
                                        key={topic.id}
                                        type="button"
                                        onClick={() =>
                                          handleOpenTopic(topic, "summary")
                                        }
                                        className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                                          isActive
                                            ? "border-red-300 bg-red-50/70 font-semibold text-slate-950"
                                            : "border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100/70"
                                        }`}
                                      >
                                        <FileText
                                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                            isActive
                                              ? "text-red-600"
                                              : "text-slate-400"
                                          }`}
                                        />
                                        <div className="min-w-0 flex-1">
                                          <div className="leading-snug">
                                            Tema {topic.topicNumber} ·{" "}
                                            {topic.title}
                                          </div>
                                          <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] font-normal text-slate-500">
                                            <span>
                                              {topic.sections.length} apartados
                                              · {topic.cards.length} tarj.
                                            </span>
                                            {m.seenCount > 0 && (
                                              <span className="font-mono font-bold text-indigo-700">
                                                {m.masteryPct}%
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                  {unit.plannedTopics
                                    ? `${unit.plannedTopics} PDFs en Canvas`
                                    : "Por añadir"}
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
          </div>

          {/* Community / Classmate Resources */}
          <div className="rounded-2xl border border-amber-200/80 bg-white p-4 shadow-xs">
            <div className="mb-2 flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-600" />
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                Recursos compartidos por compañeros
              </h2>
            </div>
            <p className="mb-3 text-xs text-slate-500">
              Guías externas aportadas por el grupo para{" "}
              <strong className="text-slate-700">
                {activeModule?.shortName ?? "esta asignatura"}
              </strong>
              .
            </p>

            {activeModule?.studyGuides && activeModule.studyGuides.length > 0 ? (
              <div className="space-y-1.5">
                {activeModule.studyGuides.map((guide) => (
                  <a
                    key={guide.url}
                    href={guide.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/50 px-3 py-2 text-xs font-semibold text-slate-900 transition hover:border-amber-300 hover:bg-amber-50"
                  >
                    <span className="truncate">
                      {guide.labelEs}
                      {guide.author ? (
                        <span className="ml-1.5 font-normal text-slate-500">
                          · {guide.author}
                        </span>
                      ) : null}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                Aún no hay guías compartidas para esta asignatura.
              </p>
            )}
          </div>
        </aside>

        {/* Right Main Content */}
        <div className="lg:col-span-8">
          {mainView === "dashboard" ? (
            <StudyDashboard
              store={store}
              syncActive={Boolean(syncConfig)}
              onOpenSyncModal={() => setShowSyncModal(true)}
              onOpenFsrsInfo={() => setShowFsrsInfo(true)}
              onStartDailyReview={launchDailyPractice}
              onOpenTopic={handleOpenTopic}
              onJumpToSection={handleJumpToSection}
              onSelectCourse={handleSelectCourseFromDashboard}
              onImportStore={handleImportStore}
            />
          ) : (
            <article className="space-y-5">
              {/* Topic Hero Card */}
              <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold ${colors.badge}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${colors.dot}`}
                    />
                    {activeModule?.shortName ?? activeTopic.courseId}
                  </span>
                  <span className="text-slate-400">›</span>
                  <span className="font-medium text-slate-600">
                    {activeTopic.unitTitle}
                  </span>
                  <span className="text-slate-400">›</span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {activeTopic.sourcePdf}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                  Tema {activeTopic.topicNumber} · {activeTopic.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {activeTopic.subtitle}
                </p>

                {/* Live Mastery Progress Strip */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowFsrsInfo(true)}
                      className="inline-flex items-center gap-1.5 text-left font-semibold text-slate-700 transition hover:text-indigo-700"
                      title="Haz clic para ver cómo funciona FSRS y el porcentaje de dominio"
                    >
                      <span>
                        Dominio de este tema:{" "}
                        <strong className="font-mono text-slate-950">
                          {activeTopicMetrics.masteryPct} %
                        </strong>{" "}
                        <span className="text-slate-500">
                          ({activeTopicMetrics.status} ·{" "}
                          {activeTopicMetrics.seenCount}/
                          {activeTopicMetrics.totalCards} tarjetas vistas)
                        </span>
                      </span>
                      <HelpCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </button>
                    {activeTopicMetrics.dueCount > 0 && (
                      <span className="font-semibold text-red-600">
                        {activeTopicMetrics.dueCount} pendientes hoy
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${activeTopicMetrics.masteryPct}%` }}
                    />
                  </div>
                </div>

                {/* Action Bar (Full-screen Practice Launcher + Metadata) */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => launchTopicPractice(activeTopic)}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
                  >
                    <Brain className="h-4 w-4 text-indigo-300" />
                    <span>
                      Practicar todo el tema ({activeTopic.cards.length}{" "}
                      tarjetas)
                    </span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />~
                      {activeTopic.estimatedMinutes} min
                    </span>
                    {activeTopic.canvasUrl && (
                      <a
                        href={activeTopic.canvasUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <span>PDF en Canvas</span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-sm leading-relaxed text-slate-700">
                  {activeTopic.overview}
                </div>

                {/* Vertical Table of Contents with per-Apartado Mastery & Practice CTA */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Apartados de este tema · Cobertura y dominio
                  </p>
                  <ol className="divide-y divide-slate-100">
                    {activeTopic.sections.map((sec) => {
                      const secMetrics = getSectionMetrics(
                        activeTopic,
                        sec.id,
                        store,
                      );
                      return (
                        <li
                          key={sec.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-2"
                        >
                          <a
                            href={`#${sec.id}`}
                            className="group flex min-w-0 flex-1 items-baseline gap-2.5 text-xs font-medium text-slate-700 transition hover:text-red-700 sm:text-sm"
                          >
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-[11px] font-bold text-slate-700 group-hover:bg-red-50 group-hover:text-red-700">
                              {sec.number}
                            </span>
                            <span className="truncate">{sec.title}</span>
                          </a>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setShowFsrsInfo(true)}
                              className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition hover:opacity-80 ${scorePillClass(secMetrics.status)}`}
                              title="¿Qué significa este %? Haz clic para ver cómo funciona FSRS"
                            >
                              {secMetrics.masteryPct}% · {secMetrics.totalCards}{" "}
                              tarj.
                            </button>
                            {secMetrics.totalCards > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  launchTopicPractice(activeTopic, sec.id)
                                }
                                className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50"
                              >
                                Practicar
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}

                    {/* Glosario TOC Row */}
                    <li className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <a
                        href="#glosario"
                        className="group flex min-w-0 flex-1 items-center gap-2.5 text-xs font-medium text-slate-700 transition hover:text-red-700 sm:text-sm"
                      >
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-[10px] font-bold text-slate-600 group-hover:bg-red-50 group-hover:text-red-700">
                          AZ
                        </span>
                        <span>Glosario rápido · Emparejar términos</span>
                      </a>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowFsrsInfo(true)}
                          className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition hover:opacity-80 ${scorePillClass(glossaryMetrics.status)}`}
                          title="¿Qué significa este %? Haz clic para ver cómo funciona FSRS"
                        >
                          {glossaryMetrics.masteryPct}% ·{" "}
                          {glossaryMetrics.totalCards} bloques
                        </button>
                        {glossaryMetrics.totalCards > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              launchTopicPractice(activeTopic, "glosario")
                            }
                            className="rounded-lg border border-teal-200 bg-teal-50/70 px-2 py-0.5 text-[11px] font-semibold text-teal-800 transition hover:bg-teal-100"
                          >
                            Emparejar
                          </button>
                        )}
                      </div>
                    </li>
                  </ol>
                </div>
              </header>

              {/* Numbered Concept Sections */}
              {activeTopic.sections.map((section) => {
                const secMetrics = getSectionMetrics(
                  activeTopic,
                  section.id,
                  store,
                );
                return (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-baseline gap-2.5">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                          {section.number}
                        </span>
                        <h3 className="text-base font-bold text-slate-950 sm:text-lg">
                          {section.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowFsrsInfo(true)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold transition hover:opacity-80 ${scorePillClass(secMetrics.status)}`}
                        title="¿Qué significa este %? Haz clic para ver cómo funciona FSRS"
                      >
                        {secMetrics.masteryPct}% · {secMetrics.seenCount}/
                        {secMetrics.totalCards}
                      </button>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      {section.intuition}
                    </p>

                    {section.diagramId && (
                      <TopicVisual diagramId={section.diagramId} />
                    )}

                    {section.keyConcepts && section.keyConcepts.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {section.keyConcepts.map((kc) => (
                          <div
                            key={kc.term}
                            className={`rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 ${
                              kc.fullWidth ? "sm:col-span-2" : ""
                            }`}
                          >
                            <h4 className="text-xs font-bold text-slate-900 sm:text-sm">
                              {kc.term}
                            </h4>
                            {kc.detail && (
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                {kc.detail}
                              </p>
                            )}
                            {kc.bullets && kc.bullets.length > 0 && (
                              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                                {kc.bullets.map((b) => (
                                  <li key={b.label} className="flex gap-2">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                    <span>
                                      <strong className="text-slate-900">
                                        {b.label}:
                                      </strong>{" "}
                                      {b.text}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {section.formulas && section.formulas.length > 0 && (
                      <div className="mt-4 space-y-3">
                        {section.formulas.map((f) => (
                          <div
                            key={f.name}
                            className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100"
                          >
                            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              {f.name}
                            </div>

                            <div className="mt-2.5 space-y-2">
                              {f.lines.map((line) => (
                                <div
                                  key={`${line.label ?? ""}-${line.formula}`}
                                  className="flex flex-col gap-1 rounded-lg bg-slate-800/70 px-3 py-2 sm:flex-row sm:items-center sm:gap-3"
                                >
                                  {line.label && (
                                    <span className="w-36 shrink-0 text-[11px] font-bold text-slate-300">
                                      {line.label}
                                    </span>
                                  )}
                                  <code className="overflow-x-auto font-mono text-xs font-semibold text-emerald-300 sm:text-sm">
                                    {line.formula}
                                  </code>
                                </div>
                              ))}
                            </div>

                            <ul className="mt-3 space-y-1 text-xs text-slate-300">
                              {f.annotations.map((ann) => (
                                <li key={ann} className="flex gap-2">
                                  <span className="text-slate-500">•</span>
                                  <span>{ann}</span>
                                </li>
                              ))}
                            </ul>
                            {f.codeBridge && (
                              <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-800/90 px-3 py-2 font-mono text-[11px] text-sky-300">
                                <Code2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                                <span className="overflow-x-auto">
                                  {f.codeBridge}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {section.examTraps && section.examTraps.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {section.examTraps.map((trap) => (
                          <div
                            key={trap.title}
                            className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5"
                          >
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            <div>
                              <p className="text-xs font-bold text-amber-950">
                                Trampa de examen · {trap.title}
                              </p>
                              <p className="mt-0.5 text-xs leading-relaxed text-amber-900/90">
                                {trap.point}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Direct per-Apartado Practice Footer */}
                    {secMetrics.totalCards > 0 && (
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                        <span className="text-xs text-slate-500">
                          ¿Recién leído? Pon a prueba este apartado ahora
                          (FSRS).
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            launchTopicPractice(activeTopic, section.id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100"
                        >
                          <Brain className="h-3.5 w-3.5" />
                          <span>
                            Practicar apartado ({secMetrics.totalCards})
                          </span>
                        </button>
                      </div>
                    )}
                  </section>
                );
              })}

              {/* Glossary + FSRS Match Launcher */}
              <section
                id="glosario"
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-950">
                        Glosario rápido del tema
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowFsrsInfo(true)}
                        className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition hover:opacity-80 ${scorePillClass(glossaryMetrics.status)}`}
                        title="¿Qué significa este %? Haz clic para ver cómo funciona FSRS"
                      >
                        {glossaryMetrics.masteryPct}% ·{" "}
                        {glossaryMetrics.seenCount}/{glossaryMetrics.totalCards}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Términos clave en español (inglés) junto con su idea
                      principal.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {glossaryMetrics.totalCards > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          launchTopicPractice(activeTopic, "glosario")
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 transition hover:bg-teal-100"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        <span>
                          Emparejar glosario ({glossaryMetrics.totalCards})
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => launchTopicPractice(activeTopic)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                    >
                      <Brain className="h-3.5 w-3.5" />
                      <span>Practicar tema ({activeTopic.cards.length}) →</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                        <th className="py-2 pr-3 font-bold">
                          Término (ES / EN)
                        </th>
                        <th className="py-2 font-bold">
                          Idea clave / descripción
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeTopic.glossary.map((g) => (
                        <tr key={g.es}>
                          <td className="py-2 pr-4 font-semibold text-slate-900">
                            {g.es}{" "}
                            <span className="font-mono font-normal text-slate-500">
                              ({g.en})
                            </span>
                          </td>
                          <td className="py-2 text-slate-600">
                            {g.note ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </article>
          )}
        </div>
      </main>

      {/* Full-Screen Focus Practice Modal */}
      {practiceSession && (
        <TopicPracticeModal
          key={practiceSession.key}
          items={practiceSession.items}
          store={store}
          mode={practiceSession.mode}
          title={practiceSession.title}
          onGradeCard={handleGradeCard}
          onJumpToSection={handleJumpToSection}
          onClose={() => setPracticeSession(null)}
        />
      )}

      {/* FSRS Explainer Dialog */}
      {showFsrsInfo && (
        <FsrsInfoModal onClose={() => setShowFsrsInfo(false)} />
      )}

      {/* Optional Anonymous Sync Modal */}
      {showSyncModal && (
        <SyncModal
          config={syncConfig}
          prefillKey={prefillSyncKey}
          studyStore={store}
          onConfigChange={(next) => {
            setSyncConfig(next);
            if (!next) setPrefillSyncKey(null);
          }}
          onStudySynced={(merged) => setStore(merged)}
          onClose={() => {
            setShowSyncModal(false);
            setPrefillSyncKey(null);
          }}
        />
      )}
    </div>
  );
}
