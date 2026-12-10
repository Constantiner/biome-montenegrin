import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { findSpecies } from '../content/catalog';
import type { Species } from '../content/types';
import { cropPosition, Photo } from './Photo';

function species(id: string, photoFrame?: Species['photoFrame']): Species {
  const s = findSpecies(id);
  if (!s) throw new Error(`no species ${id}`);
  const copy: Species = { ...s };
  if (photoFrame === undefined) delete copy.photoFrame;
  else copy.photoFrame = photoFrame;
  return copy;
}

describe('cropPosition', () => {
  it('moves the crop down a tall photo and across a wide one', () => {
    expect(cropPosition(4, 960, 1413)).toBe('50% 4%');
    expect(cropPosition(30, 960, 336)).toBe('30% 50%');
  });
});

describe('Photo', () => {
  it('by default crops around the centre, with the recorded size and the name as text alternative', () => {
    const { container } = render(<Photo species={species('korsak')} className="x" />);
    const frame = container.firstElementChild as HTMLElement;
    expect(frame).toHaveClass('photo', 'x');
    expect(frame).not.toHaveClass('photo--whole');
    const img = screen.getByRole('img', { name: 'Fotografija: Stepska lisica (korsak)' });
    expect(img).toHaveAttribute('width', '960');
    expect(img).toHaveAttribute('height', '1413');
    expect(img.style.objectPosition).toBe('');
    expect(container.querySelectorAll('img')).toHaveLength(1);
  });

  it('crops at the recorded position', () => {
    render(<Photo species={species('korsak', 4)} />);
    expect(screen.getByRole('img').style.objectPosition).toBe('50% 4%');
  });

  it('shows the whole photo over a blurred copy hidden from assistive technology', () => {
    const { container } = render(<Photo species={species('glavatica', 'whole')} />);
    expect(container.firstElementChild).toHaveClass('photo--whole');
    const backdrop = container.querySelector('.photo__backdrop');
    expect(backdrop).toHaveAttribute('alt', '');
    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(screen.getByRole('img')).toHaveAccessibleName('Fotografija: Glavatica');
  });

  it('shows a placeholder with the name and reports the error when the file fails', () => {
    const onError = vi.fn();
    render(<Photo species={species('korsak')} onError={onError} />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img', { name: 'Fotografija: Stepska lisica (korsak)' })).toHaveClass(
      'photo--missing',
    );
    expect(onError).toHaveBeenCalledOnce();
  });

  it('has no text alternative when decorative', () => {
    const { container } = render(<Photo species={species('korsak')} decorative />);
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });
});
