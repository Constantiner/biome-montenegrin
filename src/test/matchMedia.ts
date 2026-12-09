/** A controllable stand-in for window.matchMedia('(prefers-color-scheme: dark)'). */
export function mockSystemTheme(initialDark: boolean) {
  let dark = initialDark;
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  window.matchMedia = (query: string) =>
    ({
      get matches() {
        return query.includes('dark') ? dark : false;
      },
      media: query,
      onchange: null,
      addEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.add(l),
      removeEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.delete(l),
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    }) as unknown as MediaQueryList;
  return {
    setDark(value: boolean) {
      dark = value;
      listeners.forEach((l) => l({ matches: value } as MediaQueryListEvent));
    },
  };
}
