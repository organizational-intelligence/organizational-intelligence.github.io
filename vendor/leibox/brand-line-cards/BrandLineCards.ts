import { mountBrandLineCards, type BrandLineCardsOptions } from "./BrandLineCardsEngine.js";
import type { MotionController } from "./motion-runtime";

/** Mount into any DOM node. Call update() for options and destroy() on removal. */
export function mount(target: HTMLElement, options: BrandLineCardsOptions = {}): MotionController {
  return mountBrandLineCards(target, options);
}
export type { BrandLineCardsOptions };
