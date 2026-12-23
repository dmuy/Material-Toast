import type { MDToast } from './toast.js'
import type { ToastConfig } from './types.js'

/** Default configuration */
export const DEFAULTS: Readonly<ToastConfig> = Object.freeze({
    init: false,
    duration: 5000,
    type: 'default',
    position: 'bottom left',
    modal: false,
    interaction: false,
    interactionTimeout: null,
    actionText: 'OK',
    action(this: MDToast) { this.hide() },
    dark: false,
    callbacks: null
} satisfies ToastConfig)

/** Body classes while a toast is shown */
export const OPEN_CLASS = 'mdtoast--open'
export const MODAL_CLASS = 'mdtoast--modal'

/** Duration of the enter and exit transitions (ms); matches the stylesheet */
export const ANIMATION_DURATION = 250

/** Swipe to dismiss: drag distance (px) before a drag starts */
export const DRAG_SLOP = 8
/** Swipe to dismiss: fraction of the toast width that dismisses it on release */
export const DISMISS_FRACTION = .35
/** Swipe to dismiss: release speed (px/ms) that dismisses it regardless of distance */
export const FLING_VELOCITY = .5
