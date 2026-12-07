import { mountFluidTooltip, type FluidTooltipOptions } from "./FluidTooltipEngine.js";
import type { MotionController } from "./motion-runtime";

/** Mount into any DOM node. Call update() for options and destroy() on removal. */
export function mount(target: HTMLElement, options: FluidTooltipOptions = {}): ReturnType<typeof mountFluidTooltip> {
  return mountFluidTooltip(target, options);
}
export type { FluidTooltipOptions };
