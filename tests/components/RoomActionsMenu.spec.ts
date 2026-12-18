import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { flushPromises, mount, VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import RoomActionsMenu from "../../src/components/RoomActionsMenu.vue";

const getMenu = () => document.body.querySelector('[role="menu"]');
const getItem = (label: string) =>
  [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
    (item) => item.textContent?.includes(label)
  );

describe("RoomActionsMenu", () => {
  let wrapper: VueWrapper;

  const mountMenu = () =>
    mount(RoomActionsMenu, {
      props: { roomId: "111111" },
      attachTo: document.body
    });

  const openMenu = async () => {
    const trigger = wrapper.get("button");
    trigger.element.focus();
    await trigger.trigger("keydown", { key: "Enter" });
    await flushPromises();
    await nextTick();
  };

  beforeEach(() => {
    wrapper = mountMenu();
  });

  afterEach(() => {
    wrapper.unmount();
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  test("shows the room code as text and only the icon as a button", () => {
    expect(wrapper.get("h3").text()).toContain("Room: 111111");
    expect(wrapper.findAll("button")).toHaveLength(1);

    const trigger = wrapper.get("button");
    expect(trigger.text()).toBe("");
    expect(trigger.attributes("aria-label")).toBe("Room 111111, room actions");
    expect(trigger.attributes("aria-haspopup")).toBe("menu");
    expect(trigger.attributes("aria-expanded")).toBe("false");
  });

  test("opens a menu with Share room and Delete room, focus on the first item", async () => {
    await openMenu();

    expect(getMenu()).not.toBeNull();
    expect(wrapper.get("button").attributes("aria-expanded")).toBe("true");
    expect(getItem("Share room")).toBeDefined();
    expect(getItem("Delete room")).toBeDefined();
    expect(document.activeElement).toBe(getItem("Share room"));
  });

  test("closes on Escape and returns focus to the button", async () => {
    await openMenu();

    getMenu()!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    );
    await flushPromises();
    await nextTick();

    expect(getMenu()).toBeNull();
    expect(wrapper.get("button").attributes("aria-expanded")).toBe("false");
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(wrapper.get("button").element)
    );
  });

  test("Delete room emits delete and does not delete directly", async () => {
    await openMenu();

    getItem("Delete room")!.click();
    await flushPromises();
    await nextTick();

    expect(getMenu()).toBeNull();
    expect(wrapper.emitted("delete")).toHaveLength(1);
  });

  test("Share room emits share and closes the menu", async () => {
    await openMenu();

    getItem("Share room")!.click();
    await flushPromises();
    await nextTick();

    expect(getMenu()).toBeNull();
    expect(wrapper.emitted("share")).toHaveLength(1);
    expect(wrapper.emitted("delete")).toBeUndefined();
  });
});
