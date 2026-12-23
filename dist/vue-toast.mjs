/*!Don't remove this!
 * Material-Toast v3.0.0 plugin
 * https://dmuy.github.io/Material-Toast/
 *
 * Author: Dionlee Uy
 * Email: dionleeuy@gmail.com
 */
import mdtoast from './mdtoast.mjs';

const plugin = {
  install(Vue, options) {
    if (options) mdtoast.defaults(options);
    Vue.prototype.$mdtoast = mdtoast;
  }
};

export { plugin as default };
