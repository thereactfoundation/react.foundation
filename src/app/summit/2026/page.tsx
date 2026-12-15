import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";

import {
  Eyebrow,
  FeatureGrid,
  FeatureItem,
  PageIntro,
  PublicPageShell,
  Section,
  SectionHeader,
  Surface,
} from "@/components/public-site/layout";
import { ButtonLink } from "@/components/ui/button";
import { contributorsSummit2026 as summit, formatEventDateRange } from "@/lib/events/events";

export const metadata: Metadata = {
  title: summit.name,
  description: summit.summary,
  openGraph: {
    title: summit.name,
    description: summit.summary,
    url: summit.link.href,
    type: "website",
  },
};

const program = [
  {
    date: "Tuesday, 10 November",
    title: "Plenary sessions",
    focus: "Working group updates, a look at the Foundation’s priorities, and a chance to compare roadmaps.",
  },
  {
    date: "Wednesday, 11 November",
    title: "Working group sessions",
    focus: "Technical deep dives and hands-on work within and across groups.",
  },
  {
    date: "Thursday, 12 November",
    title: "Working group sessions",
    focus: "A second day to work through dependencies between projects and plan next steps.",
  },
];

const goals = [
  {
    title: "Meet in person",
    description: "Bring the Foundation’s technical working groups together for the first time.",
  },
  {
    title: "Shape the roadmap",
    description: "Compare active projects and agree on priorities across teams.",
  },
  {
    title: "Build trust",
    description: "Get to know the people behind the everyday work of collaborating remotely.",
  },
  {
    title: "Clarify governance",
    description: "Address questions about leadership, membership, and how groups coordinate.",
  },
];

export default function LondonSummitPage() {
  return (
    <PublicPageShell>
      <main>
        <Section spacing="intro">
          <div className="foundation-hero-glow">
            <ButtonLink href="/summit#past" variant="link" className="mb-6 !px-0">
              <ArrowLeft className="size-4" aria-hidden="true" />
              All summits
            </ButtonLink>
            <PageIntro
              eyebrow={`${summit.city} · ${summit.country}`}
              title={summit.name}
              description="The React Foundation held its first Contributors Summit in London. Members of its technical working groups met for three days to plan projects and work together in person."
            />
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
              <p className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                {formatEventDateRange(summit.startDate, summit.endDate)}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                {summit.venue}
              </p>
            </div>
          </div>
        </Section>

        <Section id="program" className="scroll-mt-20">
          <SectionHeader
            title="Program"
            lead={
              <p>
                The plans for London included sessions for React Native, React Fiber,
                Developer Tools, Server, and Compiler teams.
              </p>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {program.map(({ date, title, focus }) => (
              <Surface key={date} radius="card" className="p-6">
                <Eyebrow className="leading-5">{date}</Eyebrow>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{focus}</p>
              </Surface>
            ))}
          </div>
        </Section>

        <Section id="why">
          <SectionHeader title="Summit goals" />
          <FeatureGrid columns={4}>
            {goals.map((goal, index) => (
              <FeatureItem key={goal.title} index={index + 1} title={goal.title}>
                {goal.description}
              </FeatureItem>
            ))}
          </FeatureGrid>
        </Section>
      </main>
    </PublicPageShell>
  );
}
