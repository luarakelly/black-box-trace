import { tr } from "./i18n";

const ACCESS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY;

export type SendStatus = { kind: "idle" | "sending" | "sent" | "error"; text?: string };

/**
 * Emails a form's fields to me with Web3Forms (the site is static, there is no server of its own). The access key
 * comes from PUBLIC_WEB3FORMS_KEY; without it the answer says so instead of failing silently.
 */
export async function sendToMe(fields: Record<string, unknown>): Promise<SendStatus> {
  if (!ACCESS_KEY) return { kind: "error", text: tr("The form isn't connected yet. Please reach me on LinkedIn or GitHub for now.") };
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: ACCESS_KEY, ...fields }),
    });
    const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
    if (!res.ok || !json.success) throw new Error(json.message || `status ${res.status}`);
    return { kind: "sent", text: tr("Thanks! Your message is on its way, I'll get back to you by email.") };
  } catch {
    return { kind: "error", text: tr("Sorry, the message couldn't be sent. Please try again in a moment.") };
  }
}
