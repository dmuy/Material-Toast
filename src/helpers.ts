/** Plain object check (not arrays, elements, dates…) */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
    return Object.prototype.toString.call(value) === '[object Object]'
}

/**
 * Merges option objects into a new object; nested plain objects (`callbacks`) are merged too
 * and `undefined` values are skipped
 * @param sources Option objects, later ones win
 */
export function mergeOptions<T extends object>(...sources: (Partial<T> | null | undefined)[]): T {
    const result: Record<string, unknown> = {}

    sources.forEach(source => {
        if (!source) return

        Object.keys(source).forEach(key => {
            const value = (source as Record<string, unknown>)[key]

            if (value === undefined) return

            result[key] = isPlainObject(value)
                ? mergeOptions(isPlainObject(result[key]) ? result[key] as object : {}, value)
                : value
        })
    })

    return result as T
}
