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
| **GSAP + ScrollTrigger** | Animations tied to scrolling: the sideways gallery. |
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
| `data/` | Events, Capture the Flag, team, newsletters, trivia, FAQ, projects, games, patches, certificates | The team edits content here without touching the design |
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

- **How:** the videos were compressed again with ffmpeg. Team, gallery and event photos were resized and saved as WebP, which is smaller than PNG or JPG at similar quality.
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
- **One section instead of two:** "Achievements" came right after the wheel and showed the same events again. Its ranks and prize pools are now the `highlights` of each event, and the page is four screens shorter.

### 4.5 Gallery: `components/sections/GallerySection.tsx`

- **Problem:** its clean-up ran `ScrollTrigger.getAll().forEach(kill)`, which destroyed every section's scroll animations, not only its own. Now everything is made inside `gsap.context(...)`, and `ctx.revert()` removes only what belongs to this section.
- **Staying in place** is done by CSS (`position: sticky` inside a tall section), not by GSAP's `pin`. With `pin`, the script calculated once where the section should stop. After the window changed size that number was wrong, and the gallery lay on top of other sections. With `sticky` the browser does it. The section is as much taller than the window as the row of photos is wider (`TRAVEL`), so one step down is one step sideways.
- The first and the last photo stop in the middle of the screen.
- The sideways distance is now a function, `x: () => -distance()`. With `invalidateOnRefresh`, a resize only re-measures it instead of rebuilding the animation.
- The slide counter in the corner changes its text through a ref (`counterRef`), so the whole gallery is not redrawn for one number.

### 4.6 Pausing what nobody sees: `lib/useOnScreen.ts`

Uses `IntersectionObserver`, a browser feature that reports when an element enters or leaves the screen. It is far cheaper than checking positions on every scroll. It pauses the hero video and the glowing circles in the home newsletter section, and it delays the GitHub request until you are close to it.

### 4.7 Intro: `components/SpaceLoader.tsx`

- The warp video starts loading while the mission briefing is on screen, so "LET'S GO" plays it at once.
- `WARP_TIMEOUT_MS = 7500`: on slow internet the site opens after 7.5 seconds instead of staying on a black screen.
- It also opens if the video fails (`onError`).
- One addition: the next event is shown in the briefing, with a Register button if there is a link.

### 4.8 Getting the effects ready: `components/WarmUp.tsx`

- **Problem:** the first time a browser meets a new kind of effect (a blur, a glow, a rounded photo) it stops for a moment to prepare the graphics chip. On a first visit that happened in the middle of scrolling.
- **How:** while people read the mission briefing, a small copy of every effect is drawn, almost invisible (`opacity: 0.012`), one group after another. When the site opens, they are ready.
- **Small and large samples:** most effects can be prepared with a small copy (`SMALL`). A few are drawn in another way at full size, such as the glass card of our mission, so those samples have their real size (`LARGE`).
- **People who click at once:** the warm-up waits during the warp video, goes on while the screen fades to black, and `FinishWarmUp` draws what is left on the home page, if nobody has started to scroll.
- **Result on a first visit to the laptop page:** the original site had 5.6 seconds of pauses in total while scrolling. After the first version of the warm-up it was between 0.5 and 1.2 seconds, and with the samples we have now it is less than 0.1.
- **How we found the missing samples:** Chrome can record which graphics programs it builds and when (`chrome://tracing`, category `gpu.dawn`). Every pause while scrolling had the name of one program next to it.
- **Photos:** two photos had a colour profile from the phone that took them, which needs one more graphics program. `fl_strip_profile` in their address lets Cloudinary leave it out. The colours stay the same.
- If you add a new kind of effect to the home page, add a small sample of it to this file.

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
- While the Capture the Flag is the only thing coming up, this block stays away: the poster above it says the same.

### 5.3 Filters: `Events.tsx`

`allEvents.filter(event => event.category === category)`. Categories with no events are disabled. After filtering, `ScrollTrigger.refresh()` runs because the page height changed and the sections below must be measured again. `SmoothScroll.tsx` does the same for every other change of the page height.

### 5.4 Team: `TeamSection.tsx`, `data/team.ts`

`groupByDomain()` sorts people into their domains, so adding a person to the list is enough. The PDF asked for this grid. The member card design is the original one.

### 5.5 Projects and GitHub activity: `ProjectShowcase.tsx`, `lib/github.ts`

The list of projects comes from `data/projects.ts`. The monitor below it loads our latest commits from `/api/github`. The space is reserved with `min-h-[420px]`, so the page does not jump when they arrive.

### 5.6 Trivia: `WeeklyTrivia.tsx`, `data/trivia.ts`

`currentTrivia()` picks the newest question whose Monday has started, so the team can add weeks ahead. Your answer is saved in the browser, so you answer once.

### 5.7 Phone menu: `MobileMenu.tsx`

Phones had no menu before. `useHideOnScroll()` hides the button while you scroll down and brings it back when you scroll up, so it does not cover headings. The Newsletter button moved to the left on phones to make room.

### 5.8 Newsletter banner: `NewsletterBanner.tsx`

An envelope with a rocket engine tows a waving banner, in place of the old button.

- **The colours** of this banner and the arcade machine come from the top of the page: silver like the title, and orange like the glow around the black hole, only for fire and small lights. The first version used our four newsletter colours, which was too colourful next to the black hole. The letters `l`, `m`, `d` (metal) and `f`, `a`, `e` (fire) in `PixelArt.tsx` stand for these colours.
- **The rocket** is written as rows of letters, one letter per pixel, for example `w` for white. `Pixels` in `PixelArt.tsx` turns each row into SVG rectangles, so there is no image to download.
- **The wave:** each letter of the banner is its own piece. They all run the same small up-and-down animation, each starting a little after the one before it.
- **Pointing at it** plays `tow-launch`: it leaves on the right and comes back from above. The words change while it is off the screen.
- **The link does not move**, only the drawing inside it. If the link flew away, the pointer would lose it and the animation would flicker.
- It only uses `transform` and `opacity`, and stands still for people who turned on "reduce motion".

### 5.9 Arcade machine: `ArcadeMachine.tsx`

A flying arcade machine next to the newsletter, so one click opens the games.

- The game is a strip of twelve small pictures, like film. The screen is a window that shows one of them, and `steps(12)` moves the strip one picture at a time. That is a single animation the graphics chip does alone. Our first version animated the alien, ship and shot separately, and that cost speed on every frame.
- Pointing at it makes it jump, and the sign changes to PLAY!
- `.signs` in `app/globals.css` sets the size of both signs. They are smaller on phones, on small laptops, and everywhere once you scroll past the top, so they do not cover the filters and headings. Near the footer they fade out with the logo, because the footer has the same links.
- `--art` and `--art-small` correct the size for Windows screens set to 125% or 150%. One pixel of the drawing is then always a whole number of screen pixels, so the edges stay sharp.

### 5.10 Black hole you can hold: `BlackHole.tsx`

Press and hold the black hole. Stars fall in, and the title bends towards it. After 1.8 seconds it throws out a burst of colour and the first signal.

- **Finding the hole:** the video is cropped differently on every screen. `place()` repeats the arithmetic of `object-fit: cover`, so an invisible round button always sits on the hole.
- **The stars** are drawn on a `canvas` at a third of the screen size and scaled up. That gives square pixels and a ninth of the work.
- **The loop stops** when the last star is gone, so it costs nothing while nobody holds it.
- **The title** only gets a `data-pull` mark on the section. CSS does the bending.

### 5.11 Signal hunt: `lib/signals.ts`, `Signal.tsx`, `SignalHunt.tsx`

Five glitching stars are hidden on the home page. Finding all of them gives a secret patch and a stamp on the boarding pass.

- `lib/signals.ts` holds the list, the hints and what you found. It is saved in the browser.
- `useSignals()` uses React's `useSyncExternalStore`. When one signal is caught, the note, the astronaut and the patch page all update without passing props around.
- **Caught stars do not come back by themselves.** `HuntAgain.tsx` is the button "Hunt again" on the boarding pass and the patch page, and the astronaut offers the same. It hides all five again. `hunter` in the browser's storage remembers that you won before, so the patch and the stamp stay (`useHunter()`).
- To move a signal, move its `<Signal id="..." />` line to another place in the section and change its hint.

### 5.12 Astronaut: `Astronaut.tsx`

Drifts down the right edge while you scroll. This uses the CSS property `animation-timeline: scroll(root)`: the browser ties the animation to the scroll position by itself, so none of our code runs while scrolling. In a browser without it, the astronaut floats in one place. It waves and says "Welcome to the GDGVerse!" once per visit, when the events arrive, so it does not cover our mission or the CTF poster. After that, every second tap gives a hint for the next signal.

### 5.13 Cockpit buttons: `CockpitButtons.tsx`

The intro is a picture, so its buttons did nothing. Invisible buttons now lie on top of the painted ones. Their positions are written as pixels of the picture and turned into percentages, and the box around them is cropped and zoomed like the picture, so they line up on every screen. The answers replace the last line on the monitor.

`lib/beep.ts` makes the sounds with the browser's Web Audio. There are no sound files, and it only plays after a click.

### 5.14 Capture the Flag: `CtfPoster.tsx`, `CtfScene.tsx`, `app/ctf/page.tsx`, `data/ctf.ts`

- `data/ctf.ts` holds the dates, the texts and the address of the contest's website. All other places read it, so they can never disagree.
- The picture is drawn by code, like the signs. `PLANET` is a curve with circuit lines on it. `FLAG` is one flag drawn six times, each time with its columns moved a little further along a sine wave. CSS shows the six pictures one after another, like a film.
- The falling 0 and 1 only move with `transform`, and everything stops when the screen is out of sight (`useOnScreen`).
- `roundStatus()` counts the days. The page is built once and read weeks later, so `useInBrowser()` waits for the visitor's clock.
- `topics` is the list of challenge types on the `/ctf` page. While `datesFinal` is `false`, a line under the rounds says that the dates are tentative.
- The contest and its registration will run on their own subdomain. `site` in `data/ctf.ts` is its address: empty means "Registration opens soon", filled in means every button leads there. During the contest thousands of people then use that server and not ours.
- "Invite your team" opens WhatsApp with a ready message. The link shows `public/media/ctf-share.jpg` as its picture.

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

### Boarding pass: `BoardingPass.tsx`, `lib/shareImage.ts`

Type your name and get a ticket that fits an Instagram story. It is drawn on a `canvas` every time you type. The seat, gate and bar code are worked out from the name, so the same name always gets the same ticket. The name never leaves the browser. `shareImage()` opens the phone's share sheet, or downloads the picture on a laptop. The arcade uses the same function for scores.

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

### Search and sharing: `lib/site.ts`, `lib/pageMetadata.ts`, `PlainHome.tsx`, `app/sitemap.ts`, `app/robots.ts`
Search engine optimisation (SEO) means: search engines can read the site, know who we are, and trust us.

- **The words are there from the start.** The sections of the home page only exist after the intro, and many readers (link previews, AI assistants) do not run code, so all they got was the briefing. `PlainHome.tsx` now puts the same words behind the intro. It reads the same data files, so both always match. Visitors never see it.
- **The title is never half written.** It scrambles in when the page opens, and Google once saved it as "Google DeveXDOO0DOXO". Now the real words are in the page and only a copy of them scrambles, see `lib/scramble.ts`.
- **One address.** `SITE_URL` in `lib/site.ts` is used for every link to ourselves. The site opens at `www.gdgvitpune.com`, but the code used to name the address without `www`.
- **The full name.** The title and description say "Vishwakarma Institute of Technology", because VIT is also the name of other colleges.
- **Who we are.** The structured data in `app/layout.tsx` says that our Instagram, LinkedIn, GitHub, X and chapter page belong to us.
- **Every page** has its own title, description and link preview. The sitemap is made from the newsletter list, so new issues are added to it. `robots.txt` tells search engines where it is.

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

**What is not finished?** Firebase keys for notifications, a Gemini key for AI answers, the registration form of the Capture the Flag and the team's details.
