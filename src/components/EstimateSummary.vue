<script setup lang="ts">
import type { EstimateOption } from "@/types/estimates";
import type { PlayerEstimate } from "@/types/player";
import {
  getEstimateTally,
  type EstimateTally
} from "@/utils/getEstimateCounts";

const {
  players,
  options,
  myChoice = null
} = defineProps<{
  players: readonly PlayerEstimate[];
  options: readonly EstimateOption[];
  myChoice?: EstimateOption | null;
}>();

const tally = computed<EstimateTally[]>(() =>
  getEstimateTally(players, options)
);

const maxCount = computed(() =>
  Math.max(0, ...tally.value.map(({ count }) => count))
);

/** "Ann", "Ann and Bob", "Ann, Bob and Cas". */
const joinNames = (names: readonly string[]): string =>
  names.length <= 1
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

const groupLabel = (count: number, names: readonly string[]): string =>
  `${count} picked by ${joinNames(names)}`;
</script>

<template>
  <section
    v-if="tally.length > 0"
    aria-label="Estimate summary"
    data-testid="estimate-summary"
    class="grid w-full grid-cols-3 gap-3 sm:flex sm:flex-wrap sm:items-start sm:justify-center sm:gap-4"
  >
    <div
      v-for="{ estimate, count, names } in tally"
      :key="estimate"
      class="flex w-full flex-col items-center gap-1.5 sm:w-35"
    >
      <div
        role="group"
        :aria-label="groupLabel(count, names)"
        data-testid="estimate-summary-item"
        class="relative flex h-16 w-full items-center justify-center gap-3 rounded-lg border-3 px-2 sm:gap-4"
        :class="
          count === maxCount
            ? 'border-[#2A1449] bg-[#7C5FC0] text-white dark:border-white dark:bg-[#A48FDC] dark:text-[#2A1449]'
            : 'border-transparent bg-[#7C5FC0] text-white'
        "
      >
        <span
          v-if="estimate === myChoice"
          data-testid="estimate-summary-mine"
          aria-hidden="true"
          class="absolute -top-2.5 -right-2.5 rounded-full bg-[#EC7F31] px-1.5 py-0.5 text-[10px] leading-none font-semibold text-white uppercase"
        >
          you
        </span>
        <span
          data-testid="estimate-summary-count"
          class="text-sm"
          :class="count === maxCount ? 'font-bold' : 'font-normal'"
        >
          {{ count }}x
        </span>
        <span
          data-testid="estimate-summary-card"
          class="grid h-12 w-9 place-items-center rounded-md bg-white text-base font-semibold text-[#492D7B] dark:text-[#2A1449]"
        >
          {{ estimate }}
        </span>
        <span v-if="estimate === myChoice" class="sr-only"
          >(your estimate)</span
        >
      </div>
      <!-- Names already in the group's accessible name -->
      <p
        data-testid="estimate-names"
        aria-hidden="true"
        class="w-full text-center text-xs leading-4 break-words text-[#492D7B] dark:text-white/80"
      >
        {{ joinNames(names) }}
      </p>
    </div>
  </section>
</template>
