<script setup lang="ts">
import { ref } from "vue";
import {
  DropdownMenuRoot,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "reka-ui";
import { ChevronDown, Share2, Trash2 } from "@lucide/vue";

const { roomId } = defineProps<{ roomId: string }>();

const emit = defineEmits<{
  (e: "share"): void;
  (e: "delete"): void;
}>();

const trigger = ref<{ $el: HTMLElement } | null>(null);
const content = ref<{ $el: HTMLElement } | null>(null);

/** Item chosen in the menu, handled once the menu has closed. */
let chosen: "share" | "delete" | null = null;

const onSelectShare = () => {
  chosen = "share";
};

const onSelectDelete = () => {
  chosen = "delete";
};

/** Always land on the first item, also when the menu is opened with a click. */
const onOpenAutoFocus = (event: Event) => {
  event.preventDefault();
  content.value?.$el.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
};

/**
 * Put focus back on the trigger ourselves before opening a dialog,
 * so the dialog returns focus there when it closes.
 */
const onCloseAutoFocus = (event: Event) => {
  if (!chosen) return;
  const action = chosen;
  chosen = null;
  event.preventDefault();
  trigger.value?.$el.focus();
  if (action === "share") emit("share");
  else emit("delete");
};
</script>

<template>
  <div class="relative inline-block">
    <DropdownMenuRoot :modal="false">
      <!-- Keep the heading (same size and weight as the old title) -->
      <h3
        class="inline-flex items-center gap-2 text-[32px]! text-[#492D7B]! uppercase dark:text-white!"
      >
        <span>Room: {{ roomId }}</span>
        <!-- Only the chevron opens the menu -->
        <DropdownMenuTrigger
          ref="trigger"
          :aria-label="`Room ${roomId}, room actions`"
          class="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[12px] bg-transparent text-[#492D7B] transition-colors hover:bg-[#492D7B]/14 focus-visible:bg-[#492D7B]/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 data-[state=open]:bg-[#492D7B]/14 dark:text-white dark:hover:bg-white/14 dark:focus-visible:bg-white/14 dark:focus-visible:outline-white dark:data-[state=open]:bg-white/14"
        >
          <ChevronDown class="size-6 shrink-0" aria-hidden="true" />
        </DropdownMenuTrigger>
      </h3>

      <DropdownMenuPortal>
        <DropdownMenuContent
          ref="content"
          align="center"
          side="bottom"
          :side-offset="8"
          :collision-padding="16"
          class="data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 z-50 w-[220px] rounded-2xl bg-[#EDE9F2] p-1.5 text-[#2A1449] shadow-xl outline-none"
          @open-auto-focus="onOpenAutoFocus"
          @close-auto-focus="onCloseAutoFocus"
        >
          <DropdownMenuItem
            class="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-bold outline-none select-none data-[highlighted]:bg-white"
            @select="onSelectShare"
          >
            <Share2 class="size-4 shrink-0" aria-hidden="true" />
            Share room
          </DropdownMenuItem>

          <DropdownMenuSeparator class="mx-2 my-1 h-px bg-[#2A1449]/15" />

          <DropdownMenuItem
            class="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-bold text-[#b91c1c] outline-none select-none data-[highlighted]:bg-white"
            @select="onSelectDelete"
          >
            <Trash2 class="size-4 shrink-0" aria-hidden="true" />
            Delete room
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  </div>
</template>
