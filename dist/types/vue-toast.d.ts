import type { ToastOptions } from './types.js';
/** The parts of the Vue 2 constructor the plugin uses */
export interface Vue2Constructor {
    prototype: object;
}
/**
 * Vue 2 plugin: adds `this.$mdtoast`; its options become the toast defaults
 */
declare const plugin: {
    install(Vue: Vue2Constructor, options?: ToastOptions): void;
};
export default plugin;
