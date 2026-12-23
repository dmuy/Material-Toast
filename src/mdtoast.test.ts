import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdtoast, { MDToast } from './mdtoast.js'
import { ANIMATION_DURATION } from './vars.js'

const toasts = () => Array.from(document.querySelectorAll<HTMLElement>('.mdtoast'))
const action = (t: MDToast) => t.toast.querySelector<HTMLButtonElement>('.mdt-action')

beforeEach(() => {
    vi.useFakeTimers()
})

afterEach(() => {
    vi.runAllTimers()
    vi.useRealTimers()
    document.body.innerHTML = ''
    document.body.className = ''
    mdtoast.defaults({})
})

describe('mdtoast()', () => {
    it('shows a toast and hides it after the duration', () => {
        const shown = vi.fn(), hidden = vi.fn()
        const t = mdtoast('Hello <b>world</b>', { duration: 1000, callbacks: { shown, hidden } })

        expect(t).toBeInstanceOf(MDToast)
        expect(toasts()).toEqual([t.toast])
        expect(t.toast.querySelector('.mdt-message b')?.textContent).toBe('world')
        expect(t.toast.classList.contains('mdt--load')).toBe(false)
        expect(t.toast.getAttribute('role')).toBe('status')
        expect(document.body.classList.contains('mdtoast--open')).toBe(true)

        vi.advanceTimersByTime(ANIMATION_DURATION)
        expect(shown).toHaveBeenCalledOnce()

        vi.advanceTimersByTime(1000)
        expect(t.toast.classList.contains('mdt--load')).toBe(true)
        vi.advanceTimersByTime(ANIMATION_DURATION)
        expect(toasts()).toEqual([])
        expect(hidden).toHaveBeenCalledOnce()
        expect(document.body.classList.contains('mdtoast--open')).toBe(false)
    })

    it('keeps the toast when duration is false', () => {
        mdtoast('Stay', { duration: false })
        vi.advanceTimersByTime(60000)
        expect(toasts()).toHaveLength(1)
    })

    it('waits for show() when init is set', () => {
        const t = mdtoast('Later', { init: true })

        expect(toasts()).toEqual([])
        t.show()
        expect(toasts()).toEqual([t.toast])
    })

    it('shows one toast at a time', () => {
        const a = mdtoast('A'), b = mdtoast('B'), c = mdtoast('C')

        expect(a.toast.classList.contains('mdt--load')).toBe(true)
        vi.advanceTimersByTime(ANIMATION_DURATION)
        // b was replaced by c before it got on screen
        expect(toasts()).toEqual([c.toast])
        expect(b.toast.isConnected).toBe(false)
    })

    it('shows again after hide(), and hide() twice is harmless', () => {
        const hidden = vi.fn()
        const t = mdtoast('Again', { duration: 0, callbacks: { hidden } })

        t.hide()
        t.hide()
        vi.advanceTimersByTime(ANIMATION_DURATION)
        expect(hidden).toHaveBeenCalledOnce()
        expect(toasts()).toEqual([])

        t.show()
        expect(toasts()).toEqual([t.toast])
        expect(t.toast.classList.contains('mdt--load')).toBe(false)
    })

    it('stays when show() is called while hiding', () => {
        const t = mdtoast('Back', { duration: 0 })

        t.hide()
        t.show()
        vi.advanceTimersByTime(ANIMATION_DURATION * 2)
        expect(toasts()).toEqual([t.toast])
    })

    it('does not hide a reshown toast with the old timer', () => {
        const t = mdtoast('Timer', { duration: 1000 })

        vi.advanceTimersByTime(900)
        t.hide()
        t.show()
        vi.advanceTimersByTime(500)
        expect(t.toast.classList.contains('mdt--load')).toBe(false)
    })

    it('runs the action from a button, hiding by default', () => {
        const t = mdtoast('Archived', { interaction: true, actionText: 'Undo' })
        const button = action(t)

        expect(button?.tagName).toBe('BUTTON')
        expect(button?.textContent).toBe('Undo')
        vi.advanceTimersByTime(60000)
        expect(t.toast.isConnected).toBe(true)

        button?.click()
        vi.advanceTimersByTime(ANIMATION_DURATION)
        expect(t.toast.isConnected).toBe(false)
    })

    it('passes the toast and click event to a custom action', () => {
        const spy = vi.fn(function (this: MDToast, e: MouseEvent) { return [this, e.type] })
        const t = mdtoast('Act', { interaction: true, action: spy })

        action(t)?.click()
        expect(spy.mock.results[0].value).toEqual([t, 'click'])
        expect(t.toast.isConnected).toBe(true)
    })

    it('uses interactionTimeout for toasts with an action', () => {
        const t = mdtoast('Act', { interaction: true, interactionTimeout: 2000, duration: 100 })

        vi.advanceTimersByTime(1000)
        expect(t.toast.classList.contains('mdt--load')).toBe(false)
        vi.advanceTimersByTime(1000)
        expect(t.toast.classList.contains('mdt--load')).toBe(true)
    })

    it('sets the type, position, dark mode and modal', () => {
        const t = mdtoast.error('Oops', { position: 'top center', dark: 'auto', modal: true })

        expect(t.options.type).toBe(mdtoast.ERROR)
        expect(t.toast.className).toContain('mdt--error')
        expect(t.toast.className).toContain('mdt--dark-auto')
        expect(t.toast.getAttribute('role')).toBe('alert')
        expect(t.toast.dataset.position).toBe('top center')
        expect(document.body.classList.contains('mdtoast--modal')).toBe(true)

        expect(mdtoast.success('Yay', { dark: true }).toast.className).toContain('mdt--success mdt--dark')
    })

    describe('swipe to dismiss', () => {
        function drag(t: MDToast, dx: number, opts: { target?: Element, ms?: number, end?: string } = {}) {
            const target = opts.target || t.toast.querySelector('.mdt-message')!
            const fire = (type: string, x: number, timeStamp: number) => {
                const e = new PointerEvent(type, { bubbles: true, clientX: x, pointerId: 1, isPrimary: true, button: 0 })

                Object.defineProperty(e, 'timeStamp', { value: timeStamp })
                target.dispatchEvent(e)
            }

            Object.defineProperty(t.toast, 'offsetWidth', { value: 300, configurable: true })
            fire('pointerdown', 100, 0)
            fire('pointermove', 100 + dx / 2, (opts.ms ?? 1000) / 2)
            fire('pointermove', 100 + dx, opts.ms ?? 1000)
            fire(opts.end || 'pointerup', 100 + dx, opts.ms ?? 1000)
        }

        it('dismisses a toast dragged far enough', () => {
            const hidden = vi.fn()
            const t = mdtoast('Swipe me', { duration: 0, callbacks: { hidden } })

            drag(t, -150)
            expect(t.toast.style.transform).toBe('translateX(-300px)')
            vi.advanceTimersByTime(ANIMATION_DURATION)
            expect(t.toast.isConnected).toBe(false)
            expect(hidden).toHaveBeenCalledOnce()
            expect(t.toast.style.transform).toBe('')
        })

        it('dismisses on a quick fling', () => {
            const t = mdtoast('Fling', { duration: 0 })

            drag(t, 60, { ms: 50 })
            vi.advanceTimersByTime(ANIMATION_DURATION)
            expect(t.toast.isConnected).toBe(false)
        })

        it('snaps back from a short drag and keeps auto-hiding', () => {
            const t = mdtoast('Stay', { duration: 1000 })

            vi.advanceTimersByTime(900)
            drag(t, 50)
            expect(t.toast.style.transform).toBe('')
            vi.advanceTimersByTime(500)
            // the timer restarted when the drag ended
            expect(t.toast.classList.contains('mdt--load')).toBe(false)
            vi.advanceTimersByTime(500)
            expect(t.toast.classList.contains('mdt--load')).toBe(true)
        })

        it('snaps back when the drag is cancelled', () => {
            const t = mdtoast('Cancel', { duration: 0 })

            drag(t, -200, { end: 'pointercancel' })
            vi.advanceTimersByTime(ANIMATION_DURATION)
            expect(t.toast.isConnected).toBe(true)
            expect(t.toast.style.transform).toBe('')
        })

        it('ignores drags on the action button and on modal toasts', () => {
            const t = mdtoast('Act', { duration: 0, interaction: true })

            drag(t, -200, { target: action(t)! })
            vi.advanceTimersByTime(ANIMATION_DURATION)
            expect(t.toast.style.transform).toBe('')
            expect(t.toast.classList.contains('mdt--load')).toBe(false)

            const m = mdtoast('Modal', { duration: 0, modal: true })

            vi.advanceTimersByTime(ANIMATION_DURATION)
            drag(m, -200)
            vi.advanceTimersByTime(ANIMATION_DURATION)
            expect(m.toast.isConnected).toBe(true)
            expect(m.toast.classList.contains('mdt--swipeable')).toBe(false)
        })
    })

    it('applies defaults to later toasts, and {} resets them', () => {
        mdtoast.defaults({ position: 'top right', callbacks: { hidden() {} } })

        const t = mdtoast('A', { callbacks: { shown() {} } })

        expect(t.options.position).toBe('top right')
        expect(Object.keys(t.options.callbacks || {})).toEqual(['hidden', 'shown'])

        mdtoast.defaults({})
        expect(mdtoast('B').options.position).toBe('bottom left')
    })
})
