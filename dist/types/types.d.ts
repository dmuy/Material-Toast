import type { MDToast } from './toast.js';
/** Toast types; `'default'` is the plain Material 3 snackbar */
export type ToastType = 'default' | 'info' | 'warning' | 'success' | 'error';
/** Toast positions on larger screens; smaller screens only keep top or bottom */
export type ToastPosition = 'top left' | 'top center' | 'top right' | 'bottom left' | 'bottom center' | 'bottom right';
/** Toast callbacks; `this` is the toast */
export interface ToastCallbacks {
    /** The toast is shown (after its enter transition) */
    shown?: (this: MDToast) => void;
    /** The toast is hidden and removed from the page */
    hidden?: (this: MDToast) => void;
}
/** Toast options */
export interface ToastOptions {
    /** Initialize only: show the toast on `show()` */
    init?: boolean;
    /** Display duration (ms); `0`, `false` or `null` keeps the toast until `hide()` is called */
    duration?: number | false | null;
    /** Toast type */
    type?: ToastType;
    /** Position on larger screens */
    position?: ToastPosition;
    /** Disable pointer events on the rest of the page while the toast is shown */
    modal?: boolean;
    /** Show an action button */
    interaction?: boolean;
    /** Display duration (ms) of a toast with an action button; it stays until dismissed when not set */
    interactionTimeout?: number | false | null;
    /** Text of the action button */
    actionText?: string;
    /** Called when the action button is clicked; hides the toast by default */
    action?: ((this: MDToast, e: MouseEvent) => void) | null;
    /** Dark mode; `'auto'` follows the system color scheme */
    dark?: boolean | 'auto';
    /** Callbacks */
    callbacks?: ToastCallbacks | null;
}
/** Resolved toast configuration */
export type ToastConfig = Required<ToastOptions>;
