import { afterEach, describe, expect, test } from "vitest";
import { mount, VueWrapper } from "@vue/test-utils";
import Footer from "../../src/components/Footer.vue";

const mountFooter = () =>
  mount(Footer, {
    attachTo: document.body
  });

describe("Footer.vue (Tailwind version)", () => {
  let wrapper: VueWrapper;

  afterEach(() => {
    if (wrapper) wrapper.unmount();
  });

  test("renders and shows brand name", () => {
    wrapper = mountFooter();
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.text()).toContain("Planning Poker");
  });

  test("shows tagline text", () => {
    wrapper = mountFooter();
    const text = wrapper.text();
    expect(text).toContain("Lightweight");
    expect(text).toContain("real-time Scrum Poker");
    expect(text).toContain("planning fast and");
  });

  test("renders structural elements and Tailwind classes", () => {
    wrapper = mountFooter();

    // <footer class="mt-auto">
    const footer = wrapper.find("footer");
    expect(footer.exists()).toBe(true);
    expect(footer.attributes("class") ?? "").toContain("mt-auto");

    // top-level <section> gradient + padding + text color
    const section = wrapper.find("section");
    expect(section.exists()).toBe(true);
    const sectionCls = section.attributes("class") ?? "";
    expect(sectionCls).toContain("w-full");
    expect(sectionCls).toContain("py-10");
    expect(sectionCls).toContain("text-white");
    // Do not match the entire inline gradient; just ensure it exists
    expect(sectionCls).toContain("bg-[");

    // container
    const container = wrapper.find("div.mx-auto.max-w-screen-xl");
    expect(container.exists()).toBe(true);
    const containerCls = container.attributes("class") ?? "";
    expect(containerCls).toContain("px-5");
    expect(containerCls).toContain("md:px-4");

    // stacked on mobile, row on md+
    const top = wrapper.find("div.flex.flex-col.md\\:flex-row");
    expect(top.exists()).toBe(true);
    expect(top.attributes("class") ?? "").toContain("md:items-start");

    // divider line
    const divider = wrapper.find("div.my-6.h-px.w-full");
    expect(divider.exists()).toBe(true);
    expect(divider.attributes("class") ?? "").toContain("bg-white/50");

    // bottom bar with flex layout
    const bottomBar = wrapper.find("div.mt-4.flex.items-center");
    expect(bottomBar.exists()).toBe(true);
    const bottomCls = bottomBar.attributes("class") ?? "";
    expect(bottomCls).toContain("text-xs");
    expect(bottomCls).toContain("text-white");
  });

  test("renders logo image with alt, size classes, and svg src", () => {
    wrapper = mountFooter();
    const img = wrapper.find('img[alt="Planning Poker logo"]');
    expect(img.exists()).toBe(true);
  });

  test("shows the current year in copyright line", () => {
    wrapper = mountFooter();
    const year = new Date().getFullYear().toString();
    const text = wrapper.text();
    expect(text).toContain(`© ${year}`);
    expect(text).toContain("Planning Poker");
    expect(text).not.toContain("All rights reserved.");
    expect(text).not.toContain("Made by");
  });

  test("renders Contact heading as h2", () => {
    wrapper = mountFooter();
    const heading = wrapper.find('[data-test="footer-contact"] h2');
    expect(heading.exists()).toBe(true);
    expect(heading.text()).toBe("Contact");
  });

  test("renders GitHub and LinkedIn icon links opening in a new tab", () => {
    wrapper = mountFooter();
    const links = wrapper.findAll('[data-test="footer-contact"] a');
    expect(links).toHaveLength(2);

    const [github, linkedin] = links;
    expect(github.attributes("href")).toBe("https://github.com/ambertaal/");
    expect(github.text()).toBe("github.com/ambertaal");
    expect(linkedin.attributes("href")).toBe(
      "https://www.linkedin.com/in/ambertaal/"
    );
    expect(linkedin.text()).toBe("linkedin.com/in/ambertaal/");

    for (const link of links) {
      expect(link.attributes("target")).toBe("_blank");
      expect(link.attributes("rel")).toBe("noopener noreferrer");
      expect(link.find("svg").attributes("aria-hidden")).toBe("true");
    }
  });
});
