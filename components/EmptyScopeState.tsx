"use client";

import { ArrowRight, FileSearch, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useScope } from "@/components/ScopeProvider";

interface EmptyScopeStateProps {
  pageTitle: string;
  description: string;
}

export function EmptyScopeState({
  pageTitle,
  description,
}: EmptyScopeStateProps) {
  const router = useRouter();
  const { loadSample, showToast } = useScope();

  async function handleTrySample() {
    await loadSample("bakery-en");
    showToast("Loaded Bakery sample");
    router.push("/review");
  }

  return (
    <section className="card-elevated mx-auto max-w-2xl rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 text-center sm:p-10">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E]/12 text-[#0F766E] dark:text-[#2dd4bf]">
        <FileSearch className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-display mt-4 text-2xl font-bold text-[#16324F] dark:text-white">
        {pageTitle}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-[var(--text-secondary)]">
        {description}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
        <Link
          href="/analyze"
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16324F] to-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:w-auto"
        >
          Go to Analyze
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={handleTrySample}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition duration-200 hover:border-[#0F766E]/45 hover:bg-[var(--bg-subtle)] sm:w-auto"
        >
          <Sparkles className="h-4 w-4 text-[#0F766E] dark:text-[#2dd4bf]" aria-hidden="true" />
          Try a sample
        </button>
      </div>
    </section>
  );
}
