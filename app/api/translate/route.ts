// POST /api/translate - terjemahan otomatis batch teks dinamis DB (tanpa API key)
// dengan cache in-memory di server agar isian lama maupun baru dari /admin ikut terjemah.
import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, failValidation, withError } from "@/lib/http";

const translateSchema = z.object({
  target: z.enum(["en", "id"]).default("en"),
  texts: z.array(z.string().max(5000)).min(1).max(200),
});

const MAX_CACHE = 2500;
const serverCache = new Map<string, string>();

function cacheSet(key: string, val: string) {
  if (serverCache.size >= MAX_CACHE) {
    const firstKey = serverCache.keys().next().value;
    if (firstKey !== undefined) serverCache.delete(firstKey);
  }
  serverCache.set(key, val);
}

async function translateOne(text: string, target: "en" | "id"): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const key = `${target}:${trimmed}`;
  const hit = serverCache.get(key);
  if (hit !== undefined) return hit;

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(trimmed)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);

  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return text;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return text;

    const translated = (data[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("")
      .trim();

    if (!translated) return text;
    cacheSet(key, translated);
    return translated;
  } catch {
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export const POST = withError(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = translateSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const { target, texts } = parsed.data;
  const unique = [...new Set(texts.map((t) => t.trim()).filter(Boolean))];
  const translations: Record<string, string> = {};

  // Jalankan dalam batch paralel agar cepat namun tidak membanjiri upstream
  const BATCH_SIZE = 12;
  for (let i = 0; i < unique.length; i += BATCH_SIZE) {
    const slice = unique.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(slice.map((t) => translateOne(t, target)));
    slice.forEach((src, idx) => {
      translations[src] = results[idx];
    });
  }

  return ok({ target, translations });
});
