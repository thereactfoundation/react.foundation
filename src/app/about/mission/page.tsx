import type { Metadata } from "next";

import { PublicPageShell, Section, Surface } from "@/components/public-site/layout";

import {
  ADOPTION,
  GOALS,
  GOALS_INTRO,
  MISSION,
  NEVERS,
  SUPPORTING,
  VISION,
} from "./content";

export const metadata: Metadata = {
  title: "Vision, mission and goals",
  description: MISSION,
};

const label = "font-mono text-xs uppercase tracking-wider text-primary";

export default function MissionPage() {
  return (
    <PublicPageShell>
      <main>
        <Section className="pt-16 sm:pt-24" measure="standard">
          <p className="text-sm font-semibold text-primary">Our vision</p>
          <h1 className="mt-5 max-w-[62rem] text-4xl font-semibold leading-[1.08] tracking-tight text-foreground [text-wrap:balance] sm:text-5xl lg:text-[3.5rem]">
            {VISION}
          </h1>
          <p className="mt-7 max-w-[35rem] text-sm leading-6 text-muted-foreground">
            {ADOPTION}
          </p>
        </Section>

        <Section className="pt-16 sm:pt-22" measure="standard">
          <Surface className="grid gap-8 p-7 sm:p-10 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
            <h2 className="text-sm font-semibold text-primary">Our mission</h2>
            <p className="text-xl font-medium leading-8 text-foreground sm:text-2xl">
              {MISSION}
            </p>
          </Surface>
        </Section>

        <Section className="pt-20 sm:pt-28" measure="standard">
          <p className="text-sm font-semibold text-primary">Goals to 2028</p>
          <h2 className="mt-4 text-3xl font-semibold leading-tight text-foreground">
            Three goals, and the work underway in 2027
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
            {GOALS_INTRO}
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {GOALS.map((goal) => (
              <a
                key={goal.id}
                href={`#goal-${goal.id}`}
                className="rounded-card border border-border bg-card p-6 transition hover:border-primary"
              >
                <span className="font-mono text-sm text-primary">{goal.id}</span>
                <h3 className="mt-2 text-xl font-semibold text-foreground">
                  {goal.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {goal.claim}
                </p>
              </a>
            ))}
          </div>
          <div className="mt-12 border-t border-border">
            {GOALS.map((goal) => (
              <article
                key={goal.id}
                id={`goal-${goal.id}`}
                className="grid scroll-mt-24 gap-6 border-b border-border py-8 md:grid-cols-[0.8fr_1.2fr] md:gap-12"
              >
                <div>
                  <span className="font-mono text-sm text-primary">
                    {goal.id}
                  </span>
                  <h3 className="mt-1 text-2xl font-semibold text-foreground">
                    {goal.title}
                  </h3>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Underway in 2027
                  </p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
                    {goal.work.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-col gap-1 rounded-control bg-brand-soft px-4 py-3 sm:flex-row sm:items-baseline sm:gap-3">
                    <span className={label}>Measure</span>
                    <span className="text-sm leading-6 text-foreground">
                      {goal.measure}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section className="pt-20 sm:pt-24" measure="standard">
          <p className="mb-6 text-sm font-semibold text-primary">
            How the Foundation works
          </p>
          <SupportGrid />
        </Section>

        <Section className="py-20 sm:py-28" measure="standard">
          <Commitments />
        </Section>
      </main>
    </PublicPageShell>
  );
}

function Commitments() {
  return (
    <div className="grid gap-10 md:grid-cols-[0.75fr_1.25fr] md:gap-16">
      <div>
        <p className="text-sm font-semibold text-primary">Our commitments</p>
        <h2 className="mt-4 text-3xl font-semibold leading-tight">
          The Foundation will never
        </h2>
      </div>
      <ol className="border-t border-border">
        {NEVERS.map((never, index) => (
          <li
            key={never}
            className="flex gap-4 border-b border-border py-5 text-[0.9375rem] leading-6"
          >
            <span className="font-mono text-primary">{index + 1}</span>
            <span>{never}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SupportGrid() {
  return (
    <div className="grid gap-px overflow-hidden rounded-panel border border-border bg-border sm:grid-cols-2">
      {SUPPORTING.map((item) => (
        <article key={item.title} className="bg-background p-7">
          <h3 className="text-lg font-semibold text-foreground">
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {item.body}
          </p>
        </article>
      ))}
    </div>
  );
}
