<script setup lang="ts">
import type { EstimateOption } from "@/types/estimates";
import {
  getSortedEstimateTally,
  type EstimateTally
} from "@/utils/getEstimateCounts";

const {
  counts,
  options,
  myChoice = null
} = defineProps<{
  counts: Record<EstimateOption, number>;
  options: readonly EstimateOption[];
  myChoice?: EstimateOption | null;
}>();

const tally = computed<EstimateTally[]>(() =>
  getSortedEstimateTally(counts, options)
);

const maxCount = computed(() =>
  Math.max(0, ...tally.value.map(({ count }) => count))
);
</script>

<template>
  <section
    v-if="tally.length > 0"
    aria-label="Estimate summary"
    data-testid="estimate-summary"
    class="mb-10 flex flex-wrap justify-center gap-4"
  >
    <div
      v-for="{ estimate, count } in tally"
      :key="estimate"
      data-testid="estimate-summary-item"
      class="relative flex items-center gap-2 rounded-lg border-3 bg-[#EDE9F2] py-1.5 pr-3 pl-1.5 dark:bg-[#7C5FC0]"
      :class="
        count === maxCount
          ? 'border-[#492D7B] dark:border-white'
          : 'border-transparent'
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
        data-testid="estimate-summary-card"
        class="grid h-14 w-10 place-items-center rounded-md border-2 border-white bg-white text-base font-semibold text-[#492D7B] dark:text-[#2A1449]"
      >
        {{ estimate }}
      </span>
      <span
        data-testid="estimate-summary-count"
        class="text-sm text-[#492D7B] dark:text-white"
        :class="count === maxCount ? 'font-bold' : 'font-normal'"
      >
        {{ count }}x
      </span>
      <span v-if="estimate === myChoice" class="sr-only">(your estimate)</span>
    </div>
  </section>
</template>
