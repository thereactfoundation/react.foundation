/**
 * React Foundation member organizations, grouped by membership tier.
 *
 * The member list comes from LFX via scripts/sync-members.mjs, which a nightly
 * GitHub Action runs to open a PR when membership changes. Only the tier
 * headings and descriptions are maintained here.
 */
import membersData from "@/data/members.json";
import type {
  MemberOrganization,
  MembershipTier,
  MembershipTierId,
} from "@/types/members";

const TIER_DETAILS: ReadonlyArray<Omit<MembershipTier, "members">> = [
  {
    id: "platinum",
    name: "Platinum Members",
    description:
      "Platinum members make the foundation's largest financial commitment and each hold a seat on the Governing Board, helping set the foundation's direction, budget and priorities.",
  },
  {
    id: "silver",
    name: "Silver Members",
    description:
      "Silver members fund the shared work that keeps the ecosystem healthy: maintainer support, testing and release infrastructure, and community programs.",
  },
  {
    id: "associate",
    name: "Associate Members",
    description:
      "Associate membership is open to non-profits, academic institutions and government organizations that share the foundation's mission and want to take part in its work.",
  },
];

const TIER_IDS: ReadonlySet<string> = new Set(TIER_DETAILS.map((tier) => tier.id));

const isTierId = (value: unknown): value is MembershipTierId =>
  typeof value === "string" && TIER_IDS.has(value);

const isStringOrNull = (value: unknown): value is string | null =>
  value === null || typeof value === "string";

/** Validate the synced JSON so a malformed sync fails the build, not the page. */
export function parseMembers(data: unknown): MemberOrganization[] {
  if (!Array.isArray(data)) {
    throw new Error("members.json must contain a list of members");
  }
  return data.map((entry: unknown, index) => {
    if (typeof entry !== "object" || entry === null) {
      throw new Error(`members.json entry ${index} is not an object`);
    }
    const { id, name, tier, url, logo } = entry as Record<string, unknown>;
    if (typeof id !== "string" || typeof name !== "string" || !name.trim()) {
      throw new Error(`members.json entry ${index} is missing an id or name`);
    }
    if (!isTierId(tier)) {
      throw new Error(`members.json entry "${name}" has unknown tier "${String(tier)}"`);
    }
    if (!isStringOrNull(url) || !isStringOrNull(logo)) {
      throw new Error(`members.json entry "${name}" has an invalid url or logo`);
    }
    return { id, name, tier, url, logo };
  });
}

/** Every tier in display order, each with its members (possibly none). */
export function groupMembersByTier(members: MemberOrganization[]): MembershipTier[] {
  return TIER_DETAILS.map((tier) => ({
    ...tier,
    members: members.filter((member) => member.tier === tier.id),
  }));
}

export const membershipTiers: MembershipTier[] = groupMembersByTier(parseMembers(membersData));
