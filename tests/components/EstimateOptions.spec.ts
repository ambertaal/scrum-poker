import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { mount, VueWrapper } from "@vue/test-utils";
import { ComponentPublicInstance } from "vue";
import EstimateOptions from "@/components/EstimateOptions.vue";
import type { EstimateOption } from "@/types/estimates";

interface EstimateOptionsProps {
  options: readonly EstimateOption[];
  myChoice?: EstimateOption | null;
}

type EstimateOptionsComponent = ComponentPublicInstance<EstimateOptionsProps>;

beforeAll(() => {
  // Mock matchMedia used in the component
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false, // not mobile -> arrow "👉"
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }));
});

describe("EstimateOptions", () => {
  let wrapper: VueWrapper<EstimateOptionsComponent>;

  const defaultProps: EstimateOptionsProps = {
    options: ["?", "☕", "0", "1", "2", "3", "5", "8", "13", "20", "40", "100"]
  };

  const mountEstimateOptions = (props: Partial<EstimateOptionsProps> = {}) => {
    return mount(EstimateOptions, {
      props: { ...defaultProps, ...props }
    });
  };

  afterEach(() => {
    if (wrapper) wrapper.unmount();
  });

  test("renders subtitle with desktop arrow", () => {
    wrapper = mountEstimateOptions();
    expect(wrapper.find("p").text()).toBe("Pick your card 👉");
  });

  test("emits select event when an option is clicked", async () => {
    wrapper = mountEstimateOptions();
    const firstButton = wrapper.findAll("button")[0];
    await firstButton.trigger("click");

    expect(wrapper.emitted("select")).toBeTruthy();
    expect(wrapper.emitted("select")![0]).toEqual(["?"]);
  });

  test("emits null when the selected option is clicked again", async () => {
    wrapper = mountEstimateOptions({ myChoice: "8" });
    const eightButton = wrapper
      .findAll("button")
      .find((b) => b.text() === "8")!;
    await eightButton.trigger("click");

    expect(wrapper.emitted("select")![0]).toEqual([null]);
  });

  test("emits the new option when a different option is clicked", async () => {
    wrapper = mountEstimateOptions({ myChoice: "8" });
    const fiveButton = wrapper.findAll("button").find((b) => b.text() === "5")!;
    await fiveButton.trigger("click");

    expect(wrapper.emitted("select")![0]).toEqual(["5"]);
  });
});
