import { describe, expect, it } from 'vitest';
import { framingWarnings } from './framing';

describe('framingWarnings', () => {
  it('names every replaced species that records a framing, and only those', () => {
    const warnings = framingWarnings([
      { id: 'korsak', photoFrame: 4 },
      { id: 'lav' },
      { id: 'glavatica', photoFrame: 'whole' },
    ]);
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toMatch(/^korsak: photo replaced, but "photoFrame": 4/);
    expect(warnings[1]).toMatch(/^glavatica: .*"whole"/);
  });

  it('is empty when nothing framed was replaced', () => {
    expect(framingWarnings([{ id: 'lav' }])).toEqual([]);
  });
});
