// Notifikasi email untuk pesan kontak via Resend (REST, tanpa SDK).
// Bila RESEND_API_KEY kosong, pesan tetap tersimpan di database tanpa email.
export async function notifyNewMessage(input: {
  senderName: string;
  senderEmail: string;
  message: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || process.env.ADMIN_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.info("[email] Kredensial Resend belum dilengkapi, notifikasi dilewati");
    return false;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Pesan baru dari ${input.senderName} lewat portofolio`,
      text: `Nama : ${input.senderName}\nEmail: ${input.senderEmail}\n\nPesan:\n${input.message}`,
      reply_to: input.senderEmail,
    }),
  });

  if (!res.ok) {
    console.error("[email] Resend menolak pengiriman:", res.status, await res.text());
    return false;
  }
  return true;
}
