export type StudyDiagramId =
  | "train-val-test"
  | "overfitting-interactive"
  | "cross-validation"
  | "confusion-matrix"
  | "roc-auc-interactive"
  | "data-leakage"
  | "log-scale"
  | "grid-vs-random-interactive"
  | "bayesian-loop"
  | "nested-cv";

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
  examTraps?: StudyExamTrap[];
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

export interface StudyMcqCard extends BaseStudyCard {
  type: "mcq";
  isScenario?: boolean; // Practical scenario / diagnostic question
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  /** 1-to-1 rationale per option explaining why each choice is right or wrong */
  optionRationales?: [string, string, string, string];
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

export interface StudyUnitOutline {
  unitNumber: number;
  title: string;
  plannedTopics?: number;
}

export interface StudyCourseOutline {
  courseId: string; // matches MODULES[].id
  units: StudyUnitOutline[];
}
