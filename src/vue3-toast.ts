import { inject, type App, type InjectionKey } from 'vue'
import mdtoast from './mdtoast.js'
import type { ToastOptions } from './types.js'

/** Injection key of `mdtoast`; injecting the string `'mdtoast'` works too */
export const mdtoastKey: InjectionKey<typeof mdtoast> = Symbol('mdtoast')

/**
 * Returns `mdtoast` in `setup()`
 */
export function useMdToast(): typeof mdtoast {
    return inject(mdtoastKey, mdtoast)
}

/**
 * Vue 3 plugin: adds `this.$mdtoast` and provides `mdtoast`; its options become the toast defaults
 */
const plugin = {
    install(app: App, options?: ToastOptions): void {
        if (options) mdtoast.defaults(options)

        app.config.globalProperties.$mdtoast = mdtoast
        app.provide(mdtoastKey, mdtoast)
        app.provide('mdtoast', mdtoast)
    }
}

declare module 'vue' {
    interface ComponentCustomProperties {
        $mdtoast: typeof mdtoast
    }
}

export default plugin
