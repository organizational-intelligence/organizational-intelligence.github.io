import type { MotionOptions, MotionController } from "./motion-runtime";

export type FluidTooltipItem = { id: string; label: string; shortcut?: string };

export type FluidTooltipOptions = MotionOptions & {
  active?: string;
  onSelect?: (id: string) => void;
  profileLabel?: string;
  logoSrc?: string;
  /** Host mode: tooltip follows these elements instead of the built-in rail. */
  triggers?: HTMLElement[];
  items?: FluidTooltipItem[];
  markup?: string;
  css?: string;
  logo?: string;
  gap?: number;
};

export function mountFluidTooltip(
  target: HTMLElement,
  options?: FluidTooltipOptions
): Omit<MotionController, "update"> & { update(options: FluidTooltipOptions): void; refit(): void };
