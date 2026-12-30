import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import MissionPage from "./page";

vi.mock("@/components/layout/footer", () => ({ Footer: () => null }));

describe("the December 17 board statements", () => {
  it.each(["a", "b", "c"])("renders the adopted copy in layout %s even on an old preview link", async (v) => {
    const searchParams = Promise.resolve({ v, vision: "3" });
    const html = renderToStaticMarkup(await MissionPage({ searchParams }));

    expect(html).toContain("Build the foundation for user interfaces in the AI era.");
    expect(html).toContain(
      "Bring together companies and independent contributors to set the next standard for how user interfaces are built.",
    );
    expect(html).toContain("December 17, 2026");
    expect(html).not.toContain("vision=");
    expect(html).not.toContain("Design review: Vision");
  });
});
