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

const tileClassName =
  "flex aspect-[5/3] items-center justify-center rounded-card border border-border p-6 shadow-soft transition";

function MemberTile({ member }: { member: MemberOrganization }) {
  const content = member.logo ? (
    <div className={cn(tileClassName, "bg-logo-surface")}>
      <div className="relative h-3/5 w-4/5">
        <Image
          src={member.logo}
          alt={member.name}
          fill
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
          className="object-contain"
        />
      </div>
    </div>
  ) : (
    <div className={cn(tileClassName, "bg-surface-raised")}>
      <span className="text-center text-lg font-semibold tracking-[-0.01em] text-foreground">
        {member.name}
      </span>
    </div>
  );

  if (!member.url) return content;

  return (
    <Link
      href={member.url}
      target="_blank"
      rel="noopener noreferrer"
      title={member.name}
      className="group block rounded-card transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {content}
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
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {tier.members.map((member) => (
          <li key={member.id}>
            <MemberTile member={member} />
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
