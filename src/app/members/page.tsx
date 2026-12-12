import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  CtaBand,
  FeatureGrid,
  FeatureItem,
  PageIntro,
  PublicPageShell,
  Section,
  SectionHeader,
  Surface,
} from "@/components/public-site/layout";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { membershipTiers } from "@/lib/members";
import type { MemberOrganization, MembershipTier } from "@/types/members";

const enrollmentUrl =
  "https://enrollment.lfx.linuxfoundation.org/?project=react-foundation";

export const metadata: Metadata = {
  title: "Members",
  description:
    "The organizations that fund the React Foundation and support independent stewardship of the React ecosystem.",
};

const supportAreas = [
  "Maintainer and project support",
  "Shared ecosystem infrastructure",
  "Community and education programs",
  "Foundation governance and operations",
];

function MemberCard({ member }: { member: MemberOrganization }) {
  const card = (
    <Surface
      radius="card"
      className={cn(
        "flex h-full items-center gap-4 p-4 sm:flex-col sm:items-stretch sm:p-5",
        !member.logo && "sm:justify-center",
        member.url &&
          "transition group-hover:border-border-strong group-hover:shadow-raised motion-safe:group-hover:-translate-y-0.5",
      )}
    >
      {member.logo && (
        <div className="flex h-16 w-2/5 shrink-0 items-center justify-center rounded-field bg-logo-surface sm:h-24 sm:w-full">
          <div className="relative h-3/5 w-4/5 max-w-40">
            <Image
              src={member.logo}
              alt=""
              fill
              sizes="(max-width: 640px) 32vw, 160px"
              className="object-contain"
            />
          </div>
        </div>
      )}
      <div className="flex flex-1 items-start justify-between gap-2 sm:flex-none">
        <h3 className="text-base leading-snug font-semibold tracking-[-0.01em] text-balance text-foreground wrap-anywhere transition-colors group-hover:text-primary">
          {member.name}
        </h3>
        {member.url && (
          <ArrowUpRight
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
          />
        )}
      </div>
    </Surface>
  );

  if (!member.url) return card;

  return (
    <Link
      href={member.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {card}
    </Link>
  );
}

function TierSection({ tier }: { tier: MembershipTier }) {
  const headingId = `${tier.id}-heading`;
  return (
    <Section aria-labelledby={headingId}>
      <SectionHeader
        id={headingId}
        eyebrow={`${tier.members.length} ${tier.members.length === 1 ? "organization" : "organizations"}`}
        title={tier.name}
        lead={<p>{tier.description}</p>}
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tier.members.map((member) => (
          <li key={member.id}>
            <MemberCard member={member} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default function MembersPage() {
  return (
    <PublicPageShell>
      <main>
        <Section spacing="intro">
          <PageIntro
            eyebrow="Organizations"
            title="Members"
            description="When an organization joins the React Foundation, it makes a direct commitment to the long-term health of React and the ecosystem built on it. Members fund the maintainers, infrastructure and community programs that millions of developers rely on every day. We are grateful to every organization below for their support."
            actions={
              <>
                <ButtonLink href={enrollmentUrl} size="lg">
                  Become a member
                </ButtonLink>
                <ButtonLink href="/about" variant="tertiary" size="lg">
                  About the foundation
                </ButtonLink>
              </>
            }
          />
        </Section>

        {membershipTiers
          .filter((tier) => tier.members.length > 0)
          .map((tier) => (
            <TierSection key={tier.id} tier={tier} />
          ))}

        <Section>
          <SectionHeader
            eyebrow="What membership enables"
            title="Capacity for work no single project should carry alone."
          />
          <FeatureGrid columns={4}>
            {supportAreas.map((area, index) => (
              <FeatureItem key={area} index={index + 1} title={area} />
            ))}
          </FeatureGrid>
        </Section>

        <Section>
          <CtaBand
            eyebrow="Join"
            title="Support the future of React."
            description="Membership is handled by the Linux Foundation. The enrollment form opens with the React Foundation selected and lists current levels and terms."
            actions={
              <ButtonLink href={enrollmentUrl} size="lg">
                Open enrollment
              </ButtonLink>
            }
          />
        </Section>
      </main>
    </PublicPageShell>
  );
}
