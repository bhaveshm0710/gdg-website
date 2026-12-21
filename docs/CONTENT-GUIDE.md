# Updating the website

Every list on the site comes from one file in `data/`. Edit the file, push, and the site updates.

| To change | Edit |
| --- | --- |
| Events, countdown, calendar links, recaps | `data/events.ts` |
| Core team, past team, alumni | `data/team.ts` |
| Newsletter issues | `data/newsletters.ts` |
| Weekly trivia | `data/trivia.ts` |
| Projects | `data/projects.ts` |
| Gallery | `data/gallery.ts` |
| Join page: questions, steps, form link | `data/faq.ts` |
| Certificates | `data/certificates.ts` |
| Mission patches | `data/patches.ts` |
| Arcade questions | `data/arcade.ts` |
| Event-day projector screen | `public/mission-control.json` |

Entries marked `sample: true` (or `draft: true` for a newsletter) are never shown on the live site. You see them with `npm run dev`, or in a build with `NEXT_PUBLIC_SHOW_SAMPLES=1`.

## Before every event

1. Add it to `data/events.ts` with its start, end, place and registration link. The countdown, the calendar button and the "next mission" line in the cockpit follow by themselves.
2. Replace the photo and write a two-line `recap` after the event. It moves from Upcoming to Past on its own when it ends.
3. Optional patch: run `node scripts/new-patch.mjs`, paste the hash into `data/patches.ts`, and show the QR code at the venue.
4. Optional projector screen: fill in `public/mission-control.json` and remove `"sample": true`. Open `/mission-control` on the projector. It checks the file every 30 seconds, so a push during the event appears once the site has redeployed.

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

For an issue made as a PDF, set `driveLink` (shared as "anyone with the link") and list what is inside in `contents`, for example `{ page: 2, title: 'Your first open source pull request' }`. The archive shows the first page of the PDF as the cover by itself.

## How the added pages should look

The newsletter, Join and trivia use our printed newsletter: squared paper, the four-colour tile strip, pixel headings. The Arcade, Verify, Patches and Mission Control use the metal and the monitor from the cockpit intro. Both are in `components/pixel.tsx` and the `px`, `paper`, `plate` and `monitor` classes in `app/globals.css`. Reuse them for new pages instead of glass cards, gradients or icon tiles.
4. Add next week's question to `data/trivia.ts`. Its `week` is the Monday it starts.

## New team

Use a Google Form with name, role, domain, photo, LinkedIn and a one-line intro. For each person, save the photo at about 760 px wide as `.webp` in `public/team/` and add one entry to `data/team.ts`. When a team finishes its year, move its entries to `pastTeam`.

## Keys

Set these in the hosting settings. Without them the site still works, and only the feature in question stays off.

| Key | Turns on |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` | Newsletter signup (already in use) |
| `NEXT_PUBLIC_FIREBASE_VAPID_KEY` | "Notify me" (Firebase console, Cloud Messaging, Web Push certificates) |
| `GEMINI_API_KEY` | Gemini answers in Ask GDG. Without it, answers come from the site's own data by keyword |
| `GEMINI_MODEL` | Optional, to pick another Gemini model |
| `GITHUB_TOKEN` | Optional, raises GitHub's request limit for the "Latest work" wall |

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
