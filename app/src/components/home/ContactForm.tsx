import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

const ACCESS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY;
const INQUIRY_TYPES = ["General collaboration", "AI engineering", "Job opportunity", "Technical question", "Other"];

type Status = { kind: "idle" | "sending" | "sent" | "error"; text?: string };

/**
 * Contact form. Messages are emailed to me by Web3Forms (the site is static, there is no server of its own).
 * The access key comes from PUBLIC_WEB3FORMS_KEY; without it the form says so instead of failing silently.
 */
export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!ACCESS_KEY) {
      setStatus({ kind: "error", text: "The form isn't connected yet. Please reach me on LinkedIn or GitHub for now." });
      return;
    }
    const data = new FormData(form);
    if (data.get("botcheck")) return; // the hidden field only bots fill in
    const topic = String(data.get("topic") ?? "");
    const title = String(data.get("title") ?? "");
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `[${topic}] ${title}`,
          from_name: "Black Box Trace contact form",
          name: data.get("name"),
          email: data.get("email"),
          topic,
          title,
          message: data.get("message"),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || !json.success) throw new Error(json.message || `status ${res.status}`);
      form.reset();
      setStatus({ kind: "sent", text: "Thanks! Your message is on its way, I'll get back to you by email." });
    } catch {
      setStatus({ kind: "error", text: "Sorry, the message couldn't be sent. Please try again in a moment." });
    }
  }

  const sending = status.kind === "sending";
  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate={false}>
      <div className="contact-row">
        <label className="field">
          <span className="field-label">Name</span>
          <input name="name" type="text" required autoComplete="name" maxLength={100} placeholder="Your name" />
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input name="email" type="email" required autoComplete="email" maxLength={200} placeholder="you@example.com" />
        </label>
      </div>
      <div className="contact-row">
        <label className="field">
          <span className="field-label">Inquiry Type</span>
          <select name="topic" required defaultValue={INQUIRY_TYPES[0]}>
            {INQUIRY_TYPES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Subject</span>
          <input name="title" type="text" required maxLength={150} placeholder="What are you working on?" />
        </label>
      </div>
      <label className="field">
        <span className="field-label">Message</span>
        <textarea
          name="message"
          required
          rows={5}
          maxLength={5000}
          placeholder="Tell me about your project, ideas, or how we can work together…"
        />
      </label>
      <input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="contact-foot">
        <button type="submit" className="btn-accent font-mono px-5 rounded-md contact-send" disabled={sending}>
          {sending ? "Sending…" : <>Send message <ArrowRight size={16} aria-hidden="true" /></>}
        </button>
        <p className={`contact-status text-sm ${status.kind === "error" ? "is-error" : ""}`} role="status" aria-live="polite">
          {status.text ?? "Usually replies within 24h"}
        </p>
      </div>
    </form>
  );
}
