import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, getCurrentInstance, h, inject } from 'vue'
import plugin, { mdtoastKey, useMdToast } from './vue3-toast.js'
import vue2Plugin from './vue-toast.js'
import mdtoast from './mdtoast.js'

afterEach(() => {
    document.body.innerHTML = ''
    mdtoast.defaults({})
})

describe('Vue plugins', () => {
    it('Vue 3: adds $mdtoast, provides mdtoast and applies the plugin options', () => {
        const seen: unknown[] = []
        const root = document.createElement('div')

        document.body.appendChild(root)

        createApp(defineComponent({
            setup() {
                seen.push(getCurrentInstance()?.proxy?.$mdtoast, inject('mdtoast'), inject(mdtoastKey), useMdToast())

                return () => h('div')
            }
        })).use(plugin, { position: 'top left' }).mount(root)

        expect(seen).toEqual([mdtoast, mdtoast, mdtoast, mdtoast])
        expect(mdtoast('Hi').options.position).toBe('top left')
    })

    it('Vue 2: adds $mdtoast to the prototype', () => {
        const Vue = { prototype: {} as Record<string, unknown> }

        vue2Plugin.install(Vue, { actionText: 'Undo' })
        expect(Vue.prototype.$mdtoast).toBe(mdtoast)
        expect(mdtoast('Hi', { init: true }).options.actionText).toBe('Undo')
    })
})
