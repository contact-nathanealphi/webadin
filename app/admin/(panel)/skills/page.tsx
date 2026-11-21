"use client";
// /admin/skills - atur level persen dengan slider dan urutan naik/turun.
import { useEffect, useState } from "react";
import { Button, Card, Field, Input, StatusLine } from "@/components/admin/ui";
import { api } from "@/lib/api-client";

type Skill = {
  id: string;
  name: string;
  level: number;
  category: string | null;
  displayOrder: number;
};

export default function SkillsPage() {
  const [list, setList] = useState<Skill[]>([]);
  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState(70);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setList(await api<Skill[]>("/api/admin/skills"));
  }

  useEffect(() => {
    (async () => {
      try {
        setList(await api<Skill[]>("/api/admin/skills"));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat data");
      }
    })();
  }, []);

  async function patch(skill: Skill, data: Partial<Skill>) {
    try {
      await api(`/api/admin/skills/${skill.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    }
  }

  // Simpan level saat slider dilepas, bukan tiap geseran
  function onSlide(skill: Skill, level: number) {
    setList((ls) => ls.map((s) => (s.id === skill.id ? { ...s, level } : s)));
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/admin/skills", {
        method: "POST",
        body: JSON.stringify({
          name: newName,
          level: newLevel,
          displayOrder: list.length + 1,
        }),
      });
      setNewName("");
      setNewLevel(70);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menambah skill");
    } finally {
      setBusy(false);
    }
  }

  async function remove(skill: Skill) {
    if (!confirm(`Hapus skill "${skill.name}"?`)) return;
    try {
      await api(`/api/admin/skills/${skill.id}`, { method: "DELETE" });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus");
    }
  }

  // Tukar displayOrder dengan tetangga untuk reorder
  async function move(index: number, dir: -1 | 1) {
    const a = list[index];
    const b = list[index + dir];
    if (!b) return;
    const sameOrder = a.displayOrder === b.displayOrder;
    const nextOrderA = sameOrder ? index + dir + 1 : b.displayOrder;
    const nextOrderB = sameOrder ? index + 1 : a.displayOrder;
    setList((ls) => {
      const copy = [...ls];
      copy[index] = { ...b, displayOrder: nextOrderB };
      copy[index + dir] = { ...a, displayOrder: nextOrderA };
      return copy;
    });
    await Promise.all([
      patch(a, { displayOrder: nextOrderA }),
      patch(b, { displayOrder: nextOrderB }),
    ]);
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Skill</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Geser slider untuk menyesuaikan level; angka tersimpan saat slider dilepas.
      </p>

      <Card className="mt-6 divide-y divide-neutral-100 p-0">
        {list.map((s, i) => (
          <div key={s.id} className="flex items-center gap-4 px-5 py-4">
            <div className="flex flex-col gap-1">
              <button
                aria-label={`Naikkan urutan ${s.name}`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
                className="rounded border border-neutral-200 px-1.5 text-xs text-neutral-500 hover:bg-neutral-50 disabled:opacity-30"
              >
                ▲
              </button>
              <button
                aria-label={`Turunkan urutan ${s.name}`}
                disabled={i === list.length - 1}
                onClick={() => move(i, 1)}
                className="rounded border border-neutral-200 px-1.5 text-xs text-neutral-500 hover:bg-neutral-50 disabled:opacity-30"
              >
                ▼
              </button>
            </div>
            <div className="w-48 shrink-0">
              <input
                value={s.name}
                onChange={(e) =>
                  setList((ls) =>
                    ls.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)),
                  )
                }
                onBlur={(e) => patch(s, { name: e.target.value })}
                className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
              />
              {s.category && <p className="mt-1 text-xs text-neutral-400">{s.category}</p>}
            </div>
            <div className="flex flex-1 items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={s.level}
                onChange={(e) => onSlide(s, Number(e.target.value))}
                onMouseUp={() => patch(s, { level: s.level })}
                onTouchEnd={() => patch(s, { level: s.level })}
                onKeyUp={() => patch(s, { level: s.level })}
                className="flex-1 accent-[var(--accent)]"
                aria-label={`Level ${s.name}`}
              />
              <span className="w-12 text-right font-data text-sm text-neutral-600">
                {s.level}%
              </span>
            </div>
            <Button variant="danger" onClick={() => remove(s)}>
              Hapus
            </Button>
          </div>
        ))}
        {list.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-neutral-500">Belum ada skill.</p>
        )}
      </Card>

      <form onSubmit={add}>
        <Card className="mt-6 max-w-xl space-y-4">
          <h2 className="text-sm font-semibold">Tambah skill</h2>
          <div className="flex gap-3">
            <Field label="Nama">
              <Input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="mis. Revit Architecture"
              />
            </Field>
            <Field label={`Level: ${newLevel}%`}>
              <input
                type="range"
                min={0}
                max={100}
                value={newLevel}
                onChange={(e) => setNewLevel(Number(e.target.value))}
                className="mt-3 w-40 accent-[var(--accent)]"
              />
            </Field>
          </div>
          <StatusLine error={error} />
          <Button type="submit" busy={busy}>
            Tambah
          </Button>
        </Card>
      </form>
    </div>
  );
}
