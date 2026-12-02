// src/lib/mail.ts
import "server-only";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendContactMail(p: { name: string; email: string; message: string }) {
  const { RESEND_API_KEY, CONTACT_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) throw new Error("ইমেইল সেটআপ করা নেই");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: [CONTACT_TO_EMAIL],
      reply_to: p.email,
      subject: `নতুন মেসেজ: ${p.name}`,
      html: `<p><b>নাম:</b> ${esc(p.name)}</p>
             <p><b>ইমেইল:</b> ${esc(p.email)}</p>
             <p><b>মেসেজ:</b></p>
             <p style="white-space:pre-wrap">${esc(p.message)}</p>`,
    }),
  });
  if (!res.ok) throw new Error("মেসেজ পাঠানো যায়নি, একটু পরে আবার চেষ্টা করুন");
}