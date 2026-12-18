import { describe, expect, test } from "vitest";
import { mount } from "@vue/test-utils";
import EstimateStatus from "@/components/EstimateStatus.vue";
import EstimateSummary from "@/components/EstimateSummary.vue";
import { ESTIMATE_OPTIONS, type EstimateOption } from "@/types/estimates";
import type { PlayerEstimate, UUID } from "@/types/player";

const player = (
  i: number,
  estimate: EstimateOption | null,
  role: PlayerEstimate["role"] = "player"
): PlayerEstimate => ({
  id: `00000000-0000-0000-0000-${String(i).padStart(12, "0")}` as UUID,
  name: `p${i}`,
  estimate,
  role
});

/** 10 players, 4 of them picked a card. */
const players = Array.from({ length: 10 }, (_, i) =>
  player(i, i < 4 ? "5" : null)
);

const mountStatus = (reveal: boolean, list = players) =>
  mount(EstimateStatus, {
    props: { players: list, reveal, options: ESTIMATE_OPTIONS },
    global: { components: { EstimateSummary } }
  });

describe("EstimateStatus", () => {
  test("before reveal: ESTIMATING, count and progress bar", () => {
    const wrapper = mountStatus(false);

    expect(wrapper.find('[data-testid="estimate-status-label"]').text()).toBe(
      "Estimating"
    );
    expect(wrapper.find('[data-testid="estimate-status-text"]').text()).toBe(
      "4 of 10 players picked a card"
    );

    const bar = wrapper.find('[role="progressbar"]');
    expect(bar.attributes()).toMatchObject({
      "aria-label": "Players who picked a card",
      "aria-valuemin": "0",
      "aria-valuemax": "10",
      "aria-valuenow": "4"
    });
    expect(
      wrapper.find('[data-testid="estimate-progress-fill"]').attributes("style")
    ).toContain("width: 40%");
    expect(wrapper.find('[data-testid="estimate-summary"]').exists()).toBe(
      false
    );
  });

  test("count is announced politely", () => {
    const wrapper = mountStatus(false);
    const live = wrapper.find('[aria-live="polite"]');
    expect(live.text()).toContain("4 of 10 players picked a card");
  });

  test("bar width follows the count", async () => {
    const wrapper = mountStatus(false);
    await wrapper.setProps({
      players: players.map((p) => ({ ...p, estimate: "3" as const }))
    });
    expect(
      wrapper.find('[data-testid="estimate-progress-fill"]').attributes("style")
    ).toContain("width: 100%");
  });

  test("spectators do not count", () => {
    const wrapper = mountStatus(false, [
      player(1, "5"),
      player(2, null),
      player(3, null, "spectator")
    ]);
    expect(wrapper.find('[data-testid="estimate-status-text"]').text()).toBe(
      "1 of 2 players picked a card"
    );
  });

  test("after reveal: RESULTS, estimated count and summary, no bar", () => {
    const wrapper = mountStatus(true);

    expect(wrapper.find('[data-testid="estimate-status-label"]').text()).toBe(
      "Results"
    );
    expect(wrapper.find('[data-testid="estimate-status-text"]').text()).toBe(
      "4 of 10 players estimated"
    );
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="estimate-summary"]').exists()).toBe(
      true
    );
  });
});
