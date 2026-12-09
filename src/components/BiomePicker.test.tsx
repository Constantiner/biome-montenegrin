import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { catalog } from '../content/catalog';
import type { BiomeId } from '../content/types';
import { expectNoAxeViolations } from '../test/axe';
import { BiomePicker, biomeForKey, type PickerAnswer } from './BiomePicker';

const noop = () => {};

describe('BiomePicker, single mode', () => {
  it('shows the twelve biomes in three groups with regional names', () => {
    render(
      <BiomePicker biomes={catalog.biomes} mode="single" chosen={[]} answer={null} onPick={noop} />,
    );
    const groups = screen.getAllByRole('region');
    expect(groups.map((g) => within(g).getByRole('heading').textContent)).toEqual([
      'Kopneni biomi (zonalni) (od pola prema ekvatoru)',
      'Ostali kopneni biomi',
      'Vodeni biomi',
    ]);
    const options = screen.getAllByRole('button');
    expect(options).toHaveLength(12);
    expect(options[3]).toHaveTextContent(/prerija/);
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
  });

  it('selects a biome with the keyboard alone', async () => {
    const onPick = vi.fn();
    render(
      <BiomePicker
        biomes={catalog.biomes}
        mode="single"
        chosen={[]}
        answer={null}
        onPick={onPick}
      />,
    );
    await userEvent.tab();
    expect(screen.getAllByRole('button')[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}');
    expect(onPick).toHaveBeenCalledWith('tajga');
    await userEvent.keyboard('{End}');
    expect(screen.getAllByRole('button')[11]).toHaveFocus();
  });

  it('maps the keys 1–9, 0, Q and W to the biomes in order', () => {
    expect(biomeForKey(catalog.biomes, '1')).toBe('tundra');
    expect(biomeForKey(catalog.biomes, '0')).toBe('polarne-oblasti');
    expect(biomeForKey(catalog.biomes, 'Q')).toBe('mora-i-okeani');
    expect(biomeForKey(catalog.biomes, 'w')).toBe('kopnene-vode');
    expect(biomeForKey(catalog.biomes, 'x')).toBeUndefined();
  });

  it('once answered, it is locked and marks both biomes with icon and word', async () => {
    const onPick = vi.fn();
    const { container } = render(
      <BiomePicker
        biomes={catalog.biomes}
        mode="single"
        chosen={['savane']}
        answer={{ correct: ['stepe'], primary: 'stepe' }}
        onPick={onPick}
      />,
    );
    const wrong = screen.getByRole('button', { name: /Savane/ });
    const right = screen.getByRole('button', { name: /Stepe/ });
    expect(wrong).toHaveTextContent('Netačno');
    expect(right).toHaveTextContent('tačan odgovor');
    expect(wrong.querySelector('svg')).not.toBeNull();
    expect(right.querySelector('svg')).not.toBeNull();
    // A single-biome question has no "glavni biom" tag.
    expect(right).not.toHaveTextContent('glavni biom');
    await userEvent.click(right);
    expect(onPick).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });
});

/** The picker in multi mode with its ticks kept in state, as the quiz keeps them. */
function MultiPicker({ answer = null }: { answer?: PickerAnswer | null }) {
  const [chosen, setChosen] = useState<BiomeId[]>([]);
  return (
    <BiomePicker
      biomes={catalog.biomes}
      mode="multi"
      chosen={chosen}
      answer={answer}
      onPick={(b) => setChosen((c) => (c.includes(b) ? c.filter((x) => x !== b) : [...c, b]))}
    />
  );
}

describe('BiomePicker, multi mode', () => {
  it('shows a checkbox for each of the twelve biomes, in the same order', () => {
    render(<MultiPicker />);
    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(12);
    expect(boxes[0]).toHaveAccessibleName(/^1?\s*Tundra/);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('ticks and unticks', async () => {
    render(<MultiPicker />);
    const tajga = screen.getByRole('checkbox', { name: /Tajga/ });
    await userEvent.click(tajga);
    expect(tajga).toBeChecked();
    await userEvent.click(tajga);
    expect(tajga).not.toBeChecked();
  });

  it('marks right, wrong and missed biomes and tags the primary one', async () => {
    function Answered() {
      return (
        <BiomePicker
          biomes={catalog.biomes}
          mode="multi"
          chosen={['tajga', 'savane']}
          answer={{ correct: ['tundra', 'tajga', 'listopadne-sume'], primary: 'tajga' }}
          onPick={noop}
        />
      );
    }
    const { container } = render(<Answered />);
    const row = (name: RegExp) => screen.getByRole('checkbox', { name }).closest('label');
    expect(row(/Tajga/)).toHaveTextContent('Tačno');
    expect(row(/Tajga/)).toHaveTextContent('glavni biom');
    expect(row(/Tajga/)).toHaveClass('is-right');
    expect(row(/Savane/)).toHaveTextContent('Netačno');
    expect(row(/Savane/)).toHaveClass('is-wrong');
    expect(row(/Tundra/)).toHaveTextContent('tačan odgovor');
    expect(row(/Tundra/)).toHaveClass('is-missed');
    expect(row(/Stepe/)).not.toHaveTextContent(/Tačno|Netačno|tačan odgovor|glavni biom/);
    await expectNoAxeViolations(container);
  });

  it('is locked once answered', async () => {
    render(<MultiPicker answer={{ correct: ['tundra', 'tajga'], primary: null }} />);
    const tajga = screen.getByRole('checkbox', { name: /Tajga/ });
    await userEvent.click(tajga);
    expect(tajga).not.toBeChecked();
    expect(screen.queryByText('glavni biom')).toBeNull();
  });

  it('has no accessibility violations before answering', async () => {
    const { container } = render(<MultiPicker />);
    await expectNoAxeViolations(container);
  });
});
