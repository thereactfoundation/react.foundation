# Members Page

The organizations on [/members](https://react.foundation/members) come from [LFX](https://lfx.linuxfoundation.org/), the same source the Linux Foundation membership landscapes use. Nobody adds or removes members by hand, and there are no site-side overrides: LFX is the only source of truth.

- **Nightly sync.** The `Sync members from LFX` GitHub Action (`.github/workflows/sync-members.yml`) runs `scripts/sync-members.mjs` every night at 05:00 UTC, or on demand from the Actions tab. When something changed, it opens or updates one pull request on the `automation/sync-members` branch, updating `src/data/members.json` and the logos in `public/images/members/`. Check /members on the Vercel preview, then merge to publish.
- **Tiers.** LFX "Platinum Membership", "Silver Membership" and "Associate Membership" are shown, in that order. A tier with no members is hidden. Any other level is skipped and listed in the PR description.
- **Wrong name, logo or link?** Fix it in LFX. The next sync picks it up. Names are shown exactly as LFX records them.
- **Missing or broken logo.** The member keeps its previous logo if there is one, otherwise it shows as its name. Either way the PR description lists it under "Needs attention in LFX".
- **Tier headings and descriptions** live in `src/lib/members.ts`.
- **Run it locally** with `npm run members:sync`.
- **Safety.** The sync stops and changes nothing if LFX errors, returns no members, or returns less than half of the current list. SVG logos that contain scripting are rejected.
- **Source.** `https://api-gw.platform.linuxfoundation.org/project-service/v1/public/projects/react-foundation/members` (public, no token). Set `LFX_PROJECT_SLUG` to point at another project.

This mirrors the OpenJS Foundation setup (`openjsf` repo, `scripts/sync-members.mjs`), minus its overrides file.
