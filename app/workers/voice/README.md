# Voice messages from the desk phone

The phone on the 3D desk (`src/components/desk/desk-hud.js`) records a message of up to one minute, and the
visitor's browser writes down the words. This Worker receives the message and emails it to you, with the
written words, the visitor's contact details and the recording attached. It runs on Cloudflare Workers' free
plan and sends with Resend's free plan.

Until it is live, `voiceUrl` in `src/components/desk/config.js` is empty. Then the phone opens the visitor's
email app with the written message, or saves the recording on their computer if there are no words.

## Setting it up

1. Make a free account at resend.com **with the email address the messages should go to**. Without a domain
   of your own, Resend only delivers to that address, which is all this needs.
2. Create an API key there.
3. From this folder:

   ```sh
   npx wrangler secret put RESEND_KEY
   npx wrangler secret put TO_EMAIL
   npx wrangler deploy
   ```

4. Put the address it prints into `voiceUrl` in `src/components/desk/config.js`.

The Worker only accepts messages from the site's own address (`https://engineering-journal.lua-kellly.workers.dev`).
If the site moves, set `ALLOWED_ORIGIN` as a secret too.

## Privacy

Say in the privacy notice that messages, recordings and contact details are sent by email, and that the
visitor's browser may send their speech to its own speech service (Google's, in Chrome) to write it down.
