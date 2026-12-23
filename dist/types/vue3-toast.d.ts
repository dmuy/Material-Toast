import { type App, type InjectionKey } from 'vue';
import mdtoast from './mdtoast.js';
import type { ToastOptions } from './types.js';
/** Injection key of `mdtoast`; injecting the string `'mdtoast'` works too */
export declare const mdtoastKey: InjectionKey<typeof mdtoast>;
/**
 * Returns `mdtoast` in `setup()`
 */
export declare function useMdToast(): typeof mdtoast;
/**
 * Vue 3 plugin: adds `this.$mdtoast` and provides `mdtoast`; its options become the toast defaults
 */
declare const plugin: {
    install(app: App, options?: ToastOptions): void;
};
declare module 'vue' {
    interface ComponentCustomProperties {
        $mdtoast: typeof mdtoast;
    }
}
export default plugin;
