"use client";
// Komponen form fungsional untuk admin panel: sederhana, konsisten, terbaca.
import { useRef, useState, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { uploadFile } from "@/lib/api-client";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-neutral-200 bg-white p-5 ${className}`}>
      {children}
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-neutral-800">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </label>
  );
}

const inputBase =
  "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[var(--accent)] focus:outline-2 focus:outline-[var(--accent)]/40";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputBase} min-h-24 ${props.className ?? ""}`} />;
}

export function Button({
  variant = "primary",
  busy = false,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  busy?: boolean;
}) {
  const styles = {
    primary: "bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-pressed)]",
    secondary: "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50",
    danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  }[variant];
  return (
    <button
      {...props}
      disabled={props.disabled || busy}
      className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-semibold transition-colors duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${props.className ?? ""}`}
    >
      {busy ? "Menyimpan..." : children}
    </button>
  );
}

// Unggah file (gambar/PDF) -> mengisi field URL secara otomatis
export function UploadField({
  label,
  value,
  onChange,
  accept = "image/*",
  hint,
}: {
  label: string;
  value?: string | null;
  onChange: (url: string | null) => void;
  accept?: string;
  hint?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPick(file?: File) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { url } = await uploadFile(file);
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unggahan gagal");
    } finally {
      setUploading(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <Field label={label} hint={hint ?? "Format gambar atau PDF, maksimal 5 MB."}>
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          ref={ref}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onPick(e.target.files?.[0])}
        />
        <Button type="button" variant="secondary" disabled={uploading} onClick={() => ref.current?.click()}>
          {value ? "Ganti file" : "Pilih file"}
        </Button>
        {value && (
          <>
            {value.match(/\.(png|jpe?g|webp|gif)(?:[?#].*)?$/i) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="Pratinjau" className="h-12 w-12 rounded-md border border-neutral-200 object-cover" />
            ) : (
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="max-w-[200px] truncate text-xs text-[var(--accent)] underline"
              >
                {value.split("/").pop()}
              </a>
            )}
            <Button
              type="button"
              variant="danger"
              disabled={uploading}
              onClick={() => onChange(null)}
            >
              Hapus
            </Button>
          </>
        )}
      </div>
      {uploading && <p className="mt-1 text-xs text-neutral-500">Mengunggah...</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </Field>
  );
}

export function StatusLine({ error, notice }: { error?: string | null; notice?: string | null }) {
  if (error) return <p className="mt-3 text-sm text-red-600">{error}</p>;
  if (notice) return <p className="mt-3 text-sm text-emerald-700">{notice}</p>;
  return null;
}
