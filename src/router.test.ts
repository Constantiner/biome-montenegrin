import { describe, expect, it } from 'vitest';
import { parseRoute, routeToHash, type Route } from './router';

describe('parseRoute', () => {
  it.each<[string, Route]>([
    ['', { screen: 'start' }],
    ['#/', { screen: 'start' }],
    ['#/kviz', { screen: 'quiz' }],
    ['#/rezultati', { screen: 'results' }],
    ['#/atlas', { screen: 'atlas' }],
    ['#/atlas/stepe', { screen: 'biome', biomeId: 'stepe' }],
    ['#/atlas/stepe/sajga', { screen: 'species', biomeId: 'stepe', speciesId: 'sajga' }],
    ['#/izvori', { screen: 'sources' }],
    ['#/fotografije', { screen: 'credits' }],
    ['#/nesto', { screen: 'not-found' }],
    ['#/atlas/stepe/sajga/x', { screen: 'not-found' }],
    ['#/atlas/<script>', { screen: 'not-found' }],
    ['#/upoznaj/3', { screen: 'meet', position: 3 }],
    ['#/atlas/stepe/upoznaj/12', { screen: 'biome-meet', biomeId: 'stepe', position: 12 }],
    ['#/upoznaj', { screen: 'not-found' }],
    ['#/upoznaj/0', { screen: 'not-found' }],
    ['#/upoznaj/01', { screen: 'not-found' }],
    ['#/upoznaj/x', { screen: 'not-found' }],
    ['#/upoznaj/3/4', { screen: 'not-found' }],
    ['#/atlas/stepe/sajga/3', { screen: 'not-found' }],
    ['#/atlas/stepe/upoznaj/0', { screen: 'not-found' }],
  ])('%s', (hash, route) => {
    expect(parseRoute(hash)).toEqual(route);
  });

  it('round-trips every screen through its address', () => {
    const routes: Route[] = [
      { screen: 'start' },
      { screen: 'quiz' },
      { screen: 'results' },
      { screen: 'atlas' },
      { screen: 'biome', biomeId: 'tundra' },
      { screen: 'species', biomeId: 'tundra', speciesId: 'sjeverni-jelen' },
      { screen: 'sources' },
      { screen: 'credits' },
      { screen: 'meet', position: 7 },
      { screen: 'biome-meet', biomeId: 'stepe', position: 2 },
    ];
    for (const r of routes) expect(parseRoute(routeToHash(r))).toEqual(r);
  });
});
