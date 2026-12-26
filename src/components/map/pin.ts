/**
 * Al Raouche map pin: an ink teardrop holding the cream emblem.
 * Plain HTML so the same markup serves the Leaflet `divIcon` and the loading skeleton.
 * Geometry: 48×60 box, the tip sits at (24, 58).
 */
export const PIN_SIZE: [number, number] = [48, 60];
export const PIN_ANCHOR: [number, number] = [24, 58];

export const PIN_HTML = `<div class="relative h-[60px] w-12">
  <span class="absolute inset-x-0 bottom-0 mx-auto block h-2 w-7 rounded-full bg-ink/25 blur-[2px]"></span>
  <span class="absolute inset-x-0 top-0 mx-auto flex size-12 -rotate-45 items-center justify-center rounded-[50%_50%_50%_0] bg-ink shadow-lift ring-[3px] ring-white">
    <img src="/brand/emblem-cream.svg" alt="" width="24" height="28" class="block h-7 w-auto rotate-45" draggable="false" />
  </span>
</div>`;
