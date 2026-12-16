import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";

import { Button } from "./primitives/inputs/Button";
import { Collection } from "./semantic-wrappers/Collection";
import { Section } from "./semantic-wrappers/Section";

describe("Button", () => {
  it("does not leak its own props onto the DOM element", () => {
    const { container } = render(
      <Button as="a" href="/blog" gap="4" fullWidth>
        Blog
      </Button>,
    );
    const a = container.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("/blog");
    expect(a.hasAttribute("gap")).toBe(false);
    expect(a.hasAttribute("fullwidth")).toBe(false);
    expect(a.style.width).toBe("100%");
  });

  it("defaults to type=button so it never submits a form by accident", () => {
    const { container } = render(<Button>Go</Button>);
    expect(container.querySelector("button")!.getAttribute("type")).toBe("button");
  });
});

describe("Collection", () => {
  it("renders a valid list: every child sits in an <li>", () => {
    const { container } = render(
      <Collection>
        <div>one</div>
        <a href="#">two</a>
        <li>three</li>
      </Collection>,
    );
    const ul = container.querySelector("ul")!;
    expect([...ul.children].map((c) => c.tagName)).toEqual(["LI", "LI", "LI"]);
    expect(ul.querySelectorAll("li li")).toHaveLength(0);
  });
});

describe("Section", () => {
  it("passes HTML attributes such as id through (needed for the #contact link)", () => {
    const { container } = render(<Section id="contact">x</Section>);
    expect(container.querySelector("section#contact")).not.toBeNull();
  });

  it("emits responsive grid CSS with a selector-safe class name", () => {
    const { container } = render(
      <Section responsiveColumns={{ base: "1fr", md: "1fr 1fr" }}>x</Section>,
    );
    const cls = [...container.querySelector("section")!.classList].find((c) => c.startsWith("grid-"))!;
    expect(cls).toMatch(/^grid-[A-Za-z0-9_-]+$/);
    expect(container.querySelector("style")!.textContent).toContain(`.${cls}`);
  });
});
