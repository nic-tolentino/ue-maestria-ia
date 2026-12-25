import type { StudyCourseOutline, StudyTopic } from "@/types/study";
import { ML_U5_T1 } from "./ml-u5-t1";
import { ML_U5_T2 } from "./ml-u5-t2";

export const STUDY_TOPICS: StudyTopic[] = [ML_U5_T1, ML_U5_T2];

/**
 * 1st Semester Course -> Unit outlines matching Canvas / UE Valencia structure.
 * Authored StudyTopics attach automatically via (courseId, unitNumber).
 */
export const STUDY_COURSE_OUTLINES: StudyCourseOutline[] = [
  {
    courseId: "intro-ds-ia",
    units: [
      { unitNumber: 1, title: "Fundamentos de la ciencia de datos", plannedTopics: 3 },
      { unitNumber: 2, title: "Ingeniería en la ciencia de datos", plannedTopics: 4 },
      { unitNumber: 3, title: "Fundamentos de la inteligencia artificial", plannedTopics: 5 },
      { unitNumber: 4, title: "Ética y legalidad en la IA", plannedTopics: 3 },
      { unitNumber: 5, title: "Casos de uso de IA", plannedTopics: 1 },
    ],
  },
  {
    courseId: "ml",
    units: [
      { unitNumber: 1, title: "Introducción al machine learning", plannedTopics: 2 },
      { unitNumber: 2, title: "Modelos supervisados. Casos de uso", plannedTopics: 2 },
      { unitNumber: 3, title: "Machine learning no supervisado", plannedTopics: 2 },
      { unitNumber: 4, title: "Aprendizaje por refuerzo", plannedTopics: 3 },
      { unitNumber: 5, title: "Optimización y validación de modelos", plannedTopics: 3 },
      { unitNumber: 6, title: "Machine learning en entornos reales", plannedTopics: 2 },
    ],
  },
  {
    courseId: "deep-learning",
    units: [
      { unitNumber: 1, title: "Fundamentos de redes neuronales", plannedTopics: 2 },
      { unitNumber: 2, title: "Arquitecturas profundas (CNN / RNN)", plannedTopics: 2 },
      { unitNumber: 3, title: "Optimización y regularización", plannedTopics: 2 },
    ],
  },
  {
    courseId: "genai",
    units: [
      { unitNumber: 1, title: "Modelos generativos y LLMs", plannedTopics: 2 },
    ],
  },
  {
    courseId: "nlp",
    units: [
      { unitNumber: 1, title: "Fundamentos de NLP", plannedTopics: 2 },
    ],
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
