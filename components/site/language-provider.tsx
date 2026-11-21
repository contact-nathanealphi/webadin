"use client";
// Context bahasa (ID <-> EN) dengan terjemahan UI instan + auto-translate konten DB
// lewat /api/translate yang di-cache di localStorage agar data lama maupun baru otomatis ikut terjemah.

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { UI_DICT, type Lang, type UiDict } from "@/lib/i18n";

const LANG_KEY = "webadin-lang";
const CACHE_KEY = "webadin-en-cache-v1";

type LanguageCtx = {
  lang: Lang;
  translating: boolean;
  setLang: (next: Lang) => void;
  t: UiDict;
  tDyn: (text: string) => string;
};

const LanguageContext = createContext<LanguageCtx>({
  lang: "id",
  translating: false,
  setLang: () => {},
  t: UI_DICT.id,
  tDyn: (text) => text,
});

function readStoredCache(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function LanguageProvider({
  dynamicTexts,
  children,
}: {
  dynamicTexts: string[];
  children: React.ReactNode;
}) {
  // Default selalu "id" saat render pertama agar SSR & client hydration konsisten.
  const [lang, setLangState] = useState<Lang>("id");
  const [translating, setTranslating] = useState(false);
  const [enCache, setEnCache] = useState<Record<string, string>>({});

  const ensureEnglishTranslations = useCallback(
    async (baseCache: Record<string, string>) => {
      const missing = [...new Set(dynamicTexts.map((s) => s.trim()).filter(Boolean))].filter(
        (text) => !baseCache[text],
      );
      if (missing.length === 0) return;

      setTranslating(true);
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ target: "en", texts: missing }),
        });
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          data?: { translations?: Record<string, string> };
        } | null;

        if (res.ok && json?.success && json.data?.translations) {
          setEnCache((prev) => {
            const merged = { ...prev, ...json.data!.translations };
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
            } catch {
              // Abaikan bila kuota storage penuh
            }
            return merged;
          });
        }
      } finally {
        setTranslating(false);
      }
    },
    [dynamicTexts],
  );

  // Pulihkan preferensi bahasa & cache dari localStorage setelah mount di client.
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      const storedCache = readStoredCache();
      if (Object.keys(storedCache).length > 0) {
        setEnCache(storedCache);
      }
      try {
        const savedLang = localStorage.getItem(LANG_KEY);
        if (savedLang === "en") {
          setLangState("en");
          document.documentElement.lang = "en";
          void ensureEnglishTranslations(storedCache);
        }
      } catch {
        // Abaikan bila localStorage tidak tersedia
      }
    });
    return () => {
      cancelled = true;
    };
  }, [ensureEnglishTranslations]);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      document.documentElement.lang = next;
      try {
        localStorage.setItem(LANG_KEY, next);
      } catch {
        // Abaikan bila localStorage diblokir
      }
      if (next === "en") {
        void ensureEnglishTranslations(enCache);
      }
    },
    [enCache, ensureEnglishTranslations],
  );

  const tDyn = useCallback(
    (text: string) => {
      if (lang === "id") return text;
      const trimmed = text.trim();
      return enCache[trimmed] ?? text;
    },
    [enCache, lang],
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        translating,
        setLang,
        t: UI_DICT[lang],
        tDyn,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function Tr({ text }: { text: string }) {
  const { tDyn } = useLanguage();
  return <>{tDyn(text)}</>;
}
