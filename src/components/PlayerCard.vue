<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";
import { Check, Trash2, LucideMessageCircleQuestionMark } from "@lucide/vue";
import {
  Popover,
  PopoverTrigger,
  PopoverContent
} from "@/components/ui/popover";
import type { UUID } from "@/stores/player";
import { removePlayerFromRoom } from "@/api/roomService";
import { type EstimateOption } from "@/types/estimates";

const {
  estimate = null,
  playerId,
  roomId,
  playerName,
  reveal,
  myName,
  isMe: isMeProp = false,
  highlight = false
} = defineProps<{
  playerId: UUID;
  roomId: string;
  playerName: string;
  estimate?: EstimateOption | null;
  reveal: boolean;
  myName: string;
  /** Identity by id (preferred); name comparison kept as fallback. */
  isMe?: boolean;
  /** Orange ring, e.g. right after joining as a player. */
  highlight?: boolean;
}>();

const isMe = computed(() => isMeProp || playerName === myName);

/** Player has picked a card (shown on the closed card as a check). */
const hasEstimated = computed(() => !!estimate);

/** Dashed, dimmed card for a player without a card (before and after reveal). */
const emptyCardClass = computed(() =>
  isMe.value
    ? "border-2 border-dashed border-[#b45f12] bg-transparent dark:border-[#EC7F31]"
    : "border-2 border-dashed border-[#492D7B]/45 bg-transparent dark:border-white/40"
);

const emptyIconClass = computed(() =>
  isMe.value
    ? "text-[#b45f12] dark:text-[#EC7F31]"
    : "text-[#5E4A80] dark:text-white/70"
);

const buttonLabel = computed(() => {
  if (hasEstimated.value) return `Options for ${playerName}`;
  return reveal
    ? `${playerName} – no estimate`
    : `${playerName} – no card picked yet`;
});

const emit = defineEmits<{
  (e: "removed", playerId: UUID): void;
}>();

const isPopoverOpen = ref(false);

const handleRemoveClick = async () => {
  try {
    await removePlayerFromRoom(roomId, playerId);
    isPopoverOpen.value = false;
    emit("removed", playerId);
  } catch (error) {
    console.error("Error removing player:", error);
  }
};
</script>

<template>
  <div class="flex flex-col items-center">
    <Popover v-model:open="isPopoverOpen">
      <PopoverTrigger as-child>
        <button
          type="button"
          class="relative cursor-pointer rounded-lg [perspective:1000px] focus-visible:ring-[3px] focus-visible:ring-[#492D7B]/50 focus-visible:outline-none"
          :aria-label="buttonLabel"
        >
          <div
            class="relative h-35 w-25 rounded-lg transition-transform duration-500 ease-in-out will-change-transform [transform-style:preserve-3d]"
            :class="[
              reveal ? '[transform:rotateY(180deg)]' : '',
              highlight ? 'ring-[3px] ring-[#EC7F31]' : ''
            ]"
          >
            <!-- Front -->
            <Card
              data-testid="card-front"
              class="absolute inset-0 grid place-items-center rounded-lg shadow-none transition-colors [backface-visibility:hidden]"
              :class="hasEstimated ? 'border-0 bg-[#7C5FC0]' : emptyCardClass"
            >
              <CardContent
                class="flex h-full w-full items-center justify-center p-0"
              >
                <!-- Hidden once revealed: the transparent front would otherwise show through the flipped card -->
                <span
                  v-if="!hasEstimated && !reveal"
                  data-testid="empty-card"
                  class="text-2xl"
                  :class="emptyIconClass"
                >
                  <LucideMessageCircleQuestionMark aria-hidden="true" />
                </span>
                <span
                  v-else-if="hasEstimated"
                  class="text-2xl"
                  data-testid="estimated-check"
                >
                  <Check class="size-8 text-white" :stroke-width="3" />
                  <span class="sr-only"
                    >{{ playerName }} has picked a card</span
                  >
                </span>
              </CardContent>
            </Card>

            <!-- Back -->
            <Card
              class="absolute inset-0 grid [transform:rotateY(180deg)] place-items-center rounded-lg [backface-visibility:hidden]"
              :class="
                hasEstimated
                  ? 'border border-neutral-200 bg-white shadow-sm dark:shadow-none'
                  : `${emptyCardClass} shadow-none`
              "
            >
              <CardContent
                class="flex h-full w-full items-center justify-center p-0"
              >
                <span
                  v-if="hasEstimated"
                  class="text-2xl font-semibold tracking-wide"
                  :class="isMe ? 'text-[#b45f12]' : 'text-[#492D7B]'"
                >
                  {{ estimate }}
                </span>
                <span
                  v-else
                  data-testid="empty-estimate"
                  aria-hidden="true"
                  class="text-2xl font-semibold"
                  :class="emptyIconClass"
                >
                  –
                </span>
              </CardContent>
            </Card>
          </div>
        </button>
      </PopoverTrigger>

      <PopoverContent side="top" class="w-auto p-3">
        <p class="mb-3 text-sm font-medium">Remove {{ playerName }}?</p>
        <div class="flex justify-end gap-2">
          <Button variant="outline" size="sm" @click="isPopoverOpen = false">
            Cancel
          </Button>
          <Button variant="destructive" size="sm" @click="handleRemoveClick">
            <Trash2 />
            Remove
          </Button>
        </div>
      </PopoverContent>
    </Popover>

    <!-- Player name -->
    <span
      class="mt-2 max-w-25 text-center text-sm font-medium wrap-anywhere"
      :class="
        isMe
          ? 'text-[#b45f12] dark:text-[#EC7F31]'
          : hasEstimated
            ? 'text-[#492D7B] dark:text-white'
            : 'text-[#5E4A80] dark:text-white/75'
      "
    >
      {{ playerName }}
    </span>

    <!-- Extra content below the name (e.g. role chip for yourself) -->
    <slot />
  </div>
</template>
