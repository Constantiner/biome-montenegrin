import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { catalog, findSpecies, getBiome } from '../content/catalog';
import type { Species } from '../content/types';
import { expectNoAxeViolations } from '../test/axe';
import { Lightbox } from './Lightbox';
import { EnlargeButton } from './Photo';
import { useLightbox } from './useLightbox';

function sp(id: string): Species {
  const s = findSpecies(id);
  if (!s) throw new Error(`no species ${id}`);
  return s;
}

const THREE = [sp('vuk'), sp('korsak'), sp('lav')];

function props(over: Partial<Parameters<typeof Lightbox>[0]> = {}) {
  return {
    species: THREE,
    index: 0,
    onStep: vi.fn(),
    onClose: vi.fn(),
    revealed: false,
    showCredit: true,
    ...over,
  };
}

describe('Lightbox', () => {
  it('opens as a dialog named after the species, with the whole photo, names and credit', async () => {
    const { container } = render(<Lightbox {...props()} />);
    const dialog = screen.getByRole('dialog', { name: 'Fotografija: Vuk' });
    expect(dialog).toHaveAttribute('open');
    const img = within(dialog).getByRole('img', { name: 'Fotografija: Vuk' });
    expect(img).toHaveAttribute('width', String(catalog.credits.vuk?.width));
    expect(dialog).toHaveTextContent('Vuk');
    expect(dialog).toHaveTextContent('Canis lupus');
    expect(dialog).toHaveTextContent(/^.*Foto:/);
    expect(screen.getByRole('button', { name: /Zatvori/ })).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it('never shows a biome, the explanation or the Montenegro mark', () => {
    render(<Lightbox {...props()} />);
    const dialog = screen.getByRole('dialog');
    for (const id of sp('vuk').biomes) expect(dialog).not.toHaveTextContent(getBiome(id).name);
    expect(dialog).not.toHaveTextContent(sp('vuk').explanation.slice(0, 30));
    expect(dialog).not.toHaveTextContent('Živi u Crnoj Gori');
  });

  it('hides the credit when not allowed (an unanswered question)', () => {
    render(<Lightbox {...props({ showCredit: false })} />);
    expect(screen.getByRole('dialog')).not.toHaveTextContent('Foto:');
  });

  it('shows the Russian and English names only as revealed on the page, with no button of its own', () => {
    const { rerender } = render(<Lightbox {...props()} />);
    expect(screen.queryByText('Волк')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Prikaži prevod' })).not.toBeInTheDocument();
    rerender(<Lightbox {...props({ revealed: true })} />);
    expect(screen.getByText('Волк')).toHaveAttribute('lang', 'ru');
    expect(screen.getByText('Wolf')).toHaveAttribute('lang', 'en');
    expect(screen.getByRole('button', { name: 'Zatvori' })).toHaveFocus();
  });

  it('has the close control first: an icon button named "Zatvori", with no visible text', () => {
    render(<Lightbox {...props()} />);
    const close = screen.getByRole('button', { name: 'Zatvori' });
    expect(within(screen.getByRole('dialog')).getAllByRole('button')[0]).toBe(close);
    expect(close).toHaveTextContent(/^$/);
  });

  it('steps with the buttons and the arrow keys, within the limits', async () => {
    const onStep = vi.fn();
    const { rerender } = render(<Lightbox {...props({ onStep })} />);
    expect(screen.getByText('Fotografija 1 od 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Prethodna fotografija' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' });
    await userEvent.click(screen.getByRole('button', { name: 'Prethodna fotografija' }));
    expect(onStep).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' });
    expect(onStep).toHaveBeenLastCalledWith(1);
    rerender(<Lightbox {...props({ onStep, index: 2 })} />);
    expect(screen.getByRole('dialog')).toHaveTextContent('Lav');
    await userEvent.click(screen.getByRole('button', { name: 'Sljedeća fotografija' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' });
    expect(onStep).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Prethodna fotografija' }));
    expect(onStep).toHaveBeenLastCalledWith(1);
  });

  it('has no stepping for a single photo', () => {
    render(<Lightbox {...props({ species: [sp('vuk')] })} />);
    expect(screen.queryByRole('button', { name: 'Sljedeća fotografija' })).not.toBeInTheDocument();
    expect(screen.queryByText(/1 \/ 1/)).not.toBeInTheDocument();
  });

  it('closes with "Zatvori", with Escape (cancel) and with a press outside the content', async () => {
    const onClose = vi.fn();
    render(<Lightbox {...props({ onClose })} />);
    await userEvent.click(screen.getByRole('button', { name: /Zatvori/ }));
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    fireEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(3);
    fireEvent.click(screen.getByRole('img'));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('announces the shown species through a live region', () => {
    render(<Lightbox {...props({ index: 1 })} />);
    expect(screen.getByText('Stepska lisica (korsak)').closest('[aria-live]')).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });
});

/** A page with three cards, wired like the screens. */
function Page({ failing = [] as string[] }) {
  const lightbox = useLightbox(THREE, 'page');
  for (const id of failing) if (lightbox.canOpen(id)) lightbox.onPhotoError(id);
  return (
    <>
      <ul>
        {THREE.map((s) => (
          <li key={s.id}>
            {lightbox.canOpen(s.id) && (
              <EnlargeButton species={s} onOpen={() => lightbox.open(s.id)} />
            )}
          </li>
        ))}
      </ul>
      {lightbox.props && <Lightbox {...lightbox.props} revealed={false} showCredit />}
    </>
  );
}

describe('useLightbox', () => {
  it('opens at the pressed photo, steps in page order and returns focus to the last one', async () => {
    render(<Page />);
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Vuk' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Vuk');
    await userEvent.click(screen.getByRole('button', { name: 'Sljedeća fotografija' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sljedeća fotografija' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Lav');
    await userEvent.click(screen.getByRole('button', { name: /Zatvori/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Uvećaj fotografiju: Lav' })).toHaveFocus();
  });

  it('gives a failed photo no control and skips it when stepping', async () => {
    render(<Page failing={['korsak']} />);
    expect(
      screen.queryByRole('button', { name: /Uvećaj fotografiju: Stepska lisica/ }),
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Vuk' }));
    expect(screen.getByText('Fotografija 1 od 2')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sljedeća fotografija' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Lav');
  });
});
