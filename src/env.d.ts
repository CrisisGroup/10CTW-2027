/// <reference types="astro/client" />

declare module 'd3-geo-projection' {
  import type { GeoProjection } from 'd3-geo';
  export function geoInterruptedBoggs(): GeoProjection;
}

// Scrollama 3.2's bundled types omit pixel offsets and describe a removed
// offsetTrigger method. These declarations match the installed runtime API.
declare module 'scrollama' {
  interface StepResponse { element: HTMLElement; index: number; direction: 'up' | 'down' }
  interface Scroller {
    setup(options: { step: string; offset: number | string }): Scroller;
    onStepEnter(callback: (response: StepResponse) => void): Scroller;
    onStepExit(callback: (response: StepResponse) => void): Scroller;
    offset(offset: number | string): Scroller;
    resize(): Scroller;
    destroy(): void;
  }
  export default function scrollama(): Scroller;
}
