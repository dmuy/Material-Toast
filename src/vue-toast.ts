import mdtoast from './mdtoast.js'
import type { ToastOptions } from './types.js'

/** The parts of the Vue 2 constructor the plugin uses */
export interface Vue2Constructor {
    prototype: object
}

/**
 * Vue 2 plugin: adds `this.$mdtoast`; its options become the toast defaults
 */
const plugin = {
    install(Vue: Vue2Constructor, options?: ToastOptions): void {
        if (options) mdtoast.defaults(options)

        ;(Vue.prototype as { $mdtoast: typeof mdtoast }).$mdtoast = mdtoast
    }
}

export default plugin
