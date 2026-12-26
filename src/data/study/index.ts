import type {
  StudyCourseOutline,
  StudyQuestionPack,
  StudyTopic,
} from "@/types/study";
import { ML_U1_T1 } from "./ml-u1-t1";
import { ML_U1_T2 } from "./ml-u1-t2";
import { ML_U5_T1 } from "./ml-u5-t1";
import { ML_U5_T2 } from "./ml-u5-t2";
import { ML_U5_T3 } from "./ml-u5-t3";
import { ML_U5_DISCRIMINATION_PACK } from "./packs/ml-u5-discrimination";

export const STUDY_TOPICS: StudyTopic[] = [
  ML_U1_T1,
  ML_U1_T2,
  ML_U5_T1,
  ML_U5_T2,
  ML_U5_T3,
];

export const STUDY_PACKS: StudyQuestionPack[] = [ML_U5_DISCRIMINATION_PACK];

/**
 * 1st Semester Course -> Unit outlines matching Canvas / UE Valencia structure.
 * Authored StudyTopics attach automatically via (courseId, unitNumber).
 * External classmate guides & Canvas PDFs live natively in each unit's `resources[]`.
 */
export const STUDY_COURSE_OUTLINES: StudyCourseOutline[] = [
  {
    courseId: "intro-ds-ia",
    units: [
      {
        unitNumber: 1,
        title: "Fundamentos de la ciencia de datos",
        plannedTopics: 3,
      },
      {
        unitNumber: 2,
        title: "Ingeniería en la ciencia de datos",
        plannedTopics: 4,
      },
      {
        unitNumber: 3,
        title: "Fundamentos de la inteligencia artificial",
        plannedTopics: 5,
      },
      { unitNumber: 4, title: "Ética y legalidad en la IA", plannedTopics: 3 },
      { unitNumber: 5, title: "Casos de uso de IA", plannedTopics: 1 },
    ],
  },
  {
    courseId: "ml",
    units: [
      {
        unitNumber: 1,
        title: "Introducción al machine learning",
        plannedTopics: 2,
        resources: [
          {
            id: "ml-u1-milton",
            title: "Guía interactiva · Unidad 1 (Claude)",
            author: "Milton Douglas",
            kind: "interactive-guide",
            url: "https://claude.ai/artifact/65Gv3AosUVNzpj6u2rY7P9",
            description:
              "Guía interactiva aportada por un compañero con resúmenes visuales y preguntas de autoevaluación de la Unidad 1.",
          },
          {
            id: "ml-u1-pdf-t1",
            title: "Tema 1 · Fundamentos de machine learning (VAL_PGIA02_UA1_T01.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568037",
          },
          {
            id: "ml-u1-pdf-t2",
            title: "Tema 2 · Tipos de machine learning (VAL_PGIA02_UA1_T02.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568038",
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Modelos supervisados. Casos de uso",
        plannedTopics: 2,
        resources: [
          {
            id: "ml-u2-milton",
            title: "Guía interactiva · Unidad 2 (Claude)",
            author: "Milton Douglas",
            kind: "interactive-guide",
            url: "https://claude.ai/artifact/JzFXahtqtMTxvyQ5sLdexn",
            description:
              "Guía interactiva de compañero para modelos supervisados (clasificación, regresión y casos de uso).",
          },
          {
            id: "ml-u2-pdf-t1",
            title: "Tema 1 · Descripción de modelos supervisados (VAL_PGIA02_UA2_T01.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568044",
          },
          {
            id: "ml-u2-pdf-t2",
            title: "Tema 2 · Casos de uso supervisado (VAL_PGIA02_UA2_T02.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568045",
          },
        ],
      },
      {
        unitNumber: 3,
        title: "Machine learning no supervisado",
        plannedTopics: 2,
        resources: [
          {
            id: "ml-u3-milton",
            title: "Guía interactiva · Unidad 3 (Claude)",
            author: "Milton Douglas",
            kind: "interactive-guide",
            url: "https://claude.ai/artifact/L3BzRHmadnm5JDZUUb8cwA",
            description:
              "Guía interactiva de compañero sobre clustering, reducción de dimensionalidad y casos no supervisados.",
          },
          {
            id: "ml-u3-pdf-t1",
            title: "Tema 1 · Descripción de modelos no supervisados (VAL_PGIA02_UA3_T01.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568053",
          },
          {
            id: "ml-u3-pdf-t2",
            title: "Tema 2 · Casos de uso no supervisado (VAL_PGIA02_UA3_T02.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568054",
          },
        ],
      },
      {
        unitNumber: 4,
        title: "Aprendizaje por refuerzo",
        plannedTopics: 3,
        resources: [
          {
            id: "ml-u4-milton",
            title: "Guía interactiva · Unidad 4 (Claude)",
            author: "Milton Douglas",
            kind: "interactive-guide",
            url: "https://claude.ai/artifact/BYhYs4EotuVuE6tqJYAH9o",
            description:
              "Guía interactiva de compañero sobre MDP, Q-Learning, SARSA y Deep Reinforcement Learning.",
          },
          {
            id: "ml-u4-pdf-t1",
            title: "Tema 1 · Fundamentos de aprendizaje por refuerzo (VAL_PGIA02_UA4_T01.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568062",
          },
          {
            id: "ml-u4-pdf-t2",
            title: "Tema 2 · Algoritmos clásicos de RL (VAL_PGIA02_UA4_T02.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568063",
          },
          {
            id: "ml-u4-pdf-t3",
            title: "Tema 3 · Deep reinforcement learning (VAL_PGIA02_UA4_T03.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568064",
          },
        ],
      },
      {
        unitNumber: 5,
        title: "Optimización y validación de modelos",
        plannedTopics: 3,
        resources: [
          {
            id: "ml-u5-pdf-t1",
            title: "Tema 1 · Evaluación avanzada y validación (VAL_PGIA02_UA5_T01.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568071",
          },
          {
            id: "ml-u5-pdf-t2",
            title: "Tema 2 · Optimización de hiperparámetros (VAL_PGIA02_UA5_T02.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568072",
          },
          {
            id: "ml-u5-pdf-t3",
            title: "Tema 3 · Automatización del entrenamiento (VAL_PGIA02_UA5_T03.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568073",
          },
        ],
      },
      {
        unitNumber: 6,
        title: "Machine learning en entornos reales",
        plannedTopics: 2,
        resources: [
          {
            id: "ml-u6-pdf-t1",
            title: "Tema 1 · AutoML y automatización inteligente (VAL_PGIA02_UA6_T01.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568078",
          },
          {
            id: "ml-u6-pdf-t2",
            title: "Tema 2 · Despliegue y monitorización (VAL_PGIA02_UA6_T02.pdf)",
            author: "Universidad Europea (Canvas)",
            kind: "pdf",
            url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568079",
          },
        ],
      },
    ],
  },
  {
    courseId: "deep-learning",
    units: [
      {
        unitNumber: 1,
        title: "Fundamentos de redes neuronales",
        plannedTopics: 2,
      },
      {
        unitNumber: 2,
        title: "Arquitecturas profundas (CNN / RNN)",
        plannedTopics: 2,
      },
      {
        unitNumber: 3,
        title: "Optimización y regularización",
        plannedTopics: 2,
      },
    ],
  },
  {
    courseId: "genai",
    units: [{ unitNumber: 1, title: "Modelos generativos y LLMs", plannedTopics: 2 }],
  },
  {
    courseId: "nlp",
    units: [{ unitNumber: 1, title: "Fundamentos de NLP", plannedTopics: 2 }],
  },
];

export function getStudyTopicById(id: string): StudyTopic | undefined {
  return STUDY_TOPICS.find((t) => t.id === id);
}

export function getStudyTopicsForCourse(courseId: string): StudyTopic[] {
  return STUDY_TOPICS.filter((t) => t.courseId === courseId).sort(
    (a, b) => a.unitNumber - b.unitNumber || a.topicNumber - b.topicNumber,
  );
}

export function getStudyPacksForUnit(
  courseId: string,
  unitNumber: number,
): StudyQuestionPack[] {
  return STUDY_PACKS.filter(
    (p) => p.courseId === courseId && p.unitNumber === unitNumber,
  );
}

export function getStudyPacksForCourse(courseId: string): StudyQuestionPack[] {
  return STUDY_PACKS.filter((p) => p.courseId === courseId);
}
