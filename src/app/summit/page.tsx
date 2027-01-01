import type { Metadata } from "next";
import { ArrowRight, CalendarDays } from "lucide-react";

import {
  PageIntro,
  PublicPageShell,
  Section,
  SectionHeader,
  Surface,
} from "@/components/public-site/layout";
import { ButtonLink } from "@/components/ui/button";
import { contributorsSummit2026, formatEventDateRange } from "@/lib/events/events";
import { SummitMotion } from "./summit-motion";

const title = "Contributors Summits";
const description =
  "React Foundation working groups meet in person to compare roadmaps, work through shared technical problems, and decide what to tackle together.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/summit", type: "website" },
};

const pastSummits = [
  { event: contributorsSummit2026, illustration: <SummitMotion /> },
];

export default function SummitsPage() {
  return (
    <PublicPageShell>
      <main>
        <Section spacing="intro">
          <PageIntro
            className="foundation-hero-glow"
            eyebrow="React Foundation"
            title={title}
            description={description}
          />
        </Section>

        <Section id="past" spacing="attached" className="scroll-mt-20">
          <SectionHeader title="Past summits" />
          <div className="grid gap-6">
            {pastSummits.map(({ event, illustration }) => (
              <Surface
                key={event.slug}
                className="grid items-center gap-6 p-6 sm:p-10 md:grid-cols-2 lg:px-14"
              >
                <div>
                  <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    {event.city} <span className="text-primary">{event.startDate.slice(0, 4)}</span>
                  </h3>
                  <p className="mt-4 flex items-center gap-2 text-sm font-medium">
                    <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                    {formatEventDateRange(event.startDate, event.endDate)}
                  </p>
                  <p className="mt-5 leading-7 text-muted-foreground">{event.summary}</p>
                  <ButtonLink className="mt-7" href={event.link.href}>
                    {event.link.label}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
                <div className="mx-auto w-full max-w-xs">{illustration}</div>
              </Surface>
            ))}
          </div>
          <ButtonLink href="/events" variant="link" className="mt-6 !px-0">
            All React events
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </Section>
      </main>
    </PublicPageShell>
  );
}
