"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  ChevronDown,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  Code2,
  Compass,
  ExternalLink,
  FileText,
  Flag,
  GraduationCap,
  HelpCircle,
  Home,
  Menu,
  Shuffle,
  Users,
  X,
} from "lucide-react";
import { MODULE_COLORS, MODULES } from "@/data/modules";
import {
  getStudyPacksForUnit,
  STUDY_COURSE_OUTLINES,
  STUDY_PACKS,
  STUDY_TOPICS,
} from "@/data/study";
import {
  buildDailyQueue,
  buildPretestDeck,
  buildRapidRevisionQuiz,
  buildSectionConceptDiagnostic,
  buildTemaConceptDiagnostic,
  buildUnitRapidRevisionQuiz,
  collectTopicDiagnosticPairs,
  createEmptyStore,
  getCardsMetrics,
  getCourseExamInfo,
  getSectionMetrics,
  getTopicMetrics,
  gradeStudyCard,
  loadCachedConceptRun,
  loadStudyStore,
  recordPretestExposure,
  recordTopicViewed,
  saveStudyStore,
  setPackUnlocked,
  type CachedConceptRun,
  type ConceptQuizQuestion,
  type GradeCardOptions,
  type MasteryStatus,
  type StudyGrade,
  type StudyProgressStore,
} from "@/lib/study-srs";
import {
  loadSyncConfig,
  performDeviceSync,
  type SyncConfig,
} from "@/lib/sync-client";
import type { CardStatsMap } from "@/lib/study-stats-store";
import type {
  StudyCard,
  StudyQuestionPack,
  StudyTopic,
} from "@/types/study";
import { ConceptQuizModal } from "./ConceptQuizModal";
import { FsrsInfoModal } from "./FsrsInfoModal";
import { ReportIssueModal, type ReportTarget } from "./ReportIssueModal";
import { StudyDashboard } from "./StudyDashboard";
import { StudyUnitView } from "./StudyUnitView";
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

type MainView = "dashboard" | "unit" | "topic";

interface ActivePracticeSession {
  key: string;
  mode: "daily" | "topic" | "pretest";
  title: string;
  items: PracticeQueueItem[];
}

interface ActiveConceptSession {
  key: string;
  topic?: StudyTopic;
  topics?: StudyTopic[];
  cacheKeyId: string;
  mode: "diagnostic" | "rapid-revision";
  scopeId: string; // "topic" | "unit" | sectionId
  title: string;
  questions: ConceptQuizQuestion[];
  initialCachedRun?: CachedConceptRun | null;
}

function scorePillClass(status: MasteryStatus): string {
  switch (status) {
    case "Sólido":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "En progreso":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "Inicial":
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
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [cardStats, setCardStats] = useState<CardStatsMap>({});
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAutoPullRef = useRef<number>(0);
  const pendingStoreRef = useRef<StudyProgressStore | null>(null);
  const storeRef = useRef<StudyProgressStore>(store);
  storeRef.current = store;

  const [mainView, setMainView] = useState<MainView>(
    initialTopic ? "topic" : "dashboard",
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    initialTopic?.id ?? STUDY_TOPICS[0].id,
  );
  const [selectedUnitRef, setSelectedUnitRef] = useState<{
    courseId: string;
    unitNumber: number;
  }>({
    courseId: initialTopic?.courseId ?? "ml",
    unitNumber: initialTopic?.unitNumber ?? 5,
  });
  // Single-open accordion for Apartados (only 1 open at once; null = all collapsed)
  const [openSectionId, setOpenSectionId] = useState<string | null>(
    (initialTopic ?? STUDY_TOPICS[0]).sections[0]?.id ?? null,
  );
  const [expandedCourses, setExpandedCourses] = useState<
    Record<string, boolean>
  >(() => ({ [initialTopic?.courseId ?? "ml"]: true }));
  const [practiceSession, setPracticeSession] =
    useState<ActivePracticeSession | null>(null);
  const [conceptSession, setConceptSession] =
    useState<ActiveConceptSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [conceptCacheTick, setConceptCacheTick] = useState(0);

  // Hydrate FSRS store + optional Sync config from localStorage on client mount
  useEffect(() => {
    setHydrated(true);
    const loaded = loadStudyStore();
    const effectiveStore = initialTopic
      ? recordTopicViewed(loaded, initialTopic.id)
      : loaded;
    if (initialTopic) saveStudyStore(effectiveStore);
    setStore(effectiveStore);

    const savedSync = loadSyncConfig();
    setSyncConfig(savedSync);

    // Fetch anonymous community difficulty stats in the background
    fetch("/api/study/card-stats", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stats?: CardStatsMap } | null) => {
        if (data?.stats && typeof data.stats === "object") {
          setCardStats(data.stats);
        }
      })
      .catch(() => {
        // non-blocking telemetry
      });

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

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileMenuOpen]);

  const scheduleBackgroundSync = useCallback(
    (nextStore: StudyProgressStore) => {
      if (!syncConfig || !syncConfig.syncStudy) return;
      pendingStoreRef.current = nextStore;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        const snapshot = pendingStoreRef.current ?? nextStore;
        pendingStoreRef.current = null;
        lastAutoPullRef.current = Date.now();
        performDeviceSync(syncConfig, snapshot).then((res) => {
          if (res.ok) {
            setSyncConfig((cur) =>
              cur
                ? { ...cur, lastSyncedAt: res.updatedAt ?? cur.lastSyncedAt }
                : cur,
            );
            if (res.mergedStudy) {
              setStore(res.mergedStudy);
            }
          }
        });
      }, 400);
    },
    [syncConfig],
  );

  // Auto-sync when returning to the tab (phone → laptop) & flush pending pushes when leaving
  useEffect(() => {
    if (!syncConfig || (!syncConfig.syncStudy && !syncConfig.syncGrades)) {
      return;
    }

    const pullLatestIfStale = () => {
      const nowMs = Date.now();
      if (nowMs - lastAutoPullRef.current < 10_000) return;
      lastAutoPullRef.current = nowMs;
      performDeviceSync(syncConfig, storeRef.current).then((res) => {
        if (res.ok) {
          setSyncConfig((cur) =>
            cur
              ? { ...cur, lastSyncedAt: res.updatedAt ?? cur.lastSyncedAt }
              : cur,
          );
          if (res.mergedStudy) {
            setStore(res.mergedStudy);
          }
        }
      });
    };

    const flushPending = () => {
      if (!pendingStoreRef.current) return;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const snapshot = pendingStoreRef.current;
      pendingStoreRef.current = null;
      lastAutoPullRef.current = Date.now();
      void performDeviceSync(syncConfig, snapshot);
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushPending();
      } else if (document.visibilityState === "visible") {
        pullLatestIfStale();
      }
    };

    window.addEventListener("focus", pullLatestIfStale);
    window.addEventListener("pagehide", flushPending);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("focus", pullLatestIfStale);
      window.removeEventListener("pagehide", flushPending);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [syncConfig]);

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
    () => buildDailyQueue(STUDY_TOPICS, store, new Date(), 20, STUDY_PACKS),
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
    (cardId: string, grade: StudyGrade, options?: GradeCardOptions) => {
      setStore((prev) => {
        const next = gradeStudyCard(prev, cardId, grade, new Date(), options);
        saveStudyStore(next);
        scheduleBackgroundSync(next);
        return next;
      });

      // Do NOT pollute community failure telemetry with lucky guesses ("Adiviné")
      if (options?.isGuess) return;

      // Optimistically update local community stats & persist anonymously
      setCardStats((prev) => {
        const cur = prev[cardId] ?? {
          wrong: 0,
          hard: 0,
          good: 0,
          easy: 0,
          total: 0,
        };
        return {
          ...prev,
          [cardId]: {
            wrong: cur.wrong + (grade === 1 ? 1 : 0),
            hard: cur.hard + (grade === 2 ? 1 : 0),
            good: cur.good + (grade === 3 ? 1 : 0),
            easy: cur.easy + (grade === 4 ? 1 : 0),
            total: cur.total + 1,
          },
        };
      });

      fetch("/api/study/card-stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId, grade }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { cardId?: string; stats?: CardStatsMap[string] } | null) => {
          if (data?.cardId && data.stats) {
            setCardStats((prev) => ({ ...prev, [data.cardId!]: data.stats! }));
          }
        })
        .catch(() => {
          // non-blocking telemetry
        });
    },
    [scheduleBackgroundSync],
  );

  const handleRecordPretestExposure = useCallback(
    (cardIds: string[]) => {
      setStore((prev) => {
        const next = recordPretestExposure(prev, cardIds);
        saveStudyStore(next);
        scheduleBackgroundSync(next);
        return next;
      });
    },
    [scheduleBackgroundSync],
  );

  const resolveTheoryTarget = useCallback((item: PracticeQueueItem) => {
    if (item.topic) return { topic: item.topic, sectionId: item.card.sectionId };
    if (!item.pack) return null;
    const matchTopic = STUDY_TOPICS.find(
      (t) =>
        t.courseId === item.pack!.courseId &&
        t.unitNumber === item.pack!.unitNumber &&
        t.sections.some((s) => s.id === item.card.sectionId),
    );
    return matchTopic
      ? { topic: matchTopic, sectionId: item.card.sectionId }
      : null;
  }, []);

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
    const queue = buildDailyQueue(
      STUDY_TOPICS,
      store,
      new Date(),
      20,
      STUDY_PACKS,
    );
    if (queue.length === 0) return;
    setMobileMenuOpen(false);
    setPracticeSession({
      key: `daily-${Date.now()}`,
      mode: "daily",
      title: "Práctica diaria · Repaso espaciado FSRS",
      items: queue,
    });
  }, [store]);

  const handleTogglePack = useCallback(
    (packId: string, unlocked: boolean) => {
      setStore((prev) => {
        const next = setPackUnlocked(prev, packId, unlocked);
        saveStudyStore(next);
        scheduleBackgroundSync(next);
        return next;
      });
    },
    [scheduleBackgroundSync],
  );

  const launchPackPractice = useCallback((pack: StudyQuestionPack) => {
    if (pack.cards.length === 0) return;
    setMobileMenuOpen(false);
    setPracticeSession({
      key: `pack-${pack.id}-${Date.now()}`,
      mode: "topic",
      title: pack.title,
      items: pack.cards.map((card) => ({ pack, card })),
    });
  }, []);

  const handleOpenUnit = useCallback((courseId: string, unitNumber: number) => {
    setSelectedUnitRef({ courseId, unitNumber });
    setMainView("unit");
    setMobileMenuOpen(false);
    setExpandedCourses((prev) => ({ ...prev, [courseId]: true }));
  }, []);

  const launchTopicPretest = useCallback((topic: StudyTopic) => {
    const conceptQuestions = buildTemaConceptDiagnostic(topic);
    if (conceptQuestions.length > 0) {
      setMobileMenuOpen(false);
      setConceptSession({
        key: `ctriage-${topic.id}-${Date.now()}`,
        topic,
        cacheKeyId: topic.id,
        mode: "diagnostic",
        scopeId: "topic",
        title: `Diagnóstico del tema · Tema ${topic.topicNumber}`,
        questions: conceptQuestions,
      });
      return;
    }
    const cards = buildPretestDeck(topic);
    if (cards.length === 0) return;
    setMobileMenuOpen(false);
    setPracticeSession({
      key: `pretest-${topic.id}-${Date.now()}`,
      mode: "pretest",
      title: `Diagnóstico del tema · Tema ${topic.topicNumber}`,
      items: cards.map((card) => ({ topic, card })),
    });
  }, []);

  const launchSectionDiagnostic = useCallback(
    (topic: StudyTopic, sectionId: string) => {
      const questions = buildSectionConceptDiagnostic(topic, sectionId);
      if (questions.length === 0) return;
      const sec = topic.sections.find((s) => s.id === sectionId);
      setMobileMenuOpen(false);
      setConceptSession({
        key: `cdiag-${topic.id}-${sectionId}-${Date.now()}`,
        topic,
        cacheKeyId: topic.id,
        mode: "diagnostic",
        scopeId: sectionId,
        title: sec
          ? `Diagnóstico · Apartado ${sec.number}`
          : `Diagnóstico · Tema ${topic.topicNumber}`,
        questions,
      });
    },
    [],
  );

  const launchRapidRevision = useCallback(
    (topic: StudyTopic, onlyTerms?: string[]) => {
      const questions = buildRapidRevisionQuiz(topic, onlyTerms);
      if (questions.length === 0) return;
      setMobileMenuOpen(false);
      setConceptSession({
        key: `crapid-${topic.id}-${Date.now()}`,
        topic,
        cacheKeyId: topic.id,
        mode: "rapid-revision",
        scopeId: "topic",
        title: onlyTerms
          ? `Repaso exprés · Solo fallados (${questions.length})`
          : `Repaso exprés de conceptos · Tema ${topic.topicNumber}`,
        questions,
      });
    },
    [],
  );

  const launchUnitRapidRevision = useCallback(
    (
      courseId: string,
      unitNumber: number,
      unitTopics: StudyTopic[],
      onlyTerms?: string[],
    ) => {
      const questions = buildUnitRapidRevisionQuiz(unitTopics, 10, onlyTerms);
      if (questions.length === 0) return;
      const cacheKeyId = `unit-${courseId}-u${unitNumber}`;
      setMobileMenuOpen(false);
      setConceptSession({
        key: `curapid-${cacheKeyId}-${Date.now()}`,
        topics: unitTopics,
        cacheKeyId,
        mode: "rapid-revision",
        scopeId: "unit",
        title: onlyTerms
          ? `Repaso exprés · Solo fallados (${questions.length})`
          : `Repaso exprés · Unidad ${unitNumber}`,
        questions,
      });
    },
    [],
  );

  const openCachedConceptSummary = useCallback(
    (topic: StudyTopic, cached: CachedConceptRun) => {
      setMobileMenuOpen(false);
      setConceptSession({
        key: `ccached-${topic.id}-${cached.mode}-${cached.scopeId}-${Date.now()}`,
        topic,
        cacheKeyId: topic.id,
        mode: cached.mode,
        scopeId: cached.scopeId,
        title: cached.title,
        questions: [],
        initialCachedRun: cached,
      });
    },
    [],
  );

  const openCachedUnitSummary = useCallback(
    (
      courseId: string,
      unitNumber: number,
      unitTopics: StudyTopic[],
      cached: CachedConceptRun,
    ) => {
      const cacheKeyId = `unit-${courseId}-u${unitNumber}`;
      setMobileMenuOpen(false);
      setConceptSession({
        key: `cucached-${cacheKeyId}-${Date.now()}`,
        topics: unitTopics,
        cacheKeyId,
        mode: cached.mode,
        scopeId: cached.scopeId,
        title: cached.title,
        questions: [],
        initialCachedRun: cached,
      });
    },
    [],
  );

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

  const launchHardestPractice = useCallback(
    (hardItems: Array<{ topic: StudyTopic; card: StudyCard }>) => {
      if (hardItems.length === 0) return;
      setMobileMenuOpen(false);
      setPracticeSession({
        key: `hardest-${Date.now()}`,
        mode: "daily",
        title: "Repaso de examen · Preguntas más exigentes",
        items: hardItems.map(({ topic, card }) => ({
          topic,
          card,
          reason: "weak" as const,
        })),
      });
    },
    [],
  );

  const handleOpenTopic = useCallback(
    (topic: StudyTopic, mode: "summary" | "practice" = "summary") => {
      setSelectedTopicId(topic.id);
      setMainView("topic");
      setMobileMenuOpen(false);
      setOpenSectionId(topic.sections[0]?.id ?? null);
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
      } else {
        setMobileMenuOpen(true);
      }
    },
    [handleOpenTopic],
  );

  const openAndScrollToSection = useCallback((sectionId: string) => {
    setOpenSectionId(sectionId);
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    });
  }, []);

  const handleJumpToSection = useCallback(
    (topic: StudyTopic, sectionId: string) => {
      setPracticeSession(null);
      setConceptSession(null);
      setSelectedTopicId(topic.id);
      setMainView("topic");
      setMobileMenuOpen(false);
      setExpandedCourses((prev) => ({ ...prev, [topic.courseId]: true }));
      openAndScrollToSection(sectionId);
    },
    [openAndScrollToSection],
  );

  const sidebarContent = (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setMainView("dashboard");
          setMobileMenuOpen(false);
        }}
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
            const courseExamDate = getCourseExamInfo(outline.courseId).examDate;
            const courseCards = courseTopics.flatMap((t) => t.cards);
            const courseMetrics = getCardsMetrics(
              courseCards,
              store,
              undefined,
              courseExamDate,
            );
            const countCompletedSections = (t: StudyTopic) =>
              t.sections.filter((sec) => {
                const sm = getSectionMetrics(t, sec.id, store);
                return sm.totalCards > 0 && sm.seenCount === sm.totalCards;
              }).length;
            const isTopicCompleted = (t: StudyTopic) =>
              t.sections.length > 0 &&
              countCompletedSections(t) === t.sections.length;
            const completedUnitsCount = outline.units.filter((u) => {
              const uTopics = courseTopics.filter(
                (t) => t.unitNumber === u.unitNumber,
              );
              return uTopics.length > 0 && uTopics.every(isTopicCompleted);
            }).length;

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
                  {courseTopics.length > 0 ? (
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${scorePillClass(courseMetrics.status)}`}
                      title={`Recuerdo estimado en examen: ${courseMetrics.examRecallPct}% · ${completedUnitsCount}/${outline.units.length} unidades completadas · ${courseMetrics.seenCount}/${courseMetrics.totalCards} tarjetas`}
                    >
                      {courseMetrics.examRecallPct}% ({completedUnitsCount}/
                      {outline.units.length} uds)
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                      {outline.units.length} uds
                    </span>
                  )}
                </button>

                {isExpanded && (
                  <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 p-2.5">
                    {outline.units.map((unit) => {
                      const unitTopics = courseTopics.filter(
                        (t) => t.unitNumber === unit.unitNumber,
                      );
                      const unitCards = unitTopics.flatMap((t) => t.cards);
                      const unitMetrics = getCardsMetrics(
                        unitCards,
                        store,
                        undefined,
                        courseExamDate,
                      );
                      const completedTopicsCount =
                        unitTopics.filter(isTopicCompleted).length;
                      const unitPacks = getStudyPacksForUnit(
                        outline.courseId,
                        unit.unitNumber,
                      );
                      const companionCount = (unit.resources ?? []).filter(
                        (r) => r.kind !== "pdf",
                      ).length;
                      const hasContent =
                        unitTopics.length > 0 ||
                        companionCount > 0 ||
                        unitPacks.length > 0;
                      const isActiveUnit =
                        mainView === "unit" &&
                        selectedUnitRef.courseId === outline.courseId &&
                        selectedUnitRef.unitNumber === unit.unitNumber;

                      return (
                        <div
                          key={unit.unitNumber}
                          className={`rounded-lg border p-2.5 transition ${
                            isActiveUnit
                              ? "border-red-300 bg-red-50/40"
                              : hasContent
                                ? "border-slate-200 bg-white"
                                : "border-dashed border-slate-200 bg-white/60"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenUnit(outline.courseId, unit.unitNumber)
                            }
                            className="flex w-full items-start justify-between gap-2 text-left transition hover:text-red-700"
                          >
                            <p className="min-w-0 flex-1 text-[11px] font-bold text-slate-800">
                              U{unit.unitNumber} · {unit.title}
                            </p>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                              {unitTopics.length > 0 ? (
                                <span
                                  className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-bold ${scorePillClass(unitMetrics.status)}`}
                                  title={`Recuerdo estimado en examen: ${unitMetrics.examRecallPct}% · ${completedTopicsCount}/${unitTopics.length} temas completados · ${unitMetrics.seenCount}/${unitMetrics.totalCards} tarjetas`}
                                >
                                  {unitMetrics.examRecallPct}% (
                                  {completedTopicsCount}/{unitTopics.length}{" "}
                                  {unitTopics.length === 1 ? "tema" : "temas"})
                                </span>
                              ) : companionCount > 0 ? (
                                <span className="rounded-sm bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-900">
                                  Guía comp.
                                </span>
                              ) : !hasContent ? (
                                <span className="rounded-sm bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-500">
                                  Pendiente
                                </span>
                              ) : null}
                              {unitPacks.length > 0 && (
                                <span className="rounded-sm bg-violet-100 px-1.5 py-0.5 text-[9px] font-bold text-violet-900">
                                  +{unitPacks.length}{" "}
                                  {unitPacks.length === 1 ? "pack" : "packs"}
                                </span>
                              )}
                            </div>
                          </button>

                          {unitTopics.length > 0 ? (
                            <div className="mt-2 space-y-1">
                              {unitTopics.map((topic) => {
                                const isActive =
                                  mainView === "topic" &&
                                  topic.id === activeTopic.id;
                                const m = getTopicMetrics(topic, store);
                                const completedSecs =
                                  countCompletedSections(topic);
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
                                        Tema {topic.topicNumber} · {topic.title}
                                      </div>
                                      <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] font-normal text-slate-500">
                                        <span>
                                          {topic.sections.length} apartados ·{" "}
                                          {topic.cards.length} tarj.
                                        </span>
                                        <span
                                          className={`shrink-0 font-mono font-bold ${
                                            m.seenCount > 0
                                              ? "text-indigo-700"
                                              : "text-slate-400"
                                          }`}
                                          title={`Recuerdo estimado en examen: ${m.examRecallPct}% · ${completedSecs}/${topic.sections.length} apartados completados · ${m.seenCount}/${m.totalCards} tarjetas`}
                                        >
                                          {m.examRecallPct}% ({completedSecs}/
                                          {topic.sections.length})
                                        </span>
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          ) : companionCount > 0 ? (
                            <p className="mt-1 text-[10px] text-amber-800/90">
                              Guía de compañero + {unit.plannedTopics ?? 0} PDFs
                              · Toca para abrir
                            </p>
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
            Recursos compartidos
          </h2>
        </div>
        <p className="mb-3 text-xs text-slate-500">
          Guías externas aportadas por compañeros para{" "}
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
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {/* Mobile Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 lg:hidden"
              aria-label="Abrir menú de asignaturas y temas"
            >
              <Menu className="h-4 w-4" />
              <span className="hidden xs:inline">Temario</span>
            </button>

            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:gap-1.5 sm:px-2.5"
              title="Volver al Portal"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portal</span>
            </Link>

            <button
              type="button"
              onClick={() => setMainView("dashboard")}
              className="flex min-w-0 items-center gap-2 text-left transition hover:opacity-85"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold leading-tight text-slate-900 sm:text-base">
                  <span className="sm:hidden">Estudio · IA</span>
                  <span className="hidden sm:inline">
                    Centro de Estudio · Máster en IA
                  </span>
                </h1>
                <p className="hidden text-[11px] text-slate-500 sm:block">
                  Asignatura → Unidad → Tema (PDF) · Español con términos clave
                  en inglés
                </p>
              </div>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowSyncModal(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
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
              <span className="hidden sm:inline">
                {syncConfig ? "Sincronizado" : "Sincronizar"}
              </span>
            </button>

            {dailyQueue.length > 0 && (
              <button
                type="button"
                onClick={launchDailyPractice}
                title="Repaso diario FSRS (solo tarjetas que ya estudiaste y tocan hoy)"
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-red-700 sm:px-3"
              >
                <Brain className="h-3.5 w-3.5" />
                <span className="sm:hidden">Hoy ({dailyQueue.length})</span>
                <span className="hidden sm:inline">
                  Práctica diaria ({dailyQueue.length})
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer for Courses & Units */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de asignaturas y temas"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-[86vw] max-w-sm flex-col bg-slate-50 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-red-600" />
                <span className="text-sm font-bold text-slate-900">
                  Temario y progreso
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Cerrar menú"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{sidebarContent}</div>
          </div>
        </div>
      )}

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6 lg:grid-cols-12">
        {/* Desktop Sidebar (hidden on mobile; lives in drawer instead) */}
        <aside className="hidden lg:col-span-4 lg:block">{sidebarContent}</aside>

        {/* Right Main Content */}
        <div className="min-w-0 lg:col-span-8">
          {mainView === "dashboard" ? (
            <StudyDashboard
              store={store}
              cardStats={cardStats}
              syncActive={Boolean(syncConfig)}
              onOpenSyncModal={() => setShowSyncModal(true)}
              onOpenFsrsInfo={() => setShowFsrsInfo(true)}
              onStartDailyReview={launchDailyPractice}
              onStartHardestCards={launchHardestPractice}
              onOpenTopic={handleOpenTopic}
              onJumpToSection={handleJumpToSection}
              onSelectCourse={handleSelectCourseFromDashboard}
              onImportStore={handleImportStore}
            />
          ) : mainView === "unit" ? (
            (() => {
              const outline = STUDY_COURSE_OUTLINES.find(
                (o) => o.courseId === selectedUnitRef.courseId,
              );
              const unitObj = outline?.units.find(
                (u) => u.unitNumber === selectedUnitRef.unitNumber,
              );
              if (!unitObj) return null;
              const unitTopics = STUDY_TOPICS.filter(
                (t) =>
                  t.courseId === selectedUnitRef.courseId &&
                  t.unitNumber === selectedUnitRef.unitNumber,
              );
              const unitPacks = getStudyPacksForUnit(
                selectedUnitRef.courseId,
                selectedUnitRef.unitNumber,
              );
              void conceptCacheTick;
              const unitCacheKey = `unit-${selectedUnitRef.courseId}-u${selectedUnitRef.unitNumber}`;
              const cachedUnitRev = hydrated
                ? loadCachedConceptRun(unitCacheKey, "rapid-revision", "unit")
                : null;
              return (
                <StudyUnitView
                  courseId={selectedUnitRef.courseId}
                  unit={unitObj}
                  topics={unitTopics}
                  packs={unitPacks}
                  store={store}
                  cachedUnitRevision={cachedUnitRev}
                  onStartUnitRapidRevision={() =>
                    launchUnitRapidRevision(
                      selectedUnitRef.courseId,
                      selectedUnitRef.unitNumber,
                      unitTopics,
                    )
                  }
                  onOpenCachedUnitSummary={(cached) =>
                    openCachedUnitSummary(
                      selectedUnitRef.courseId,
                      selectedUnitRef.unitNumber,
                      unitTopics,
                      cached,
                    )
                  }
                  onOpenTopic={handleOpenTopic}
                  onTogglePack={handleTogglePack}
                  onPracticePack={launchPackPractice}
                  onOpenFsrsInfo={() => setShowFsrsInfo(true)}
                />
              );
            })()
          ) : (
            <article className="space-y-4 sm:space-y-5">
              {/* Topic Hero Card */}
              <header className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:gap-2 sm:text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold ${colors.badge}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${colors.dot}`}
                    />
                    {activeModule?.shortName ?? activeTopic.courseId}
                  </span>
                  <span className="text-slate-400">›</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenUnit(
                        activeTopic.courseId,
                        activeTopic.unitNumber,
                      )
                    }
                    className="font-medium text-slate-600 underline decoration-slate-300 underline-offset-2 transition hover:text-red-700"
                    title="Ver hub de la unidad (recursos y packs opcionales)"
                  >
                    {activeTopic.unitTitle}
                  </button>
                  <span className="hidden text-slate-400 sm:inline">›</span>
                  <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
                    {activeTopic.sourcePdf}
                  </span>
                </div>

                <h2 className="mt-2.5 text-lg font-bold tracking-tight text-slate-950 sm:mt-3 sm:text-2xl">
                  Tema {activeTopic.topicNumber} · {activeTopic.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {activeTopic.subtitle}
                </p>

                {/* Live Mastery Progress Strip */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 sm:px-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowFsrsInfo(true)}
                      className="inline-flex items-center gap-1.5 text-left font-semibold text-slate-700 transition hover:text-indigo-700"
                      title="Estimación si no vuelves a repasar. Las tarjetas sin evaluar cuentan como 0."
                    >
                      <span>
                        Recuerdo estimado en el examen:{" "}
                        <strong className="font-mono text-slate-950">
                          {activeTopicMetrics.examRecallPct} %
                        </strong>{" "}
                        <span className="text-slate-500">
                          {activeTopicMetrics.seenCount > 0
                            ? `(Recuerdo hoy ${activeTopicMetrics.todayRecallPct} % · Cobertura ${activeTopicMetrics.seenCount}/${activeTopicMetrics.totalCards})`
                            : `(Cobertura 0/${activeTopicMetrics.totalCards})`}
                        </span>
                      </span>
                      <HelpCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </button>
                    {activeTopicMetrics.dueCount > 0 && (
                      <span className="font-semibold text-red-600">
                        {activeTopicMetrics.dueCount}{" "}
                        {activeTopicMetrics.dueCount === 1
                          ? "repaso hoy"
                          : "repasos hoy"}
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

                {/* Action Bar */}
                {(() => {
                  // Reference conceptCacheTick so cached summary chips refresh immediately after completing a run
                  void conceptCacheTick;
                  const totalDiagnosticConcepts =
                    collectTopicDiagnosticPairs(activeTopic).length;
                  const sectionsWithDiagCount = activeTopic.sections.filter(
                    (s) => s.diagnosticPairs && s.diagnosticPairs.length > 0,
                  ).length;
                  const cachedRapidRun = hydrated
                    ? loadCachedConceptRun(
                        activeTopic.id,
                        "rapid-revision",
                        "topic",
                      )
                    : null;
                  const cachedTopicDiagRun = hydrated
                    ? loadCachedConceptRun(
                        activeTopic.id,
                        "diagnostic",
                        "topic",
                      )
                    : null;
                  const latestTopicConceptSummary =
                    cachedRapidRun && cachedTopicDiagRun
                      ? cachedRapidRun.completedAt >=
                        cachedTopicDiagRun.completedAt
                        ? cachedRapidRun
                        : cachedTopicDiagRun
                      : (cachedRapidRun ?? cachedTopicDiagRun);

                  return (
                    <>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => launchTopicPractice(activeTopic)}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 sm:px-4"
                          >
                            <Brain className="h-4 w-4 text-indigo-300" />
                            <span>
                              Practicar tema ({activeTopic.cards.length} tarj.)
                            </span>
                          </button>
                          {activeTopicMetrics.seenCount > 0 && (
                            <button
                              type="button"
                              onClick={() => launchTopicPretest(activeTopic)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100"
                              title="Diagnóstico rápido: lee cada descripción y elige el concepto (1 por apartado · resumen al final · sin impacto en FSRS)"
                            >
                              <Compass className="h-3.5 w-3.5" />
                              <span>
                                Diagnóstico ({sectionsWithDiagCount || 3})
                              </span>
                            </button>
                          )}
                          {totalDiagnosticConcepts >= 3 && (
                            <button
                              type="button"
                              onClick={() => launchRapidRevision(activeTopic)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-900 transition hover:bg-teal-100"
                              title="Repaso exprés pre-examen: identifica todos los conceptos clave y definiciones del tema con corrección inmediata y resumen por apartado"
                            >
                              <Shuffle className="h-3.5 w-3.5" />
                              <span>
                                Repaso exprés ({totalDiagnosticConcepts})
                              </span>
                            </button>
                          )}
                          {latestTopicConceptSummary && (
                            <button
                              type="button"
                              onClick={() =>
                                openCachedConceptSummary(
                                  activeTopic,
                                  latestTopicConceptSummary,
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                              title="Reabre el último resumen guardado ordenado por apartados para repasar tus fallos"
                            >
                              <span>
                                Último resumen (
                                {latestTopicConceptSummary.correct}/
                                {latestTopicConceptSummary.total})
                              </span>
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 font-medium text-slate-700">
                            <Clock className="h-3.5 w-3.5 text-slate-500" />~
                            {activeTopic.estimatedMinutes} min
                          </span>
                          {activeTopic.canvasUrl && (
                            <a
                              href={activeTopic.canvasUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              <span>PDF</span>
                              <ExternalLink className="h-3 w-3 text-slate-400" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setReportTarget({
                                topicId: activeTopic.id,
                                topicTitle: activeTopic.title,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-500 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
                            title="Reportar error o sugerencia en este tema"
                          >
                            <Flag className="h-3 w-3" />
                            <span className="hidden sm:inline">Reportar</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs leading-relaxed text-slate-700 sm:p-3.5 sm:text-sm">
                        {activeTopic.overview}
                      </div>

                      {/* Pre-Study Diagnostic Callout (prominent before first practice) */}
                      {activeTopicMetrics.seenCount === 0 && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
                          <div className="flex min-w-0 flex-1 items-start gap-2.5">
                            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                            <div className="min-w-0 text-xs leading-relaxed text-indigo-950">
                              <p className="font-bold">
                                ¿Primera vez en este tema? Diagnóstico rápido
                                antes de estudiar
                              </p>
                              <p className="mt-0.5 text-indigo-900/85">
                                {sectionsWithDiagCount >= 3
                                  ? `Empareja ${sectionsWithDiagCount} conceptos clave (1 por apartado) `
                                  : "3 preguntas clave "}
                                <strong>sin afectar a tu FSRS</strong> para
                                detectar qué apartados priorizar. También puedes
                                lanzar un diagnóstico individual en cada
                                apartado.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => launchTopicPretest(activeTopic)}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                          >
                            <Compass className="h-3.5 w-3.5" />
                            <span>
                              Diagnóstico del tema (
                              {sectionsWithDiagCount >= 3
                                ? sectionsWithDiagCount
                                : 3}
                              )
                            </span>
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()}

                {/* Vertical Table of Contents (opens selected Apartado in accordion) */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-3.5">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Apartados · toca uno para abrirlo
                  </p>
                  <ol className="divide-y divide-slate-100">
                    {activeTopic.sections.map((sec) => {
                      const secMetrics = getSectionMetrics(
                        activeTopic,
                        sec.id,
                        store,
                      );
                      const isCurrentOpen = openSectionId === sec.id;
                      return (
                        <li
                          key={sec.id}
                          className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <button
                            type="button"
                            onClick={() => openAndScrollToSection(sec.id)}
                            className={`group flex min-w-0 flex-1 items-baseline gap-2 text-left text-xs font-medium transition hover:text-red-700 sm:text-sm ${
                              isCurrentOpen
                                ? "font-semibold text-slate-950"
                                : "text-slate-700"
                            }`}
                          >
                            <span
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                                isCurrentOpen
                                  ? "bg-red-600 text-white"
                                  : "bg-slate-100 text-slate-700 group-hover:bg-red-50 group-hover:text-red-700"
                              }`}
                            >
                              {sec.number}
                            </span>
                            <span className="leading-snug">{sec.title}</span>
                          </button>

                          <div className="flex shrink-0 items-center gap-1.5 pl-7 sm:pl-0">
                            <button
                              type="button"
                              onClick={() => setShowFsrsInfo(true)}
                              className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition hover:opacity-80 ${scorePillClass(secMetrics.status)}`}
                              title="¿Qué significa este %? Haz clic para ver cómo funciona FSRS"
                            >
                              {secMetrics.masteryPct}% · {secMetrics.totalCards}{" "}
                              tarj.
                            </button>
                            {sec.diagnosticPairs &&
                              sec.diagnosticPairs.length >= 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    launchSectionDiagnostic(activeTopic, sec.id)
                                  }
                                  className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-100"
                                  title={`Diagnóstico rápido antes de estudiar este apartado (${sec.diagnosticPairs.length} conceptos · sin impacto en FSRS)`}
                                >
                                  Diagnóstico
                                </button>
                              )}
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
                    <li className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => openAndScrollToSection("glosario")}
                        className={`group flex min-w-0 flex-1 items-center gap-2 text-left text-xs font-medium transition hover:text-red-700 sm:text-sm ${
                          openSectionId === "glosario"
                            ? "font-semibold text-slate-950"
                            : "text-slate-700"
                        }`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold ${
                            openSectionId === "glosario"
                              ? "bg-red-600 text-white"
                              : "bg-slate-100 text-slate-600 group-hover:bg-red-50 group-hover:text-red-700"
                          }`}
                        >
                          AZ
                        </span>
                        <span>Glosario rápido · Emparejar términos</span>
                      </button>
                      <div className="flex shrink-0 items-center gap-1.5 pl-7 sm:pl-0">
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

              {/* Single-Open Accordion of Numbered Concept Sections */}
              {activeTopic.sections.map((section, idx) => {
                const secMetrics = getSectionMetrics(
                  activeTopic,
                  section.id,
                  store,
                );
                const isOpen = openSectionId === section.id;
                const nextSectionId =
                  activeTopic.sections[idx + 1]?.id ?? "glosario";
                const nextSectionLabel = activeTopic.sections[idx + 1]
                  ? `Apartado ${activeTopic.sections[idx + 1].number}`
                  : "Glosario";

                return (
                  <section
                    key={section.id}
                    id={section.id}
                    className={`scroll-mt-20 overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                      isOpen ? "border-slate-300" : "border-slate-200"
                    }`}
                  >
                    {/* Accordion Toggle Header */}
                    <div className="flex items-start justify-between gap-2 p-4 sm:p-5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenSectionId((cur) =>
                            cur === section.id ? null : section.id,
                          )
                        }
                        aria-expanded={isOpen}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                      >
                        <span
                          className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            isOpen
                              ? "bg-red-600 text-white"
                              : "bg-slate-900 text-white"
                          }`}
                        >
                          {section.number}
                        </span>
                        <h3 className="min-w-0 flex-1 text-sm font-bold leading-snug text-slate-950 sm:text-lg">
                          {section.title}
                        </h3>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowFsrsInfo(true)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition hover:opacity-80 sm:px-2.5 sm:text-[11px] ${scorePillClass(secMetrics.status)}`}
                          title="¿Qué significa este %? Haz clic para ver cómo funciona FSRS"
                        >
                          {secMetrics.masteryPct}% · {secMetrics.seenCount}/
                          {secMetrics.totalCards}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenSectionId((cur) =>
                              cur === section.id ? null : section.id,
                            )
                          }
                          aria-label={isOpen ? "Contraer apartado" : "Abrir apartado"}
                          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Section Body */}
                    {isOpen && (
                      <div className="border-t border-slate-100 px-4 pt-4 pb-5 sm:px-6 sm:pb-6">
                        {section.diagnosticPairs &&
                          section.diagnosticPairs.length >= 1 &&
                          (() => {
                            void conceptCacheTick;
                            const cachedSecDiag = hydrated
                              ? loadCachedConceptRun(
                                  activeTopic.id,
                                  "diagnostic",
                                  section.id,
                                )
                              : null;
                            return (
                              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 px-3 py-2 text-xs">
                                <span className="text-indigo-950/90">
                                  <strong>Antes de estudiar:</strong> comprueba
                                  qué conceptos de este apartado ya reconoces (
                                  {section.diagnosticPairs.length}{" "}
                                  {section.diagnosticPairs.length === 1
                                    ? "concepto"
                                    : "conceptos"}{" "}
                                  · sin impacto en FSRS).
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {cachedSecDiag && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openCachedConceptSummary(
                                          activeTopic,
                                          cachedSecDiag,
                                        )
                                      }
                                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                      title="Ver resumen de tu último diagnóstico en este apartado"
                                    >
                                      Resumen ({cachedSecDiag.correct}/
                                      {cachedSecDiag.total})
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      launchSectionDiagnostic(
                                        activeTopic,
                                        section.id,
                                      )
                                    }
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-100"
                                  >
                                    <Compass className="h-3 w-3" />
                                    <span>Diagnóstico rápido</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })()}

                        <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                          {section.intuition}
                        </p>

                        {section.diagramId &&
                          section.diagramPlacement !== "after-concepts" && (
                            <TopicVisual diagramId={section.diagramId} />
                          )}

                        {section.keyConcepts &&
                          section.keyConcepts.length > 0 && (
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
                                  {kc.formula && (
                                    <div className="mt-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                                      <code className="block overflow-x-auto whitespace-nowrap">
                                        {kc.formula}
                                      </code>
                                    </div>
                                  )}
                                  {kc.detail && (
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                      {kc.detail}
                                    </p>
                                  )}
                                  {kc.bullets && kc.bullets.length > 0 && (
                                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600">
                                      {kc.bullets.map((b) => (
                                        <li key={b.label} className="flex gap-2">
                                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                          <span className="min-w-0 flex-1">
                                            <strong className="text-slate-900">
                                              {b.label}:
                                            </strong>{" "}
                                            {b.text}
                                            {b.formula && (
                                              <code className="mt-1 block w-fit max-w-full overflow-x-auto rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                                                {b.formula}
                                              </code>
                                            )}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                        {section.diagramId &&
                          section.diagramPlacement === "after-concepts" && (
                            <TopicVisual diagramId={section.diagramId} />
                          )}

                        {section.formulas && section.formulas.length > 0 && (
                          <div className="mt-4 space-y-3">
                            {section.formulas.map((f) => (
                              <div
                                key={f.name}
                                className="rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-slate-100 sm:p-4"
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
                                        <span className="shrink-0 text-[11px] font-bold text-slate-300 sm:w-36">
                                          {line.label}
                                        </span>
                                      )}
                                      <code className="block max-w-full overflow-x-auto font-mono text-xs font-semibold text-emerald-300 sm:text-sm">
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
                                    <span className="block min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
                                      {f.codeBridge}
                                    </span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {section.codeBridge && (
                          <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-900 px-3.5 py-2.5 font-mono text-[11px] text-sky-300">
                            <Code2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                            <span className="block min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
                              {section.codeBridge}
                            </span>
                          </div>
                        )}

                        {section.examTraps && section.examTraps.length > 0 && (
                          <div className="mt-4 space-y-2">
                            {section.examTraps.map((trap) => (
                              <div
                                key={trap.title}
                                className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 sm:p-3.5"
                              >
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                <div className="min-w-0 flex-1">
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

                        {/* Per-Apartado Footer: Report + Practice + Next Section */}
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              setReportTarget({
                                topicId: activeTopic.id,
                                topicTitle: activeTopic.title,
                                sectionLabel: `Apartado ${section.number} · ${section.title}`,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-amber-50 hover:text-amber-800"
                          >
                            <Flag className="h-3 w-3" />
                            <span>Reportar error</span>
                          </button>

                          <div className="flex flex-wrap items-center gap-2">
                            {secMetrics.totalCards > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  launchTopicPractice(activeTopic, section.id)
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100"
                              >
                                <Brain className="h-3.5 w-3.5" />
                                <span>
                                  Practicar ({secMetrics.totalCards})
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                openAndScrollToSection(nextSectionId)
                              }
                              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                            >
                              <span>{nextSectionLabel}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}

              {/* Collapsible Glossary Section */}
              <section
                id="glosario"
                className={`scroll-mt-20 overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                  openSectionId === "glosario"
                    ? "border-slate-300"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2 p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSectionId((cur) =>
                        cur === "glosario" ? null : "glosario",
                      )
                    }
                    aria-expanded={openSectionId === "glosario"}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                        openSectionId === "glosario"
                          ? "bg-red-600 text-white"
                          : "bg-slate-900 text-white"
                      }`}
                    >
                      AZ
                    </span>
                    <h3 className="text-sm font-bold text-slate-950 sm:text-lg">
                      Glosario rápido del tema
                    </h3>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowFsrsInfo(true)}
                      className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition hover:opacity-80 sm:px-2.5 sm:text-[11px] ${scorePillClass(glossaryMetrics.status)}`}
                      title="¿Qué significa este %? Haz clic para ver cómo funciona FSRS"
                    >
                      {glossaryMetrics.masteryPct}% ·{" "}
                      {glossaryMetrics.seenCount}/{glossaryMetrics.totalCards}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenSectionId((cur) =>
                          cur === "glosario" ? null : "glosario",
                        )
                      }
                      aria-label="Abrir o contraer glosario"
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      {openSectionId === "glosario" ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {openSectionId === "glosario" && (
                  <div className="border-t border-slate-100 px-4 pt-4 pb-5 sm:px-6 sm:pb-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">
                        Términos clave en español (inglés) junto con su idea
                        principal.
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {glossaryMetrics.totalCards > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              launchTopicPractice(activeTopic, "glosario")
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 transition hover:bg-teal-100"
                          >
                            <Shuffle className="h-3.5 w-3.5" />
                            <span>
                              Emparejar ({glossaryMetrics.totalCards})
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => launchTopicPractice(activeTopic)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                        >
                          <Brain className="h-3.5 w-3.5" />
                          <span>Practicar tema ({activeTopic.cards.length})</span>
                        </button>
                      </div>
                    </div>

                    {/* Responsive Glossary List (cards on mobile, clean table on sm+) */}
                    <div className="divide-y divide-slate-100">
                      {activeTopic.glossary.map((g) => (
                        <div
                          key={g.es}
                          className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:gap-4"
                        >
                          <div className="shrink-0 text-xs font-semibold text-slate-900 sm:w-60">
                            {g.es}{" "}
                            <span className="font-mono font-normal text-slate-500">
                              ({g.en})
                            </span>
                          </div>
                          <div className="text-xs leading-relaxed text-slate-600">
                            {g.note ?? "—"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
          cardStats={cardStats}
          mode={practiceSession.mode}
          title={practiceSession.title}
          onGradeCard={handleGradeCard}
          onRecordPretestExposure={handleRecordPretestExposure}
          onResolveTheoryTarget={resolveTheoryTarget}
          onJumpToSection={handleJumpToSection}
          onReportIssue={(target) => setReportTarget(target)}
          onClose={() => setPracticeSession(null)}
        />
      )}

      {/* Full-Screen Concept Diagnostic & Pre-Exam Rapid Revision Modal */}
      {conceptSession && (
        <ConceptQuizModal
          key={conceptSession.key}
          topic={conceptSession.topic}
          topics={conceptSession.topics}
          cacheKeyId={conceptSession.cacheKeyId}
          mode={conceptSession.mode}
          scopeId={conceptSession.scopeId}
          title={conceptSession.title}
          questions={conceptSession.questions}
          initialCachedRun={conceptSession.initialCachedRun}
          onRetryMissed={(missedTerms) => {
            if (conceptSession.scopeId === "unit" && conceptSession.topics) {
              const first = conceptSession.topics[0];
              if (first) {
                launchUnitRapidRevision(
                  first.courseId,
                  first.unitNumber,
                  conceptSession.topics,
                  missedTerms,
                );
              }
            } else if (conceptSession.topic) {
              launchRapidRevision(conceptSession.topic, missedTerms);
            }
          }}
          onRestartFull={() => {
            if (conceptSession.scopeId === "unit" && conceptSession.topics) {
              const first = conceptSession.topics[0];
              if (first) {
                launchUnitRapidRevision(
                  first.courseId,
                  first.unitNumber,
                  conceptSession.topics,
                );
              }
            } else if (conceptSession.topic) {
              if (conceptSession.mode === "rapid-revision") {
                launchRapidRevision(conceptSession.topic);
              } else if (conceptSession.scopeId === "topic") {
                launchTopicPretest(conceptSession.topic);
              } else {
                launchSectionDiagnostic(
                  conceptSession.topic,
                  conceptSession.scopeId,
                );
              }
            }
          }}
          onJumpToSection={handleJumpToSection}
          onSavedRun={() => setConceptCacheTick((n) => n + 1)}
          onClose={() => setConceptSession(null)}
        />
      )}

      {/* FSRS Explainer Dialog */}
      {showFsrsInfo && (
        <FsrsInfoModal
          courseId={
            mainView === "topic"
              ? activeTopic.courseId
              : mainView === "unit"
                ? selectedUnitRef.courseId
                : undefined
          }
          onClose={() => setShowFsrsInfo(false)}
        />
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

      {/* Report Issue / Feedback Modal */}
      {reportTarget && (
        <ReportIssueModal
          target={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}
