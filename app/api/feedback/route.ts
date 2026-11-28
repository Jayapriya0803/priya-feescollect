import { addFeedback } from "@/lib/db";
import { readBody, formRedirect } from "@/lib/form";
import { sessionGroupId } from "@/lib/session";
import { inApp } from "@/lib/app";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function POST(req: Request) {
  const { data } = await readBody(req);
  if (data.website) return formRedirect(req, "/feedback?sent=1"); // hidden field: bots fill it, people don't
  const message = clip(data.message, 3000);
  if (message.length < 3) return formRedirect(req, "/feedback", "உங்கள் கருத்தை எழுதவும்");
  const r = Number(data.rating);
  await addFeedback({
    groupId: await sessionGroupId(),
    name: clip(data.name, 100),
    contact: clip(data.contact, 100),
    rating: r >= 1 && r <= 5 ? r : null,
    message,
    fromApp: await inApp(),
  });
  return formRedirect(req, "/feedback?sent=1");
}
