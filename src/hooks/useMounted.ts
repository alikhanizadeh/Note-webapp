'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/** Returns false during SSR & hydration render, true after mount. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
