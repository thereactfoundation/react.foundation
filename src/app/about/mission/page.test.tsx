import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import MissionPage from "./page";

vi.mock("@/components/layout/footer", () => ({ Footer: () => null }));

describe("the mission page", () => {
  const html = renderToStaticMarkup(<MissionPage />);

  it("shows the vision and mission adopted on December 17", () => {
    expect(html).toContain("Build the foundation for user interfaces in the AI era.");
    expect(html).toContain(
      "Bring together companies and independent contributors to set the next standard for how user interfaces are built.",
    );
    expect(html).toContain("December 17, 2026");
  });

  it("links the three goal cards to their details", () => {
    for (const id of ["01", "02", "03"]) {
      expect(html).toContain(`href="#goal-${id}"`);
      expect(html).toContain(`id="goal-${id}"`);
    }
  });

  it("has no layout or wording selector", () => {
    expect(html).not.toContain("Design review:");
    expect(html).not.toContain("/about/mission?");
  });
});
