"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  FileArchive,
  FileCode2,
  FileText,
  FolderOpen,
  Search,
  Video,
} from "lucide-react";
import { getCanvasResourcesForModule } from "@/data/canvas-resources";
import { getTranslations } from "@/lib/i18n";
import type {
  CanvasResourceItem,
  CanvasResourceKind,
  Locale,
  StreamFilter,
} from "@/types/calendar";
import { StreamBadge } from "./StreamBadge";

interface CanvasResourcesPanelProps {
  moduleId: string;
  streamFilter: StreamFilter;
  locale: Locale;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function KindBadge({ kind }: { kind: CanvasResourceKind }) {
  switch (kind) {
    case "pdf":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200/80">
          <FileText className="h-3 w-3" />
          PDF
        </span>
      );
    case "notebook":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200/80">
          <FileCode2 className="h-3 w-3" />
          Notebook
        </span>
      );
    case "data":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
          <Database className="h-3 w-3" />
          CSV
        </span>
      );
    case "archive":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 ring-1 ring-slate-200">
          <FileArchive className="h-3 w-3" />
          ZIP
        </span>
      );
    case "video":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 ring-1 ring-violet-200/80">
          <Video className="h-3 w-3" />
          Video
        </span>
      );
    case "assignment":
    case "quiz":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-200/80">
          <ClipboardList className="h-3 w-3" />
          {kind === "quiz" ? "Quiz" : "Tarea"}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
          File
        </span>
      );
  }
}

function getGroupPriority(groupName: string): number {
  if (groupName.startsWith("Unidad ")) return 0;
  if (groupName.startsWith("Espacio abierto")) return 1;
  return 2;
}

export function CanvasResourcesPanel({
  moduleId,
  streamFilter,
  locale,
}: CanvasResourcesPanelProps) {
  const t = getTranslations(locale);
  const entries = useMemo(
    () => getCanvasResourcesForModule(moduleId, streamFilter),
    [moduleId, streamFilter],
  );

  // Stay collapsed by default to keep UnitsView tidy; auto-collapse when switching modules
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setExpanded(false);
    setQuery("");
  }, [moduleId, streamFilter]);

  const entry = entries[0];

  const groupedItems = useMemo(() => {
    if (!entry) return [];
    const normalized = query.trim().toLowerCase();
    const filtered = normalized
      ? entry.items.filter(
          (item) =>
            item.title.toLowerCase().includes(normalized) ||
            (item.filename?.toLowerCase().includes(normalized) ?? false) ||
            item.group.toLowerCase().includes(normalized),
        )
      : entry.items;

    const map = new Map<string, CanvasResourceItem[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }

    return Array.from(map.entries()).sort(([a], [b]) => {
      const pa = getGroupPriority(a);
      const pb = getGroupPriority(b);
      if (pa !== pb) return pa - pb;
      return a.localeCompare(b, "es");
    });
  }, [entry, query]);

  // Hidden automatically when filtered to a stream with no matching Canvas stocktake (e.g., M11)
  if (!entry || entry.items.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <FolderOpen className="h-5 w-5 shrink-0 text-teal-700" />
            <h3 className="text-sm font-bold text-slate-900 sm:text-base">
              {t.canvasResourcesTitle}
            </h3>
            <StreamBadge stream={entry.stream} locale={locale} />
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {entry.items.length} {t.canvasResourcesCount}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {t.canvasResourcesM12Only} · Canvas #{entry.courseId}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <span>{expanded ? t.canvasResourcesHide : t.canvasResourcesShow}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.canvasResourcesSearchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>

          {groupedItems.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
              {t.canvasResourcesNoMatches}
            </p>
          ) : (
            <div className="space-y-2">
              {groupedItems.map(([groupName, groupItems]) => (
                <details
                  key={groupName}
                  open={Boolean(query.trim())}
                  className="group rounded-xl border border-slate-200 bg-slate-50/40"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-bold text-slate-800 select-none hover:bg-slate-50">
                    <span className="truncate">{groupName}</span>
                    <span className="inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold text-slate-500">
                      <span>{groupItems.length}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-slate-400 transition-transform group-open:rotate-180" />
                    </span>
                  </summary>

                  <div className="divide-y divide-slate-100 border-t border-slate-200 bg-white">
                    {groupItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <KindBadge kind={item.kind} />
                            {item.bytes !== undefined && (
                              <span className="text-[11px] font-medium text-slate-400">
                                {formatBytes(item.bytes)}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                            {item.title}
                          </p>
                          {item.filename && (
                            <p className="truncate font-mono text-[10px] text-slate-400">
                              {item.filename}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          {item.videoUrl && (
                            <a
                              href={item.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-800 transition hover:bg-violet-100"
                            >
                              <Video className="h-3 w-3" />
                              <span>{t.canvasResourcesVideo}</span>
                            </a>
                          )}
                          {item.downloadUrl && (
                            <a
                              href={item.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                              <Download className="h-3 w-3" />
                              <span>{t.canvasResourcesDownload}</span>
                            </a>
                          )}
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            <span>{t.canvasResourcesOpen}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
