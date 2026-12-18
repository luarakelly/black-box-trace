import { useState, type FormEvent } from "react";

const ACCESS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY;
const SUBJECTS = ["Job opportunity", "Collaboration", "Question about a project", "Other"];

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
          phone: data.get("phone") || "not given",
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
          <input name="name" type="text" required autoComplete="name" maxLength={100} />
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input name="email" type="email" required autoComplete="email" maxLength={200} />
        </label>
      </div>
      <div className="contact-row">
        <label className="field">
          <span className="field-label">Subject</span>
          <select name="topic" required defaultValue="">
            <option value="" disabled>Choose one</option>
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Phone <span className="field-optional">(optional)</span></span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
        </label>
      </div>
      <label className="field">
        <span className="field-label">Title</span>
        <input name="title" type="text" required maxLength={150} />
      </label>
      <label className="field">
        <span className="field-label">Message</span>
        <textarea
          name="message"
          required
          rows={5}
          maxLength={5000}
          placeholder="Open to work, collaborations and conversations about AI, software and industry."
        />
      </label>
      <input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="contact-foot">
        <button type="submit" className="btn-accent font-mono px-5 rounded-md contact-send" disabled={sending}>
          {sending ? "Sending…" : "Send message"}
        </button>
        <p className={`contact-status text-sm ${status.kind === "error" ? "is-error" : ""}`} role="status" aria-live="polite">
          {status.text}
        </p>
      </div>
    </form>
  );
}
