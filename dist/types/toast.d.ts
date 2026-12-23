import type { ToastConfig, ToastOptions } from './types.js';
/**
 * Sets options applied to every toast created afterwards
 * @param options Default options; `{}` resets them
 */
export declare function setDefaults(options: ToastOptions): void;
/**
 * A Material 3 snackbar
 */
export declare class MDToast {
    /** Message (HTML) */
    readonly message: string;
    /** Resolved options */
    readonly options: ToastConfig;
    /** The toast element */
    readonly toast: HTMLDivElement;
    private timers;
    private autoHide;
    private hiding;
    /**
     * Creates a toast; it is shown right away unless `init` is set
     * @param message Message (HTML)
     * @param options Toast options
     */
    constructor(message: string, options?: ToastOptions);
    /**
     * Shows the toast, after hiding the one on screen
     * @param callback Called after the toast is shown
     */
    show(callback?: (this: MDToast) => void): void;
    /**
     * Hides the toast and removes it from the page
     * @param callback Called after the toast is hidden
     */
    hide(callback?: (this: MDToast) => void): void;
    private build;
    /** Swipe (drag sideways) to dismiss */
    private bindSwipe;
    private resetDrag;
    private startAutoHide;
    private open;
    private later;
    private clearTimers;
}
