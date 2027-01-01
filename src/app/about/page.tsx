import { ArrowDown, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ExecutiveMessage } from "@/components/home/executive-message";
import { FoundingMembers } from "@/components/home/founding-members";
import { RFC_REPOS } from "@/components/home/rfc-repos";
import { Disclosure } from "@/components/public-site/disclosure";
import {
  Eyebrow,
  FeatureGrid,
  FeatureItem,
  PublicPageShell,
  Section,
  SectionHeader,
} from "@/components/public-site/layout";
import { ecosystemLibraries } from "@/lib/maintainer-tiers";

import { ADOPTION, GOALS, GOALS_INTRO, MISSION, NEVERS, SUPPORTING, VISION } from "./content";

export const metadata: Metadata = { title: "About", description: MISSION };

const sections = [
  { id: "commitments", label: "Commitments" },
  { id: "goals", label: "Goals" },
  { id: "governance", label: "Governance" },
  { id: "contribute", label: "Get involved" },
];

const columns = "grid gap-7 md:grid-cols-[36%_1fr] md:gap-x-[6%]";
const action =
  "inline-flex w-full items-center justify-between gap-4 py-4 text-lg font-semibold leading-snug tracking-tight sm:text-xl";

export default function AboutPage() {
  return (
    <PublicPageShell>
      <main>
        <Introduction />
        <Section>
          <div id="commitments" className={`${columns} scroll-mt-24`}>
            <div>
              <SectionHeader eyebrow="Our commitments" title="The Foundation will never" />
            </div>
            <ol className="divide-y divide-border">
              {NEVERS.map((text, index) => (
                <li
                  key={text}
                  className="flex items-baseline gap-4 py-4 first:pt-0 last:pb-0 sm:gap-6 sm:text-lg"
                >
                  <span className="foundation-eyebrow text-primary" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
        </Section>
        <Goals />
        <Section className={columns}>
          <div>
            <SectionHeader title="How the Foundation works" />
          </div>
          <FeatureGrid columns={2}>
            {SUPPORTING.map(({ title, body }) => (
              <FeatureItem key={title} title={title}>
                {body}
              </FeatureItem>
            ))}
          </FeatureGrid>
        </Section>
        <Governance />
        <Section>
          <ExecutiveMessage />
        </Section>
        <Section>
          <SectionHeader title="Founding members" />
          <FoundingMembers showAllOnMobile />
        </Section>
        <GetInvolved />
      </main>
    </PublicPageShell>
  );
}

function Introduction() {
  return (
    <Section spacing="intro">
      <div className="grid items-center gap-6 min-[832px]:grid-cols-[1.24fr_1fr] min-[832px]:gap-[5%]">
        <div>
          <Eyebrow>About the React Foundation</Eyebrow>
          <h1 className="mt-4 text-display font-semibold leading-[1.06] text-balance">{VISION}</h1>
          <h2 className="mt-5 sm:mt-7">
            <span className="foundation-eyebrow text-primary">Our mission</span>
          </h2>
          <p className="mt-2 text-lg leading-[1.45] tracking-tight sm:text-xl">{MISSION}</p>
        </div>
        <div className="relative aspect-2/1 overflow-hidden rounded-panel min-[832px]:aspect-auto min-[832px]:self-stretch">
          <Image
            src="/images/community/react-community-group.png"
            alt="React community members taking a group photo at a conference"
            fill
            preload
            sizes="(min-width: 832px) 540px, 92vw"
            className="object-cover object-[center_35%]"
          />
        </div>
      </div>
      <p className="mt-4 text-[0.8125rem] leading-5 text-muted-foreground sm:mt-6">{ADOPTION}</p>
      <nav
        aria-label="On this page"
        className="mt-6 grid grid-cols-2 sm:mt-8 gap-x-5 border-y border-border py-1 text-sm font-semibold text-primary sm:flex sm:gap-9"
      >
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            className="group inline-flex min-h-11 items-center justify-between gap-1 sm:gap-2"
          >
            <span className="underline-offset-4 group-hover:underline">{label}</span>
            <ArrowDown className="size-4 shrink-0" aria-hidden />
          </a>
        ))}
      </nav>
    </Section>
  );
}

function Goals() {
  return (
    <div className="mt-[var(--foundation-space-section)] bg-surface-subtle">
      <Section spacing="attached" className="pb-[var(--foundation-space-attached)]">
        <div id="goals" className={`${columns} mb-9 scroll-mt-24 items-end`}>
          <div>
            <SectionHeader eyebrow="Draft for review" title="Goals to 2028" />
          </div>
          <p className="leading-7 text-muted-foreground">{GOALS_INTRO}</p>
        </div>
        {GOALS.map((goal) => (
          <article
            key={goal.id}
            id={`goal-${goal.id}`}
            className={`${columns} scroll-mt-24 gap-y-3 border-t border-border py-7 last:pb-0`}
          >
            <h3 className="flex items-baseline gap-4 text-2xl font-semibold">
              <span className="foundation-eyebrow text-primary">{goal.id}</span>
              {goal.title}
            </h3>
            <div>
              <p className="text-base leading-7 sm:text-lg">{goal.claim}</p>
              <p className="mt-4 text-[0.9375rem] leading-6 text-muted-foreground">
                <strong className="block font-semibold text-foreground">
                  How we’ll measure it
                </strong>
                {goal.measure}
              </p>
              <Disclosure
                label={
                  <>
                    2027 work<span className="sr-only"> for {goal.title}</span>
                  </>
                }
              >
                <ul className="list-disc space-y-2 pl-5 leading-7">
                  {goal.work.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Disclosure>
            </div>
          </article>
        ))}
      </Section>
    </div>
  );
}

function ActionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={`group ${action}`}>
      <span className="underline-offset-4 group-hover:underline">{label}</span>
      <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden />
    </Link>
  );
}

function Governance() {
  return (
    <Section>
      <div id="governance" className={`${columns} scroll-mt-24`}>
        <div>
          <SectionHeader
            title="Governance"
            lead={
              <p>
                Major decisions should reflect feedback from maintainers and the people who build
                with React.
              </p>
            }
          />
        </div>
        <div className="divide-y divide-border">
          <div>
            <ActionLink href="/about/board-of-directors" label="Board of Directors" />
            <p className="pb-5 text-muted-foreground">The board oversees strategy and finances.</p>
          </div>
          <div>
            <ActionLink
              href="/about/technical-steering-committee"
              label="Technical Steering Committee"
            />
            <p className="pb-5 text-muted-foreground">
              The committee guides React’s technical direction.
            </p>
          </div>
          <Disclosure label="Funding and public reporting" summaryClassName="mt-2">
            <p className="leading-7 text-muted-foreground">
              The Foundation plans to publish funding decisions and reports once it starts funding
              work and making distributions.
            </p>
          </Disclosure>
        </div>
      </div>
    </Section>
  );
}

function GetInvolved() {
  return (
    <Section>
      <div id="contribute" className={`${columns} scroll-mt-24`}>
        <div>
          <SectionHeader
            title="Get involved"
            lead={
              <p>
                The Foundation tracks {ecosystemLibraries.length} repositories across the React
                ecosystem. You can contribute to a project or sponsor its maintainers.
              </p>
            }
          />
        </div>
        <div className="divide-y divide-border">
          <ActionLink href="/libraries" label="Explore projects and sponsorships" />
          <Disclosure label="Propose a change" variant="row">
            <div className="flex flex-wrap gap-x-6 pb-3 text-primary">
              {RFC_REPOS.map(({ href, label }) => (
                <a
                  key={href}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  href={href}
                >
                  {label}
                </a>
              ))}
            </div>
          </Disclosure>
          <ActionLink href="/scoring" label="How we track contributions" />
          <ActionLink href="/members" label="Meet our members" />
          <ActionLink
            href="https://enrollment.lfx.linuxfoundation.org/?project=react-foundation"
            label="Become a member"
          />
        </div>
      </div>
    </Section>
  );
}
