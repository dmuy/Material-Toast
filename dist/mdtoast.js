/*!Don't remove this!
 * Material-Toast v3.0.0 plugin
 * https://dmuy.github.io/Material-Toast/
 *
 * Author: Dionlee Uy
 * Email: dionleeuy@gmail.com
 */
(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
    typeof define === 'function' && define.amd ? define(factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.mdtoast = factory());
})(this, (function () { 'use strict';

    function isPlainObject(value) {
      return Object.prototype.toString.call(value) === "[object Object]";
    }
    function mergeOptions(...sources) {
      const result = {};
      sources.forEach((source) => {
        if (!source) return;
        Object.keys(source).forEach((key) => {
          const value = source[key];
          if (value === void 0) return;
          result[key] = isPlainObject(value) ? mergeOptions(isPlainObject(result[key]) ? result[key] : {}, value) : value;
        });
      });
      return result;
    }

    const DEFAULTS = Object.freeze({
      init: false,
      duration: 5e3,
      type: "default",
      position: "bottom left",
      modal: false,
      interaction: false,
      interactionTimeout: null,
      actionText: "OK",
      action() {
        this.hide();
      },
      dark: false,
      callbacks: null
    });
    const OPEN_CLASS = "mdtoast--open";
    const MODAL_CLASS = "mdtoast--modal";
    const ANIMATION_DURATION = 250;
    const DRAG_SLOP = 8;
    const DISMISS_FRACTION = 0.35;
    const FLING_VELOCITY = 0.5;

    let defaults = {};
    let active = null;
    function setDefaults(options) {
      defaults = mergeOptions(options);
    }
    class MDToast {
      /**
       * Creates a toast; it is shown right away unless `init` is set
       * @param message Message (HTML)
       * @param options Toast options
       */
      constructor(message, options) {
        this.timers = [];
        this.hiding = false;
        this.message = message;
        this.options = mergeOptions(DEFAULTS, defaults, options);
        this.toast = this.build();
        if (!this.options.init) this.show();
      }
      /**
       * Shows the toast, after hiding the one on screen
       * @param callback Called after the toast is shown
       */
      show(callback) {
        if (active === this && !this.hiding) return;
        const previous = active;
        active = this;
        if (previous && previous !== this) previous.hide(() => {
          if (active === this) this.open(callback);
        });
        else this.open(callback);
      }
      /**
       * Hides the toast and removes it from the page
       * @param callback Called after the toast is hidden
       */
      hide(callback) {
        const body = document.body;
        if (active === this) active = null;
        if (this.hiding || !this.toast.isConnected) {
          if (callback) callback.call(this);
          return;
        }
        this.clearTimers();
        this.hiding = true;
        this.toast.classList.add("mdt--load");
        body.classList.remove(OPEN_CLASS, MODAL_CLASS);
        this.later(() => {
          this.hiding = false;
          this.toast.remove();
          this.resetDrag();
          const callbacks = this.options.callbacks;
          if (callbacks && callbacks.hidden) callbacks.hidden.call(this);
          if (callback) callback.call(this);
        }, ANIMATION_DURATION);
      }
      build() {
        const opts = this.options, toast = document.createElement("div"), message = document.createElement("div");
        toast.className = "mdtoast mdt--load";
        if (opts.type && opts.type !== "default") toast.classList.add("mdt--" + opts.type);
        if (opts.dark) toast.classList.add(opts.dark === "auto" ? "mdt--dark-auto" : "mdt--dark");
        toast.setAttribute("data-position", opts.position);
        toast.setAttribute("role", opts.type === "error" ? "alert" : "status");
        toast.setAttribute("aria-atomic", "true");
        message.className = "mdt-message";
        message.innerHTML = this.message;
        toast.appendChild(message);
        if (opts.interaction) {
          const action = document.createElement("button");
          action.type = "button";
          action.className = "mdt-action";
          action.textContent = opts.actionText;
          action.addEventListener("click", (e) => {
            if (opts.action) opts.action.call(this, e);
          });
          toast.classList.add("mdt--interactive");
          toast.appendChild(action);
        }
        if (!opts.modal) this.bindSwipe(toast);
        return toast;
      }
      /** Swipe (drag sideways) to dismiss */
      bindSwipe(toast) {
        let pointer = null, startX = 0, startTime = 0, dx = 0, dragging = false;
        const end = (e) => {
          if (e.pointerId !== pointer) return;
          pointer = null;
          if (!dragging || this.hiding) return;
          const width = toast.offsetWidth, fling = Math.abs(dx) / Math.max(1, e.timeStamp - startTime) > FLING_VELOCITY;
          toast.style.transition = "";
          if (e.type === "pointerup" && (Math.abs(dx) > width * DISMISS_FRACTION || fling)) {
            toast.style.transform = `translateX(${dx < 0 ? -width : width}px)`;
            toast.style.opacity = "0";
            this.hide();
          } else {
            this.resetDrag();
            this.startAutoHide();
          }
        };
        toast.classList.add("mdt--swipeable");
        toast.addEventListener("pointerdown", (e) => {
          if (!e.isPrimary || e.button !== 0 || this.hiding || e.target.closest(".mdt-action")) return;
          pointer = e.pointerId;
          startX = e.clientX;
          startTime = e.timeStamp;
          dx = 0;
          dragging = false;
        });
        toast.addEventListener("pointermove", (e) => {
          var _a;
          if (e.pointerId !== pointer) return;
          dx = e.clientX - startX;
          if (!dragging) {
            if (Math.abs(dx) < DRAG_SLOP) return;
            dragging = true;
            startX += dx < 0 ? -DRAG_SLOP : DRAG_SLOP;
            dx = e.clientX - startX;
            (_a = toast.setPointerCapture) == null ? void 0 : _a.call(toast, e.pointerId);
            toast.style.transition = "none";
            clearTimeout(this.autoHide);
          }
          toast.style.transform = `translateX(${dx}px)`;
          toast.style.opacity = String(Math.max(0, 1 - Math.abs(dx) / (toast.offsetWidth || 1)));
        });
        toast.addEventListener("pointerup", end);
        toast.addEventListener("pointercancel", end);
      }
      resetDrag() {
        const style = this.toast.style;
        style.transition = style.transform = style.opacity = "";
      }
      // shortcut: a cancelled drag restarts the full duration instead of the time left, fine for toasts
      startAutoHide() {
        const opts = this.options, duration = opts.interaction ? opts.interactionTimeout : opts.duration;
        if (duration) this.autoHide = this.later(() => this.hide(), duration);
      }
      open(callback) {
        const opts = this.options, body = document.body;
        this.clearTimers();
        this.hiding = false;
        this.resetDrag();
        if (!this.toast.isConnected) {
          body.appendChild(this.toast);
          void this.toast.offsetWidth;
        }
        this.toast.classList.remove("mdt--load");
        body.classList.add(OPEN_CLASS);
        if (opts.modal) body.classList.add(MODAL_CLASS);
        this.later(() => {
          const callbacks = opts.callbacks;
          if (callbacks && callbacks.shown) callbacks.shown.call(this);
          if (callback) callback.call(this);
        }, ANIMATION_DURATION);
        this.startAutoHide();
      }
      later(fn, ms) {
        const id = setTimeout(fn, ms);
        this.timers.push(id);
        return id;
      }
      clearTimers() {
        this.timers.forEach(clearTimeout);
        this.timers = [];
      }
    }

    var __defProp = Object.defineProperty;
    var __defProps = Object.defineProperties;
    var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
    var __getOwnPropSymbols = Object.getOwnPropertySymbols;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __propIsEnum = Object.prototype.propertyIsEnumerable;
    var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
    var __spreadValues = (a, b) => {
      for (var prop in b || (b = {}))
        if (__hasOwnProp.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      if (__getOwnPropSymbols)
        for (var prop of __getOwnPropSymbols(b)) {
          if (__propIsEnum.call(b, prop))
            __defNormalProp(a, prop, b[prop]);
        }
      return a;
    };
    var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
    function mdtoast(message, options) {
      return new MDToast(message, options);
    }
    const typed = (type) => (message, options) => new MDToast(message, __spreadProps(__spreadValues({}, options), { type }));
    ((mdtoast2) => {
      mdtoast2.INFO = "info";
      mdtoast2.ERROR = "error";
      mdtoast2.WARNING = "warning";
      mdtoast2.SUCCESS = "success";
      mdtoast2.info = typed(mdtoast2.INFO);
      mdtoast2.error = typed(mdtoast2.ERROR);
      mdtoast2.warning = typed(mdtoast2.WARNING);
      mdtoast2.success = typed(mdtoast2.SUCCESS);
      mdtoast2.defaults = setDefaults;
    })(mdtoast || (mdtoast = {}));
    var mdtoast$1 = mdtoast;

    return mdtoast$1;

}));
