import type { MotionOptions, MotionController } from "./motion-runtime";

export type TactilePushButtonOptions = MotionOptions & {
  markup?: string;
  css?: string;
  width?: number;
  height?: number;
  responsive?: boolean;
  /** Light-DOM mode: style existing buttons instead of rendering a shadow surface. */
  light?: boolean;
  /** Buttons to upgrade when `light` is true. */
  buttons?: HTMLElement[];
};

export type TactilePushButtonController = MotionController & {
  element: HTMLElement;
  root: HTMLElement;
};

export function mountTactilePushButton(
  target: HTMLElement,
  options?: TactilePushButtonOptions,
): TactilePushButtonController;
