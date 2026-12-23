/**
 * CommonJS declarations: `require('@dmuy/toast')` returns the `mdtoast` function itself (UMD build)
 */
type Esm = typeof import('./types/mdtoast.js', { with: { 'resolution-mode': 'import' } })

declare const mdtoast: Esm['default']

declare namespace mdtoast {
    export type MDToast = import('./types/mdtoast.js', { with: { 'resolution-mode': 'import' } }).MDToast
    export type ToastCallbacks = import('./types/mdtoast.js', { with: { 'resolution-mode': 'import' } }).ToastCallbacks
    export type ToastConfig = import('./types/mdtoast.js', { with: { 'resolution-mode': 'import' } }).ToastConfig
    export type ToastOptions = import('./types/mdtoast.js', { with: { 'resolution-mode': 'import' } }).ToastOptions
    export type ToastPosition = import('./types/mdtoast.js', { with: { 'resolution-mode': 'import' } }).ToastPosition
    export type ToastType = import('./types/mdtoast.js', { with: { 'resolution-mode': 'import' } }).ToastType
}

export = mdtoast
