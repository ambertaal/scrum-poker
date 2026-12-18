<script setup lang="ts">
import type { EstimateOption } from "@/types/estimates";
import type { PlayerEstimate } from "@/types/player";
import {
  formatEstimatedProgress,
  formatPickedProgress,
  getEstimateProgress,
  getProgressPercent
} from "@/utils/getRoomPlayers";

const {
  players,
  reveal,
  options,
  myChoice = null
} = defineProps<{
  players: readonly PlayerEstimate[];
  reveal: boolean;
  options: readonly EstimateOption[];
  myChoice?: EstimateOption | null;
}>();

const progress = computed(() => getEstimateProgress(players));
const percent = computed(() => getProgressPercent(progress.value));

const label = computed(() => (reveal ? "Results" : "Estimating"));
const text = computed(() =>
  reveal
    ? formatEstimatedProgress(progress.value)
    : formatPickedProgress(progress.value)
);
</script>

<template>
  <!-- Same spot before and after reveal; only the content swaps -->
  <section
    data-testid="estimate-status"
    class="mb-10 flex flex-col items-center gap-2 text-center"
  >
    <div aria-live="polite" class="flex flex-col items-center gap-1">
      <p
        data-testid="estimate-status-label"
        class="text-[13px] leading-5 font-semibold tracking-[0.15em] text-[#5E4A80] uppercase dark:text-white/75"
      >
        {{ label }}
      </p>
      <!-- Fixed line height keeps the buttons in place when the size changes -->
      <p
        data-testid="estimate-status-text"
        class="flex h-9 items-center text-[#492D7B] dark:text-white"
        :class="
          reveal
            ? 'text-[17px] font-semibold sm:text-[19px]'
            : 'text-[22px] font-bold sm:text-[26px]'
        "
      >
        {{ text }}
      </p>
    </div>

    <div class="flex min-h-16 w-full items-center justify-center">
      <EstimateSummary
        v-if="reveal"
        :players="players"
        :options="options"
        :my-choice="myChoice"
      />
      <div
        v-else
        role="progressbar"
        aria-label="Players who picked a card"
        aria-valuemin="0"
        :aria-valuemax="progress.total"
        :aria-valuenow="progress.estimated"
        data-testid="estimate-progress-bar"
        class="mt-1 h-1.5 w-60 max-w-full self-start overflow-hidden rounded-full bg-[#7C5FC0]/25 dark:bg-[#7C5FC0]/40"
      >
        <div
          data-testid="estimate-progress-fill"
          class="h-full rounded-full bg-[#7C5FC0] transition-[width] duration-500 ease-out motion-reduce:transition-none"
          :style="{ width: `${percent}%` }"
        />
      </div>
    </div>
  </section>
</template>
