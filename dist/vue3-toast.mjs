/*!Don't remove this!
 * Material-Toast v3.0.0 plugin
 * https://dmuy.github.io/Material-Toast/
 *
 * Author: Dionlee Uy
 * Email: dionleeuy@gmail.com
 */
import { inject } from 'vue';
import mdtoast from './mdtoast.mjs';

const mdtoastKey = /* @__PURE__ */ Symbol("mdtoast");
function useMdToast() {
  return inject(mdtoastKey, mdtoast);
}
const plugin = {
  install(app, options) {
    if (options) mdtoast.defaults(options);
    app.config.globalProperties.$mdtoast = mdtoast;
    app.provide(mdtoastKey, mdtoast);
    app.provide("mdtoast", mdtoast);
  }
};

export { plugin as default, mdtoastKey, useMdToast };
