import {
  createEmptyCard,
  fsrs,
  Rating,
  State,
  type Card,
  type Grade,
} from "ts-fsrs";
import { MODULES } from "@/data/modules";
import type {
  StudyCard,
  StudyMatchCard,
  StudyMatchPair,
  StudyQuestionPack,
  StudyTopic,
} from "@/types/study";

export const STUDY_STORAGE_KEY = "ue-study-fsrs-v1";

const SEMESTER_EXAM_DATES: Record<1 | 2, { iso: string; labelEs: string }> = {
  1: { iso: "2027-04-10", labelEs: "10 abr 2027" },
  2: { iso: "2027-07-10", labelEs: "10 jul 2027" },
};

export interface CourseExamInfo {
  examDate: Date;
  examDateIso: string;
  examDateLabelEs: string;
  daysUntilExam: number;
}

export function getCourseExamInfo(
  courseId?: string,
  now: Date = new Date(),
): CourseExamInfo {
  const mod = courseId ? MODULES.find((m) => m.id === courseId) : undefined;
  const sem: 1 | 2 = mod?.semester === 2 ? 2 : 1;
  const cfg = SEMESTER_EXAM_DATES[sem];
  const examDate = new Date(`${cfg.iso}T09:00:00Z`);
  const daysUntilExam = Math.max(
    0,
    Math.ceil((examDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)),
  );

  return {
    examDate,
    examDateIso: cfg.iso,
    examDateLabelEs: cfg.labelEs,
    daysUntilExam,
  };
}

const scheduler = fsrs({
  enable_fuzz: false,
  enable_short_term: false, // Day-level intervals (clean for daily study habit)
  request_retention: 0.9,
});

export type StudyGrade = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy
export type AnswerConfidence = "high" | "low";

export interface GradeCardOptions {
  confidence?: AnswerConfidence;
  /** True when learner answered correctly by guessing ("Adiviné"): schedules Again without counting as a miss */
  isGuess?: boolean;
}

export interface StoredCardRecord {
  due: string; // ISO string
  stability: number;
  difficulty: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  learning_steps: number;
  state: number;
  last_review?: string;
  // Objective miss telemetry (excludes lucky guesses)
  totalMisses: number;
  /** Historical lifetime count of high-confidence misses */
  highConfidenceMisses?: number;
  /** Active unresolved high-confidence misconception flag (cleared after delayed non-guessed success) */
  activeHighConfMiss?: boolean;
  /** Timestamp for conflict-free cross-device merge of activeHighConfMiss */
  activeHighConfUpdatedAt?: string;
  lastGrade?: StudyGrade;
  lastWasGuess?: boolean;
}

export interface RecentTopicEntry {
  topicId: string;
  viewedAt: string;
}

export interface PackToggleState {
  unlocked: boolean;
  updatedAt: string; // ISO timestamp for conflict-free cross-device merge
}

export interface StudyProgressStore {
  version: 1;
  cards: Record<string, StoredCardRecord>;
  recentTopics: RecentTopicEntry[];
  streak: {
    count: number;
    lastDate: string | null; // YYYY-MM-DD local date
  };
  /** Optional unlock/pause states for bonus & companion question packs */
  packStates?: Record<string, PackToggleState>;
  /** Cards exposed during an ungraded Pre-Study Diagnostic (advances variant offset permanently) */
  pretestExposedCards?: Record<string, string>;
}

export type MasteryStatus =
  | "Sin empezar"
  | "Inicial"
  | "En progreso"
  | "Sólido";

export interface CardMasteryInfo {
  seen: boolean;
  dueNow: boolean;
  /** Forecast recall probability on examDate assuming no further reviews (0..100, non-increasing between reviews) */
  examRecallPct: number;
  /** Current recall probability today (0..100) */
  todayRecallPct: number;
  /** Backward-compatible alias for examRecallPct */
  masteryPct: number;
  retrievability: number; // today 0..1
  examRetrievability: number; // at examDate 0..1
  stabilityDays: number;
  difficulty: number;
  totalMisses: number;
  highConfidenceMisses: number;
  hasActiveHighConfMiss: boolean;
  isWeak: boolean;
  status: MasteryStatus;
  dueDate: Date | null;
}

export interface AggregateMetrics {
  /** Average exam-day recall forecast across ALL cards (unseen = 0%) */
  examRecallPct: number;
  /** Backward-compatible alias for examRecallPct */
  masteryPct: number;
  /** Average recall probability today across SEEN cards only (0 if none seen) */
  todayRecallPct: number;
  seenCount: number;
  totalCards: number;
  dueCount: number;
  newCount: number;
  weakCount: number;
  status: MasteryStatus;
}

export interface DailyQueueItem {
  topic?: StudyTopic;
  pack?: StudyQuestionPack;
  card: StudyCard;
  reason: "weak" | "due" | "new";
}

export interface WeakSpotGroup {
  topic?: StudyTopic;
  pack?: StudyQuestionPack;
  sectionId: string;
  sectionTitle: string;
  sourceLabel: string;
  weakCards: Array<{ card: StudyCard; info: CardMasteryInfo }>;
  avgMasteryPct: number;
  totalMisses: number;
  activeHighConfCount: number;
}

export function createEmptyStore(): StudyProgressStore {
  return {
    version: 1,
    cards: {},
    recentTopics: [],
    streak: { count: 0, lastDate: null },
    packStates: {},
    pretestExposedCards: {},
  };
}

export function loadStudyStore(): StudyProgressStore {
  if (typeof window === "undefined") return createEmptyStore();
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEY);
    if (!raw) return createEmptyStore();
    return parseStudyStore(raw) ?? createEmptyStore();
  } catch {
    return createEmptyStore();
  }
}

export function saveStudyStore(store: StudyProgressStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function parseStudyStore(raw: string): StudyProgressStore | null {
  try {
    const parsed = JSON.parse(raw) as Partial<StudyProgressStore>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return null;
    }
    const cards: Record<string, StoredCardRecord> = {};
    if (parsed.cards && typeof parsed.cards === "object") {
      for (const [id, rec] of Object.entries(parsed.cards)) {
        if (
          rec &&
          typeof rec === "object" &&
          typeof rec.due === "string" &&
          typeof rec.stability === "number"
        ) {
          const histHighConf = Number(rec.highConfidenceMisses ?? 0);
          const hasExplicitActive = typeof rec.activeHighConfMiss === "boolean";
          cards[id] = {
            due: rec.due,
            stability: rec.stability,
            difficulty: Number(rec.difficulty ?? 0),
            scheduled_days: Number(rec.scheduled_days ?? 0),
            reps: Number(rec.reps ?? 0),
            lapses: Number(rec.lapses ?? 0),
            learning_steps: Number(rec.learning_steps ?? 0),
            state: Number(rec.state ?? State.New),
            last_review:
              typeof rec.last_review === "string" ? rec.last_review : undefined,
            totalMisses: Number(rec.totalMisses ?? 0),
            highConfidenceMisses: histHighConf,
            activeHighConfMiss: hasExplicitActive
              ? rec.activeHighConfMiss
              : histHighConf > 0 && Number(rec.stability) < 7,
            activeHighConfUpdatedAt:
              typeof rec.activeHighConfUpdatedAt === "string"
                ? rec.activeHighConfUpdatedAt
                : typeof rec.last_review === "string"
                  ? rec.last_review
                  : undefined,
            lastGrade:
              rec.lastGrade === 1 ||
              rec.lastGrade === 2 ||
              rec.lastGrade === 3 ||
              rec.lastGrade === 4
                ? rec.lastGrade
                : undefined,
            lastWasGuess:
              typeof rec.lastWasGuess === "boolean"
                ? rec.lastWasGuess
                : undefined,
          };
        }
      }
    }

    const recentTopics = Array.isArray(parsed.recentTopics)
      ? parsed.recentTopics
          .filter(
            (r): r is RecentTopicEntry =>
              Boolean(r) &&
              typeof r.topicId === "string" &&
              typeof r.viewedAt === "string",
          )
          .slice(0, 6)
      : [];

    const streak =
      parsed.streak && typeof parsed.streak === "object"
        ? {
            count: Number(parsed.streak.count ?? 0),
            lastDate:
              typeof parsed.streak.lastDate === "string"
                ? parsed.streak.lastDate
                : null,
          }
        : { count: 0, lastDate: null };

    const packStates: Record<string, PackToggleState> = {};
    if (parsed.packStates && typeof parsed.packStates === "object") {
      for (const [pid, st] of Object.entries(parsed.packStates)) {
        if (
          st &&
          typeof st === "object" &&
          typeof st.unlocked === "boolean" &&
          typeof st.updatedAt === "string"
        ) {
          packStates[pid] = { unlocked: st.unlocked, updatedAt: st.updatedAt };
        }
      }
    }

    const pretestExposedCards: Record<string, string> = {};
    if (
      parsed.pretestExposedCards &&
      typeof parsed.pretestExposedCards === "object"
    ) {
      for (const [cid, ts] of Object.entries(parsed.pretestExposedCards)) {
        if (typeof ts === "string") {
          pretestExposedCards[cid] = ts;
        }
      }
    }

    return {
      version: 1,
      cards,
      recentTopics,
      streak,
      packStates,
      pretestExposedCards,
    };
  } catch {
    return null;
  }
}

function toFsrsCard(rec: StoredCardRecord | undefined, now: Date): Card {
  if (!rec) return createEmptyCard(now);
  return {
    due: new Date(rec.due),
    stability: rec.stability,
    difficulty: rec.difficulty,
    scheduled_days: rec.scheduled_days,
    reps: rec.reps,
    lapses: rec.lapses,
    learning_steps: rec.learning_steps,
    state: rec.state as State,
    last_review: rec.last_review ? new Date(rec.last_review) : undefined,
  };
}

export function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysBetweenLocalDates(aKey: string, bKey: string): number {
  const a = new Date(`${aKey}T00:00:00`);
  const b = new Date(`${bKey}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (24 * 60 * 60 * 1000));
}

export function isCardReviewedToday(
  store: StudyProgressStore,
  cardId: string,
  now: Date = new Date(),
): boolean {
  const rec = store.cards[cardId];
  if (!rec?.last_review) return false;
  return toLocalDateKey(new Date(rec.last_review)) === toLocalDateKey(now);
}

/**
 * Computes the deterministic variant index (0 = primary, 1..N = variants) for a card,
 * permanently advancing the offset by +1 if the card was previously exposed in an
 * ungraded Pre-Study Diagnostic so the first graded attempt uses `variants[0]`.
 */
export function getCardVariantIndex(
  store: StudyProgressStore,
  cardId: string,
  variantCount: number,
): number {
  if (variantCount <= 0) return 0;
  const priorReps = store.cards[cardId]?.reps ?? 0;
  const exposedOffset = store.pretestExposedCards?.[cardId] ? 1 : 0;
  return (priorReps + exposedOffset) % (1 + variantCount);
}

export function recordPretestExposure(
  store: StudyProgressStore,
  cardIds: string[],
  now: Date = new Date(),
): StudyProgressStore {
  if (cardIds.length === 0) return store;
  const iso = now.toISOString();
  const next = { ...(store.pretestExposedCards ?? {}) };
  for (const id of cardIds) {
    if (!next[id]) {
      next[id] = iso;
    }
  }
  return {
    ...store,
    pretestExposedCards: next,
  };
}

export function getMasteryStatus(
  examRecallPct: number,
  seen: boolean,
): MasteryStatus {
  if (!seen) return "Sin empezar";
  if (examRecallPct < 45) return "Inicial";
  if (examRecallPct < 75) return "En progreso";
  return "Sólido";
}

export function formatIntervalEs(days: number): string {
  if (days <= 1) return "1 día";
  if (days < 14) return `${days} días`;
  if (days < 45) return `${Math.round(days / 7)} sem`;
  return `${Math.round(days / 30)} meses`;
}

export function previewCardIntervals(
  store: StudyProgressStore,
  cardId: string,
  now: Date = new Date(),
): Record<StudyGrade, string> {
  const card = toFsrsCard(store.cards[cardId], now);
  const grades: StudyGrade[] = [1, 2, 3, 4];
  const out = {} as Record<StudyGrade, string>;
  for (const g of grades) {
    const next = scheduler.next(card, now, g as Grade).card;
    out[g] = formatIntervalEs(Math.max(1, next.scheduled_days));
  }
  return out;
}

export function gradeStudyCard(
  store: StudyProgressStore,
  cardId: string,
  grade: StudyGrade,
  now: Date = new Date(),
  options?: GradeCardOptions,
): StudyProgressStore {
  const prev = store.cards[cardId];
  const fsrsCard = toFsrsCard(prev, now);
  const nextCard = scheduler.next(fsrsCard, now, grade as Grade).card;

  const isGuess = Boolean(options?.isGuess);
  const confidence = options?.confidence;
  const nowIso = now.toISOString();
  const todayKey = toLocalDateKey(now);

  // Determine whether this review happened on a later day than the previous review (delayed retrieval)
  const prevReviewDay = prev?.last_review
    ? toLocalDateKey(new Date(prev.last_review))
    : null;
  const isDelayedReview = Boolean(prevReviewDay && prevReviewDay < todayKey);

  // Separate objective correctness from conservative scheduling ("Adiviné" schedules Again without incrementing misses)
  const isTrueMiss = grade === Rating.Again && !isGuess;
  const isHighConfMiss = isTrueMiss && confidence === "high";

  let nextActiveHighConf = prev?.activeHighConfMiss ?? false;
  let nextActiveHighConfUpdatedAt = prev?.activeHighConfUpdatedAt;

  if (isHighConfMiss) {
    nextActiveHighConf = true;
    nextActiveHighConfUpdatedAt = nowIso;
  } else if (
    nextActiveHighConf &&
    isDelayedReview &&
    grade >= Rating.Hard &&
    !isGuess
  ) {
    // Clear active misconception flag ONLY after a delayed, graded, non-guessed success
    nextActiveHighConf = false;
    nextActiveHighConfUpdatedAt = nowIso;
  }

  const updatedRec: StoredCardRecord = {
    due: nextCard.due.toISOString(),
    stability: nextCard.stability,
    difficulty: nextCard.difficulty,
    scheduled_days: nextCard.scheduled_days,
    reps: nextCard.reps,
    lapses: nextCard.lapses,
    learning_steps: nextCard.learning_steps,
    state: nextCard.state,
    last_review: nextCard.last_review
      ? nextCard.last_review.toISOString()
      : nowIso,
    totalMisses: (prev?.totalMisses ?? 0) + (isTrueMiss ? 1 : 0),
    highConfidenceMisses:
      (prev?.highConfidenceMisses ?? 0) + (isHighConfMiss ? 1 : 0),
    activeHighConfMiss: nextActiveHighConf,
    activeHighConfUpdatedAt: nextActiveHighConfUpdatedAt,
    lastGrade: grade,
    lastWasGuess: isGuess,
  };

  // Update daily streak
  let nextStreak = store.streak;
  if (store.streak.lastDate === todayKey) {
    nextStreak = store.streak;
  } else if (
    store.streak.lastDate &&
    daysBetweenLocalDates(store.streak.lastDate, todayKey) === 1
  ) {
    nextStreak = { count: store.streak.count + 1, lastDate: todayKey };
  } else {
    nextStreak = { count: 1, lastDate: todayKey };
  }

  return {
    ...store,
    cards: {
      ...store.cards,
      [cardId]: updatedRec,
    },
    streak: nextStreak,
  };
}

export function isPackUnlocked(
  store: StudyProgressStore,
  packId: string,
): boolean {
  return Boolean(store.packStates?.[packId]?.unlocked);
}

export function setPackUnlocked(
  store: StudyProgressStore,
  packId: string,
  unlocked: boolean,
  now: Date = new Date(),
): StudyProgressStore {
  return {
    ...store,
    packStates: {
      ...(store.packStates ?? {}),
      [packId]: {
        unlocked,
        updatedAt: now.toISOString(),
      },
    },
  };
}

export function getPackMetrics(
  pack: StudyQuestionPack,
  store: StudyProgressStore,
  now: Date = new Date(),
): AggregateMetrics {
  const { examDate } = getCourseExamInfo(pack.courseId, now);
  return getCardsMetrics(pack.cards, store, now, examDate);
}

export function getUnlockedPacksMetrics(
  packs: StudyQuestionPack[],
  store: StudyProgressStore,
  now: Date = new Date(),
): { unlockedCount: number; metrics: AggregateMetrics } {
  const active = packs.filter((p) => isPackUnlocked(store, p.id));
  if (active.length === 0) {
    return {
      unlockedCount: 0,
      metrics: {
        examRecallPct: 0,
        masteryPct: 0,
        todayRecallPct: 0,
        seenCount: 0,
        totalCards: 0,
        dueCount: 0,
        newCount: 0,
        weakCount: 0,
        status: "Sin empezar",
      },
    };
  }
  const { examDate } = getCourseExamInfo(active[0].courseId, now);
  const cards = active.flatMap((p) => p.cards);
  return {
    unlockedCount: active.length,
    metrics: getCardsMetrics(cards, store, now, examDate),
  };
}

export function recordTopicViewed(
  store: StudyProgressStore,
  topicId: string,
  now: Date = new Date(),
): StudyProgressStore {
  const filtered = store.recentTopics.filter((r) => r.topicId !== topicId);
  return {
    ...store,
    recentTopics: [
      { topicId, viewedAt: now.toISOString() },
      ...filtered,
    ].slice(0, 5),
  };
}

/**
 * Conflict-free merge of two FSRS study stores (e.g. phone + laptop).
 * Preserves newest review per card, resolves activeHighConfMiss by newest timestamp
 * (so cleared flags are never resurrected), and merges pack toggles & pretest exposures.
 */
export function mergeStudyStores(
  local: StudyProgressStore,
  remote: StudyProgressStore,
): StudyProgressStore {
  const mergedCards: Record<string, StoredCardRecord> = { ...local.cards };

  for (const [cardId, rCard] of Object.entries(remote.cards)) {
    const lCard = mergedCards[cardId];
    if (!lCard) {
      mergedCards[cardId] = rCard;
      continue;
    }
    const lTime = lCard.last_review ? Date.parse(lCard.last_review) : 0;
    const rTime = rCard.last_review ? Date.parse(rCard.last_review) : 0;
    const base =
      rTime > lTime || (rTime === lTime && rCard.reps > lCard.reps)
        ? rCard
        : lCard;

    // Resolve active high-confidence misconception flag strictly by newest timestamp
    const lFlagTs = lCard.activeHighConfUpdatedAt
      ? Date.parse(lCard.activeHighConfUpdatedAt)
      : lTime;
    const rFlagTs = rCard.activeHighConfUpdatedAt
      ? Date.parse(rCard.activeHighConfUpdatedAt)
      : rTime;
    const activeHighConfMiss =
      rFlagTs > lFlagTs
        ? Boolean(rCard.activeHighConfMiss)
        : lFlagTs > rFlagTs
          ? Boolean(lCard.activeHighConfMiss)
          : Boolean(base.activeHighConfMiss);
    const activeHighConfUpdatedAt =
      rFlagTs > lFlagTs
        ? rCard.activeHighConfUpdatedAt
        : lCard.activeHighConfUpdatedAt;

    mergedCards[cardId] = {
      ...base,
      highConfidenceMisses: Math.max(
        lCard.highConfidenceMisses ?? 0,
        rCard.highConfidenceMisses ?? 0,
      ),
      activeHighConfMiss,
      activeHighConfUpdatedAt,
    };
  }

  const recentMap = new Map<string, RecentTopicEntry>();
  for (const entry of [...local.recentTopics, ...remote.recentTopics]) {
    const prev = recentMap.get(entry.topicId);
    if (!prev || Date.parse(entry.viewedAt) > Date.parse(prev.viewedAt)) {
      recentMap.set(entry.topicId, entry);
    }
  }
  const mergedRecent = Array.from(recentMap.values())
    .sort((a, b) => Date.parse(b.viewedAt) - Date.parse(a.viewedAt))
    .slice(0, 5);

  let mergedStreak = local.streak;
  if (!local.streak.lastDate && remote.streak.lastDate) {
    mergedStreak = remote.streak;
  } else if (local.streak.lastDate && remote.streak.lastDate) {
    if (remote.streak.lastDate > local.streak.lastDate) {
      mergedStreak = remote.streak;
    } else if (
      remote.streak.lastDate === local.streak.lastDate &&
      remote.streak.count > local.streak.count
    ) {
      mergedStreak = remote.streak;
    }
  }

  const mergedPackStates: Record<string, PackToggleState> = {
    ...(local.packStates ?? {}),
  };
  for (const [pid, rState] of Object.entries(remote.packStates ?? {})) {
    const lState = mergedPackStates[pid];
    if (!lState || Date.parse(rState.updatedAt) > Date.parse(lState.updatedAt)) {
      mergedPackStates[pid] = rState;
    }
  }

  const mergedPretest: Record<string, string> = {
    ...(local.pretestExposedCards ?? {}),
  };
  for (const [cid, ts] of Object.entries(remote.pretestExposedCards ?? {})) {
    if (!mergedPretest[cid] || Date.parse(ts) < Date.parse(mergedPretest[cid])) {
      mergedPretest[cid] = ts;
    }
  }

  return {
    version: 1,
    cards: mergedCards,
    recentTopics: mergedRecent,
    streak: mergedStreak,
    packStates: mergedPackStates,
    pretestExposedCards: mergedPretest,
  };
}

export function getCardMastery(
  store: StudyProgressStore,
  cardId: string,
  now: Date = new Date(),
  examDate?: Date,
): CardMasteryInfo {
  const rec = store.cards[cardId];
  if (!rec || rec.reps === 0) {
    return {
      seen: false,
      dueNow: false,
      examRecallPct: 0,
      todayRecallPct: 0,
      masteryPct: 0,
      retrievability: 0,
      examRetrievability: 0,
      stabilityDays: 0,
      difficulty: 0,
      totalMisses: 0,
      highConfidenceMisses: 0,
      hasActiveHighConfMiss: false,
      isWeak: false,
      status: "Sin empezar",
      dueDate: null,
    };
  }

  const card = toFsrsCard(rec, now);
  const retrievability = Math.max(
    0,
    Math.min(1, Number(scheduler.retrievability(card, now))),
  );
  // Evaluate FSRS forgetting curve at examDate (non-increasing between reviews; falls back to `now` after exam)
  const targetDate = examDate && examDate.getTime() > now.getTime() ? examDate : now;
  const examRetrievability = Math.max(
    0,
    Math.min(1, Number(scheduler.retrievability(card, targetDate))),
  );

  const todayRecallPct = Math.round(retrievability * 100);
  const examRecallPct = Math.round(examRetrievability * 100);

  // Consider a card due if its local due date is today or earlier
  const todayKey = toLocalDateKey(now);
  const dueKey = toLocalDateKey(card.due);
  const dueNow = dueKey <= todayKey;

  const highConfidenceMisses = rec.highConfidenceMisses ?? 0;
  const hasActiveHighConfMiss = Boolean(rec.activeHighConfMiss);

  const isWeak =
    hasActiveHighConfMiss ||
    (rec.lastGrade === Rating.Again && !rec.lastWasGuess) ||
    (rec.totalMisses > 0 && rec.stability < 5) ||
    rec.difficulty >= 7.0;

  return {
    seen: true,
    dueNow,
    examRecallPct,
    todayRecallPct,
    masteryPct: examRecallPct,
    retrievability,
    examRetrievability,
    stabilityDays: rec.stability,
    difficulty: rec.difficulty,
    totalMisses: rec.totalMisses,
    highConfidenceMisses,
    hasActiveHighConfMiss,
    isWeak,
    status: getMasteryStatus(examRecallPct, true),
    dueDate: card.due,
  };
}

export function getCardsMetrics(
  cards: StudyCard[],
  store: StudyProgressStore,
  now: Date = new Date(),
  examDate?: Date,
): AggregateMetrics {
  const totalCards = cards.length;
  if (totalCards === 0) {
    return {
      examRecallPct: 0,
      masteryPct: 0,
      todayRecallPct: 0,
      seenCount: 0,
      totalCards: 0,
      dueCount: 0,
      newCount: 0,
      weakCount: 0,
      status: "Sin empezar",
    };
  }

  let sumExamRecall = 0;
  let sumTodayRecallSeen = 0;
  let seenCount = 0;
  let dueCount = 0;
  let newCount = 0;
  let weakCount = 0;

  for (const c of cards) {
    const info = getCardMastery(store, c.id, now, examDate);
    sumExamRecall += info.examRecallPct;
    if (info.seen) {
      seenCount++;
      sumTodayRecallSeen += info.todayRecallPct;
      if (info.dueNow) dueCount++;
      if (info.isWeak) weakCount++;
    } else {
      newCount++;
    }
  }

  const examRecallPct = Math.round(sumExamRecall / totalCards);
  const todayRecallPct =
    seenCount > 0 ? Math.round(sumTodayRecallSeen / seenCount) : 0;

  return {
    examRecallPct,
    masteryPct: examRecallPct,
    todayRecallPct,
    seenCount,
    totalCards,
    dueCount,
    newCount,
    weakCount,
    status: getMasteryStatus(examRecallPct, seenCount > 0),
  };
}

export function getTopicMetrics(
  topic: StudyTopic,
  store: StudyProgressStore,
  now: Date = new Date(),
): AggregateMetrics {
  const { examDate } = getCourseExamInfo(topic.courseId, now);
  return getCardsMetrics(topic.cards, store, now, examDate);
}

export function getSectionMetrics(
  topic: StudyTopic,
  sectionId: string,
  store: StudyProgressStore,
  now: Date = new Date(),
): AggregateMetrics {
  const { examDate } = getCourseExamInfo(topic.courseId, now);
  const sectionCards = topic.cards.filter((c) => c.sectionId === sectionId);
  return getCardsMetrics(sectionCards, store, now, examDate);
}

export function getCourseMetrics(
  courseId: string,
  topics: StudyTopic[],
  store: StudyProgressStore,
  now: Date = new Date(),
): AggregateMetrics {
  const { examDate } = getCourseExamInfo(courseId, now);
  const cards = topics
    .filter((t) => t.courseId === courseId)
    .flatMap((t) => t.cards);
  return getCardsMetrics(cards, store, now, examDate);
}

/**
 * Builds today's spaced-repetition queue strictly from cards the learner has
 * ALREADY studied (`info.seen && info.dueNow`). Prioritizes active high-confidence
 * errors first, then weak cards, then lowest exam-recall forecast.
 */
export function buildDailyQueue(
  topics: StudyTopic[],
  store: StudyProgressStore,
  now: Date = new Date(),
  maxTotal = 20,
  packs: StudyQuestionPack[] = [],
): DailyQueueItem[] {
  const dueOrWeak: Array<DailyQueueItem & { priority: number }> = [];

  for (const topic of topics) {
    const { examDate } = getCourseExamInfo(topic.courseId, now);
    for (const card of topic.cards) {
      const info = getCardMastery(store, card.id, now, examDate);
      if (info.seen && info.dueNow) {
        dueOrWeak.push({
          topic,
          card,
          reason: info.isWeak ? "weak" : "due",
          priority:
            (info.hasActiveHighConfMiss ? -200 : 0) +
            (info.isWeak ? -100 : 0) +
            info.examRecallPct,
        });
      }
    }
  }

  for (const pack of packs) {
    if (!isPackUnlocked(store, pack.id)) continue;
    const { examDate } = getCourseExamInfo(pack.courseId, now);
    for (const card of pack.cards) {
      const info = getCardMastery(store, card.id, now, examDate);
      if (info.seen && info.dueNow) {
        dueOrWeak.push({
          pack,
          card,
          reason: info.isWeak ? "weak" : "due",
          priority:
            (info.hasActiveHighConfMiss ? -200 : 0) +
            (info.isWeak ? -100 : 0) +
            info.examRecallPct,
        });
      }
    }
  }

  dueOrWeak.sort((a, b) => a.priority - b.priority);

  return dueOrWeak
    .slice(0, maxTotal)
    .map(({ topic, pack, card, reason }) => ({ topic, pack, card, reason }));
}

export function getWeakSpots(
  topics: StudyTopic[],
  store: StudyProgressStore,
  now: Date = new Date(),
  packs: StudyQuestionPack[] = [],
): WeakSpotGroup[] {
  const groups = new Map<string, WeakSpotGroup>();

  const registerCard = (
    card: StudyCard,
    info: CardMasteryInfo,
    topic?: StudyTopic,
    pack?: StudyQuestionPack,
  ) => {
    // Try to resolve matching topic section for pack cards so "Ver teoría" works!
    const resolvedTopic =
      topic ??
      topics.find(
        (t) =>
          t.courseId === pack?.courseId &&
          t.unitNumber === pack?.unitNumber &&
          t.sections.some((s) => s.id === card.sectionId),
      );

    const key = resolvedTopic
      ? `${resolvedTopic.id}::${card.sectionId}`
      : `pack::${pack?.id ?? "unknown"}::${card.sectionId}`;

    const existing = groups.get(key);
    if (existing) {
      existing.weakCards.push({ card, info });
      existing.totalMisses += info.totalMisses;
      existing.activeHighConfCount += info.hasActiveHighConfMiss ? 1 : 0;
    } else {
      const sec = resolvedTopic?.sections.find((s) => s.id === card.sectionId);
      groups.set(key, {
        topic: resolvedTopic,
        pack,
        sectionId: card.sectionId,
        sectionTitle:
          card.sectionId === "glosario"
            ? "Glosario rápido (términos clave)"
            : sec
              ? `${sec.number}. ${sec.title}`
              : pack
                ? pack.title
                : card.topic,
        sourceLabel: resolvedTopic
          ? `${resolvedTopic.unitTitle} · Tema ${resolvedTopic.topicNumber}`
          : pack
            ? `Unidad ${pack.unitNumber} · ${pack.title}`
            : "",
        weakCards: [{ card, info }],
        avgMasteryPct: info.examRecallPct,
        totalMisses: info.totalMisses,
        activeHighConfCount: info.hasActiveHighConfMiss ? 1 : 0,
      });
    }
  };

  for (const topic of topics) {
    const { examDate } = getCourseExamInfo(topic.courseId, now);
    for (const card of topic.cards) {
      const info = getCardMastery(store, card.id, now, examDate);
      if (info.isWeak) registerCard(card, info, topic, undefined);
    }
  }

  for (const pack of packs) {
    if (!isPackUnlocked(store, pack.id)) continue;
    const { examDate } = getCourseExamInfo(pack.courseId, now);
    for (const card of pack.cards) {
      const info = getCardMastery(store, card.id, now, examDate);
      if (info.isWeak) registerCard(card, info, undefined, pack);
    }
  }

  const list = Array.from(groups.values()).map((g) => ({
    ...g,
    avgMasteryPct: Math.round(
      g.weakCards.reduce((acc, w) => acc + w.info.examRecallPct, 0) /
        g.weakCards.length,
    ),
  }));

  list.sort(
    (a, b) =>
      b.activeHighConfCount - a.activeHighConfCount ||
      b.totalMisses - a.totalMisses ||
      a.avgMasteryPct - b.avgMasteryPct,
  );
  return list;
}

function normalizeDiagnosticTerm(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Splits a list of matching pairs into balanced rounds of 3–5 pairs
 * so large Apartados (6–12+ concepts) stay readable without leaving tiny 1–2 pair tails.
 */
function chunkDiagnosticPairs(
  pairs: StudyMatchPair[],
  maxPerRound = 5,
): StudyMatchPair[][] {
  if (pairs.length === 0) return [];
  if (pairs.length <= maxPerRound) return [pairs];
  const numRounds = Math.ceil(pairs.length / maxPerRound);
  const base = Math.floor(pairs.length / numRounds);
  const rem = pairs.length % numRounds;
  const rounds: StudyMatchPair[][] = [];
  let cursor = 0;
  for (let r = 0; r < numRounds; r++) {
    const size = base + (r < rem ? 1 : 0);
    rounds.push(pairs.slice(cursor, cursor + size));
    cursor += size;
  }
  return rounds;
}

/**
 * Collects all unique concept/definition pairs for a Tema across every Apartado
 * plus any Glossary entries not already covered by an Apartado pair.
 */
export function collectTopicDiagnosticPairs(
  topic: StudyTopic,
): StudyMatchPair[] {
  const collected: StudyMatchPair[] = [];
  const seenNormalized: string[] = [];

  for (const sec of topic.sections) {
    if (!sec.diagnosticPairs || sec.diagnosticPairs.length === 0) continue;
    for (const pair of sec.diagnosticPairs) {
      collected.push({
        ...pair,
        sectionId: sec.id,
        sectionLabel: `Apartado ${sec.number}`,
      });
      seenNormalized.push(normalizeDiagnosticTerm(pair.term));
    }
  }

  for (const g of topic.glossary) {
    if (!g.note) continue;
    const normEs = normalizeDiagnosticTerm(g.es);
    const normEnLead = normalizeDiagnosticTerm(g.en.split(/[/(·]/)[0] ?? g.en);
    const alreadyCovered = seenNormalized.some((existing) => {
      if (normEs.length >= 4 && existing.includes(normEs)) return true;
      if (normEnLead.length >= 4 && existing.includes(normEnLead)) return true;
      if (
        normEnLead.length >= 2 &&
        normEnLead.length < 4 &&
        existing.split(" ").includes(normEnLead)
      ) {
        return true;
      }
      return false;
    });
    if (!alreadyCovered) {
      collected.push({
        term: `${g.es} (${g.en})`,
        description: g.note,
        sectionId: "glosario",
        sectionLabel: "Glosario",
      });
      seenNormalized.push(`${normEs} ${normEnLead}`.trim());
    }
  }

  return collected;
}

export interface ConceptQuizQuestion {
  id: string;
  term: string;
  description: string;
  topicId?: string;
  sectionId: string;
  sectionLabel: string;
  sectionOrder: number;
  options: string[];
}

export interface ConceptQuizAnswerRecord {
  questionId: string;
  term: string;
  description: string;
  topicId?: string;
  sectionId: string;
  sectionLabel: string;
  sectionOrder: number;
  selectedTerm: string | null; // null = "No lo sé"
  isCorrect: boolean;
}

export interface CachedConceptRun {
  mode: "diagnostic" | "rapid-revision";
  scopeId: string; // "topic" | sectionId
  title: string;
  completedAt: string;
  total: number;
  correct: number;
  records: ConceptQuizAnswerRecord[];
}

const CONCEPT_CACHE_KEY = "ue-study-concept-runs-v1";

export function loadCachedConceptRun(
  topicId: string,
  mode: "diagnostic" | "rapid-revision",
  scopeId = "topic",
): CachedConceptRun | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONCEPT_CACHE_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, CachedConceptRun>;
    return all[`${topicId}:${mode}:${scopeId}`] ?? null;
  } catch {
    return null;
  }
}

export function saveCachedConceptRun(
  topicId: string,
  run: CachedConceptRun,
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(CONCEPT_CACHE_KEY);
    const all: Record<string, CachedConceptRun> = raw ? JSON.parse(raw) : {};
    all[`${topicId}:${run.mode}:${run.scopeId}`] = run;
    window.localStorage.setItem(CONCEPT_CACHE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function getSectionOrder(topic: StudyTopic, sectionId: string): number {
  const idx = topic.sections.findIndex((s) => s.id === sectionId);
  return idx >= 0 ? idx : topic.sections.length + 1;
}

/**
 * Per-Apartado Pre-Study Diagnostic (Description -> Full Term Bank, no crossing off).
 * Works cleanly for ANY concept count (1 to 10+):
 * - 1–2 concepts: pads candidate bank with plausible sibling terms from the same Tema
 * - 3–8 concepts: every question shares the full Apartado term bank (never crossed off)
 * - 9+ concepts: 8 candidate pills per question (correct term + 7 distractors from the Apartado)
 */
export function buildSectionConceptDiagnostic(
  topic: StudyTopic,
  sectionId: string,
): ConceptQuizQuestion[] {
  const section = topic.sections.find((s) => s.id === sectionId);
  const rawPairs = section?.diagnosticPairs ?? [];
  if (!section || rawPairs.length === 0) return [];

  const sectionOrder = getSectionOrder(topic, sectionId);
  const allTopicPairs = collectTopicDiagnosticPairs(topic);
  const sectionTerms = rawPairs.map((p) => p.term);

  // Build shared option bank for small/medium sections (<= 8 concepts)
  let sharedBank: string[] | null = null;
  if (sectionTerms.length <= 8) {
    const bank = [...sectionTerms];
    if (bank.length < 4) {
      const siblingTerms = shuffleArray(
        allTopicPairs
          .filter((p) => p.sectionId !== sectionId && !bank.includes(p.term))
          .map((p) => p.term),
      );
      for (const t of siblingTerms) {
        if (bank.length >= 5) break;
        bank.push(t);
      }
    }
    sharedBank = shuffleArray(bank);
  }

  return shuffleArray(rawPairs).map((p, idx) => {
    const options =
      sharedBank ??
      shuffleArray([
        p.term,
        ...shuffleArray(sectionTerms.filter((t) => t !== p.term)).slice(0, 7),
      ]);
    return {
      id: `__cdiag-${topic.id}-${section.id}-${idx}`,
      term: p.term,
      description: p.description,
      sectionId: section.id,
      sectionLabel: `Apartado ${section.number}`,
      sectionOrder,
      options,
    };
  });
}

/**
 * Per-Tema Pre-Study Triage Diagnostic (Description -> Term Bank, no crossing off).
 * Samples 1 core concept per Apartado so every Apartado is covered with zero MCQ spoilage.
 */
export function buildTemaConceptDiagnostic(
  topic: StudyTopic,
): ConceptQuizQuestion[] {
  const sectionsWithPairs = topic.sections.filter(
    (s) => s.diagnosticPairs && s.diagnosticPairs.length > 0,
  );
  if (sectionsWithPairs.length === 0) return [];

  const sampled = sectionsWithPairs.map((sec) => {
    const pool = sec.diagnosticPairs!;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
      pair: picked,
      sectionId: sec.id,
      sectionLabel: `Apartado ${sec.number}`,
      sectionOrder: getSectionOrder(topic, sec.id),
    };
  });

  const allSampledTerms = sampled.map((s) => s.pair.term);
  const sharedBank =
    allSampledTerms.length <= 8 ? shuffleArray(allSampledTerms) : null;

  return shuffleArray(sampled).map((item, idx) => {
    const options =
      sharedBank ??
      shuffleArray([
        item.pair.term,
        ...shuffleArray(
          allSampledTerms.filter((t) => t !== item.pair.term),
        ).slice(0, 7),
      ]);
    return {
      id: `__ctriage-${topic.id}-${item.sectionId}-${idx}`,
      term: item.pair.term,
      description: item.pair.description,
      sectionId: item.sectionId,
      sectionLabel: item.sectionLabel,
      sectionOrder: item.sectionOrder,
      options,
    };
  });
}

/**
 * Pre-Exam Rapid Conceptual Revision ("Repaso exprés"):
 * Pools ALL Apartado concepts + deduplicated Glossary terms.
 * Each description offers 6 candidate terms (prioritizing same-Apartado distractors for real discrimination).
 */
export function buildRapidRevisionQuiz(
  topic: StudyTopic,
  onlyTerms?: string[],
): ConceptQuizQuestion[] {
  const allPairs = collectTopicDiagnosticPairs(topic);
  if (allPairs.length === 0) return [];

  const targetPairs = onlyTerms
    ? allPairs.filter((p) => onlyTerms.includes(p.term))
    : allPairs;

  return shuffleArray(targetPairs).map((p, idx) => {
    const secId = p.sectionId ?? "glosario";
    const sameSecDistractors = shuffleArray(
      allPairs
        .filter((other) => other.term !== p.term && other.sectionId === secId)
        .map((other) => other.term),
    ).slice(0, 3);
    const otherDistractors = shuffleArray(
      allPairs
        .filter(
          (other) =>
            other.term !== p.term &&
            !sameSecDistractors.includes(other.term),
        )
        .map((other) => other.term),
    );

    const distractors = [...sameSecDistractors];
    for (const d of otherDistractors) {
      if (distractors.length >= 5) break;
      distractors.push(d);
    }

    return {
      id: `__crapid-${topic.id}-${secId}-${idx}`,
      term: p.term,
      description: p.description,
      topicId: topic.id,
      sectionId: secId,
      sectionLabel: p.sectionLabel ?? "Glosario",
      sectionOrder: getSectionOrder(topic, secId),
      options: shuffleArray([p.term, ...distractors]),
    };
  });
}

export function getUnitRapidRevisionCount(
  topics: StudyTopic[],
  perTopicTarget = 10,
): number {
  let total = 0;
  for (const t of topics) {
    const count = collectTopicDiagnosticPairs(t).length;
    total += Math.min(perTopicTarget, count);
  }
  return total;
}

/**
 * Unit-level Pre-Exam Rapid Conceptual Revision ("Repaso exprés de unidad"):
 * Samples ~10 core concepts from each Tema in the Unit via stratified round-robin across
 * every Apartado (so every Apartado of every Tema is represented), with 6 candidate options
 * per question mixing same-Tema and cross-Tema distractors.
 */
export function buildUnitRapidRevisionQuiz(
  topics: StudyTopic[],
  perTopicTarget = 10,
  onlyTerms?: string[],
): ConceptQuizQuestion[] {
  const sortedTopics = [...topics].sort(
    (a, b) => a.topicNumber - b.topicNumber,
  );

  interface TaggedUnitPair {
    topic: StudyTopic;
    term: string;
    description: string;
    sectionId: string;
    sectionLabel: string;
    sectionOrder: number;
  }

  // Full pool across all Temas in the unit (for distractors and retry-missed lookup)
  const fullUnitPool: TaggedUnitPair[] = [];
  for (const topic of sortedTopics) {
    const pairs = collectTopicDiagnosticPairs(topic);
    for (const p of pairs) {
      const secId = p.sectionId ?? "glosario";
      const secLabel = p.sectionLabel ?? "Glosario";
      fullUnitPool.push({
        topic,
        term: p.term,
        description: p.description,
        sectionId: secId,
        sectionLabel: `Tema ${topic.topicNumber} · ${secLabel}`,
        sectionOrder: topic.topicNumber * 100 + getSectionOrder(topic, secId),
      });
    }
  }

  if (fullUnitPool.length === 0) return [];

  let chosen: TaggedUnitPair[] = [];

  if (onlyTerms && onlyTerms.length > 0) {
    const termSet = new Set(onlyTerms);
    chosen = fullUnitPool.filter((p) => termSet.has(p.term));
  } else {
    // Stratified round-robin per Tema: guarantees every Apartado gets picked before any Apartado gets a 2nd
    for (const topic of sortedTopics) {
      const sectionBuckets = topic.sections
        .filter((s) => s.diagnosticPairs && s.diagnosticPairs.length > 0)
        .map((s) => ({
          section: s,
          queue: shuffleArray(s.diagnosticPairs!),
        }));

      const pickedForTopic: TaggedUnitPair[] = [];
      let round = 0;
      while (pickedForTopic.length < perTopicTarget) {
        let addedAny = false;
        for (const bucket of sectionBuckets) {
          if (pickedForTopic.length >= perTopicTarget) break;
          const pair = bucket.queue[round];
          if (pair) {
            pickedForTopic.push({
              topic,
              term: pair.term,
              description: pair.description,
              sectionId: bucket.section.id,
              sectionLabel: `Tema ${topic.topicNumber} · Apartado ${bucket.section.number}`,
              sectionOrder:
                topic.topicNumber * 100 +
                getSectionOrder(topic, bucket.section.id),
            });
            addedAny = true;
          }
        }
        if (!addedAny) break;
        round += 1;
      }

      // Top up from remaining topic glossary pairs if needed
      if (pickedForTopic.length < perTopicTarget) {
        const usedTerms = new Set(pickedForTopic.map((p) => p.term));
        const extras = fullUnitPool.filter(
          (p) => p.topic.id === topic.id && !usedTerms.has(p.term),
        );
        for (const extra of shuffleArray(extras)) {
          if (pickedForTopic.length >= perTopicTarget) break;
          pickedForTopic.push(extra);
        }
      }

      chosen.push(...pickedForTopic);
    }
  }

  return shuffleArray(chosen).map((item, idx) => {
    // Mix up to 3 distractors from the same Tema + remaining from other Temas in the Unit
    const sameTopicDistractors = shuffleArray(
      fullUnitPool
        .filter(
          (other) =>
            other.term !== item.term && other.topic.id === item.topic.id,
        )
        .map((other) => other.term),
    ).slice(0, 3);

    const otherTopicDistractors = shuffleArray(
      fullUnitPool
        .filter(
          (other) =>
            other.term !== item.term &&
            !sameTopicDistractors.includes(other.term),
        )
        .map((other) => other.term),
    );

    const distractors = [...sameTopicDistractors];
    for (const d of otherTopicDistractors) {
      if (distractors.length >= 5) break;
      distractors.push(d);
    }

    return {
      id: `__curapid-${item.topic.id}-${item.sectionId}-${idx}`,
      term: item.term,
      description: item.description,
      topicId: item.topic.id,
      sectionId: item.sectionId,
      sectionLabel: item.sectionLabel,
      sectionOrder: item.sectionOrder,
      options: shuffleArray([item.term, ...distractors]),
    };
  });
}

/**
 * Per-Apartado pre-study diagnostic (matching-only, zero FSRS impact, zero MCQ exposure).
 * Driven purely by how many core concepts exist in that Apartado (auto-chunked into 3–5 pair rounds).
 * Returns [] if an Apartado has fewer than 3 concepts (those still feed Tema triage & rapid revision).
 */
export function buildSectionDiagnosticDeck(
  topic: StudyTopic,
  sectionId: string,
): StudyMatchCard[] {
  const section = topic.sections.find((s) => s.id === sectionId);
  const rawPairs = section?.diagnosticPairs ?? [];
  if (!section || rawPairs.length < 3) return [];

  const taggedPairs: StudyMatchPair[] = rawPairs.map((p) => ({
    ...p,
    sectionId: section.id,
    sectionLabel: `Apartado ${section.number}`,
  }));
  const chunks = chunkDiagnosticPairs(taggedPairs, 5);
  return chunks.map((pairs, idx) => ({
    id: `__diag-${topic.id}-${section.id}-r${idx + 1}`,
    type: "match",
    sectionId: section.id,
    topic: `Apartado ${section.number} · ${section.title}`,
    difficulty: 1,
    prompt:
      chunks.length > 1
        ? `Diagnóstico del Apartado ${section.number} (bloque ${idx + 1} de ${chunks.length}): empareja cada concepto clave con su idea principal antes de estudiar.`
        : `Diagnóstico del Apartado ${section.number}: empareja cada concepto clave con su idea principal antes de estudiar.`,
    pairs,
  }));
}

/**
 * Builds a Tema-level Pre-Study Triage Diagnostic:
 * - When `diagnosticPairs` are defined across sections, samples 1 core concept per Apartado
 *   (chunked into balanced 3–5 pair matching rounds) so every Apartado is covered with zero MCQ spoilage.
 * - Falls back to the legacy 2-MCQ + glossary match deck if a topic has no `diagnosticPairs`.
 */
export function buildPretestDeck(topic: StudyTopic): StudyCard[] {
  const sectionsWithPairs = topic.sections.filter(
    (s) => s.diagnosticPairs && s.diagnosticPairs.length > 0,
  );

  if (sectionsWithPairs.length >= 3) {
    const sampled: StudyMatchPair[] = sectionsWithPairs.map((sec) => {
      const pool = sec.diagnosticPairs!;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      return {
        ...picked,
        sectionId: sec.id,
        sectionLabel: `Apartado ${sec.number}`,
      };
    });
    const chunks = chunkDiagnosticPairs(sampled, 4);
    return chunks.map((pairs, idx) => ({
      id: `__triage-${topic.id}-r${idx + 1}`,
      type: "match",
      sectionId: pairs[0]?.sectionId ?? topic.sections[0]?.id ?? "glosario",
      topic: `Diagnóstico del Tema ${topic.topicNumber} (bloque ${idx + 1}/${chunks.length})`,
      difficulty: 1,
      prompt:
        chunks.length > 1
          ? `Diagnóstico general · bloque ${idx + 1} de ${chunks.length}: empareja cada concepto (1 por apartado) para detectar qué apartados priorizar.`
          : `Diagnóstico general del Tema ${topic.topicNumber}: empareja cada concepto clave para detectar qué apartados priorizar.`,
      pairs,
    }));
  }

  // Fallback for topics without section diagnosticPairs
  const mcqs = topic.cards.filter(
    (c): c is Extract<StudyCard, { type: "mcq" }> =>
      c.type === "mcq" && c.sectionId !== "glosario",
  );

  const prioritized = [...mcqs].sort((a, b) => {
    const aFlag = a.isPretestCore ? 0 : 1;
    const bFlag = b.isPretestCore ? 0 : 1;
    if (aFlag !== bFlag) return aFlag - bFlag;
    return a.difficulty - b.difficulty;
  });

  const pickedMcqs: StudyCard[] = [];
  const usedSections = new Set<string>();
  for (const card of prioritized) {
    if (pickedMcqs.length >= 2) break;
    if (!usedSections.has(card.sectionId)) {
      pickedMcqs.push(card);
      usedSections.add(card.sectionId);
    }
  }

  const glossaryMatch = topic.cards.find(
    (c) => c.type === "match" && c.sectionId === "glosario",
  );
  const fallbackMatch =
    glossaryMatch ?? topic.cards.find((c) => c.type === "match");

  const deck: StudyCard[] = [...pickedMcqs];
  if (fallbackMatch) {
    deck.push(fallbackMatch);
  } else if (prioritized.length > pickedMcqs.length) {
    const extra = prioritized.find((c) => !pickedMcqs.includes(c));
    if (extra) deck.push(extra);
  }
  return deck;
}

/**
 * Builds a Pre-Exam Rapid Conceptual Revision deck ("Repaso exprés") pooling
 * ALL Apartado `diagnosticPairs` + non-duplicate Glossary entries into crisp 5-pair matching rounds.
 */
export function buildRapidRevisionDeck(topic: StudyTopic): StudyMatchCard[] {
  const allPairs = shuffleArray(collectTopicDiagnosticPairs(topic));
  if (allPairs.length < 3) return [];
  const chunks = chunkDiagnosticPairs(allPairs, 5);
  return chunks.map((pairs, idx) => ({
    id: `__rapid-${topic.id}-r${idx + 1}`,
    type: "match",
    sectionId: "glosario",
    topic: `Repaso exprés · Tema ${topic.topicNumber} (bloque ${idx + 1}/${chunks.length})`,
    difficulty: 1,
    prompt: `Repaso rápido de examen · bloque ${idx + 1} de ${chunks.length}: empareja todos los conceptos clave y definiciones del tema.`,
    pairs,
  }));
}

export function buildWeakSpotAiPrompt(spots: WeakSpotGroup[]): string {
  if (spots.length === 0) return "";
  const lines = spots.map((s) => {
    const concepts = s.weakCards
      .map(
        (w) =>
          `${w.card.topic} (recuerdo examen ${w.info.examRecallPct}%, estabilidad ${w.info.stabilityDays.toFixed(1)}d, fallos ${w.info.totalMisses}${w.info.hasActiveHighConfMiss ? ", error de alta confianza" : ""})`,
      )
      .join("; ");
    const origin = s.topic
      ? `${s.topic.unitTitle} · Tema ${s.topic.topicNumber} (${s.topic.sourcePdf})`
      : s.sourceLabel;
    return `- ${origin} → ${s.sectionTitle}: ${concepts}`;
  });

  return [
    "Necesito reforzar estos puntos débiles detectados por mi sistema FSRS:",
    ...lines,
    "",
    "Por favor:",
    "1) Explícame estos conceptos con otra intuición visual o ejemplo práctico (en español con términos clave en inglés entre paréntesis).",
    "2) Genera 5 preguntas nuevas estilo examen UE con distractores plausibles y escenarios de transferencia listas para añadir a mi banco de estudio.",
  ].join("\n");
}
