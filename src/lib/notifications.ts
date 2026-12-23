import { classifySharedUrl } from "@/lib/schedule";
import type { ReportReason, SessionComment } from "@/types/calendar";

interface NotifyPayload {
  title: string;
  message: string;
  priority: "default" | "urgent";
  tags: string[];
  clickUrl?: string;
  actions?: string;
}

/**
 * Sends instant phone push notifications to the organizer.
 * Supports:
 *  1. ntfy.sh (easiest: install ntfy app on iOS/Android, set NTFY_TOPIC env var)
 *  2. Telegram Bot (set TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID)
 *  3. Generic Webhook (set NOTIFY_WEBHOOK_URL for Discord/Slack/etc.)
 *
 * Never throws so user actions succeed even if notification delivery fails.
 */
async function dispatchNotification(payload: NotifyPayload): Promise<void> {
  const ntfyTopic = process.env.NTFY_TOPIC?.trim();
  const ntfyServer = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(
    /\/+$/,
    "",
  );
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const telegramChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const webhookUrl = process.env.NOTIFY_WEBHOOK_URL?.trim();

  // Always log in server console so you can verify alerts during local dev
  console.info(
    `[NOTIFY:${payload.priority.toUpperCase()}] ${payload.title} — ${payload.message}`,
  );

  const tasks: Promise<unknown>[] = [];

  if (ntfyTopic) {
    const headers: Record<string, string> = {
      Title: payload.title,
      Priority: payload.priority === "urgent" ? "5" : "3",
      Tags: payload.tags.join(","),
    };
    if (payload.clickUrl) {
      headers.Click = payload.clickUrl;
    }
    if (payload.actions) {
      headers.Actions = payload.actions;
    }
    tasks.push(
      fetch(`${ntfyServer}/${encodeURIComponent(ntfyTopic)}`, {
        method: "POST",
        headers,
        body: payload.message,
        signal: AbortSignal.timeout(4000),
      }).catch((err) => console.error("[notify:ntfy]", err)),
    );
  }

  if (telegramToken && telegramChatId) {
    const prefix = payload.priority === "urgent" ? "🚨 " : "💬 ";
    const text = `${prefix}*${escapeTelegram(payload.title)}*\n${escapeTelegram(payload.message)}${
      payload.clickUrl ? `\n${payload.clickUrl}` : ""
    }`;
    tasks.push(
      fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text,
          parse_mode: "Markdown",
        }),
        signal: AbortSignal.timeout(4000),
      }).catch((err) => console.error("[notify:telegram]", err)),
    );
  }

  if (webhookUrl) {
    tasks.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Works out of the box for Slack (`text`) & Discord (`content`)
          text: `**${payload.title}**\n${payload.message}`,
          content: `**${payload.title}**\n${payload.message}`,
          priority: payload.priority,
          clickUrl: payload.clickUrl,
        }),
        signal: AbortSignal.timeout(4000),
      }).catch((err) => console.error("[notify:webhook]", err)),
    );
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}

function escapeTelegram(s: string): string {
  return s.replace(/[_*`[\]]/g, "\\$&");
}

function getSiteBaseUrl(): string | undefined {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const vercelPreview = process.env.VERCEL_URL?.trim();

  const rawBase = explicit || vercelProd || vercelPreview;
  if (!rawBase) return undefined;

  return /^https?:\/\//i.test(rawBase)
    ? rawBase.replace(/\/+$/, "")
    : `https://${rawBase.replace(/\/+$/, "")}`;
}

function buildSessionUrl(sessionId: string): string | undefined {
  const base = getSiteBaseUrl();
  return base ? `${base}/?session=${encodeURIComponent(sessionId)}` : undefined;
}

function buildAdminUrl(): string | undefined {
  const base = getSiteBaseUrl();
  return base ? `${base}/admin` : undefined;
}

export async function notifyNewComment(comment: SessionComment): Promise<void> {
  const urlKind = comment.sharedUrl
    ? classifySharedUrl(comment.sharedUrl)
    : null;
  const kindLabel =
    urlKind === "recording"
      ? " [Recording]"
      : urlKind === "meeting"
        ? " [Meeting link]"
        : "";
  const linkNote = comment.sharedUrl ? `\nLink: ${comment.sharedUrl}` : "";
  const sessionUrl = buildSessionUrl(comment.sessionId);
  const adminUrl = buildAdminUrl();
  const actions = [
    sessionUrl ? `view, Open Class, ${sessionUrl}` : null,
    adminUrl ? `view, Admin, ${adminUrl}` : null,
  ]
    .filter(Boolean)
    .join("; ");

  const tags =
    urlKind === "recording"
      ? ["movie_camera", "link"]
      : urlKind === "meeting"
        ? ["video_camera", "link"]
        : comment.sharedUrl
          ? ["link", "speech_balloon"]
          : ["speech_balloon"];

  await dispatchNotification({
    title: `New comment [${comment.stream}]${kindLabel} · ${comment.sessionId}`,
    message: `${comment.authorName}: ${comment.body}${linkNote}`,
    priority: "default",
    tags,
    clickUrl: sessionUrl,
    actions: actions || undefined,
  });
}

export async function notifyCommentReported(
  comment: SessionComment,
  reason: ReportReason,
  details?: string,
): Promise<void> {
  const detailLine = details ? `\nDetails: ${details}` : "";
  const adminUrl = buildAdminUrl();
  const sessionUrl = buildSessionUrl(comment.sessionId);
  const actions = [
    adminUrl ? `view, Triage in Admin, ${adminUrl}` : null,
    sessionUrl ? `view, Open Class, ${sessionUrl}` : null,
  ]
    .filter(Boolean)
    .join("; ");

  await dispatchNotification({
    title: `REPORTED comment (${comment.reportCount}x) · ${comment.sessionId}`,
    message: `Reason: ${reason}${detailLine}\nAuthor: ${comment.authorName} [${comment.stream}]\nText: "${comment.body}"`,
    priority: "urgent",
    tags: ["rotating_light", "warning"],
    clickUrl: adminUrl ?? sessionUrl,
    actions: actions || undefined,
  });
}

export interface StudyFeedbackInput {
  topicId: string;
  topicTitle: string;
  sectionLabel?: string;
  cardId?: string;
  cardPrompt?: string;
  reason: string;
  details: string;
  reporter?: string;
}

export async function notifyStudyFeedback(
  feedback: StudyFeedbackInput,
): Promise<void> {
  const base = getSiteBaseUrl();
  const studyUrl = base
    ? `${base}/study?topic=${encodeURIComponent(feedback.topicId)}`
    : undefined;

  const targetLine = feedback.cardId
    ? `Card: ${feedback.cardId}${feedback.cardPrompt ? ` ("${feedback.cardPrompt.slice(0, 120)}")` : ""}`
    : feedback.sectionLabel
      ? `Apartado: ${feedback.sectionLabel}`
      : `Tema completo: ${feedback.topicId}`;

  const reporterLine = feedback.reporter
    ? `\nEnviado por: ${feedback.reporter}`
    : "";

  await dispatchNotification({
    title: `Study feedback · ${feedback.topicId}${feedback.cardId ? ` (${feedback.cardId})` : ""}`,
    message: `Motivo: ${feedback.reason}\n${targetLine}\nDetalle: ${feedback.details}${reporterLine}`,
    priority: "default",
    tags: ["memo", "warning"],
    clickUrl: studyUrl,
    actions: studyUrl ? `view, Open Topic, ${studyUrl}` : undefined,
  });
}
