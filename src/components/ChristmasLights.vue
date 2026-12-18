<script setup lang="ts">
// Zichtbaar van 1 december t/m 6 januari
const now = new Date();
const isSeason =
  now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);

const colors = ["#ffd27a", "#ff6b6b", "#6ee7b7", "#7cc4ff", "#f9a8d4"];

// Posities op de boog: x, y en kanteling van elk lampje
const bulbs = [
  { x: 24, y: 14.6, r: 18 },
  { x: 72, y: 26.2, r: -8 },
  { x: 120, y: 30, r: 4 },
  { x: 168, y: 26.2, r: 10 },
  { x: 216, y: 14.6, r: -18 }
];
</script>

<template>
  <div v-if="isSeason" class="lights" aria-hidden="true">
    <svg width="0" height="0" class="absolute">
      <defs>
        <radialGradient
          v-for="(color, i) in colors"
          :id="`halo-${i}`"
          :key="color"
        >
          <stop offset="0%" :stop-color="color" stop-opacity="0.75" />
          <stop offset="45%" :stop-color="color" stop-opacity="0.25" />
          <stop offset="100%" :stop-color="color" stop-opacity="0" />
        </radialGradient>
      </defs>
    </svg>

    <!-- 14 bogen van 240px = 3360px, de rest wordt afgeknipt -->
    <svg
      v-for="segment in 14"
      :key="segment"
      class="shrink-0"
      width="240"
      height="60"
      viewBox="0 0 240 60"
    >
      <path
        d="M0 6 Q120 54 240 6"
        fill="none"
        stroke="#1f5c45"
        stroke-width="2.5"
      />
      <path
        d="M0 6 Q60 22 120 30 T240 6"
        fill="none"
        stroke="#2f7d5c"
        stroke-width="1"
      />

      <g
        v-for="(bulb, i) in bulbs"
        :key="i"
        :transform="`translate(${bulb.x} ${bulb.y}) rotate(${bulb.r})`"
      >
        <circle
          class="glow"
          cy="13"
          r="16"
          :fill="`url(#halo-${(i + segment) % colors.length})`"
          :style="{
            animationDelay: `${-((i * 7 + segment * 3) % 10) * 0.32}s`
          }"
        />
        <rect x="-3.5" y="-1" width="7" height="6" rx="1.5" fill="#3f4a45" />
        <path
          d="M-3 5 C-8 10 -6 18 0 22 C6 18 8 10 3 5 Z"
          :fill="colors[(i + segment) % colors.length]"
        />
        <ellipse cx="-2.2" cy="10" rx="1.2" ry="3" fill="#fff" opacity="0.7" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.lights {
  position: absolute;
  top: -6px;
  left: 0;
  right: 0;
  z-index: 10;
  display: flex;
  overflow: hidden;
  pointer-events: none;
}

.glow {
  animation: glow 3.2s ease-in-out infinite;
}

@keyframes glow {
  0%,
  100% {
    opacity: 0.25;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glow {
    animation: none;
    opacity: 0.7;
  }
}
</style>
