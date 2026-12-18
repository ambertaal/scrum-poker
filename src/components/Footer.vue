<script setup lang="ts">
import { text } from "./data/footer";
import { githubLink, linkedinLink } from "./data/links";

const year = new Date().getFullYear();

const linkClass =
  "inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-white! underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
</script>

<template>
  <footer class="mt-auto">
    <section
      class="w-full bg-[linear-gradient(40deg,#4c1f82,#8c1d82_14%,#cf022b_50%,#ffb15c)] py-10 text-white"
    >
      <div class="mx-auto max-w-screen-xl px-5 md:px-4">
        <div
          class="mb-2 flex flex-col gap-8 md:flex-row md:items-start md:gap-16 lg:gap-[120px]"
        >
          <div class="min-w-0 md:max-w-[640px] md:flex-1">
            <div class="flex items-center gap-3">
              <img
                :alt="text.logoAlt"
                src="@/assets/logo.svg"
                class="h-9 w-9"
              />
              <div class="text-lg leading-none font-semibold">
                {{ text.brandName }}
              </div>
            </div>
            <p class="mt-3 max-w-prose text-sm text-white!">
              {{ text.tagline }}
            </p>
          </div>

          <div data-test="footer-contact">
            <h2
              class="m-0 text-[14px]! leading-tight font-bold tracking-[1.5px] text-white! uppercase md:text-[15px]!"
            >
              {{ text.contactHeading }}
            </h2>
            <div class="mt-3 flex flex-wrap gap-x-6 gap-y-3">
              <a
                :href="githubLink.href"
                target="_blank"
                rel="noopener noreferrer"
                :class="linkClass"
              >
                <svg
                  aria-hidden="true"
                  :viewBox="githubLink.iconViewBox"
                  fill="currentColor"
                  class="size-[18px] shrink-0"
                >
                  <path :d="githubLink.iconPath" />
                </svg>
                <span>{{ text.githubLabel }}</span>
              </a>
              <a
                :href="linkedinLink.href"
                target="_blank"
                rel="noopener noreferrer"
                :class="linkClass"
              >
                <svg
                  aria-hidden="true"
                  :viewBox="linkedinLink.iconViewBox"
                  fill="currentColor"
                  class="size-[18px] shrink-0"
                >
                  <path :d="linkedinLink.iconPath" />
                </svg>
                <span>{{ text.linkedinLabel }}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="my-6 h-px w-full bg-white/50"></div>

        <div class="mt-4 flex items-center text-xs text-white">
          <span>© {{ year }} {{ text.brandName }}</span>
        </div>
      </div>
    </section>
  </footer>
</template>
