<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const { roomId } = defineProps<{ roomId: string }>();

const open = defineModel<boolean>({ required: true });

const emit = defineEmits<{
  (e: "confirm"): void;
}>();

const cancel = () => {
  open.value = false;
};

const confirm = () => {
  open.value = false;
  emit("confirm");
};
</script>

<template>
  <Dialog v-model:open="open">
    <!-- Desktop: centered modal. Mobile (< 640px): sheet sliding up from the bottom -->
    <DialogContent
      class="max-sm:data-[state=closed]:zoom-out-100 max-sm:data-[state=closed]:slide-out-to-bottom max-sm:data-[state=open]:zoom-in-100 max-sm:data-[state=open]:slide-in-from-bottom rounded-2xl bg-[#EDE9F2] !p-6 text-left max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:border-0 max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]! sm:max-w-[420px] sm:p-8 dark:bg-[#2A1449]!"
    >
      <DialogHeader class="mt-4 text-left">
        <DialogTitle class="text-[#2A1449] dark:text-white">
          Delete room {{ roomId }}?
        </DialogTitle>
        <DialogDescription class="text-[#4A3D63] dark:text-white">
          Everyone is removed from the room and all estimates are lost. This
          can't be undone.
        </DialogDescription>
      </DialogHeader>

      <DialogFooter class="mt-4 gap-2">
        <Button
          class="inline-flex h-11 items-center justify-center rounded-full border-2! border-[#2A1449]! px-6 py-3 text-[14px] leading-[18px] font-bold tracking-[0.1em] text-[#492D7B] uppercase hover:bg-[#492D7B]! hover:text-white! focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue-600 max-sm:w-full dark:border-2! dark:border-white! dark:bg-transparent! dark:text-white! dark:hover:bg-white! dark:hover:text-[#492D7B]! dark:focus-visible:outline-white"
          type="button"
          variant="outline"
          @click="cancel"
        >
          Cancel
        </Button>
        <Button
          class="inline-flex h-11 items-center justify-center rounded-full bg-[#b91c1c]! px-6 py-3 text-[14px] leading-[18px] font-bold tracking-[0.1em] text-white uppercase hover:bg-[#991b1b]! focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue-600 max-sm:w-full dark:focus-visible:outline-white"
          type="button"
          @click="confirm"
        >
          Delete room
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
