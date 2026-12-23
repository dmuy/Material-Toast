/** Plain object check (not arrays, elements, dates…) */
export declare function isPlainObject(value: unknown): value is Record<string, unknown>;
/**
 * Merges option objects into a new object; nested plain objects (`callbacks`) are merged too
 * and `undefined` values are skipped
 * @param sources Option objects, later ones win
 */
export declare function mergeOptions<T extends object>(...sources: (Partial<T> | null | undefined)[]): T;
