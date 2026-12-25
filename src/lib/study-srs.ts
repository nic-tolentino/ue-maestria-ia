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
  StudyQuestionPack,
  StudyTopic,
} from "@/types/study";

export const STUDY_STORAGE_KEY = "ue-study-fsrs-v1";
const MIN_TARGET_STABILITY_DAYS = 21; // Floor once exam is < 3 weeks away or passed
const MAX_TARGET_STABILITY_DAYS = 120; // Cap for very distant exams

const SEMESTER_EXAM_DATES: Record<1 | 2, { iso: string; labelEs: string }> = {
  1: { iso: "2027-04-10", labelEs: "10 abr 2027" },
  2: { iso: "2027-07-10", labelEs: "10 jul 2027" },
};

export interface CourseExamInfo {
  examDateIso: string;
  examDateLabelEs: string;
  daysUntilExam: number;
  targetStabilityDays: number;
}

export function getCourseExamInfo(
  courseId?: string,
  now: Date = new Date(),
): CourseExamInfo {
  const mod = courseId ? MODULES.find((m) => m.id === courseId) : undefined;
  const sem: 1 | 2 = mod?.semester === 2 ? 2 : 1;
  const cfg = SEMESTER_EXAM_DATES[sem];
  const examMs = Date.parse(`${cfg.iso}T09:00:00Z`);
  const daysUntilExam = Math.max(
    0,
    Math.ceil((examMs - now.getTime()) / (24 * 60 * 60 * 1000)),
  );
  const targetStabilityDays =
    daysUntilExam > 0
      ? Math.max(
          MIN_TARGET_STABILITY_DAYS,
          Math.min(MAX_TARGET_STABILITY_DAYS, daysUntilExam),
        )
      : MIN_TARGET_STABILITY_DAYS;

  return {
    examDateIso: cfg.iso,
    examDateLabelEs: cfg.labelEs,
    daysUntilExam,
    targetStabilityDays,
  };
}

const scheduler = fsrs({
  enable_fuzz: false,
  enable_short_term: false, // Day-level intervals (cleaner for daily study habit)
  request_retention: 0.9,
});

export type StudyGrade = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy
export type AnswerConfidence = "high" | "low";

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
  // Extra lightweight telemetry for weak-spot & hypercorrection detection
  totalMisses: number;
  highConfidenceMisses?: number;
  lastGrade?: StudyGrade;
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
}

export type MasteryStatus =
  | "Sin empezar"
  | "Aprendiendo"
  | "Consolidando"
  | "Dominado";

export interface CardMasteryInfo {
  seen: boolean;
  dueNow: boolean;
  masteryPct: number; // 0..100
  retrievability: number; // 0..1
  stabilityDays: number;
  difficulty: number;
  totalMisses: number;
  highConfidenceMisses: number;
  isWeak: boolean;
  status: MasteryStatus;
  dueDate: Date | null;
}

export interface AggregateMetrics {
  masteryPct: number;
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
  topic: StudyTopic;
  sectionId: string;
  sectionTitle: string;
  weakCards: Array<{ card: StudyCard; info: CardMasteryInfo }>;
  avgMasteryPct: number;
  totalMisses: number;
  highConfidenceMisses: number;
}

export function createEmptyStore(): StudyProgressStore {
  return {
    version: 1,
    cards: {},
    recentTopics: [],
    streak: { count: 0, lastDate: null },
    packStates: {},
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
            highConfidenceMisses: Number(rec.highConfidenceMisses ?? 0),
            lastGrade:
              rec.lastGrade === 1 ||
              rec.lastGrade === 2 ||
              rec.lastGrade === 3 ||
              rec.lastGrade === 4
                ? rec.lastGrade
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

    return { version: 1, cards, recentTopics, streak, packStates };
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

function toLocalDateKey(d: Date): string {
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

export function getMasteryStatus(
  masteryPct: number,
  seen: boolean,
): MasteryStatus {
  if (!seen || masteryPct === 0) return "Sin empezar";
  if (masteryPct < 50) return "Aprendiendo";
  if (masteryPct < 80) return "Consolidando";
  return "Dominado";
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
  confidence?: AnswerConfidence,
): StudyProgressStore {
  const prev = store.cards[cardId];
  const fsrsCard = toFsrsCard(prev, now);
  const nextCard = scheduler.next(fsrsCard, now, grade as Grade).card;

  const isHighConfMiss = grade === Rating.Again && confidence === "high";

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
      : now.toISOString(),
    totalMisses: (prev?.totalMisses ?? 0) + (grade === Rating.Again ? 1 : 0),
    highConfidenceMisses:
      (prev?.highConfidenceMisses ?? 0) + (isHighConfMiss ? 1 : 0),
    lastGrade: grade,
  };

  // Update daily streak
  const todayKey = toLocalDateKey(now);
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
  const { targetStabilityDays } = getCourseExamInfo(pack.courseId, now);
  return getCardsMetrics(pack.cards, store, now, targetStabilityDays);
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
        masteryPct: 0,
        seenCount: 0,
        totalCards: 0,
        dueCount: 0,
        newCount: 0,
        weakCount: 0,
        status: "Sin empezar",
      },
    };
  }
  const { targetStabilityDays } = getCourseExamInfo(active[0].courseId, now);
  const cards = active.flatMap((p) => p.cards);
  return {
    unlockedCount: active.length,
    metrics: getCardsMetrics(cards, store, now, targetStabilityDays),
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
 * Keeps the newest review per cardId, unions recentTopics by newest timestamp,
 * and preserves the latest/longest active streak.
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
    const maxHighConf = Math.max(
      lCard.highConfidenceMisses ?? 0,
      rCard.highConfidenceMisses ?? 0,
    );
    if (rTime > lTime || (rTime === lTime && rCard.reps > lCard.reps)) {
      mergedCards[cardId] = { ...rCard, highConfidenceMisses: maxHighConf };
    } else {
      mergedCards[cardId] = { ...lCard, highConfidenceMisses: maxHighConf };
    }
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

  return {
    version: 1,
    cards: mergedCards,
    recentTopics: mergedRecent,
    streak: mergedStreak,
    packStates: mergedPackStates,
  };
}

export function getCardMastery(
  store: StudyProgressStore,
  cardId: string,
  now: Date = new Date(),
  targetStabilityDays: number = MIN_TARGET_STABILITY_DAYS,
): CardMasteryInfo {
  const rec = store.cards[cardId];
  if (!rec || rec.reps === 0) {
    return {
      seen: false,
      dueNow: false,
      masteryPct: 0,
      retrievability: 0,
      stabilityDays: 0,
      difficulty: 0,
      totalMisses: 0,
      highConfidenceMisses: 0,
      isWeak: false,
      status: "Sin empezar",
      dueDate: null,
    };
  }

  const card = toFsrsCard(rec, now);
  const retrievability = Number(scheduler.retrievability(card, now));
  const consolidation = Math.min(
    1,
    Math.log(1 + Math.max(0, rec.stability)) /
      Math.log(1 + Math.max(MIN_TARGET_STABILITY_DAYS, targetStabilityDays)),
  );
  const masteryPct = Math.round(
    Math.max(0, Math.min(1, retrievability * consolidation)) * 100,
  );

  // Consider a card due if its local due date is today or earlier
  const todayKey = toLocalDateKey(now);
  const dueKey = toLocalDateKey(card.due);
  const dueNow = dueKey <= todayKey;

  const highConfidenceMisses = rec.highConfidenceMisses ?? 0;

  const isWeak =
    rec.lastGrade === Rating.Again ||
    (rec.totalMisses > 0 && rec.stability < 5) ||
    (highConfidenceMisses > 0 && rec.stability < 7) ||
    rec.difficulty >= 7.0;

  return {
    seen: true,
    dueNow,
    masteryPct,
    retrievability,
    stabilityDays: rec.stability,
    difficulty: rec.difficulty,
    totalMisses: rec.totalMisses,
    highConfidenceMisses,
    isWeak,
    status: getMasteryStatus(masteryPct, true),
    dueDate: card.due,
  };
}

export function getCardsMetrics(
  cards: StudyCard[],
  store: StudyProgressStore,
  now: Date = new Date(),
  targetStabilityDays: number = MIN_TARGET_STABILITY_DAYS,
): AggregateMetrics {
  const totalCards = cards.length;
  if (totalCards === 0) {
    return {
      masteryPct: 0,
      seenCount: 0,
      totalCards: 0,
      dueCount: 0,
      newCount: 0,
      weakCount: 0,
      status: "Sin empezar",
    };
  }

  let sumMastery = 0;
  let seenCount = 0;
  let dueCount = 0;
  let newCount = 0;
  let weakCount = 0;

  for (const c of cards) {
    const info = getCardMastery(store, c.id, now, targetStabilityDays);
    sumMastery += info.masteryPct;
    if (info.seen) {
      seenCount++;
      if (info.dueNow) dueCount++;
      if (info.isWeak) weakCount++;
    } else {
      newCount++;
    }
  }

  const masteryPct = Math.round(sumMastery / totalCards);
  return {
    masteryPct,
    seenCount,
    totalCards,
    dueCount,
    newCount,
    weakCount,
    status: getMasteryStatus(masteryPct, seenCount > 0),
  };
}

export function getTopicMetrics(
  topic: StudyTopic,
  store: StudyProgressStore,
  now: Date = new Date(),
): AggregateMetrics {
  const { targetStabilityDays } = getCourseExamInfo(topic.courseId, now);
  return getCardsMetrics(topic.cards, store, now, targetStabilityDays);
}

export function getSectionMetrics(
  topic: StudyTopic,
  sectionId: string,
  store: StudyProgressStore,
  now: Date = new Date(),
): AggregateMetrics {
  const { targetStabilityDays } = getCourseExamInfo(topic.courseId, now);
  const sectionCards = topic.cards.filter((c) => c.sectionId === sectionId);
  return getCardsMetrics(sectionCards, store, now, targetStabilityDays);
}

export function getCourseMetrics(
  courseId: string,
  topics: StudyTopic[],
  store: StudyProgressStore,
  now: Date = new Date(),
): AggregateMetrics {
  const { targetStabilityDays } = getCourseExamInfo(courseId, now);
  const cards = topics
    .filter((t) => t.courseId === courseId)
    .flatMap((t) => t.cards);
  return getCardsMetrics(cards, store, now, targetStabilityDays);
}

/**
 * Builds today's spaced-repetition queue strictly from cards the learner has
 * ALREADY studied (`info.seen && info.dueNow`). Unseen cards are never mixed
 * in automatically — learners add new cards to their routine by studying a
 * topic/section first and practicing it.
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
    const { targetStabilityDays } = getCourseExamInfo(topic.courseId, now);
    for (const card of topic.cards) {
      const info = getCardMastery(store, card.id, now, targetStabilityDays);
      if (info.seen && info.dueNow) {
        dueOrWeak.push({
          topic,
          card,
          reason: info.isWeak ? "weak" : "due",
          priority: (info.isWeak ? -100 : 0) + info.masteryPct,
        });
      }
    }
  }

  // Also include due cards from currently UNLOCKED optional packs (pausing a pack stops its reviews without deleting history)
  for (const pack of packs) {
    if (!isPackUnlocked(store, pack.id)) continue;
    const { targetStabilityDays } = getCourseExamInfo(pack.courseId, now);
    for (const card of pack.cards) {
      const info = getCardMastery(store, card.id, now, targetStabilityDays);
      if (info.seen && info.dueNow) {
        dueOrWeak.push({
          pack,
          card,
          reason: info.isWeak ? "weak" : "due",
          priority: (info.isWeak ? -100 : 0) + info.masteryPct,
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
): WeakSpotGroup[] {
  const groups = new Map<string, WeakSpotGroup>();

  for (const topic of topics) {
    const { targetStabilityDays } = getCourseExamInfo(topic.courseId, now);
    for (const card of topic.cards) {
      const info = getCardMastery(store, card.id, now, targetStabilityDays);
      if (!info.isWeak) continue;

      const key = `${topic.id}::${card.sectionId}`;
      const existing = groups.get(key);
      if (existing) {
        existing.weakCards.push({ card, info });
        existing.totalMisses += info.totalMisses;
        existing.highConfidenceMisses += info.highConfidenceMisses;
      } else {
        const sec = topic.sections.find((s) => s.id === card.sectionId);
        groups.set(key, {
          topic,
          sectionId: card.sectionId,
          sectionTitle:
            card.sectionId === "glosario"
              ? "Glosario rápido (términos clave)"
              : sec
                ? `${sec.number}. ${sec.title}`
                : card.topic,
          weakCards: [{ card, info }],
          avgMasteryPct: info.masteryPct,
          totalMisses: info.totalMisses,
          highConfidenceMisses: info.highConfidenceMisses,
        });
      }
    }
  }

  const list = Array.from(groups.values()).map((g) => ({
    ...g,
    avgMasteryPct: Math.round(
      g.weakCards.reduce((acc, w) => acc + w.info.masteryPct, 0) /
        g.weakCards.length,
    ),
  }));

  list.sort(
    (a, b) =>
      b.highConfidenceMisses - a.highConfidenceMisses ||
      b.totalMisses - a.totalMisses ||
      a.avgMasteryPct - b.avgMasteryPct,
  );
  return list;
}

/**
 * Builds a focused 3-card Pre-Study Diagnostic from the topic's own core deck:
 * - 2 core concept MCQs from distinct sections (preferring `isPretestCore` or foundational difficulty)
 * - 1 glossary matching block (to prime key vocabulary before reading)
 */
export function buildPretestDeck(topic: StudyTopic): StudyCard[] {
  const mcqs = topic.cards.filter(
    (c): c is Extract<StudyCard, { type: "mcq" }> =>
      c.type === "mcq" && c.sectionId !== "glosario",
  );

  // Prioritize explicitly tagged core pretest questions, then difficulty 1/2 across distinct sections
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

export function buildWeakSpotAiPrompt(spots: WeakSpotGroup[]): string {
  if (spots.length === 0) return "";
  const lines = spots.map((s) => {
    const concepts = s.weakCards
      .map(
        (w) =>
          `${w.card.topic} (dominio ${w.info.masteryPct}%, estabilidad ${w.info.stabilityDays.toFixed(1)}d, fallos ${w.info.totalMisses})`,
      )
      .join("; ");
    return `- ${s.topic.unitTitle} · Tema ${s.topic.topicNumber} (${s.topic.sourcePdf}) → ${s.sectionTitle}: ${concepts}`;
  });

  return [
    "Necesito reforzar estos puntos débiles detectados por mi sistema FSRS:",
    ...lines,
    "",
    "Por favor:",
    "1) Explícame estos conceptos con otra intuición visual o ejemplo práctico (en español con términos clave en inglés entre paréntesis).",
    "2) Genera 5 preguntas nuevas estilo examen UE (mezcla de test y recuerdo activo) listas para añadir a mi banco de estudio.",
  ].join("\n");
}
