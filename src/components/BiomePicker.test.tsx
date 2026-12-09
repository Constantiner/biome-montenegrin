import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { catalog } from '../content/catalog';
import { BiomePicker, biomeForKey } from './BiomePicker';

describe('BiomePicker', () => {
  it('shows the twelve biomes in three groups with regional names', () => {
    render(<BiomePicker biomes={catalog.biomes} feedback={null} onChoose={() => {}} />);
    const groups = screen.getAllByRole('region');
    expect(groups.map((g) => within(g).getByRole('heading').textContent)).toEqual([
      'Kopneni biomi (zonalni) (od pola prema ekvatoru)',
      'Ostali kopneni biomi',
      'Vodeni biomi',
    ]);
    const options = screen.getAllByRole('button');
    expect(options).toHaveLength(12);
    expect(options[3]).toHaveTextContent(/prerija/);
  });

  it('selects a biome with the keyboard alone', async () => {
    const onChoose = vi.fn();
    render(<BiomePicker biomes={catalog.biomes} feedback={null} onChoose={onChoose} />);
    await userEvent.tab();
    expect(screen.getAllByRole('button')[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}');
    expect(onChoose).toHaveBeenCalledWith('tajga');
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
    const onChoose = vi.fn();
    render(
      <BiomePicker
        biomes={catalog.biomes}
        feedback={{ chosen: 'savane', correct: 'stepe' }}
        onChoose={onChoose}
      />,
    );
    const wrong = screen.getByRole('button', { name: /Savane/ });
    const right = screen.getByRole('button', { name: /Stepe/ });
    expect(wrong).toHaveTextContent('Netačno');
    expect(right).toHaveTextContent('tačan odgovor');
    expect(wrong.querySelector('svg')).not.toBeNull();
    expect(right.querySelector('svg')).not.toBeNull();
    await userEvent.click(right);
    expect(onChoose).not.toHaveBeenCalled();
  });
});
