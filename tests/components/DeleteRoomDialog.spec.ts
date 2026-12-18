import { afterEach, describe, expect, test } from "vitest";
import { flushPromises, mount, VueWrapper } from "@vue/test-utils";
import DeleteRoomDialog from "../../src/components/DeleteRoomDialog.vue";

const getButton = (label: string) =>
  [...document.body.querySelectorAll<HTMLButtonElement>("button")].find(
    (button) => button.textContent?.trim() === label
  );

describe("DeleteRoomDialog", () => {
  let wrapper: VueWrapper;

  const mountDialog = (modelValue = true) =>
    mount(DeleteRoomDialog, {
      props: {
        roomId: "111111",
        modelValue,
        "onUpdate:modelValue": (value: boolean) =>
          wrapper.setProps({ modelValue: value })
      },
      attachTo: document.body
    });

  afterEach(() => {
    wrapper.unmount();
    document.body.innerHTML = "";
  });

  test("shows the confirmation text", async () => {
    wrapper = mountDialog();
    await flushPromises();

    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain("Delete room 111111?");
    expect(dialog?.textContent).toContain(
      "Everyone is removed from the room and all estimates are lost. This can't be undone."
    );
  });

  test("renders nothing while closed", async () => {
    wrapper = mountDialog(false);
    await flushPromises();

    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  test("Cancel closes without confirming", async () => {
    wrapper = mountDialog();
    await flushPromises();

    getButton("Cancel")!.click();
    await flushPromises();

    expect(wrapper.emitted("confirm")).toBeUndefined();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([false]);
  });

  test("Escape closes without confirming", async () => {
    wrapper = mountDialog();
    await flushPromises();

    document.body
      .querySelector('[role="dialog"]')!
      .dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
      );
    await flushPromises();

    expect(wrapper.emitted("confirm")).toBeUndefined();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([false]);
  });

  test("Delete room confirms and closes", async () => {
    wrapper = mountDialog();
    await flushPromises();

    getButton("Delete room")!.click();
    await flushPromises();

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([false]);
  });
});
