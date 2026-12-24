// Receives a message from the desk phone and emails it to you: the written words, and the recording as an attachment.
// Runs free on Cloudflare Workers and sends with Resend's free plan.
// Settings (wrangler secret put NAME): RESEND_KEY, TO_EMAIL. Optional: ALLOWED_ORIGIN.
const MAX = 2_000_000; // one minute of speech is about 0.3 MB

export default {
  async fetch(req, env) {
    const origin = env.ALLOWED_ORIGIN || 'https://engineering-journal.lua-kellly.workers.dev';
    const headers = {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Vary': 'Origin'};
    const say = (status, text) => new Response(text, {status, headers});
    if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers});
    if (req.method !== 'POST') return say(405, 'Only POST');
    if (req.headers.get('Origin') !== origin) return say(403, 'Wrong origin');
    if (Number(req.headers.get('Content-Length') || 0) > MAX + 5000) return say(413, 'Too long');

    let form;
    try { form = await req.formData(); } catch { return say(400, 'Bad form'); }
    const audio = form.get('audio');
    const from = String(form.get('from') || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
    const words = String(form.get('text') || '').trim().slice(0, 4000);
    const sound = audio && typeof audio !== 'string' && audio.type.startsWith('audio/') && audio.size ? audio : null;
    if (!sound && !words) return say(400, 'Nothing to send');
    if (sound && sound.size > MAX) return say(413, 'Too long');
    if (!from) return say(400, 'No contact');

    const attachments = [];
    if (sound) {
      const bytes = new Uint8Array(await sound.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
      const ext = sound.type.includes('mp4') ? 'm4a' : sound.type.includes('ogg') ? 'ogg' : 'webm';
      attachments.push({filename: `voice-message.${ext}`, content: btoa(bin)});
    }
    const seconds = Math.min(60, Math.max(0, Math.round(Number(form.get('seconds')) || 0)));

    const mail = {
      from: 'Your desk phone <onboarding@resend.dev>',
      to: [env.TO_EMAIL],
      subject: 'Message from your portfolio',
      text: `${words || 'No text this time. Listen to the recording.'}\n\nAnswer to: ${from}\n${sound ? `The recording is attached (${seconds} seconds).\n` : ''}`,
      attachments
    };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) mail.reply_to = from;

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {'Authorization': `Bearer ${env.RESEND_KEY}`, 'Content-Type': 'application/json'},
      body: JSON.stringify(mail)
    });
    if (!r.ok) { console.log('Resend said', r.status, await r.text()); return say(502, 'Not sent'); }
    return say(200, 'Sent');
  }
};
