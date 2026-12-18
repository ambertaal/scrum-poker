import { afterEach, describe, expect, test, vi } from "vitest";
import { mount, VueWrapper } from "@vue/test-utils";
import type { ComponentPublicInstance } from "vue";
import PlayerCard from "../../src/components/PlayerCard.vue";
import type { UUID } from "@/stores/player";
import type { EstimateOption } from "@/types/estimates";

// Mock the API call used by handleRemoveClick (prevents real calls if you later test removal)
vi.mock("@/api/roomService", () => ({
  removePlayerFromRoom: vi.fn().mockResolvedValue(undefined)
}));

interface PlayerCardProps {
  playerId: UUID;
  roomId: string;
  playerName: string;
  estimate?: EstimateOption | null;
  reveal: boolean;
  myName: string;
  isMe?: boolean;
}

type PlayerCardComponent = ComponentPublicInstance<PlayerCardProps>;

describe("PlayerCard component", () => {
  let wrapper: VueWrapper<PlayerCardComponent>;

  const defaultProps: PlayerCardProps = {
    playerId: "00000000-0000-0000-0000-000000000001" as UUID,
    roomId: "room-1",
    playerName: "Amber",
    estimate: null,
    reveal: false,
    myName: "SomeoneElse"
  };

  const mountPlayerCard = (props: Partial<PlayerCardProps> = {}) => {
    return mount(PlayerCard, {
      props: { ...defaultProps, ...props },
      global: {
        stubs: {
          TooltipProvider: { template: "<div><slot /></div>" },
          TooltipRoot: { template: "<div><slot /></div>" },
          TooltipTrigger: { template: "<div><slot /></div>" },
          TooltipPortal: { template: "<div><slot /></div>" },
          TooltipContent: { template: "<div><slot /></div>" },
          TooltipArrow: { template: "<div />" },

          Card: { template: "<div><slot /></div>" },
          CardContent: { template: "<div><slot /></div>" },
          Button: { template: "<button><slot /></button>" }
        }
      }
    });
  };

  afterEach(() => {
    if (wrapper) wrapper.unmount();
  });

  test("renders the player name", () => {
    wrapper = mountPlayerCard();
    expect(wrapper.text()).toContain("Amber");
  });

  test("no estimate, not revealed → dashed card, named 'no card picked yet'", () => {
    wrapper = mountPlayerCard({ estimate: null, reveal: false });

    expect(wrapper.find('[data-testid="empty-card"]').exists()).toBe(true);
    expect(wrapper.find("button").attributes("aria-label")).toBe(
      "Amber – no card picked yet"
    );
  });

  test("no estimate, revealed → dashed back with a dimmed '–', named 'no estimate'", () => {
    wrapper = mountPlayerCard({ estimate: null, reveal: true });

    expect(wrapper.find('[data-testid="empty-estimate"]').text()).toBe("–");
    expect(wrapper.find('[data-testid="empty-card"]').exists()).toBe(false);
    expect(wrapper.find("button").attributes("aria-label")).toBe(
      "Amber – no estimate"
    );
  });

  test("estimate is set and reveal is false → shows estimate text in DOM (back)", () => {
    wrapper = mountPlayerCard({
      estimate: "5" as EstimateOption,
      reveal: false
    });

    const backEstimateSpan = wrapper
      .findAll("span")
      .find((s) => s.classes().includes("tracking-wide"));

    expect(backEstimateSpan).toBeTruthy();
    expect(backEstimateSpan!.text()).toBe("5");
  });

  test("estimate is set and reveal is true → flip class is applied and estimate is rendered", () => {
    wrapper = mountPlayerCard({
      estimate: "8" as EstimateOption,
      reveal: true
    });

    const flipContainer = wrapper.find('div[class*="transition-transform"]');
    expect(flipContainer.exists()).toBe(true);
    expect(flipContainer.attributes("class")).toContain(
      "[transform:rotateY(180deg)]"
    );

    const backEstimateSpan = wrapper
      .findAll("span")
      .find((s) => s.classes().includes("tracking-wide"));

    expect(backEstimateSpan).toBeTruthy();
    expect(backEstimateSpan!.text()).toBe("8");
  });

  test("no estimate → front is dashed and transparent, shows no check", () => {
    wrapper = mountPlayerCard({ estimate: null });

    const front = wrapper.find('[data-testid="card-front"]');
    expect(front.classes()).toContain("border-dashed");
    expect(front.classes()).toContain("bg-transparent");
    expect(front.classes()).not.toContain("bg-[#7C5FC0]");
    expect(front.classes()).toContain("border-[#492D7B]/45");
    expect(wrapper.find('[data-testid="estimated-check"]').exists()).toBe(
      false
    );
  });

  test("my own empty card gets an orange dashed border", () => {
    wrapper = mountPlayerCard({ estimate: null, isMe: true });

    const front = wrapper.find('[data-testid="card-front"]');
    expect(front.classes()).toContain("border-dashed");
    expect(front.classes()).toContain("border-[#b45f12]");
    expect(front.classes()).toContain("dark:border-[#EC7F31]");
  });

  test("has estimated → front is #7C5FC0 and shows a check", () => {
    wrapper = mountPlayerCard({ estimate: "5" as EstimateOption });

    const front = wrapper.find('[data-testid="card-front"]');
    expect(front.classes()).toContain("bg-[#7C5FC0]");
    expect(wrapper.find('[data-testid="estimated-check"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("Amber has picked a card");
    expect(wrapper.find("button").attributes("aria-label")).toBe(
      "Options for Amber"
    );
  });
});
