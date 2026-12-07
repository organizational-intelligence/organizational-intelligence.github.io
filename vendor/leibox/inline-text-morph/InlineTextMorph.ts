import { mountInlineTextMorph, type InlineTextMorphOptions } from "./InlineTextMorphEngine.js";
import type { MotionController } from "./motion-runtime";

/** Mount into any DOM node. Call update() for options and destroy() on removal. */
export function mount(target: HTMLElement, options: InlineTextMorphOptions = {}): MotionController {
  return mountInlineTextMorph(target, options);
}
export type { InlineTextMorphOptions };
