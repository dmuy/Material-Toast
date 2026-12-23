# Material-Toast
[![vanilla js](https://img.shields.io/npm/dt/@dmuy/toast?style=flat-square)](https://www.npmjs.com/package/@dmuy/toast)

<a href='https://ko-fi.com/dionleeuy' target='_blank'><img height='36' style='border:0px;height:36px;' src='https://cdn.ko-fi.com/cdn/kofi1.png?v=3' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>

A Material Design 3 toast (snackbar) for alert messages, with an optional action button. Written in TypeScript, with typings included.

**[DEMO](https://dmuy.github.io/Material-Toast/)**

Larger screen layout:

<img width="640" alt="Toast with an Undo action at the bottom left of a large screen" src="screenshots/large.png">

Smaller screen layout:

<img width="260" alt="Toast with an Undo action across the bottom of a small screen" src="screenshots/small.png">

Types, in light and dark mode:

<img width="640" alt="Default, info, warning, success and error toasts in light and dark mode" src="screenshots/types.png">


## Installation
### NPM
Install via npm:
```
npm i @dmuy/toast
```

Include in your app
```javascript
import '@dmuy/toast/dist/mdtoast.css'
import mdtoast from '@dmuy/toast'
```

### CDN
Use the following if you don't want to host the `js` and `css` files:
#### [UNPKG](https://unpkg.com/)
```
https://unpkg.com/@dmuy/toast@{version}/dist/mdtoast.css
https://unpkg.com/@dmuy/toast@{version}/dist/mdtoast.js
```
#### [jsDelivr](https://www.jsdelivr.com/features#gh)
```
https://cdn.jsdelivr.net/gh/dmuy/Material-Toast@{version}/dist/mdtoast.css
https://cdn.jsdelivr.net/gh/dmuy/Material-Toast@{version}/dist/mdtoast.js
```
For production, use the minified version by adding `.min` to the file name (i.e. `mdtoast.min.js`)

***Note: Replace `{version}` with the version you want to use.***

### Local Copy
Copy `mdtoast.css` and `mdtoast.js` (or the minified versions `*.min.js` and `*.min.css`) in the `dist` folder and include in your app:
```html
<link rel="stylesheet" type="text/css" href="{path-to}/mdtoast.css">
<script type="text/javascript" src="{path-to}/mdtoast.js"></script>
```
***Note: Replace `{path-to}` with the absolute or relative path to where you copied the css and js files.***

## Options
You can add options when calling `mdtoast()` to fit your needs. Below are the options you can use:

| Option      | Defaut       | Description  |
| ----------- |--------------|--------------|
| init        | `false`      | Determines if toast is initialize-only (meaning toast will not show unless `show()` is called |
| duration    | `5000`       | Determines the toast display duration (in milliseconds). `0`, `false` or `null` keeps the toast until `hide()` is called. |
| type        | `default`    | Determines the type of toast to display. Other types in `mdtoast`: `INFO`, `WARNING`, `SUCCESS`, `ERROR`. <br> Or you can just type these string values: `info`, `warning`, `success`, `error`. |
| position    | `bottom left` | Determines the position of the toast on the screen. <br>Acceptable values: `top left`, `top center`, `top right`, `bottom left`, `bottom center`, `bottom right`.
| modal       | `false`      | Determines if toast is modal (pointer events on other elements will be disabled). Modal toasts cannot be swiped away. |
| interaction | `false`      | Determines if toast requires user interaction to dismiss or has some sort of user interaction button to click. |
| interactionTimeout | `null` | Determines the toast duration (timeout to dismiss) if `interaction` is set to `true`. This overrides the `duration` option if `interaction` is set to `true`. |
| actionText  | `OK`         | The action text to display for user interaction (e.g. `UNDO` -> showing toast after archiving items and giving the user an option to undo archiving.) |
| action      | `hide()`     | This will be the function to be called when the user clicks the action text. `this` is the toast and the argument is the click event. The default calls the toast's `hide()` method. |
| dark        | `false`      | Dark mode: the toast uses the Material 3 dark palette (a light snackbar). `'auto'` follows the system color scheme. |
| callbacks   | `null`       | You can place the callbacks `hidden()` and `shown()` in this option if you have some things to do after the toast is shown or hidden. |

The message is HTML; escape any user-provided text you put in it.

Only one toast is shown at a time: showing a toast hides the one on screen first.

A toast that is not `modal` can be swiped (dragged sideways) to dismiss it; a short drag snaps back and restarts the display duration.

### Defaults
`mdtoast.defaults()` sets options for every toast created afterwards; `mdtoast.defaults({})` resets them.
```javascript
mdtoast.defaults({ position: 'top center', dark: 'auto' })
```

### Styling
Colors and sizes are CSS custom properties on `.mdtoast`:
```css
.mdtoast {
  --mdt-container: #322f35;     /* background */
  --mdt-on-container: #f5eff7;  /* text */
  --mdt-action: #d0bcff;        /* action button */
  --mdt-radius: 4px;
  --mdt-offset: 24px;           /* distance from the screen edges */
}
```

## Usage
Call `mdtoast()`:
```javascript
// Initializes and shows default toast or with the 'new' keyword - i.e new mdtoast(...)
mdtoast('This is a toast message.');
```

### Using configurations
Below is an example of storing your toast in a variable for future reuse:
```javascript
// Initializes default toast with duration of 10 seconds (this will not show the toast since init is set to true)
var myToast = mdtoast('This is a toast message.', { duration: 10000, init: true }); 

// Displays the toast
myToast.show();
```

Different types of toast:
```javascript
// Initializes different toasts with duration of 10 seconds
// Info
mdtoast('This is an info toast.', { duration: 10000, type: mdtoast.INFO });      // or type: 'info'
mdtoast.info('This is an info toast.', { duration: 10000 });

// Error
mdtoast('This is an error toast.', { duration: 10000, type: mdtoast.ERROR });    // or type: 'error'
mdtoast.error('This is an error toast.', { duration: 10000 });

// Warning
mdtoast('This is a warning toast.', { duration: 10000, type: mdtoast.WARNING }); // or type: 'warning'
mdtoast.warning('This is a warning toast.', { duration: 10000 });

// Success
mdtoast('This is a success toast.', { duration: 10000, type: mdtoast.SUCCESS }); // or type: 'success'
mdtoast.success('This is a success toast.', { duration: 10000 });
```

Specifying toast action:
```javascript
// Initializes a toast with action (this toast will not dismiss unless 'interactionTimeout' is specified)
mdtoast('Message archived.', {
  type: 'success', 
  interaction: true, actionText: 'UNDO', 
  action: function(){
    //TODO: Undo codes here...
    this.hide(); // this is the toast instance
  }
});
```

### Vue 2
In your `app.js`
```javascript
import Vue from 'vue'
import vueToast from '@dmuy/toast/vue-toast'

Vue.use(vueToast)
```

### Vue 3
In your `app.js`
```javascript
import { createApp } from 'vue'
import vueToast from '@dmuy/toast/vue3-toast'

const app = createApp({
  /* root component options */
})

app.use(vueToast)
```

The Vue 2 and Vue 3 plugins take options, which become the toast defaults: `app.use(vueToast, { position: 'top center' })`.

### TypeScript
Types are included:
```typescript
import mdtoast, { type MDToast, type ToastOptions } from '@dmuy/toast'

const options: ToastOptions = { interaction: true, actionText: 'Undo' }
const toast: MDToast = mdtoast('Message archived', options)
```

### Nuxt
In the `plugins` folder, create `mdtoast.js` and paste the script above.

In `nuxt.config.js`
```javascript
export default {
  plugins: [
    '@/plugins/mdtoast.js'
  ]
}
```

### Usage (Nuxt, Vue 2, Vue 3 Options API)
In your components or pages, you can access the `mdtoast()` as `this.$mdtoast()`
```javascript
// script
export default {
  mounted() {
    // default
    this.$mdtoast('This is a toast message!')
    // with options
    this.$mdtoast('Message archived', { type: 'success' })
  }
}
```

### Usage (Vue 3 Composition API)
In your `<script setup>`
```javascript
import { inject } from 'vue'

const mdtoast = inject('mdtoast')
// or, typed:
// import { useMdToast } from '@dmuy/toast/vue3-toast'
// const mdtoast = useMdToast()

// then use like
function toast(message) {
  mdtoast('This is a toast message!')
}
```

### Remember
Comment or remove the line shown below in the css file if you already have a link to the Roboto font.
```css
@import url('https://fonts.googleapis.com/css?family=Roboto:400,500&display=swap');
```

## Upgrading from v2
* The toast follows Material 3: inverse surface colors, 4px corners, 14px text, a pill-shaped text button with hover, focus and press states, and margins on small screens instead of a full-width bar. The type colors are the Material 3 container colors of blue, red, amber and green (light tones, and dark ones in dark mode). Custom CSS written for v2 may need updating; colors are now the `--mdt-*` properties above.
* The action is a `<button>` instead of a `<span>`, so Space activates it too. The toast itself is no longer focusable.
* The toast has `role="status"` (`role="alert"` for error toasts), so screen readers announce it.
* `show()` works again after `hide()` on a toast created without `init`; v2 showed nothing. Calling `hide()` twice no longer throws.
* A toast hidden and shown again is no longer hidden early by its old timer, and showing several toasts in a row no longer leaves more than one on screen.
* The action callback receives the click event.
* The plugin options of the Vue 2 and Vue 3 plugins are applied as defaults (v2 ignored them). Vue 3 adds `useMdToast()`.
* New option: `dark`.
* Toasts that are not `modal` can be swiped sideways to dismiss them.
* The toast element no longer has the `mdtoast` property pointing to its instance, and the instance no longer has `timeout`, `animateTime` and `docFrag`.
* Animations are reduced to a fade when the system asks for reduced motion.
* Internet Explorer is no longer supported.

## Development
```sh
npm install
npm run typecheck
npm test
npm run build   # JS, type definitions and CSS
```
