// Klien fetch kecil untuk halaman admin: buka bungkus { success, data, error }
export class ApiError extends Error {
  status: number;
  detail?: unknown;
  constructor(message: string, status: number, detail?: unknown) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: init?.body instanceof FormData ? {} : { "Content-Type": "application/json" },
    ...init,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    const msg = json?.error?.message ?? `Permintaan gagal (${res.status})`;
    throw new ApiError(msg, res.status, json?.error?.detail);
  }
  return json.data as T;
}

// Unggah satu file ke /api/admin/upload, balas URL-nya
export function uploadFile(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append("file", file);
  return api<{ url: string }>("/api/admin/upload", { method: "POST", body: form });
}
