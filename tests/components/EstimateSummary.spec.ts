import { describe, expect, test } from "vitest";
import { mount } from "@vue/test-utils";
import EstimateSummary from "@/components/EstimateSummary.vue";
import { ESTIMATE_OPTIONS, type EstimateOption } from "@/types/estimates";

const counts = (partial: Partial<Record<EstimateOption, number>>) =>
  Object.fromEntries(
    ESTIMATE_OPTIONS.map((o) => [o, partial[o] ?? 0])
  ) as Record<EstimateOption, number>;

const mountSummary = (
  partial: Partial<Record<EstimateOption, number>>,
  myChoice: EstimateOption | null = null
) =>
  mount(EstimateSummary, {
    props: { counts: counts(partial), options: ESTIMATE_OPTIONS, myChoice }
  });

describe("EstimateSummary", () => {
  test("shows each given estimate with its count, most given first", () => {
    const wrapper = mountSummary({ "3": 1, "5": 4, "8": 2 });
    const items = wrapper.findAll('[data-testid="estimate-summary-item"]');
    expect(items.map((i) => i.text())).toEqual(["54x", "82x", "31x"]);
  });

  test("my estimate gets an orange 'you' badge, not a border", () => {
    const wrapper = mountSummary({ "5": 2, "8": 1 }, "8");
    const cards = wrapper.findAll('[data-testid="estimate-summary-card"]');
    expect(cards[1].classes()).toContain("bg-white");
    const items = wrapper.findAll('[data-testid="estimate-summary-item"]');
    expect(items[0].classes()).toContain("bg-[#EDE9F2]");
    expect(items[0].classes()).toContain("dark:bg-[#7C5FC0]");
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
    const wrapper = mountSummary({ "5": 2 });
    expect(wrapper.find('[data-testid="estimate-summary-mine"]').exists()).toBe(
      false
    );
    expect(wrapper.text()).not.toContain("(your estimate)");
  });

  test("highest count gets the border, ties included; others transparent", () => {
    const wrapper = mountSummary({ "3": 1, "5": 4, "8": 4 });
    const items = wrapper.findAll('[data-testid="estimate-summary-item"]');
    expect(items.map((i) => i.classes().includes("border-[#492D7B]"))).toEqual([
      true,
      true,
      false
    ]);
    expect(items[0].classes()).toContain("dark:border-white");
    expect(items[2].classes()).toContain("border-transparent");
  });

  test("highest count is bold, ties included", () => {
    const wrapper = mountSummary({ "3": 1, "5": 4, "8": 4 });
    const bold = wrapper
      .findAll('[data-testid="estimate-summary-count"]')
      .map((c) => c.classes().includes("font-bold"));
    expect(bold).toEqual([true, true, false]);
  });

  test("renders nothing when no estimates", () => {
    const wrapper = mountSummary({});
    expect(wrapper.find('[data-testid="estimate-summary"]').exists()).toBe(
      false
    );
  });
});
