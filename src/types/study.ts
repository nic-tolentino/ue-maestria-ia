export type StudyDiagramId =
  | "ai-ml-dl-nesting"
  | "ml-paradigm-compare"
  | "ml-project-lifecycle"
  | "train-val-test"
  | "overfitting-interactive"
  | "cross-validation"
  | "confusion-matrix"
  | "roc-auc-interactive"
  | "data-leakage"
  | "log-scale"
  | "grid-vs-random-interactive"
  | "bayesian-loop"
  | "nested-cv"
  | "notebook-to-pipeline"
  | "ml-lineage-triad"
  | "dag-orchestration-interactive";

export interface StudyFormulaLine {
  label?: string;
  formula: string;
}

export interface StudyFormula {
  name: string;
  lines: StudyFormulaLine[];
  annotations: string[];
  codeBridge?: string;
}

export interface StudyConceptBullet {
  label: string;
  formula?: string;
  text: string;
}

export interface StudyConcept {
  term: string;
  formula?: string;
  detail?: string;
  bullets?: StudyConceptBullet[];
  fullWidth?: boolean;
}

export interface StudyExamTrap {
  title: string;
  point: string;
}

export interface StudySection {
  id: string;
  number: string; // e.g. "1", "2"
  title: string;
  intuition: string;
  keyConcepts?: StudyConcept[];
  formulas?: StudyFormula[];
  codeBridge?: string;
  diagramId?: StudyDiagramId;
  /** Optional placement for the visual diagram inside the section (default: "before-concepts") */
  diagramPlacement?: "before-concepts" | "after-concepts";
  examTraps?: StudyExamTrap[];
  /**
   * Natural, concept-driven pairs (no fixed quota) powering:
   * 1) Per-Apartado pre-study diagnostic (when >= 3 pairs)
   * 2) Per-Tema triage diagnostic (sampling across all Apartados)
   * 3) Pre-exam rapid conceptual revision (pooled with Glossary)
   */
  diagnosticPairs?: StudyMatchPair[];
}

export interface StudyGlossaryItem {
  es: string;
  en: string;
  note?: string;
}

export interface BaseStudyCard {
  id: string;
  sectionId: string;
  topic: string;
  difficulty: 1 | 2 | 3;
  prompt: string;
}

export interface StudyMcqVariant {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  optionRationales?: [string, string, string, string];
}

export interface StudyMcqCard extends BaseStudyCard {
  type: "mcq";
  isScenario?: boolean; // Practical scenario / diagnostic question
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  /** 1-to-1 rationale per option explaining why each choice is right or wrong */
  optionRationales?: [string, string, string, string];
  /** Optional sibling transfer scenarios sharing the same FSRS concept ID */
  variants?: StudyMcqVariant[];
  /** Optional flag marking a core concept ideal for the Pre-Study Diagnostic */
  isPretestCore?: boolean;
}

export interface StudyMultiSelectCard extends BaseStudyCard {
  type: "multi";
  isScenario?: boolean;
  options: string[]; // 5 to 8 options
  correctIndices: number[]; // Exact set of correct option indices
  explanation: string;
  /** 1-to-1 rationale per option explaining why each choice belongs or not */
  optionRationales?: string[];
}

export interface StudyMatchPair {
  term: string; // e.g. "Sobreajuste (Overfitting)"
  description: string; // Key idea / description
  /** Optional origin Apartado ID (populated when sampling across sections for Tema diagnostics) */
  sectionId?: string;
  /** Optional display label of the origin Apartado (e.g. "Apartado 4") */
  sectionLabel?: string;
}

export interface StudyMatchCard extends BaseStudyCard {
  type: "match";
  pairs: StudyMatchPair[];
}

export type StudyCard =
  | StudyMcqCard
  | StudyMultiSelectCard
  | StudyMatchCard;

/**
 * 1 StudyTopic corresponds to 1 official UE PDF ("Tema", e.g. VAL_PGIA02_UA5_T01.pdf),
 * grouped under Asignatura (courseId -> MODULES[].id) -> Unidad (unitNumber).
 */
export interface StudyTopic {
  id: string; // e.g. "ml-u5-t1"
  courseId: string; // matches MODULES[].id in src/data/modules.ts
  unitNumber: number;
  unitTitle: string;
  topicNumber: number;
  title: string;
  subtitle: string;
  sourcePdf: string; // e.g. "VAL_PGIA02_UA5_T01.pdf"
  canvasUrl?: string;
  estimatedMinutes: number;
  overview: string;
  sections: StudySection[];
  glossary: StudyGlossaryItem[];
  cards: StudyCard[];
}

export interface StudyUnitResource {
  id: string;
  title: string;
  author: string; // e.g. "Milton Douglas" or "Universidad Europea (Canvas)"
  kind: "interactive-guide" | "pdf" | "video" | "notes";
  url: string;
  description?: string;
}

export type StudyPackKind = "companion" | "deep-dive" | "discrimination";

export interface StudyQuestionPack {
  id: string; // e.g. "ml-u5-discrimination"
  courseId: string;
  unitNumber: number;
  topicId?: string;
  resourceId?: string;
  title: string;
  subtitle: string;
  author?: string;
  kind: StudyPackKind;
  cards: StudyCard[];
}

export interface StudyUnitOutline {
  unitNumber: number;
  title: string;
  plannedTopics?: number;
  resources?: StudyUnitResource[];
}

export interface StudyCourseOutline {
  courseId: string; // matches MODULES[].id
  units: StudyUnitOutline[];
}
