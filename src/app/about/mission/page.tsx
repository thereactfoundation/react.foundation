import type { Metadata } from "next";
import Link from "next/link";

import { PublicPageShell, Section } from "@/components/public-site/layout";
import { cn } from "@/lib/cn";

import { MISSION } from "./content";
import { VersionA, VersionB, VersionC } from "./variants";

export const metadata: Metadata = {
  title: "Vision, mission and goals",
  description: MISSION,
};

/* Keep the three layouts available for design review until one is selected. */
const VERSIONS = [
  { id: "a", name: "Refined", Component: VersionA },
  { id: "b", name: "Editorial", Component: VersionB },
  { id: "c", name: "The chain", Component: VersionC },
] as const;

export default async function MissionPage({
  searchParams,
}: {
  searchParams: Promise<{ v?: string | string[] }>;
}) {
  const { v } = await searchParams;
  const current = VERSIONS.find((version) => version.id === v) ?? VERSIONS[0];
  const { Component } = current;

  return (
    <PublicPageShell>
      <main>
        <Section measure="standard" className="pt-6">
          <nav
            aria-label="Design review: Layout"
            className="flex flex-wrap items-center gap-2 rounded-panel border border-dashed border-border-strong bg-muted px-3 py-2 text-sm"
          >
            <span className="mr-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Layout
            </span>
            {VERSIONS.map((version) => (
              <Link
                key={version.id}
                href={`/about/mission?v=${version.id}`}
                scroll={false}
                aria-current={version === current ? "page" : undefined}
                className={cn(
                  "inline-flex rounded-control px-3 py-1 font-medium transition",
                  version === current
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-background",
                )}
              >
                {version.id.toUpperCase()} · {version.name}
              </Link>
            ))}
          </nav>
        </Section>
        <Component />
      </main>
    </PublicPageShell>
  );
}
