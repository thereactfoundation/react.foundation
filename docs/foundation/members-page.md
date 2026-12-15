# Members Page

The organizations on [/members](https://react.foundation/members) come from [LFX](https://lfx.linuxfoundation.org/), the same source the Linux Foundation membership landscapes use. LFX determines which organizations appear, their tiers, names and links.

- **Nightly sync.** The `Sync members from LFX` GitHub Action (`.github/workflows/sync-members.yml`) runs `scripts/sync-members.mjs` every night at 05:00 UTC, or on demand from the Actions tab. When something changed, it opens or updates one pull request on the `automation/sync-members` branch, updating `src/data/members.json` and the logos in `public/images/members/`. Check /members on the Vercel preview, then merge to publish.
- **Tiers.** LFX "Platinum Membership", "Silver Membership" and "Associate Membership" are shown, in that order. A tier with no members is hidden. Any other level is skipped and listed in the PR description.
- **Wrong name, logo or link?** Fix it in LFX. The next sync picks it up. If the logo has a separate dark version, update that shared asset as well. Each link shows the website domain and uses the LFX organization name as its accessible name.
- **Dark mode.** The page matches website domains to the dark logos used on Home and About in `src/components/home/founding-members.tsx`. Netlify’s monochrome mark is inverted. Other logos get a light background in dark mode. The nightly sync still provides the default artwork.
- **Missing or broken logo.** The member keeps its previous logo if there is one, otherwise it shows as its name. Either way the PR description lists it under "Needs attention in LFX".
- **Tier headings and descriptions** live in `src/lib/members.ts`.
- **Run it locally** with `npm ci` followed by `npm run members:sync`. The sync uses sharp to decode each download before replacing an existing logo.
- **Safety.** The sync stops and changes nothing if LFX errors, returns no members, or returns less than half of the current list. SVG logos that contain scripting are rejected.
- **Source.** `https://api-gw.platform.linuxfoundation.org/project-service/v1/public/projects/react-foundation/members` (public, no token). Set `LFX_PROJECT_SLUG` to point at another project.

This mirrors the OpenJS Foundation setup (`openjsf` repo, `scripts/sync-members.mjs`), minus its overrides file.

## Verify the sync

1. Under Settings → Actions → General → Workflow permissions, confirm that **Allow GitHub Actions to create and approve pull requests** is enabled. The workflow uses the automatically issued token to open PRs. It never approves or merges them.
2. Run `node --test scripts/sync-members.test.mjs` and `npm run members:sync`. Inspect the JSON and logo changes, then run the sync again. Unchanged LFX data should produce no further changes.
3. After the workflow lands on the default branch, run **Sync members from LFX** manually. With no changes, expect no PR. When LFX changes, verify a single PR on `automation/sync-members`, its DCO sign-off, and the summary against the diff.
4. Check the preview at `/members` in light and dark mode, including the mobile menu, tier order, company links and logos. Verify that `/become-a-member` redirects there with HTTP 308.
