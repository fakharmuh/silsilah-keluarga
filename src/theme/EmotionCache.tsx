'use client';

import * as React from 'react';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { useServerInsertedHTML } from 'next/navigation';

declare global {
    var __emotionCache: ReturnType<typeof createCache> | undefined;
}

function getEmotionCache() {
    if (typeof window === 'undefined') {
        const cache = createCache({ key: 'css', prepend: true });
        cache.compat = true;
        return cache;
    } else {
        if (!globalThis.__emotionCache) {
            globalThis.__emotionCache = createCache({ key: 'css', prepend: true });
        }
        return globalThis.__emotionCache;
    }
}

export default function MuiEmotionCacheProvider({ children }: { children: React.ReactNode }) {
    const [registry] = React.useState(() => {
        const cache = getEmotionCache();
        let inserted: string[] = [];
        const prevInsert = cache.insert;

        cache.insert = (...args) => {
            const serialized = args[1];
            if (cache.inserted[serialized.name] === undefined) {
                inserted.push(serialized.name);
            }
            return prevInsert(...args);
        };

        const flush = () => {
            const prevInserted = inserted;
            inserted = [];
            return (
                <style
                    data-emotion={`${cache.key} ${prevInserted.join(' ')}`}
                    dangerouslySetInnerHTML={{
                        __html: Object.values(cache.inserted).join(''),
                    }}
                />
            );
        };
        return { cache, flush };
    });

    useServerInsertedHTML(() => registry.flush());

    return (
        <CacheProvider value={registry.cache}>{children}</CacheProvider>
    );
}
