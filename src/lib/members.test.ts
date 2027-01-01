import { describe, expect, it } from "vitest";

import { groupMembersByTier, membershipTiers, parseMembers } from "./members";

const valid = {
  id: "001",
  name: "Acme, Inc.",
  tier: "silver",
  url: "https://acme.example",
  logo: "/images/members/acme-inc.svg",
};

describe("parseMembers", () => {
  it("accepts synced members, including null url and logo", () => {
    expect(parseMembers([valid, { ...valid, id: "002", url: null, logo: null }])).toHaveLength(2);
  });

  it("rejects a non-list", () => {
    expect(() => parseMembers({})).toThrow(/list of members/);
  });

  it("rejects an unknown tier", () => {
    expect(() => parseMembers([{ ...valid, tier: "gold" }])).toThrow(/unknown tier "gold"/);
  });

  it("rejects a missing name", () => {
    expect(() => parseMembers([{ ...valid, name: " " }])).toThrow(/id or name/);
  });

  it("rejects a non-string logo", () => {
    expect(() => parseMembers([{ ...valid, logo: 42 }])).toThrow(/invalid url or logo/);
  });
});

describe("groupMembersByTier", () => {
  it("returns every tier in display order, including empty ones", () => {
    const tiers = groupMembersByTier(parseMembers([valid]));
    expect(tiers.map((tier) => tier.id)).toEqual(["platinum", "silver", "associate"]);
    expect(tiers.map((tier) => tier.members.length)).toEqual([0, 1, 0]);
  });
});

describe("membershipTiers", () => {
  it("loads the committed members.json", () => {
    expect(membershipTiers.flatMap((tier) => tier.members).length).toBeGreaterThan(0);
  });
});
