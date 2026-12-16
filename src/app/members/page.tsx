import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getFoundingMemberLogo } from "@/components/home/founding-members";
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

function MemberLogo({ member, domain }: { member: MemberOrganization; domain: string }) {
  if (!member.logo) {
    return (
      <span className="text-center font-semibold text-balance wrap-anywhere">
        {member.name}
      </span>
    );
  }

  const darkSrc = getFoundingMemberLogo(domain)?.darkSrc;
  // Netlify supplies a single, monochrome mark.
  const invertOnDark = domain === "netlify.com";

  return (
    <div
      className={cn(
        "relative w-4/5 max-w-32",
        // The Microsoft artwork occupies only the middle third of its SVG.
        domain === "microsoft.com" ? "h-full" : "h-10 sm:h-12",
        !darkSrc && !invertOnDark &&
          "rounded-field dark:bg-logo-surface dark:ring-8 dark:ring-logo-surface",
      )}
    >
      <Image
        src={member.logo}
        alt={member.name}
        fill
        sizes="128px"
        className={cn("object-contain", darkSrc && "dark:hidden", invertOnDark && "dark:invert")}
      />
      {darkSrc && (
        <Image
          src={darkSrc}
          alt={member.name}
          fill
          sizes="128px"
          className="hidden object-contain dark:block"
        />
      )}
    </div>
  );
}

function MemberLink({ member }: { member: MemberOrganization }) {
  const domain = URL.parse(member.url ?? "")?.hostname.replace(/^www\./, "") ?? "";
  const content = (
    <>
      <div className="flex h-20 w-full items-center justify-center sm:h-24">
        <MemberLogo member={member} domain={domain} />
      </div>
      {domain && (
        <span
          aria-hidden
          className="inline-flex max-w-full items-center gap-1.5 font-[family-name:var(--font-geist-mono)] text-[0.6875rem] text-muted-foreground transition-colors group-hover:text-primary group-focus-visible:text-primary sm:text-xs"
        >
          <span className="wrap-anywhere">{domain}</span>
          <ArrowUpRight className="size-3.5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
        </span>
      )}
    </>
  );

  const layout = "flex h-full flex-col items-center px-3 py-5 sm:px-6 sm:py-7";
  if (!member.url) return <div className={layout}>{content}</div>;

  return (
    <Link
      href={member.url}
      target="_blank"
      rel="noopener noreferrer"
      title={member.name}
      className={cn(
        layout,
        "group transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
      )}
    >
      {content}
    </Link>
  );
}

function TierSection({ tier }: { tier: MembershipTier }) {
  const headingId = `${tier.id}-heading`;
  const single = tier.members.length === 1;
  return (
    <Section
      aria-labelledby={headingId}
      className={single ? "md:grid md:grid-cols-[1fr_25%] md:items-center md:gap-8" : undefined}
    >
      <SectionHeader
        id={headingId}
        className={single ? "md:not-last:mb-0" : undefined}
        eyebrow={`${tier.members.length} ${single ? "organization" : "organizations"}`}
        title={tier.name}
        lead={<p>{tier.description}</p>}
      />
      <ul
        className={cn(
          "grid border-y border-border",
          single ? "md:border-y-0 md:border-l" : "grid-cols-2 lg:grid-cols-4",
        )}
      >
        {tier.members.map((member) => (
          <li
            key={member.id}
            className="border-border even:border-l max-lg:nth-[n+3]:border-t lg:nth-[4n+3]:border-l lg:nth-[n+5]:border-t"
          >
            <MemberLink member={member} />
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
