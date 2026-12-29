import { useState, type FormEvent } from "react";

import { Button, FormField, Grid, Input, Select, Stack, Text, Textarea } from "@luarakelly/intrinsic-ui";

import { sendToMe, type SendStatus } from "../../lib/send";
import { tr } from "../../lib/i18n";

const INQUIRY_TYPES = ["General collaboration", "AI engineering", "Job opportunity", "Technical question", "Other"];

/** The contact form: it emails me (send.ts). Booking a service has its own steps (services/Booking.tsx). */
export default function ContactForm() {
  const [status, setStatus] = useState<SendStatus>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return; // the hidden field only bots fill in
    const topic = String(data.get("topic") ?? "");
    const title = String(data.get("title") ?? "");
    setStatus({ kind: "sending" });
    const answer = await sendToMe({
      subject: `[${topic}] ${title}`,
      from_name: "My Workstation contact form",
      name: data.get("name"),
      email: data.get("email"),
      topic,
      title,
      message: data.get("message"),
    });
    if (answer.kind === "sent") form.reset();
    setStatus(answer);
  }

  const sending = status.kind === "sending";
  // FormField connects each label to its control; the fields keep their own `required`, so the labels
  // get no asterisk (every field is required)
  return (
    <Stack as="form" gap="4" className="contact-form" onSubmit={onSubmit}>
      <Grid minColumnWidth="min(100%, 12rem)" gap="4" className="contact-row">
        <FormField gap="2" label={tr("Name")} className="field">
          <Input name="name" type="text" required autoComplete="name" maxLength={100} />
        </FormField>
        <FormField gap="2" label={tr("Email")} className="field">
          <Input name="email" type="email" required autoComplete="email" maxLength={200} />
        </FormField>
      </Grid>
      <Grid minColumnWidth="min(100%, 12rem)" gap="4" className="contact-row">
        <FormField gap="2" label={tr("Inquiry Type")} className="field">
          <Select name="topic" required defaultValue={INQUIRY_TYPES[0]}>
            {INQUIRY_TYPES.map((s) => <option key={s} value={s}>{tr(s)}</option>)}
          </Select>
        </FormField>
        <FormField gap="2" label={tr("Subject")} className="field">
          <Input name="title" type="text" required maxLength={150} />
        </FormField>
      </Grid>
      <FormField gap="2" label={tr("Message")} className="field">
        <Textarea
          name="message"
          required
          rows={5}
          maxLength={5000}
        />
      </FormField>
      <Input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <Stack direction="row" wrap="wrap" align="center" gap="4" className="contact-foot">
        <Button type="submit" className="btn-accent btn-clay" disabled={sending}>
          {sending ? tr("Sending…") : tr("Send message")}
        </Button>
        {/* one live region for every state, so each new message is announced */}
        <Text as="p" className={`contact-status text-sm ${status.kind === "error" ? "is-error" : ""}`} role="status" aria-live="polite">
          {status.text ?? tr("Usually replies within 24h")}
        </Text>
      </Stack>
    </Stack>
  );
}
