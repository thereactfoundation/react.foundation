/** Membership levels shown on /members, in display order. */
export type MembershipTierId = "platinum" | "silver" | "associate";

/** One member organization, as written to src/data/members.json by scripts/sync-members.mjs. */
export interface MemberOrganization {
  /** LFX organization ID. */
  id: string;
  /** Organization name exactly as recorded in LFX. */
  name: string;
  tier: MembershipTierId;
  /** Organization website, or null when LFX has none. */
  url: string | null;
  /** Logo path under public/, or null when LFX has no usable logo. */
  logo: string | null;
}

export interface MembershipTier {
  id: MembershipTierId;
  name: string;
  description: string;
  members: MemberOrganization[];
}
