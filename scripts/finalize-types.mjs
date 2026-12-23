// Marks the emitted declarations as ES modules and adds the CommonJS declaration for the UMD build
import { copyFileSync, rmSync, writeFileSync } from 'node:fs'

writeFileSync('dist/types/package.json', JSON.stringify({ type: 'module' }, null, 4) + '\n')
copyFileSync('scripts/mdtoast.d.cts', 'dist/mdtoast.d.cts')
// the UMD entry only re-exports the default export; its declaration isn't part of the public API
rmSync('dist/types/umd.d.ts', { force: true })
