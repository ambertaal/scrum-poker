import { describe, expect, test } from "vitest";
import { mount } from "@vue/test-utils";
import EstimateSummary from "@/components/EstimateSummary.vue";
import { ESTIMATE_OPTIONS, type EstimateOption } from "@/types/estimates";
import type { PlayerEstimate, UUID } from "@/types/player";

/** One player per entry: [name, estimate]. */
const playersFrom = (entries: [string, EstimateOption][]): PlayerEstimate[] =>
  entries.map(([name, estimate], i) => ({
    id: `00000000-0000-0000-0000-${String(i).padStart(12, "0")}` as UUID,
    name,
    estimate,
    role: "player"
  }));

/** `n` anonymous players with the same estimate. */
const many = (
  estimate: EstimateOption,
  n: number
): [string, EstimateOption][] =>
  Array.from({ length: n }, (_, i) => [`${estimate}-${i}`, estimate]);

const mountSummary = (
  entries: [string, EstimateOption][],
  myChoice: EstimateOption | null = null
) =>
  mount(EstimateSummary, {
    props: {
      players: playersFrom(entries),
      options: ESTIMATE_OPTIONS,
      myChoice
    }
  });

describe("EstimateSummary", () => {
  test("shows count first, then card; ordered ☕, ?, then low to high", () => {
    const wrapper = mountSummary([
      ...many("8", 2),
      ...many("?", 1),
      ...many("3", 1),
      ...many("☕", 1),
      ...many("5", 4)
    ]);
    const items = wrapper.findAll('[data-testid="estimate-summary-item"]');
    expect(items.map((i) => i.text())).toEqual([
      "1x ☕",
      "1x ?",
      "1x 3",
      "4x 5",
      "2x 8"
    ]);
    const children = items[0]
      .findAll("span")
      .map((s) => s.attributes("data-testid"));
    expect(children.indexOf("estimate-summary-count")).toBeLessThan(
      children.indexOf("estimate-summary-card")
    );
  });

  test("names under each item, not on hover; names in accessible name", () => {
    const wrapper = mountSummary([
      ["Ann", "5"],
      ["Bob", "3"],
      ["Cas", "5"],
      ["Dio", "5"]
    ]);
    const names = wrapper.findAll('[data-testid="estimate-names"]');
    expect(names.map((n) => n.text())).toEqual(["Bob", "Ann, Cas and Dio"]);
    expect(names[0].attributes("aria-hidden")).toBe("true");
    const items = wrapper.findAll('[data-testid="estimate-summary-item"]');
    expect(items.map((i) => i.attributes("title"))).toEqual([
      undefined,
      undefined
    ]);
    expect(items.map((i) => i.attributes("aria-label"))).toEqual([
      "1 picked by Bob",
      "3 picked by Ann, Cas and Dio"
    ]);
    expect(items[0].attributes("role")).toBe("group");
  });

  test("my estimate gets an orange 'you' badge, not a border", () => {
    const wrapper = mountSummary([...many("5", 2), ...many("8", 1)], "8");
    const cards = wrapper.findAll('[data-testid="estimate-summary-card"]');
    expect(cards[1].classes()).toContain("bg-white");
    const items = wrapper.findAll('[data-testid="estimate-summary-item"]');
    expect(items[1].classes()).toContain("bg-[#7C5FC0]");
    expect(items[1].classes()).not.toContain("border-[#EC7F31]");
    const badges = wrapper.findAll('[data-testid="estimate-summary-mine"]');
    expect(badges).toHaveLength(1);
    expect(
      items[1].find('[data-testid="estimate-summary-mine"]').exists()
    ).toBe(true);
    expect(badges[0].classes()).toContain("bg-[#EC7F31]");
    expect(badges[0].attributes("aria-hidden")).toBe("true");
    expect(wrapper.text()).toContain("(your estimate)");
  });

  test("no badge when I did not estimate", () => {
    const wrapper = mountSummary(many("5", 2));
    expect(wrapper.find('[data-testid="estimate-summary-mine"]').exists()).toBe(
      false
    );
    expect(wrapper.text()).not.toContain("(your estimate)");
  });

  test("highest count gets the border, ties included; others transparent", () => {
    const wrapper = mountSummary([
      ...many("3", 1),
      ...many("5", 4),
      ...many("8", 4)
    ]);
    const items = wrapper.findAll('[data-testid="estimate-summary-item"]');
    expect(items.map((i) => i.classes().includes("border-[#2A1449]"))).toEqual([
      false,
      true,
      true
    ]);
    expect(items[1].classes()).toContain("dark:border-white");
    expect(items[1].classes()).toContain("dark:bg-[#A48FDC]");
    expect(items[0].classes()).toContain("border-transparent");
    expect(items[0].classes()).not.toContain("dark:bg-[#A48FDC]");
  });

  test("highest count is bold, ties included", () => {
    const wrapper = mountSummary([
      ...many("3", 1),
      ...many("5", 4),
      ...many("8", 4)
    ]);
    const bold = wrapper
      .findAll('[data-testid="estimate-summary-count"]')
      .map((c) => c.classes().includes("font-bold"));
    expect(bold).toEqual([false, true, true]);
  });

  test("renders nothing when no estimates", () => {
    const wrapper = mountSummary([]);
    expect(wrapper.find('[data-testid="estimate-summary"]').exists()).toBe(
      false
    );
  });
});
