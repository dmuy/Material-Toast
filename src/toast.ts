import { mergeOptions } from './helpers.js'
import { ANIMATION_DURATION, DEFAULTS, DISMISS_FRACTION, DRAG_SLOP, FLING_VELOCITY, MODAL_CLASS, OPEN_CLASS } from './vars.js'
import type { ToastConfig, ToastOptions } from './types.js'

let defaults: ToastOptions = {}
// the toast on screen, or waiting for the previous one to leave: one toast at a time
let active: MDToast | null = null

/**
 * Sets options applied to every toast created afterwards
 * @param options Default options; `{}` resets them
 */
export function setDefaults(options: ToastOptions): void {
    defaults = mergeOptions<ToastOptions>(options)
}

/**
 * A Material 3 snackbar
 */
export class MDToast {
    /** Message (HTML) */
    readonly message: string
    /** Resolved options */
    readonly options: ToastConfig
    /** The toast element */
    readonly toast: HTMLDivElement
    private timers: ReturnType<typeof setTimeout>[] = []
    private autoHide: ReturnType<typeof setTimeout> | undefined
    private hiding = false

    /**
     * Creates a toast; it is shown right away unless `init` is set
     * @param message Message (HTML)
     * @param options Toast options
     */
    constructor(message: string, options?: ToastOptions) {
        this.message = message
        this.options = mergeOptions<ToastConfig>(DEFAULTS, defaults, options)
        this.toast = this.build()

        if (!this.options.init) this.show()
    }

    /**
     * Shows the toast, after hiding the one on screen
     * @param callback Called after the toast is shown
     */
    show(callback?: (this: MDToast) => void): void {
        if (active === this && !this.hiding) return

        const previous = active

        active = this

        if (previous && previous !== this) previous.hide(() => { if (active === this) this.open(callback) })
        else this.open(callback)
    }

    /**
     * Hides the toast and removes it from the page
     * @param callback Called after the toast is hidden
     */
    hide(callback?: (this: MDToast) => void): void {
        const body = document.body

        if (active === this) active = null

        if (this.hiding || !this.toast.isConnected) {
            if (callback) callback.call(this)
            return
        }

        this.clearTimers()
        this.hiding = true
        this.toast.classList.add('mdt--load')
        body.classList.remove(OPEN_CLASS, MODAL_CLASS)

        this.later(() => {
            this.hiding = false
            this.toast.remove()
            this.resetDrag()

            const callbacks = this.options.callbacks

            if (callbacks && callbacks.hidden) callbacks.hidden.call(this)
            if (callback) callback.call(this)
        }, ANIMATION_DURATION)
    }

    private build(): HTMLDivElement {
        const opts = this.options,
            toast = document.createElement('div'),
            message = document.createElement('div')

        toast.className = 'mdtoast mdt--load'
        if (opts.type && opts.type !== 'default') toast.classList.add('mdt--' + opts.type)
        if (opts.dark) toast.classList.add(opts.dark === 'auto' ? 'mdt--dark-auto' : 'mdt--dark')
        toast.setAttribute('data-position', opts.position)
        // announced by screen readers without moving focus
        toast.setAttribute('role', opts.type === 'error' ? 'alert' : 'status')
        toast.setAttribute('aria-atomic', 'true')

        message.className = 'mdt-message'
        message.innerHTML = this.message
        toast.appendChild(message)

        if (opts.interaction) {
            const action = document.createElement('button')

            action.type = 'button'
            action.className = 'mdt-action'
            action.textContent = opts.actionText
            action.addEventListener('click', e => { if (opts.action) opts.action.call(this, e) })
            toast.classList.add('mdt--interactive')
            toast.appendChild(action)
        }

        if (!opts.modal) this.bindSwipe(toast)

        return toast
    }

    /** Swipe (drag sideways) to dismiss */
    private bindSwipe(toast: HTMLDivElement): void {
        let pointer: number | null = null, startX = 0, startTime = 0, dx = 0, dragging = false

        const end = (e: PointerEvent) => {
            if (e.pointerId !== pointer) return

            pointer = null
            // hidden mid-drag (by the timer of another toast): let the exit run
            if (!dragging || this.hiding) return

            const width = toast.offsetWidth,
                fling = Math.abs(dx) / Math.max(1, e.timeStamp - startTime) > FLING_VELOCITY

            // back to the stylesheet transitions for the snap back or the exit
            toast.style.transition = ''

            if (e.type === 'pointerup' && (Math.abs(dx) > width * DISMISS_FRACTION || fling)) {
                toast.style.transform = `translateX(${dx < 0 ? -width : width}px)`
                toast.style.opacity = '0'
                this.hide()
            } else {
                this.resetDrag()
                this.startAutoHide()
            }
        }

        toast.classList.add('mdt--swipeable')

        toast.addEventListener('pointerdown', e => {
            if (!e.isPrimary || e.button !== 0 || this.hiding || (e.target as Element).closest('.mdt-action')) return

            pointer = e.pointerId
            startX = e.clientX
            startTime = e.timeStamp
            dx = 0
            dragging = false
        })

        toast.addEventListener('pointermove', e => {
            if (e.pointerId !== pointer) return

            dx = e.clientX - startX

            if (!dragging) {
                // a few pixels of slack, so taps aren't drags
                if (Math.abs(dx) < DRAG_SLOP) return

                dragging = true
                startX += dx < 0 ? -DRAG_SLOP : DRAG_SLOP
                dx = e.clientX - startX
                toast.setPointerCapture?.(e.pointerId)
                toast.style.transition = 'none'
                clearTimeout(this.autoHide)
            }

            toast.style.transform = `translateX(${dx}px)`
            toast.style.opacity = String(Math.max(0, 1 - Math.abs(dx) / (toast.offsetWidth || 1)))
        })

        toast.addEventListener('pointerup', end)
        toast.addEventListener('pointercancel', end)
    }

    private resetDrag(): void {
        const style = this.toast.style

        style.transition = style.transform = style.opacity = ''
    }

    // shortcut: a cancelled drag restarts the full duration instead of the time left, fine for toasts
    private startAutoHide(): void {
        const opts = this.options,
            duration = opts.interaction ? opts.interactionTimeout : opts.duration

        if (duration) this.autoHide = this.later(() => this.hide(), duration)
    }

    private open(callback?: (this: MDToast) => void): void {
        const opts = this.options,
            body = document.body

        this.clearTimers()
        this.hiding = false
        // shown again during a swipe exit
        this.resetDrag()

        if (!this.toast.isConnected) {
            body.appendChild(this.toast)
            // apply the hidden state before removing it, so the enter transition runs
            void this.toast.offsetWidth
        }

        this.toast.classList.remove('mdt--load')
        body.classList.add(OPEN_CLASS)
        if (opts.modal) body.classList.add(MODAL_CLASS)

        this.later(() => {
            const callbacks = opts.callbacks

            if (callbacks && callbacks.shown) callbacks.shown.call(this)
            if (callback) callback.call(this)
        }, ANIMATION_DURATION)

        this.startAutoHide()
    }

    private later(fn: () => void, ms: number): ReturnType<typeof setTimeout> {
        const id = setTimeout(fn, ms)

        this.timers.push(id)

        return id
    }

    private clearTimers(): void {
        this.timers.forEach(clearTimeout)
        this.timers = []
    }
}
