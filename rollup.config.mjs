import esbuild from 'rollup-plugin-esbuild'
import terser from '@rollup/plugin-terser'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', { encoding: 'utf8' }))
const libName = 'mdtoast'
const banner = `/*!Don't remove this!\n * Material-Toast v${pkg.version} plugin\n * ${pkg.homepage}\n *\n * Author: ${pkg.author.name}\n * Email: ${pkg.author.email}\n */`

// esbuild only transpiles; type checking and declarations are done by `tsc`
const ts = () => esbuild({ target: 'es2017', tsconfig: './tsconfig.json' })

export default [
    // UMD build for <script> tags and CommonJS `require()`
    {
        input: 'src/umd.ts',
        output: [
            { file: `dist/${libName}.js`, format: 'umd', name: libName, exports: 'default', banner },
            { file: `dist/${libName}.min.js`, format: 'umd', name: libName, exports: 'default', banner, plugins: [terser()] }
        ],
        plugins: [ts()]
    },
    // ES module builds; the Vue wrappers share the core module instead of bundling their own copy
    {
        input: {
            [libName]: `src/${libName}.ts`,
            'vue-toast': 'src/vue-toast.ts',
            'vue3-toast': 'src/vue3-toast.ts'
        },
        external: ['vue'],
        output: {
            dir: 'dist',
            format: 'es',
            entryFileNames: '[name].mjs',
            chunkFileNames: 'chunks/[name].mjs',
            banner
        },
        plugins: [ts()]
    }
]
