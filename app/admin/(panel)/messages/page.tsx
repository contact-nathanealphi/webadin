"use client";
// /admin/messages - pesan form kontak; yang belum dibaca tampil duluan.
import { useEffect, useState } from "react";
import { Button, Card, StatusLine } from "@/components/admin/ui";
import { api } from "@/lib/api-client";

type Message = {
  id: string;
  senderName: string;
  senderEmail: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

const filters = [
  { key: "all", label: "Semua" },
  { key: "unread", label: "Belum dibaca" },
  { key: "read", label: "Dibaca" },
] as const;

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const data = await api<{ messages: Message[] }>(`/api/admin/messages?status=${filter}`);
    // Belum dibaca diurutkan paling atas di semua mode
    data.messages.sort((a, b) => Number(a.isRead) - Number(b.isRead));
    setMessages(data.messages);
  }

  useEffect(() => {
    (async () => {
      try {
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat pesan");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function setRead(m: Message, isRead: boolean) {
    try {
      await api(`/api/admin/messages/${m.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isRead }),
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memperbarui status");
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Pesan Masuk</h1>
      <p className="mt-1 text-sm text-neutral-500">Isi form kontak dari pengunjung situs.</p>

      <div className="mt-4 flex gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
              filter === f.key
                ? "bg-[var(--accent)] font-semibold text-[var(--on-accent)]"
                : "border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <StatusLine error={error} />

      <div className="mt-5 space-y-3">
        {messages.map((m) => (
          <Card
            key={m.id}
            className={m.isRead ? "" : "border-l-4 border-l-[var(--accent)]"}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {m.senderName}{" "}
                  <a
                    href={`mailto:${m.senderEmail}`}
                    className="font-normal text-[var(--accent)] underline"
                  >
                    {m.senderEmail}
                  </a>
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  {new Date(m.createdAt).toLocaleString("id-ID", {
                    dateStyle: "long",
                    timeStyle: "short",
                  })}
                  {!m.isRead && " · belum dibaca"}
                </p>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{m.message}</p>
              </div>
              <div className="shrink-0">
                {m.isRead ? (
                  <Button variant="secondary" onClick={() => setRead(m, false)}>
                    Tandai belum dibaca
                  </Button>
                ) : (
                  <Button onClick={() => setRead(m, true)}>Tandai dibaca</Button>
                )}
              </div>
            </div>
          </Card>
        ))}
        {messages.length === 0 && !error && (
          <p className="text-sm text-neutral-500">
            {filter === "unread" ? "Tidak ada pesan belum dibaca." : "Belum ada pesan."}
          </p>
        )}
      </div>
    </div>
  );
}
