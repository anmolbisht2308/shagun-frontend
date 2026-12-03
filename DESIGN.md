# Shagun design

Shagun lets an Indian family send personal wedding invitations on WhatsApp, collect RSVPs per function
(mehendi, haldi, sangeet, wedding, reception…), and run the guest side of the wedding: headcounts for the
caterer, arrivals and station pickups, rooms, and the shagun (gift) register.

## Two registers

1. **The invitation** (`/i/...`, what guests open on their phones). An Indian wedding card, rich on purpose:
   gold foil, marigolds, the mango-leaf toran, a diya, the Ganesh invocation, couple names in Yatra One with
   Devanagari beneath. Colours come from `--inv-*` variables set by `data-theme` (genda / rani / neel /
   mehendi). Feels like a card from a good press in Chandni Chowk, not a SaaS template. One idea per screen
   section, generous spacing, slow and calm motion.
2. **The family's tools** (`/app/...`). Plain paper, ink and one kumkum accent. Built for an aunt on a phone in a
   busy house the week before the wedding: big tap targets, obvious next action, numbers first, no jargon.
   Ornaments appear only as small accents (an EventMark beside an event, a Marigold in an empty state).

The marketing pages (`/`, `/pricing`) sit between: paper base like the tools, with the invitation shown off
inside framed phone-shaped previews and small ornaments.

## Not "AI-looking"

No purple/blue gradients, no glassmorphism cards, no emoji bullets, no "✨", no generic 3-column icon grids,
no hero with blurred blobs. Use real wedding vocabulary (shagun, baraat, pheras, mehendi, bua ji, Nani ji),
real-looking content, hairline rules, printed-card typography, and India-specific details (₹, en-IN numbers,
IST times, WhatsApp as the channel, trains and pickups from the station).

## Tokens (src/app/globals.css)

- Surfaces: `bg-paper` (page), `bg-card` (panels), `bg-sunk` (wells), `border-line` / `border-line-strong`.
- Ink: `text-ink`, `text-ink-2`, `text-ink-3` (smallest text that's allowed). Never lighter grey for text.
- Brand: `kumkum` (#b0175f) for the ONE main action per screen (`btn-kumkum`) and active marks. `gold` is
  decoration/large text only; use `text-gold-ink` for small gold text. `marigold`, `mehendi` for accents.
- Status: `yes` / `maybe` / `no` (+ `-soft` backgrounds) for replies. Always with a word, never colour alone.
- Fonts: `font-display` (Yatra One: names, page titles), `font-serif` (Tiro Devanagari: blessings, formal
  lines, Hindi), default `font-sans` (Hind: everything else). Hindi text: add `lang="hi"`.
- Classes: `panel`, `btn-primary`, `btn-kumkum`, `btn-ghost`, `btn-quiet`, `btn-whatsapp`, `field`, `label`,
  `hint`, `eyebrow`, `num`, `page-title`, `section-title`, `badge`, `segmented` + `seg` (aria-pressed /
  aria-selected), `skeleton`, `no-scrollbar`. Tailwind v4: these are `@utility` classes; you can't `@apply`
  one inside another, so write each one out in full if you add more.
- Motion: `.rise` (stagger with `style={{"--d": "120ms"}}`), `.grow-x` (bars), `.sway`, `.flicker`,
  `.twinkle`; `motion` (motion/react) for anything richer. All of it must stop under
  `prefers-reduced-motion` (CSS ones already do; for motion/react use `useReducedMotion`).

## Shared pieces (use them, don't rebuild them)

- `@/lib/api`: `api<T>(path, {method, body})`, `ApiError`, `downloadCsv`, all types (Wedding, Guest, Summary,
  Invite, Room, Rsvp…).
- `@/lib/format`: `inr`, `dateLong`, `dateShort`, `time`, `when` (IST, en/hi), `toLocalInput`/`fromLocalInput`
  (datetime-local in IST), `plural`, `whatsapp(text, phone?)`, `coupleName`.
- `@/lib/site`: `inviteUrl(slug, token?)`, `SITE_URL`.
- `@/components/Auth`: `useAuth()` → `{user, ready, setSession, logout}`; `RequireAuth` (already wraps /app).
- `@/components/Toast`: `useToast()` → `toast("Saved")`, `toast("msg", "error")`.
- `@/components/host/WeddingContext`: `useWedding()` → `{wedding, setWedding, reload}` under /app/w/[id]. The
  layout already renders the couple header and tabs (WeddingNav) and a `max-w-6xl` padded container.
- `@/components/ui/Ornaments`: `OrnamentDefs` (render once per page that uses ornaments), `Marigold`, `Toran`,
  `Diya`, `Lotus`, `Ganesh`, `Kalash`, `EventMark({kind})`.
- `@/components/Logo`: `Logo`, `Mark`.

## Responsive rules

Every screen works at 360, 768 and 1280 px with no sideways page scroll. Phones first: one column, sticky
bottom action bar for the main action where it helps (leave `pb-24` room), tables become stacked cards below
`sm`, segmented controls scroll sideways inside themselves. Tap targets ≥ 40px. Inputs are ≥ 16px.

## Accessibility

Real `<button>`/`<a>`, labels tied to inputs, `aria-live` for async results, focus visible (global style),
contrast ≥ 4.5:1 for text (on invitation themes check `--inv-ink-2` on `--inv-bg` — they're chosen to pass),
headings in order, `alt`/`aria-hidden` on ornaments.
