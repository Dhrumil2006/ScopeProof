# ScopeProof

**Know what was said. Ask about the rest.**

ScopeProof helps freelancers and small teams turn raw, ambiguous client requests into an editable, quote-verified project brief with ranked clarification questions—without ever presenting an AI guess as a confirmed fact.

---

## Core Guarantees

- **Golden rule**: Never present a guess as a fact.
- **Code-verified quotes**: Every `Confirmed` and `Unclear` item must match an exact substring from the client's message (`lib/verifyQuotes.ts`). Any AI claim whose quote cannot be verified verbatim is automatically demoted and never marked `Confirmed`.
- **Confirmed-only brief**: The editable brief renders verified `Confirmed` details and marks every remaining section `"To be confirmed"` (`lib/mergeReply.ts`).
- **Protected user edits**: Manual edits inside the brief editor are tracked in `userEditedFields` and are never overwritten silently when a client reply arrives—conflicts appear side by side for explicit resolution.
- **Untrusted input safety**: Pasted requests and replies are delimited as untrusted data (`<untrusted_client_message>` / `<untrusted_client_reply>`), length-limited, validated with Zod on both client and server, never logged, and processed via server-only API routes (`/api/analyze`, `/api/update`).

---

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, Framer Motion (with `prefers-reduced-motion` support), `lucide-react`
- **AI**: Google Gemini API via `@google/genai` (server routes only) + Zod v4 validation
- **Exports**: `jsPDF` (PDF with embedded Noto Sans Latin, Devanagari, and Gujarati TTF fonts in `public/fonts/`) and `docx` (Word `.docx`)
- **Testing**: Vitest (`vitest`)

---

## Setup & Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create `.env.local` in the project root (or copy `.env.example` to `.env.local`) and fill in both variables:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
   > **Important**:
   > - Both `GEMINI_API_KEY` and `GEMINI_MODEL` are required for live Gemini analysis and are read strictly in server code (`lib/gemini.ts`). Never use a `NEXT_PUBLIC_` prefix or commit `.env.local`.
   > - Restart `npm run dev` (or rebuild + `npm run start`) after editing `.env.local`.
   > - If either variable is missing, `/api/analyze` and `/api/update` return a clear `503` configuration error with a **Retry** button while keeping your text.
   > - Sample Demo Mode (`Try a sample`, including English, Hindi, and Gujarati presets) runs completely locally without calling Gemini.

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Run tests, typecheck, and production build**:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

5. **Deploy on Vercel**:
   Push to GitHub and import into Vercel. Set `GEMINI_API_KEY` and `GEMINI_MODEL` in Vercel Project Environment Variables. No database or login is required.

---

## Architecture & File Structure

> **Structure note**: Files live directly at the `ScopeProof` repository root (instead of a nested `scopeproof/` subfolder) so Next.js, Vitest, and Vercel zero-config deployments work out of the box.

```text
ScopeProof/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts    # Server-only Gemini extraction + code quote verification
│   │   └── update/route.ts     # Server-only client reply analysis + contradiction & diff merge
│   ├── about/page.tsx          # How ScopeProof works, limitations, privacy & AI disclosure
│   ├── analyze/page.tsx        # Client request paste box, templates & language samples
│   ├── brief/page.tsx          # Editable Confirmed-only brief, checklist, copy, PDF & Word export
│   ├── questions/page.tsx      # Cost/time-ranked client questions with tone/channel switcher
│   ├── reply/page.tsx          # Client reply updater, before/after diffs & contradiction flags
│   ├── review/page.tsx         # Readiness ring, original message proof highlight & review cards
│   ├── globals.css             # Theme tokens (#16324F navy, #0F766E teal, dark mode, @font-face)
│   ├── layout.tsx              # Root metadata, ScopeProvider context, Navbar & footer
│   └── page.tsx                # Home hero, 3-step explainer, Start & Try a sample CTAs
├── components/
│   ├── AmbiguityChoice.tsx     # Vague words with 2 candidate meanings + custom option (stays Unclear)
│   ├── BriefEditor.tsx         # Editable brief with Confirmed-only content & edit locks
│   ├── Checklist.tsx           # 6-area coverage checklist linking to category review
│   ├── EmptyScopeState.tsx     # Empty state for sub-routes when no session is active
│   ├── ExportButtons.tsx       # PDF & Word (.docx) export controls
│   ├── Hero.tsx                # Hero section, tagline, Start & Try a sample, 3-step card
│   ├── Navbar.tsx              # Desktop nav bar, mobile hamburger drawer, Start over & ThemeToggle
│   ├── PointCard.tsx           # Review cards with icon badges, label overrides, & proof quotes
│   ├── QuestionList.tsx        # Up to 5 cost/time-ranked questions with Friendly/Formal & Email/Chat
│   ├── ReadinessRing.tsx       # Animated SVG scope readiness gauge computed in code
│   ├── ReplyUpdate.tsx         # Client reply paste flow, contradictions, diffs, & conflict resolver
│   ├── RequestInput.tsx        # Paste box, template picker, char limit, privacy note & retry
│   ├── ScopeProvider.tsx       # Shared React context + useReducer + sessionStorage persistence
│   ├── SourcePanel.tsx         # Original request + follow-up replies with animated proof highlight
│   ├── StepNav.tsx             # Back / Next navigation across Analyze > Review > Brief > Questions > Reply
│   └── ThemeToggle.tsx         # Light / Dark mode toggle
├── lib/
│   ├── exportBrief.ts          # jsPDF (embedded Latin/Devanagari/Gujarati fonts) & docx builders
│   ├── gemini.ts               # Server-only @google/genai client & Zod-validated structured JSON
│   ├── mergeReply.ts           # Confirmed-only brief builder, before/after diff, edit protection
│   ├── prompts.ts              # Injection-resistant prompts treating pasted messages as untrusted data
│   ├── readiness.ts            # Deterministic 0–100 readiness calculation
│   ├── sampleData.ts           # Saved English, Hindi, and Gujarati demo presets & reply fallbacks
│   ├── schema.ts               # Zod v4 schemas for API inputs and Gemini structured outputs
│   ├── templates.ts            # Website, Mobile App, Design Job, & General templates + tone formatting
│   ├── vagueWords.ts           # Vague phrase detector (English, Hindi, Gujarati)
│   └── verifyQuotes.ts         # Exact substring & offset verification enforcing the golden rule
├── public/fonts/               # Fraunces, Plus Jakarta Sans & Noto Sans (Latin, Devanagari, Gujarati)
├── tests/                      # Vitest tests (verifyQuotes, readiness, mergeReply, exportBrief, sessionPersistence)
├── types/index.ts              # Shared TypeScript interfaces
├── .env.example                # GEMINI_API_KEY and GEMINI_MODEL placeholders
└── .gitignore                  # Excludes .env.local and build artifacts
```

---

## Limitations

- **Session-only persistence**: Everything lives in a shared React context (`ScopeProvider`) backed by temporary browser `sessionStorage` for the active tab (cleared on tab close or via **Start over**); export to PDF, Word (`.docx`), or clipboard to keep permanent copies.
- **Indic shaping in PDFs**: `jsPDF` does not ship an OpenType HarfBuzz shaper for Devanagari and Gujarati conjuncts/matras when calling `doc.text()`. In the browser, ScopeProof loads the embedded `/fonts/NotoSansDevanagari-Regular.ttf` and `/fonts/NotoSansGujarati-Regular.ttf` fonts via `FontFace` and renders shaped Hindi/Gujarati paragraphs onto high-DPI canvases inside the PDF so vowel signs and ligatures render accurately, while keeping Latin text as selectable vector text. (Shaped Indic blocks in the PDF are therefore rasterized rather than selectable vector text.)
- **Live extraction requires a Gemini API key**: Without `GEMINI_API_KEY`, live analysis returns a `503` error with retry and Sample Demo fallback options.
- **Quote verification sensitivity**: Paraphrased quotes from an AI model are intentionally rejected and demoted; freelancers can switch labels manually once proof exists.

---

## AI Tools Used

- **Google Gemini API (`@google/genai`)**: Used server-side via structured JSON output (`responseSchema` + Zod) to extract scope points, vague words, contradictions, and cost/time-ranked client questions.
- **Coding & Design Assistance**: Built with Antigravity (Google DeepMind) to scaffold, implement, test, and visually verify the Next.js application and Hindi/Gujarati PDF rendering.
