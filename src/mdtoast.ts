import { MDToast, setDefaults } from './toast.js'
import type { ToastOptions, ToastType } from './types.js'

export { MDToast } from './toast.js'
export type { ToastCallbacks, ToastConfig, ToastOptions, ToastPosition, ToastType } from './types.js'

/**
 * Creates a toast; it is shown right away unless `init` is set
 * @param message Message (HTML)
 * @param options Toast options
 */
function mdtoast(message: string, options?: ToastOptions): MDToast {
    return new MDToast(message, options)
}

const typed = (type: ToastType) => (message: string, options?: ToastOptions): MDToast =>
    new MDToast(message, { ...options, type })

namespace mdtoast {
    export const INFO = 'info'
    export const ERROR = 'error'
    export const WARNING = 'warning'
    export const SUCCESS = 'success'
    /** Creates an info toast */
    export const info = typed(INFO)
    /** Creates an error toast */
    export const error = typed(ERROR)
    /** Creates a warning toast */
    export const warning = typed(WARNING)
    /** Creates a success toast */
    export const success = typed(SUCCESS)
    /**
     * Sets options applied to every toast created afterwards
     * @param options Default options; `{}` resets them
     */
    export const defaults = setDefaults
}

export default mdtoast
