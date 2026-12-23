import { MDToast, setDefaults } from './toast.js';
import type { ToastOptions } from './types.js';
export { MDToast } from './toast.js';
export type { ToastCallbacks, ToastConfig, ToastOptions, ToastPosition, ToastType } from './types.js';
/**
 * Creates a toast; it is shown right away unless `init` is set
 * @param message Message (HTML)
 * @param options Toast options
 */
declare function mdtoast(message: string, options?: ToastOptions): MDToast;
declare namespace mdtoast {
    const INFO = "info";
    const ERROR = "error";
    const WARNING = "warning";
    const SUCCESS = "success";
    /** Creates an info toast */
    const info: (message: string, options?: ToastOptions) => MDToast;
    /** Creates an error toast */
    const error: (message: string, options?: ToastOptions) => MDToast;
    /** Creates a warning toast */
    const warning: (message: string, options?: ToastOptions) => MDToast;
    /** Creates a success toast */
    const success: (message: string, options?: ToastOptions) => MDToast;
    /**
     * Sets options applied to every toast created afterwards
     * @param options Default options; `{}` resets them
     */
    const defaults: typeof setDefaults;
}
export default mdtoast;
