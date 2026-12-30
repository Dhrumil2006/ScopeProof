"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

interface StepNavProps {
  backHref?: string;
  backLabel?: string;
  nextHref?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextDisabledHint?: string;
}

export function StepNav({
  backHref,
  backLabel = "Back",
  nextHref,
  nextLabel = "Next",
  nextDisabled = false,
  nextDisabledHint,
}: StepNavProps) {
  return (
    <nav
      aria-label="Workflow step navigation"
      className="card-soft mt-8 flex flex-col gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5"
    >
      <div className="w-full sm:w-auto">
        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition duration-150 hover:border-[#0F766E]/45 hover:bg-[var(--bg-subtle)] sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {backLabel}
          </Link>
        ) : null}
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
        {nextDisabled && nextDisabledHint && (
          <span className="text-center text-xs text-[var(--text-secondary)] sm:text-right">
            {nextDisabledHint}
          </span>
        )}
        {nextHref &&
          (nextDisabled ? (
            <span
              aria-disabled="true"
              className="inline-flex min-h-[44px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] opacity-60 sm:w-auto"
            >
              {nextLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          ) : (
            <Link
              href={nextHref}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16324F] to-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:w-auto"
            >
              {nextLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ))}
      </div>
    </nav>
  );
}
