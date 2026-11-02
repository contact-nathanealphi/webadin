"use client";
// Batang skill terisi saat pertama kali terlihat; hilang untuk reduced-motion.
import { useEffect, useRef, useState } from "react";

export type SkillData = { id: string; name: string; level: number; category: string | null };

export default function Skills({ items }: { items: SkillData[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const grouped = items.reduce<Record<string, SkillData[]>>((acc, s) => {
    const key = s.category ?? "Lainnya";
    (acc[key] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
      {Object.entries(grouped).map(([cat, skills]) => (
        <div key={cat}>
          <h3 className="font-data text-xs font-bold uppercase tracking-wide text-[var(--ink-soft)]">{cat}</h3>
          <ul ref={Object.keys(grouped)[0] === cat ? ref : undefined} className="mt-3 space-y-4">
            {skills.map((s) => (
              <li key={s.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[15px] font-medium">{s.name}</span>
                  <span className="font-data text-xs text-[var(--ink-soft)]">{s.level}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden bg-[var(--surface-strong)]">
                  <div
                    className="h-full bg-[var(--accent)] transition-[width] duration-700 ease-out motion-reduce:transition-none"
                    style={{ width: shown ? `${s.level}%` : "0%" }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
