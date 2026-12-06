import nodemailer from "nodemailer";

/**
 * Mail: to the admin (new access requests), to users (login and password), the super admin's
 * sign-in codes. Set ONE way to send:
 *   SMTP_HOST, SMTP_PORT (465 = SSL, 587 = STARTTLS), SMTP_USER, SMTP_PASS - a mailbox, e.g. on
 *                   filistovich.com (client, 2026-12-06: "будем слать через smtp от имени filistovich.com");
 *   RESEND_API_KEY  - resend.com;
 *   BREVO_API_KEY   - brevo.com, MAIL_FROM must be a sender verified in Brevo.
 * plus
 *   ADMIN_EMAIL     - where the requests go (comma separated). Falls back to SUPER_ADMIN_EMAILS.
 *   MAIL_FROM       - sender, e.g. "АВАша <app@filistovich.com>"; for SMTP defaults to SMTP_USER.
 * Without any of them nothing is sent; the requests are still stored and shown on the admin page.
 */

export const adminRecipients = () =>
  (process.env.ADMIN_EMAIL || process.env.SUPER_ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);

export const mailConfigured = () => Boolean(mailKeySet() && adminRecipients().length);

type Mail = { subject: string; text: string; replyTo?: string };

/** A mail API key is set (the sign-in codes of the super admin need only this). */
export const mailKeySet = () =>
  Boolean(process.env.SMTP_HOST || process.env.RESEND_API_KEY || process.env.BREVO_API_KEY);

/** Sends the mail to the admin; throws on an API error. Returns false when mail is not set up. */
export async function sendAdminMail(mail: Mail): Promise<boolean> {
  return sendMail({ ...mail, to: adminRecipients() });
}

/** Sends the mail to the given addresses; throws on an API error. Returns false when mail is not set up. */
export async function sendMail({ to, subject, text, replyTo }: Mail & { to: string[] }): Promise<boolean> {
  if (!to.length) return false;

  if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT || 465);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transport.sendMail({
      from: process.env.MAIL_FROM || `АВАша <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      ...(replyTo ? { replyTo } : {}),
    });
    return true;
  }

  if (process.env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "АВАша <onboarding@resend.dev>",
        to,
        subject,
        text,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });
    if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
    return true;
  }

  if (process.env.BREVO_API_KEY) {
    const from = parseAddress(process.env.MAIL_FROM || to[0]);
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: from,
        to: to.map((email) => ({ email })),
        subject,
        textContent: text,
        ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      }),
    });
    if (!response.ok) throw new Error(`Brevo ${response.status}: ${await response.text()}`);
    return true;
  }

  return false;
}

// "Name <mail@x>" or "mail@x"
const parseAddress = (value: string) => {
  const match = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return match ? { name: match[1] || undefined, email: match[2] } : { email: value.trim() };
};
