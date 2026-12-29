import { describe, expect, it } from "vitest";

import { chooseStart, isEmpty, NOTHING, priceText, quote, readPick, setApps, toggleFeature } from "./plans";

describe("the booking's price", () => {
  it("is the package alone when nothing is added", () => {
    expect(quote(chooseStart(NOTHING, "basic"))).toMatchObject({ total: 799, fee: 199 });
    expect(quote(chooseStart(NOTHING, "fullstack"))).toMatchObject({ total: 1499, fee: 299 });
  });

  it("includes one feature in the full-stack package, the most expensive one", () => {
    let c = toggleFeature(chooseStart(NOTHING, "fullstack"), "booking");
    expect(quote(c).total).toBe(1499);
    c = toggleFeature(c, "chatbot"); // 499 is free now, booking costs 399
    expect(quote(c).total).toBe(1499 + 399);
    expect(quote(toggleFeature(c, "chatbot")).total).toBe(1499);
  });

  it("moves a basic website up when a feature needs a server, and drops the features on the way back", () => {
    const c = toggleFeature(chooseStart(NOTHING, "basic"), "email");
    expect(c.start).toBe("fullstack");
    expect(chooseStart(c, "basic")).toMatchObject({ start: "basic", features: [] });
  });

  it("charges every feature on a website the client already has", () => {
    const c = toggleFeature(toggleFeature(NOTHING, "booking"), "payments");
    expect(quote(c)).toMatchObject({ total: 798, fee: 0 });
  });

  it("adds internal apps on top of the full-stack package, and drops them with it", () => {
    const c = setApps(NOTHING, 2);
    expect(c.start).toBe("fullstack");
    expect(quote(c).total).toBe(1499 + 2 * 1099);
    expect(chooseStart(c, "fullstack")).toMatchObject({ start: null, apps: 0 });
    expect(chooseStart(c, "basic")).toMatchObject({ start: "basic", apps: 0 });
  });

  it("asks for the adapting screens only on a website the client already has", () => {
    const own = toggleFeature(NOTHING, "screens");
    expect(quote(own).total).toBe(199);
    expect(quote(chooseStart(own, "fullstack"))).toMatchObject({ total: 1499, lines: [{ id: "fullstack" }] });
    expect(quote(setApps(own, 1)).total).toBe(1499 + 1099);
    expect(toggleFeature(chooseStart(NOTHING, "basic"), "screens")).toMatchObject({ start: "basic", features: [] });
  });

  it("never prices a custom feature", () => {
    expect(priceText(quote({ ...chooseStart(NOTHING, "fullstack"), custom: true }))).toBe("€1,499 + custom feature");
    expect(priceText(quote({ ...NOTHING, custom: true }))).toBe("Price on request");
    expect(priceText(quote({ ...chooseStart(NOTHING, "fullstack"), custom: true, automation: true }))).toBe("€1,499 + custom automation + custom feature");
    expect(isEmpty({ ...NOTHING, automation: true })).toBe(false);
  });

  it("reads a link's choice and ignores what it doesn't know", () => {
    expect(readPick("fullstack,booking")).toMatchObject({ start: "fullstack", features: ["booking"] });
    expect(isEmpty(readPick("nonsense"))).toBe(true);
    expect(isEmpty(readPick(null))).toBe(true);
  });
});
