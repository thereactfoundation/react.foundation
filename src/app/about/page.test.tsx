import { parseHTML } from "linkedom";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { GOALS } from "./content";
import AboutPage from "./page";

vi.mock("@/components/layout/footer", () => ({ Footer: () => null }));

describe("the about page", () => {
  const html = renderToStaticMarkup(<AboutPage />);
  const { document } = parseHTML(html);

  it("shows the vision and mission adopted on December 17", () => {
    expect(html).toContain("Build the foundation for user interfaces in the AI era.");
    expect(html).toContain(
      "Bring together companies and independent contributors to set the next standard for how user interfaces are built.",
    );
    expect(html).toContain("December 17, 2026");
  });

  it("puts all five commitments before the draft goals", () => {
    expect(document.querySelectorAll("#commitments li")).toHaveLength(5);
    expect(html.indexOf('id="commitments"')).toBeLessThan(html.indexOf('id="goals"'));
    expect(document.querySelector("#goals")?.textContent).toContain("Draft for review");
  });

  it("keeps the outcome and measure visible and the work list expandable for each goal", () => {
    expect(document.querySelectorAll('article[id^="goal-"]')).toHaveLength(3);
    for (const goal of GOALS) {
      const article = document.getElementById(`goal-${goal.id}`)!;
      const details = article.querySelector("details")!;
      expect(details.hasAttribute("open")).toBe(false);
      expect(Array.from(details.querySelectorAll("li"), (item) => item.textContent)).toEqual(
        goal.work,
      );
      expect(article.querySelector("h3")?.textContent).toContain(goal.title);
      expect(article.textContent).toContain(goal.claim);
      expect(article.textContent).toContain(goal.measure);
      expect(details.textContent).not.toContain(goal.claim);
      expect(details.textContent).not.toContain(goal.measure);
    }
  });

  it("has no link to the retired mission page", () => {
    expect(html).not.toContain("/about/mission");
  });
});
