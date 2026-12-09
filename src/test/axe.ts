import axe from 'axe-core';
import { expect } from 'vitest';

/** Runs axe on a container and fails the test with a readable list of violations. */
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const results = await axe.run(container, {
    // jsdom cannot compute colours; contrast is checked separately (docs/design-notes.md).
    rules: { 'color-contrast': { enabled: false } },
  });
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  );
  expect(summary).toEqual([]);
}
