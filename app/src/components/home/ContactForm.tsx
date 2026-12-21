import { useState, type FormEvent } from "react";

import { Button, FormField, Grid, Input, Select, Stack, Text, Textarea } from "@luarakelly/intrinsic-ui";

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
  // FormField connects each label to its control; the fields keep their own `required`, so the labels
  // get no asterisk (every field is required)
  return (
    <Stack as="form" gap="4" className="contact-form" onSubmit={onSubmit}>
      <Grid minColumnWidth="min(100%, 12rem)" gap="4" className="contact-row">
        <FormField gap="2" label="Name" className="field">
          <Input name="name" type="text" required autoComplete="name" maxLength={100} placeholder="Your name" />
        </FormField>
        <FormField gap="2" label="Email" className="field">
          <Input name="email" type="email" required autoComplete="email" maxLength={200} placeholder="you@example.com" />
        </FormField>
      </Grid>
      <Grid minColumnWidth="min(100%, 12rem)" gap="4" className="contact-row">
        <FormField gap="2" label="Inquiry Type" className="field">
          <Select name="topic" required defaultValue={INQUIRY_TYPES[0]}>
            {INQUIRY_TYPES.map((s) => <option key={s}>{s}</option>)}
          </Select>
        </FormField>
        <FormField gap="2" label="Subject" className="field">
          <Input name="title" type="text" required maxLength={150} placeholder="What are you working on?" />
        </FormField>
      </Grid>
      <FormField gap="2" label="Message" className="field">
        <Textarea
          name="message"
          required
          rows={5}
          maxLength={5000}
          placeholder="Tell me about your project, ideas, or how we can work together…"
        />
      </FormField>
      <Input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <Stack direction="row" wrap="wrap" align="center" gap="4" className="contact-foot">
        <Button type="submit" className="btn-accent font-mono px-5 rounded-md contact-send" disabled={sending}>
          {sending ? "Sending…" : "Send message"}
        </Button>
        {/* one live region for every state, so each new message is announced */}
        <Text as="p" className={`contact-status text-sm ${status.kind === "error" ? "is-error" : ""}`} role="status" aria-live="polite">
          {status.text ?? "Usually replies within 24h"}
        </Text>
      </Stack>
    </Stack>
  );
}
