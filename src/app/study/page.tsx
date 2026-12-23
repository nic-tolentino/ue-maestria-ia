import type { Metadata } from "next";
import { StudyShell } from "@/components/study/StudyShell";

export const metadata: Metadata = {
  title: "Estudio · Máster en IA · Universidad Europea",
  description:
    "Resúmenes estructurados por asignatura, unidad y tema (PDF), visualizaciones interactivas, repaso espaciado FSRS y sincronización anónima.",
};

interface StudyPageProps {
  searchParams: Promise<{ topic?: string; sync?: string }>;
}

export default async function StudyPage({ searchParams }: StudyPageProps) {
  const params = await searchParams;
  return (
    <StudyShell
      initialTopicId={params.topic}
      initialSyncKey={params.sync}
    />
  );
}
