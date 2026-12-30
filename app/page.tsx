"use client";

import {
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  HelpCircle,
  MessageSquarePlus,
  MessageSquareQuote,
  SearchCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Hero } from "@/components/Hero";
import { useScope } from "@/components/ScopeProvider";

const THREE_STEPS = [
  {
    number: "01",
    title: "Paste the raw request",
    description:
      "Drop in an email, WhatsApp note, or chat in English, Hindi, or Gujarati.",
    icon: MessageSquareQuote,
  },
  {
    number: "02",
    title: "Check quotes vs. gaps",
    description:
      "Every Confirmed or Unclear item keeps an exact verified quote. Unverified guesses are blocked.",
    icon: CheckCircle2,
  },
  {
    number: "03",
    title: "Share brief & questions",
    description:
      "Edit a 'To be confirmed' brief and copy up to 5 cost-and-time ranked questions.",
    icon: FileCheck2,
  },
];

const WORKFLOW_STAGES = [
  {
    step: "01",
    href: "/analyze",
    title: "Analyze",
    desc: "Paste any client request, pick a project template, or load a sample.",
    icon: SearchCheck,
  },
  {
    step: "02",
    href: "/review",
    title: "Review",
    desc: "Spotlight exact quotes, change labels, and inspect vague phrases.",
    icon: CheckCircle2,
  },
  {
    step: "03",
    href: "/brief",
    title: "Brief",
    desc: "Edit Confirmed-only sections and export to PDF or Word.",
    icon: FileText,
  },
  {
    step: "04",
    href: "/questions",
    title: "Questions",
    desc: "Switch Friendly or Formal tone for Email or Chat and copy.",
    icon: HelpCircle,
  },
  {
    step: "05",
    href: "/reply",
    title: "Reply",
    desc: "Paste the client's reply for before/after diffs and contradictions.",
    icon: MessageSquarePlus,
  },
];

export default function HomePage() {
  const router = useRouter();
  const { state, loadSample, showToast } = useScope();

  async function handleTrySample() {
    await loadSample("bakery-en");
    showToast("Loaded Bakery sample");
    router.push("/review");
  }

  return (
    <main>
      <Hero
        onTrySample={handleTrySample}
        hasActiveSession={Boolean(state.analysis)}
      />

      {/* 3-step explanation */}
      <section
        aria-labelledby="three-steps-heading"
        className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6 lg:px-8"
      >
        <h2
          id="three-steps-heading"
          className="font-display text-2xl font-bold text-[#16324F] dark:text-white"
        >
          How ScopeProof protects your scope in 3 steps
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {THREE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="animate-page-enter card-soft group rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E]/12 text-[#0F766E] transition-transform duration-200 group-hover:scale-105 dark:text-[#2dd4bf]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0F766E] dark:text-[#2dd4bf]">
                    {step.number}
                  </span>
                </div>
                <h3 className="font-display mt-3.5 text-lg font-bold text-[#16324F] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--text-secondary)]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5-page guided workflow */}
      <section
        aria-labelledby="workflow-overview-heading"
        className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2dd4bf]">
              Workspace Pages
            </span>
            <h2
              id="workflow-overview-heading"
              className="font-display mt-0.5 text-2xl font-bold text-[#16324F] dark:text-white"
            >
              Move step by step from request to final reply
            </h2>
          </div>

          <Link
            href="/about"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[#0F766E] hover:underline dark:text-[#2dd4bf]"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            Read how verification &amp; privacy work
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WORKFLOW_STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <Link
                key={stage.href}
                href={stage.href}
                className="card-soft group rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/45"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F766E]/12 text-[#0F766E] transition-transform duration-200 group-hover:scale-105 dark:text-[#2dd4bf]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[var(--text-secondary)]">
                    {stage.step}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#16324F] group-hover:text-[#0F766E] dark:text-white dark:group-hover:text-[#2dd4bf]">
                  {stage.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {stage.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
