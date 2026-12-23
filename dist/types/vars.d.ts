import type { ToastConfig } from './types.js';
/** Default configuration */
export declare const DEFAULTS: Readonly<ToastConfig>;
/** Body classes while a toast is shown */
export declare const OPEN_CLASS = "mdtoast--open";
export declare const MODAL_CLASS = "mdtoast--modal";
/** Duration of the enter and exit transitions (ms); matches the stylesheet */
export declare const ANIMATION_DURATION = 250;
/** Swipe to dismiss: drag distance (px) before a drag starts */
export declare const DRAG_SLOP = 8;
/** Swipe to dismiss: fraction of the toast width that dismisses it on release */
export declare const DISMISS_FRACTION = 0.35;
/** Swipe to dismiss: release speed (px/ms) that dismisses it regardless of distance */
export declare const FLING_VELOCITY = 0.5;
