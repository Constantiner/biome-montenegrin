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
  /** "Upoznaj životinje" for the biomes chosen on the start screen; position from 1. */
  | { screen: 'meet'; position: number }
  /** "Upoznaj životinje" for one biome, opened from its atlas page. */
  | { screen: 'biome-meet'; biomeId: string; position: number }
  | { screen: 'sources' }
  | { screen: 'credits' }
  | { screen: 'photo-review' }
  | { screen: 'not-found' };

const SEGMENT = /^[a-z0-9-]+$/;
const POSITION = /^[1-9][0-9]{0,3}$/;

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '').replace(/^\/+|\/+$/g, '');
  const parts = path === '' ? [] : path.split('/');
  if (parts.some((p) => !SEGMENT.test(p))) return { screen: 'not-found' };
  const [a, b, c, d, ...rest] = parts;
  if (rest.length > 0) return { screen: 'not-found' };
  if (d !== undefined) {
    return a === 'atlas' && b !== undefined && c === 'upoznaj' && POSITION.test(d)
      ? { screen: 'biome-meet', biomeId: b, position: Number(d) }
      : { screen: 'not-found' };
  }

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
  if (a === 'upoznaj') {
    return c === undefined && POSITION.test(b)
      ? { screen: 'meet', position: Number(b) }
      : { screen: 'not-found' };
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
    case 'meet':
      return `#/upoznaj/${route.position}`;
    case 'biome-meet':
      return `#/atlas/${route.biomeId}/upoznaj/${route.position}`;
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
