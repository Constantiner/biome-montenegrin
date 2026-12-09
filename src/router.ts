import { useSyncExternalStore } from 'react';

/**
 * Screens kept in the address after "#", so the same build works from a file inside
 * Electron and from any sub-path of a web server, and the back button works in the atlas.
 */
export type Route =
  | { screen: 'start' }
  | { screen: 'quiz' }
  | { screen: 'results' }
  | { screen: 'atlas' }
  | { screen: 'biome'; biomeId: string }
  | { screen: 'species'; biomeId: string; speciesId: string }
  | { screen: 'sources' }
  | { screen: 'credits' }
  | { screen: 'photo-review' }
  | { screen: 'not-found' };

const SEGMENT = /^[a-z0-9-]+$/;

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '').replace(/^\/+|\/+$/g, '');
  const parts = path === '' ? [] : path.split('/');
  if (parts.some((p) => !SEGMENT.test(p))) return { screen: 'not-found' };
  const [a, b, c, ...rest] = parts;
  if (rest.length > 0) return { screen: 'not-found' };

  if (a === undefined) return { screen: 'start' };
  if (b === undefined) {
    switch (a) {
      case 'kviz':
        return { screen: 'quiz' };
      case 'rezultati':
        return { screen: 'results' };
      case 'atlas':
        return { screen: 'atlas' };
      case 'izvori':
        return { screen: 'sources' };
      case 'fotografije':
        return { screen: 'credits' };
      case 'pregled-fotografija':
        return { screen: 'photo-review' };
    }
    return { screen: 'not-found' };
  }
  if (a === 'atlas') {
    return c === undefined
      ? { screen: 'biome', biomeId: b }
      : { screen: 'species', biomeId: b, speciesId: c };
  }
  return { screen: 'not-found' };
}

export function routeToHash(route: Route): string {
  switch (route.screen) {
    case 'start':
      return '#/';
    case 'quiz':
      return '#/kviz';
    case 'results':
      return '#/rezultati';
    case 'atlas':
      return '#/atlas';
    case 'biome':
      return `#/atlas/${route.biomeId}`;
    case 'species':
      return `#/atlas/${route.biomeId}/${route.speciesId}`;
    case 'sources':
      return '#/izvori';
    case 'credits':
      return '#/fotografije';
    case 'photo-review':
      return '#/pregled-fotografija';
    case 'not-found':
      return '#/';
  }
}

export function navigate(route: Route, { replace = false } = {}): void {
  const hash = routeToHash(route);
  if (replace) {
    window.history.replaceState(null, '', hash);
    // replaceState does not fire hashchange, so tell the subscribers ourselves.
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else if (window.location.hash !== hash) {
    window.location.hash = hash;
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getHash = () => window.location.hash;

/** The current screen, updated when the address changes. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, getHash);
  return parseRoute(hash);
}
