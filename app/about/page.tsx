import {
  AlertTriangle,
  Bot,
  Calculator,
  CheckCircle2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <section className="card-elevated rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-8">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2dd4bf]">
          Documentation &amp; Trust
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#16324F] dark:text-white">
          About ScopeProof
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
          ScopeProof helps freelancers and small teams turn vague client
          requests into a quote-verified brief without presenting guesses as
          confirmed facts.
        </p>

        <div className="mt-7 grid gap-5 md:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-5">
            <div className="flex items-center gap-2 text-base font-bold text-[#16324F] dark:text-white">
              <CheckCircle2
                className="h-4.5 w-4.5 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]"
                aria-hidden="true"
              />
              How it works
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li>
                <strong>1. Analyze:</strong> Paste a request in English, Hindi,
                or Gujarati and pick a template.
              </li>
              <li>
                <strong>2. Review:</strong> Code checks every quote verbatim
                against the message (<code>verifyQuotes.ts</code>). Failed quotes
                are demoted and never marked Confirmed.
              </li>
              <li>
                <strong>3. Brief:</strong> Only verified Confirmed facts populate
                the brief; everything else says &ldquo;To be confirmed&rdquo;.
              </li>
              <li>
                <strong>4. Questions &amp; Reply:</strong> Copy up to 5 ranked
                questions, then paste the client&apos;s reply for before/after
                diffs and contradiction flags.
              </li>
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-5">
            <div className="flex items-center gap-2 text-base font-bold text-[#16324F] dark:text-white">
              <ShieldCheck
                className="h-4.5 w-4.5 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]"
                aria-hidden="true"
              />
              Privacy &amp; Temporary Storage
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li>
                <strong>Live AI requests:</strong> When you click{" "}
                <em>Check scope</em> or <em>Update brief from reply</em> on a
                non-demo request, your pasted text is sent to Google&apos;s AI
                service through our server routes using your server-side API key
                and model settings.
              </li>
              <li>
                <strong>No server logging or database:</strong> ScopeProof has
                no login, no database, and does not log pasted requests.
              </li>
              <li>
                <strong>Temporary browser storage:</strong> Your active request,
                labels, brief edits, and replies are stored temporarily in
                browser <code>sessionStorage</code> so refreshing or switching
                pages keeps your work. Closing the tab or clicking{" "}
                <strong>Start over</strong> clears it.
              </li>
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-5">
            <div className="flex items-center gap-2 text-base font-bold text-[#16324F] dark:text-white">
              <Bot
                className="h-4.5 w-4.5 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]"
                aria-hidden="true"
              />
              AI Use &amp; Safety Rules
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li>
                Pasted client messages and replies are wrapped inside explicit
                untrusted-data XML tags so embedded instructions are ignored.
              </li>
              <li>
                All AI outputs are validated with Zod schemas and verified by
                deterministic quote matching before reaching the UI.
              </li>
              <li>
                Manual edits in the brief are locked in{" "}
                <code>userEditedFields</code> and are never overwritten
                silently by reply updates.
              </li>
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-5">
            <div className="flex items-center gap-2 text-base font-bold text-[#16324F] dark:text-white">
              <AlertTriangle
                className="h-4.5 w-4.5 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              Known Limitations
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li>
                <strong>Session-only persistence:</strong> No cloud accounts or
                saved history across browser tabs; export PDF or Word (.docx)
                to keep permanent copies.
              </li>
              <li>
                <strong>Live checks require server configuration:</strong> Both
                the server API key and model variables must be set in{" "}
                <code>.env.local</code> (or server env) for live AI analysis;
                Sample Demo presets run locally.
              </li>
              <li>
                <strong>Indic PDF rendering:</strong> Devanagari and Gujarati
                blocks are shaped in the browser with embedded Noto Sans fonts
                so vowel signs render accurately in PDFs.
              </li>
            </ul>
          </div>
        </div>

        <section
          aria-labelledby="readiness-formula-heading"
          className="mt-5 rounded-2xl border border-[#0F766E]/25 bg-[#0F766E]/[0.04] p-5 dark:bg-[#0F766E]/[0.08]"
        >
          <div className="flex items-center gap-2 text-base font-bold text-[#16324F] dark:text-white">
            <Calculator
              className="h-4.5 w-4.5 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]"
              aria-hidden="true"
            />
            <h2 id="readiness-formula-heading">Readiness Score Formula</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            ScopeProof computes the 0–100 readiness score deterministically in
            code (<code>lib/readiness.ts</code>) — the AI never invents or edits
            this number. Duplicate findings in the same checklist category are
            merged first so each of the{" "}
            <strong>7 fixed checklist items</strong> (Deliverables, Features,
            Content &amp; Assets, Dates, Budget, Responsibilities, Definition of
            Done) counts <strong>once</strong>.
          </p>
          <div className="mt-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
            score = clamp(0, 100, round((verifiedConfirmed / 7) × 100) − min(15,
            unlinkedVagueWords × 5) − min(30, contradictions × 12))
          </div>
          <ul className="mt-3 grid gap-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:grid-cols-2">
            <li>
              <strong>Verified Confirmed:</strong> Only points with an exact,
              code-verified substring quote from the message or reply count
              toward <code>verifiedConfirmed</code>.
            </li>
            <li>
              <strong>Penalties:</strong> Each unresolved vague phrase not
              already tied to an Unclear point deducts 5 points (up to 15), and
              each reply contradiction deducts 12 points (up to 30).
            </li>
            <li>
              <strong>Status thresholds:</strong> <code>90–100</code> (with 0
              unresolved vague phrases and 0 contradictions) = Ready to scope;{" "}
              <code>70–89</code> = Almost ready; <code>35–69</code> = Needs
              client answers; <code>0–34</code> = Not ready to quote.
            </li>
          </ul>
        </section>

        <div className="mt-7 flex flex-col justify-between gap-3 border-t border-[var(--border-soft)] pt-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Lock className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]" aria-hidden="true" />
            <span>Sample presets run 100% locally in your browser.</span>
          </div>
          <Link
            href="/analyze"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#16324F] to-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-2xs sm:w-auto"
          >
            Start a scope check
          </Link>
        </div>
      </section>
    </main>
  );
}
