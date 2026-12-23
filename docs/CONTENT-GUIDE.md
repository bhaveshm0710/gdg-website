# Updating the website

Every list on the site comes from one file in `data/`. Edit the file, push, and the site updates.

| To change | Edit |
| --- | --- |
| Events, prizes and ranks | `data/events.ts` |
| Requiem CTF 2027: dates, topics, the contest's website, team size, venue | `data/ctf.ts` |
| Core team | `data/team.ts` |
| Newsletter issues | `data/newsletters.ts` |
| Weekly trivia | `data/trivia.ts` |
| Gallery | `data/gallery.ts` |
| Join page: questions, steps, form link | `data/faq.ts` |
| Certificates | `data/certificates.ts` |
| Mission patches | `data/patches.ts` |
| Arcade questions | `data/arcade.ts` |
| Event-day projector screen | `public/mission-control.json` |
| Hints of the signal hunt | `lib/signals.ts` |
| What the cockpit buttons say | `components/CockpitButtons.tsx` |
| What the astronaut says | `components/Astronaut.tsx` |

Entries marked `sample: true` (or `draft: true` for a newsletter) are never shown on the live site. You see them with `npm run dev`, or in a build with `NEXT_PUBLIC_SHOW_SAMPLES=1`.

## Before every event

1. Add it to `data/events.ts` with its start, end, place and registration link. The wheel and the "next mission" line in the cockpit follow by themselves.
2. After the event, replace the photo and check that `description` still fits. A prize pool or a rank goes into `highlights`. The event moves behind the upcoming ones on its own when it ends.
3. Optional patch: run `node scripts/new-patch.mjs`, paste the hash into `data/patches.ts`, and show the QR code at the venue.
4. Optional projector screen: fill in `public/mission-control.json` and remove `"sample": true`. Open `/mission-control` on the projector. It checks the file every 30 seconds, so a push during the event appears once the site has redeployed.

## Requiem CTF 2027

Everything is in `data/ctf.ts`. The poster, the `/requiem` page, the intro and the "Ask us" chat read it.

1. **Open registration:** the contest and its registration get their own website on a subdomain. Paste its address into `site`, for example `https://ctf.gdgvitpune.com`. Every "Registration opens soon" goes away and "Register now" leads there, and the button says "Go to the contest" once round 1 is on. Until then, "Register now" on the home page opens the note on `/requiem` that says when it opens. Keep the `/requiem` page: people and Google find the contest there. Let the contest's website link back to it.
2. **When they are decided:** fill in `teamSize` and `venue`, and set `datesFinal` to `true`. Write the venue with its full address: Google only lists events that take place somewhere, not online ones.
3. **If a date moves:** change `from`, `to` and `dates` of that round. The picture for link previews, `public/media/ctf-share.jpg`, has the dates written on it, so make a new one too.
4. Registration closes by itself after the first day of round 1, and the poster leaves the home page after round 2. Then add the result to its `highlights` in `data/events.ts` and remove `ownSection`, so it joins the other events in the wheel.

## Every week

The issue goes out on the same day each week. One person owns each section.

| Section | Owner |
| --- | --- |
| Tech news | Content Creation |
| Upcoming events | Filled in from `data/events.ts` |
| AI/ML and Google updates | AI/ML |
| One tech fact, community highlight | Content Creation |
| Top arcade scores | Publicity & Outreach (people send in their shared scores) |
| Trivia question and answer | Any domain, taking turns |

1. Copy the newest weekly entry in `data/newsletters.ts`, raise the number and `slug`, and fill in the text.
2. Content Creation checks it. The Web team removes `draft: true` and pushes.
3. Send subscribers only the link, for example `gdgvitpune.com/newsletter/edition-5`.
4. Add next week's question to `data/trivia.ts`. Its `week` is the Monday it starts.

For an issue made as a PDF, set `driveLink` (shared as "anyone with the link") and list what is inside in `contents`, for example `{ page: 2, title: 'Your first open source pull request' }`. The archive shows the first page of the PDF as the cover by itself.

## How the added pages should look

The newsletter, Join and trivia use our printed newsletter: squared paper, the four-colour tile strip, pixel headings. The Arcade, Verify, Patches and Mission Control use the metal and the monitor from the cockpit intro. Both are in `components/pixel.tsx` and the `px`, `paper`, `plate` and `monitor` classes in `app/globals.css`. Reuse them for new pages instead of glass cards, gradients or icon tiles.

## New team

Use a Google Form with name, role, domain, photo, LinkedIn and GitHub. For each person, cut the photo roughly around the head, run `node scripts/photo.mjs team photo.jpg name` (it makes the photo round and small and puts it into `public/team/`), and add one entry to `teamMembers` in `data/team.ts`. The page arranges itself. Paste the full addresses between the quotes of `linkedin` and `github`, and the two icons on the photo light up. As long as the quotes are empty, the icon is dimmer and opens nothing. When a new team starts, replace the entries.

## New photo in the gallery

Run `node scripts/photo.mjs gallery photo.jpg name`. It makes the photo small, gives it round corners and puts it into `public/gallery/`. Then add an entry at the top of `data/gallery.ts`.

## Being found on Google

1. After the new version is live, open Google Search Console, choose Sitemaps, and send in `sitemap.xml`. Then use "URL inspection" on the home page and on `/requiem`, and press "Request indexing".
2. In Vercel, under Domains, make the step from `gdgvitpune.com` to `www.gdgvitpune.com` permanent (308). It is temporary (307) now.
3. Ask the college to link to us from vit.edu, and let the old site, gdscvitpune.netlify.app, forward to this one.
4. Link the page itself in posts, for example `gdgvitpune.com/requiem`, not only the Instagram post.

## Keys

Set these in the hosting settings. Without them the site still works, and only the feature in question stays off.

| Key | Turns on |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` | Newsletter signup (already in use) |
| `NEXT_PUBLIC_FIREBASE_VAPID_KEY` | "Notify me" (Firebase console, Cloud Messaging, Web Push certificates) |
| `GEMINI_API_KEY` | Gemini answers in Ask GDG. Without it, answers come from the site's own data by keyword |
| `GEMINI_MODEL` | Optional, to pick another Gemini model |

To notify everyone who tapped "Notify me", see the instructions at the top of `scripts/send-notification.mjs`.

**Firestore rules:** a phone may save itself in `notify_tokens`, but nobody should be able to read it from a browser:

```
match /notify_tokens/{id} {
  allow create, update: if true;
  allow read, delete: if false;
}
```

## Keeping it fast

- Photos: `.webp`, at most 1600 px wide and about 200 KB.
- Videos: `.mp4` without sound, under 8 MB. Never use large GIFs.
- Scrolling runs in one place, `components/SmoothScroll.tsx`. Do not add a second Lenis.
- Loops that keep moving should stop off screen: use `useOnScreen` from `lib/useOnScreen.ts`.
