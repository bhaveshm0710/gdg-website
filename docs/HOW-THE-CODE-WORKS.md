# How the code works

What we changed on gdgvitpune.com, what each part uses, and why. Every section follows the same order: **what it does, how it works, why this way**.

Contents: [1. Words you need](#1-words-you-need) · [2. Tools](#2-tools-and-why-each-one-is-there) · [3. Folders](#3-how-the-folders-are-organised) · [4. Smoothness](#4-smoothness) · [5. Home page features](#5-home-page-features) · [6. Newsletter](#6-newsletter) · [7. Arcade](#7-arcade) · [8. Other pages](#8-other-pages) · [9. Extras](#9-extras) · [10. Server routes](#10-server-routes) · [11. Styling](#11-styling) · [12. Repeated patterns](#12-patterns-used-everywhere) · [13. Questions and answers](#13-questions-your-team-may-ask)

---

## 1. Words you need

| Word | Meaning |
|---|---|
| **Component** | A reusable piece of a page, written as a function. `Countdown` is one. |
| **Props** | The settings you hand to a component, like `<Countdown to="2027-01-16..." />`. |
| **State** (`useState`) | A value React remembers. When it changes, React redraws that component. |
| **Effect** (`useEffect`) | Code that runs after the component is on screen: timers, listeners, loading data. The function it returns is the clean-up. |
| **Ref** (`useRef`) | A direct handle to an element or a value that can change **without** a redraw. |
| **Frame** | One picture drawn by the screen. At 60 frames a second, each frame has about 16 ms. If the code takes longer, you see lag. |
| **API route** | Code that runs on the server and answers a web address such as `/api/ask`. |
| **TypeScript** | JavaScript with types. It reports mistakes such as a missing date before the site is built. |

---

## 2. Tools, and why each one is there

**We installed no new packages.** `package.json` is unchanged. Everything uses what the project already had, or what browsers have built in. That keeps the download small and gives the team nothing new to learn.

| Tool | What we use it for |
|---|---|
| **Next.js 16** | The framework. A folder in `app/` becomes a page. It prepares pages in advance, splits the code per page and runs the API routes. |
| **React 19** | Builds the interface from components. |
| **TypeScript** | Catches mistakes early, mainly in the data files the team edits. |
| **Tailwind CSS 4** | Styling with short class names, for example `p-6` for padding. |
| **GSAP + ScrollTrigger** | Animations tied to scrolling: the achievement cards and the sideways gallery. |
| **Lenis** | The soft, gliding scroll. |
| **OGL** | A small WebGL library that draws the star background on the graphics card. |
| **Framer Motion** | Small enter and exit animations, such as the phone menu. |
| **Firebase** | Stores newsletter emails, and notification tokens once it is set up. |
| **lucide-react** | A few icons. |

Built into the browser, so no package needed: `IntersectionObserver`, `requestAnimationFrame`, `localStorage`, `canvas`, `crypto.subtle`, Web Share, Fullscreen, service workers.

---

## 3. How the folders are organised

| Folder | What is in it | Why |
|---|---|---|
| `app/` | One folder per page, plus `app/api/` for server code | Next.js requires this |
| `components/` | The visible pieces | Reused across pages |
| `components/sections/` | Sections of the home page | Same as the original project |
| `data/` | Events, team, newsletters, trivia, FAQ, projects, games, patches, certificates | The team edits content here without touching the design |
| `lib/` | Helpers with no visuals: dates, scrolling, saving | One place for each rule |
| `scripts/` | Small programs you run by hand | Making a patch code, sending a notification |
| `public/` | Images, videos, icons | Served as they are |

**The main idea:** content, logic and design are separate. The Execution team can add an event in `data/events.ts`, and it appears in the countdown, the wheel, the intro, the newsletter, the chat and the terminal, because all of them read that one file.

---

## 4. Smoothness

This part changes how the original effects run, not how they look.

### 4.1 Smaller media: `public/media/`

| File | Before | After |
|---|---|---|
| Hero video, laptop | 23.9 MB | 6.9 MB (`hero-1080.mp4`) |
| Hero video, phone | 23.9 MB (same file) | 3.1 MB (`hero-720.mp4`) |
| Intro warp video | 8.8 MB | 4.5 MB (`warp.mp4`) |
| Intro star background | 4.5 MB GIF | 3.9 MB video (`space-loop.mp4`) |
| Cockpit picture | 0.97 MB PNG | 0.70 MB WebP |

- **How:** the videos were compressed again with ffmpeg. Team, gallery and achievement photos were resized and saved as WebP, which is smaller than PNG or JPG at similar quality.
- **Why a phone version:** a phone screen cannot show the extra detail of the 1080p file. `Hero.tsx` picks the file with `matchMedia('(max-width: 767px)')`.
- **Why a poster image:** `poster` shows a still picture until the video starts, so there is no black gap.

**Result:** a full scroll of the home page downloads 16.7 MB instead of 72.7 MB on a laptop, and 8.9 MB instead of 58.2 MB on a phone.

### 4.2 One scroll system: `components/SmoothScroll.tsx`, `lib/smoothScroll.ts`

- **Problem:** the Gallery and Team sections each created their own Lenis, and created another one whenever their size changed. The old ones were never removed, so several of them moved the page at once.
- **How:** one Lenis is created in `app/layout.tsx` for the whole site. It runs from GSAP's clock: `gsap.ticker.add(raf)`.
- **Why the same clock:** scrolling and scroll animations then update in the same frame, so nothing trembles.
- `lagSmoothing(0)` stops GSAP from adjusting time after a slow frame, which would put it out of step with Lenis.
- `lockScroll()` and `unlockScroll()` stop the page from moving behind an open menu or terminal.
- If someone has "reduce motion" turned on in their device, Lenis is not started at all.

### 4.3 Star background: `components/Galaxy.tsx`

- **Problem:** the stars were redrawn at the screen's full rate, up to 144 times a second, even when hidden.
- **How:**
  - `FRAME_MS = 1000 / 30` draws them 30 times a second. They drift slowly, so it looks the same.
  - `PHONE_SCALE = 0.75` draws at 75% size on phones, and CSS stretches it to fit. That is about 44% fewer pixels.
  - Drawing stops when the browser tab is hidden (`visibilitychange`), and on laptops while the hero video covers the stars.
  - The canvas is not rebuilt when a phone's address bar slides in or out.
  - The default settings `DEFAULT_FOCAL` and `DEFAULT_ROTATION` sit outside the component. Before, a new list was made whenever the page around it redrew, which made React rebuild the whole scene.
- `lerpFactor` went from 0.05 to 0.1 because half as many frames need steps twice as big to follow the mouse at the same speed.

### 4.4 Events wheel: `components/sections/Events.tsx`

- **Problem:** every scroll event called `setScrollProgress`, so React redrew the whole section many times a second.
- **How:** scrolling now only asks for one frame (`requestAnimationFrame(tick)`). In that frame the code moves the cards directly with `card.style.transform`. React redraws only when a different event becomes active.
- **The circle:** `cardPosition()` uses `Math.cos` and `Math.sin` to place cards on a circle with a radius of 180 px, the same shape as before.
- **The easing:** `1 - Math.exp(-time / 110)` covers a share of the remaining distance each frame. It uses real time, so it feels the same on 60 Hz and 144 Hz screens.
- When the wheel has settled, the loop stops, so it uses nothing while you read.

### 4.5 Achievements: `components/sections/Projects.tsx`

- **Problem:** its clean-up ran `ScrollTrigger.getAll().forEach(kill)`, which destroyed every section's scroll animations, not only its own.
- **How:** everything is made inside `gsap.context(...)`, and `ctx.revert()` removes only what belongs to this section.
- Cards completely hidden behind two others are switched off (`visibility: hidden`), because their heavy blur was still being drawn.

### 4.6 Gallery: `components/sections/GallerySection.tsx`

- The sideways distance is now a function, `x: () => -distance()`. With `invalidateOnRefresh`, a resize only re-measures it instead of rebuilding the animation.
- The slide counter in the corner changes its text through a ref (`counterRef`), so the whole gallery is not redrawn for one number.

### 4.7 Pausing what nobody sees: `lib/useOnScreen.ts`

Uses `IntersectionObserver`, a browser feature that reports when an element enters or leaves the screen. It is far cheaper than checking positions on every scroll. It pauses the hero video and the glowing circles in the home newsletter section, and it delays the GitHub request until you are close to it.

### 4.8 Intro: `components/SpaceLoader.tsx`

- The warp video starts loading while the mission briefing is on screen, so "LET'S GO" plays it at once.
- `WARP_TIMEOUT_MS = 7500`: on slow internet the site opens after 7.5 seconds instead of staying on a black screen.
- It also opens if the video fails (`onError`).
- One addition: the next event is shown in the briefing, with a Register button if there is a link.

### 4.9 Why `transform` and `opacity`

Animations move things with `transform` and fade them with `opacity`. The graphics card can do both without recalculating the page layout. Animating `width`, `top` or `margin` makes the browser lay out the page again on every frame.

---

## 5. Home page features

### 5.1 Event data and dates: `data/events.ts`, `lib/events.ts`

- Each event has a real start and end time, such as `2027-01-16T10:00:00+05:30`. The `+05:30` means India time, so it is right for visitors in any country.
- `upcomingEvents()` and `pastEvents()` compare the end time with now. An event moves to "past" by itself.
- `eventDate()` uses `Intl.DateTimeFormat`, the browser's own date formatter, with `timeZone: 'Asia/Kolkata'`.
- `googleCalendarUrl()` builds a link with the details filled in. No Google account or key is needed on our side.

### 5.2 Next event and countdown: `NextEvent.tsx`, `Countdown.tsx`

- The countdown calculates `target - now` every second. It does not subtract 1 each time, because a phone that sleeps would then show the wrong time.
- The timer is in its own small component, so only four numbers are redrawn each second, not the section.
- At zero it calls `onDone`, and the section changes to "Happening now".
- With no event planned, it says so and offers the newsletter instead.

### 5.3 Filters: `Events.tsx`

`allEvents.filter(event => event.category === category)`. Categories with no events are disabled. After filtering, `ScrollTrigger.refresh()` runs because the page height changed and the sections below must be measured again.

### 5.4 Team: `TeamSection.tsx`, `data/team.ts`

`groupByDomain()` sorts people into their domains, so adding a person to the list is enough. The PDF asked for this grid. The member card design is the original one. The past team is a simple credits-style list.

### 5.5 Projects and GitHub activity: `ProjectShowcase.tsx`, `lib/github.ts`

The list of projects comes from `data/projects.ts`. The monitor below it loads our latest commits from `/api/github`. The space is reserved with `min-h-[420px]`, so the page does not jump when they arrive.

### 5.6 Trivia: `WeeklyTrivia.tsx`, `data/trivia.ts`

`currentTrivia()` picks the newest question whose Monday has started, so the team can add weeks ahead. Your answer is saved in the browser, so you answer once.

### 5.7 Phone menu: `MobileMenu.tsx`

Phones had no menu before. `useHideOnScroll()` hides the button while you scroll down and brings it back when you scroll up, so it does not cover headings. The Newsletter button moved to the left on phones to make room.

---

## 6. Newsletter

| File | Job |
|---|---|
| `data/newsletters.ts` | Every issue: title, date, PDF link or weekly text, list of contents |
| `app/newsletter/page.tsx` | The archive |
| `app/newsletter/[slug]/page.tsx` | One issue |
| `components/NewsletterCover.tsx` | The cover picture |
| `components/WeeklyIssue.tsx` | The layout of a weekly issue |
| `components/NewsletterForm.tsx` | Signup |

- **`[slug]`** is a placeholder in the address. One file serves `/newsletter/edition-1`, `/edition-2` and so on.
- **Covers:** Google Drive can make a picture of a PDF's first page. `getCoverUrl()` builds that address from the PDF link, so nobody has to export covers. If it fails to load, `onError` shows a drawn cover instead.
- **Newest first:** `[latest, ...older] = [...newsletters].reverse()`. The `...` copies the list first, because `reverse()` would change the original.
- **Weekly issues** have fixed sections, so Content Creation only fills in text. The trivia answer is taken from the trivia file by date.
- **Upcoming events in an issue** are worked out in the visitor's browser, because the page was prepared earlier and could otherwise show an old event.
- **Signup** sends the email to `/api/newsletter`, which was already in the project. We changed the form: errors now appear next to it instead of in a pop-up, and the message no longer promises an email that is never sent.

---

## 7. Arcade

### 7.1 The shell: `components/arcade/Arcade.tsx`

- A list called `GAMES` holds each game's name, colour, component and score format. A new game is one more entry.
- Each game gets the same three props: `autoStart`, `onScore`, `onOver`. The shell does not need to know how a game works.
- `key={game.id + run}`: when the key changes, React throws away the old component and makes a fresh one. That is how "Play again" resets everything.
- Best scores are in `localStorage`: free and private, but only on that device. A shared leaderboard would need a database, and the PDF lists that for later.
- `/arcade#reaction` opens one game directly, so a shared score can link to it.

### 7.2 The games

| Game | How it works | Detail worth knowing |
|---|---|---|
| **Quick Math** | 3 seconds per sum, score is the streak | Numbers grow at 5, 12 and 20 in a row. Buttons react to `pointerdown`, which is a little faster than `click`. |
| **Reaction Timer** | Average of 5 tries | The clock starts on the frame that shows green, not when the code asks for it. A tap before green counts as "Too soon". |
| **Guess the Tech** | A clue every 4 seconds, 3, 2 or 1 points, 8 rounds | 18 technologies in `data/arcade.ts` |
| **Spot the Bug** | 20 seconds to tap the wrong line, 10 points plus 1 per second left, 6 rounds | 10 snippets, each with an explanation |

- `shuffle()` is the Fisher-Yates method: it swaps each item with a random earlier one, so every order is equally likely.
- `TimerBar` is a CSS animation. The browser runs it alone, without code on every frame.
- `useEffectEvent` lets a timer read the latest values without restarting the timer.

### 7.3 Sharing: `ShareScore.tsx`

- `navigator.share` opens the phone's own share menu. Where that is missing, the text is copied.
- The Instagram story is drawn in the browser on a 1080 × 1920 `canvas`: black background, random stars, the score in the cockpit font. No server is needed.

---

## 8. Other pages

### Join: `app/join/page.tsx`
Steps and questions come from `data/faq.ts`. When `APPLICATION_FORM` is empty the page says the form is closed; add the link and the button appears. The chat uses the same questions, so answers never disagree.

### Verify a certificate: `VerifyForm.tsx`, `data/certificates.ts`
- The page sends the ID to `/api/certificate` and gets back only that one certificate.
- `import 'server-only'` makes the build fail if someone uses the list in a page. That keeps all names out of the visitor's browser.
- Real IDs should be hard to guess, because the code repository is public.

### Mission patches: `PatchBook.tsx`, `data/patches.ts`
- At an event, people scan a QR code with a secret in the link: `/patches#claim-SECRET`.
- The browser turns the secret into a **SHA-256 hash**, a fingerprint that cannot be turned back, and compares it with the one in `patches.ts`. Reading our public code does not reveal the secret.
- The secret is then removed from the address, so a screenshot does not leak it.
- The patch art is **SVG**, drawn with shapes, so it stays sharp at any size.
- `node scripts/new-patch.mjs` makes a new secret and its hash.
- Limit: someone who has the link can pass it on. That is fine for a fun badge, not for attendance.

### Mission Control: `MissionControl.tsx`, `public/mission-control.json`
- For the projector at a hackathon: countdown, announcements, leaderboard.
- It reads the JSON file again every 30 seconds, so an update appears without touching the projector.
- If the Wi-Fi drops, it keeps showing the last data.
- `robots: { index: false }` keeps it out of Google.

---

## 9. Extras

### Ask GDG chat: `AskGdg.tsx`, `AskGdgChat.tsx`, `lib/siteFacts.ts`
- `siteFacts()` turns our events, team, projects and FAQ into plain text. Gemini is told to use only those facts, which makes invented answers less likely.
- `temperature: 0.2` asks for steady answers instead of creative ones.
- Without a Gemini key, or if Gemini fails, `answerFromSite()` finds an answer by matching words. The chat always replies.
- The key stays on the server and is never sent to the browser.

### Terminal mode: `TerminalHost.tsx`, `TerminalMode.tsx`
- The `` ` `` key or a footer link opens it. A `switch` matches the typed command: `events`, `team`, `play bug` and so on.
- The key is ignored while you are typing in a form.
- `history.current` keeps old commands for the up and down arrows.

### Installable app: `app/manifest.ts`, `public/sw.js`, `PwaSetup.tsx`
- The manifest gives the name, icons and colours, so phones offer to install the site.
- The **service worker** is a script the browser keeps between visits. Pages come from the internet first and from the saved copy only when offline, so nobody online sees an old version.
- Files in `/_next/static/` are served from the saved copy, because their names change whenever their content changes.
- Videos are never saved, as they would fill the phone.

### Notifications: `NotifyButton.tsx`, `lib/notify.ts`, `scripts/send-notification.mjs`
- The browser asks permission only after a tap. Firebase then gives a token, which is an address for that device, and we save it.
- **Not working yet:** it needs the Firebase keys. Until then the button is hidden on the live site.

### Search and sharing: `lib/pageMetadata.ts`, `app/sitemap.ts`
Each page has its own title, description and link preview. The sitemap is made from the newsletter list, so new issues are added to it.

---

## 10. Server routes

| Address | What it does | Protection |
|---|---|---|
| `/api/ask` | Answers a chat question | 12 a minute per visitor, 300 characters at most, 15-second limit on Gemini |
| `/api/certificate` | Checks one ID | 20 a minute, which slows down guessing |
| `/api/github` | Latest commits | Result shared for 30 minutes, because GitHub allows 60 calls an hour without a key |
| `/api/notify` | Saves a notification token | 5 a minute, token format checked |
| `/api/newsletter` | Saves an email | Was already there; unchanged |

- **Why a server at all:** secret keys must not reach the browser, where anyone can read them.
- **Rate limiting** (`lib/memoryRateLimit.ts`) counts requests per visitor in a `Map`. It is simple and needs no database. The limit: counts reset when the server restarts and are separate on each server.
- **If GitHub is down**, a saved copy from 21 December 2026 is shown.
- **For the notification token**, the hash of the token is used as its ID, so the same phone is never saved twice.

---

## 11. Styling

**The idea:** the new pages use our own material. Paper, colour tiles and pixel headings come from our newsletter PDFs. Metal and the green monitor come from the cockpit intro.

| Class in `app/globals.css` | What it draws | How |
|---|---|---|
| `.tiles` | Blue, red, yellow, green strip | One `repeating-linear-gradient` with hard colour stops |
| `.paper` | Squared paper | Two thin line gradients, repeated every 32 px |
| `.px` | Pixel button | Four `box-shadow`s, one per side. The corners stay empty, which gives the pixel shape. |
| `.px-blue`, `.px-red`, ... | Colours of that button | Only change the variables `--c`, `--mid`, `--edge` |
| `.plate` | Metal panel with screws | Lighter border on top and left, darker on bottom and right, so it looks raised |
| `.monitor` | Cockpit screen | Same border trick, plus `::after` for the scanlines |

- **Why CSS and not images:** nothing to download, sharp on every screen, and a colour changes in one place.
- **`components/pixel.tsx`** wraps these as `<Paper>`, `<Monitor>` and `<BackLink>`.
- **`components/SpacePage.tsx`** is the frame of every added page: space background, back button, chat, footer.
- **Fonts** load through `next/font`, which serves them from our own site: *Jersey 10* for pixel headings, *Open Sans* for reading text, *Press Start 2P* for the cockpit. The first two have `preload: false`, so they do not slow down the home page's first load.
- **Phone and laptop:** classes without a prefix are for phones. `sm:`, `md:` and `lg:` add changes for wider screens.

---

## 12. Patterns used everywhere

| Pattern | Why |
|---|---|
| `dynamic(() => import(...))` for the chat and terminal | They are downloaded only when somebody opens them |
| Clean-up in every effect (`return () => ...`) | Removes timers and listeners. Leftover ones make a site slower the longer it is open. |
| `sample: true` on examples | They show while developing and are hidden on the live site (`lib/samples.ts`) |
| `readStore()` / `writeStore()` | `localStorage` can fail in private windows. These never crash the page. |
| `{ passive: true }` on scroll listeners | Tells the browser we will not block scrolling, so it does not wait for us |
| `aria-label`, `aria-live`, `role="timer"` | People using a screen reader can use the site |
| `rel="noopener noreferrer"` on outside links | The opened page cannot control ours |

---

## 13. Questions your team may ask

**Why was the site slow?** Large videos, several scroll systems running together, stars redrawn all the time, and React redrawing the events section on every scroll.

**Why not a database for scores?** Browser storage is free, private and works now. A shared leaderboard is in the plan for later.

**Can someone cheat in the arcade?** Yes, scores are kept in their own browser. That is why "Top arcade scores" in the newsletter are sent in and checked by a person.

**What happens if Gemini, GitHub or Drive is down?** The chat answers from our data, the GitHub list shows a saved copy, and the cover is drawn. The page never breaks.

**How do I add an event?** Copy an entry in `data/events.ts` and change the text. See [CONTENT-GUIDE.md](CONTENT-GUIDE.md).

**How was it tested?** 43 automatic checks in a real Chrome browser: playing the games, checking certificates, using the chat, menu and links. Screenshots on laptop and phone size were compared with the original. It has not been tested on a real phone yet.

**What is not finished?** Firebase keys for notifications, a Gemini key for AI answers, the real next event and the team's details.
