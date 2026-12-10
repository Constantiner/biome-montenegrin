import type { KeyboardEvent } from 'react';
import { catalog, findSpecies, getBiome } from '../content/catalog';
import type { Species } from '../content/types';
import { t } from '../texts';
import { Credit } from './Credit';
import { CheckIcon, CrossIcon } from './Icons';
import { EnlargeButton, Photo } from './Photo';
import type { LightboxState } from './useLightbox';
import { TranslatedNames } from './RevealNames';

/** Keys that pick the four species, in the order shown. */
export const SPECIES_KEYS = ['1', '2', '3', '4'] as const;

interface Props {
  /** Species ids in the order shown. */
  options: readonly string[];
  /** Once answered: the right species and the one picked; the picker is then locked. */
  answer: { right: string; picked: string } | null;
  onPick: (speciesId: string) => void;
  /** Id of the element that asks the question, for the group's description. */
  describedBy?: string;
  /** Show each species' Russian and English name under its card. */
  showNames?: boolean;
  /** The question's lightbox: each card gets a button that opens its photo. */
  lightbox?: Pick<LightboxState, 'open' | 'canOpen' | 'onPhotoError'>;
}

type Mark = 'right' | 'missed' | 'wrong' | null;

function markOf(id: string, answer: Props['answer']): Mark {
  if (!answer) return null;
  if (id === answer.right) return id === answer.picked ? 'right' : 'missed';
  return id === answer.picked ? 'wrong' : null;
}

/**
 * The four species of a reverse question, as photo cards. After the answer each card shows
 * a mark, the biomes of its species and the photo's credit.
 */
export function SpeciesPicker({
  options,
  answer,
  onPick,
  describedBy,
  showNames = false,
  lightbox,
}: Props) {
  const locked = answer !== null;
  const species = options.map((id) => findSpecies(id)).filter((s): s is Species => !!s);

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const items = [
      ...(e.currentTarget
        .closest('.species-picker')
        ?.querySelectorAll<HTMLElement>('.species-option') ?? []),
    ];
    const i = items.indexOf(e.currentTarget);
    let next: number | undefined;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % items.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft')
      next = (i - 1 + items.length) % items.length;
    if (next !== undefined) {
      e.preventDefault();
      items[next]?.focus();
    }
  }

  return (
    <div role="group" aria-label={t.quiz.speciesLabel} aria-describedby={describedBy}>
      <ul className="species-picker">
        {species.map((s, i) => {
          const mark = markOf(s.id, answer);
          const key = SPECIES_KEYS[i] ?? '';
          return (
            <li
              key={s.id}
              className={`species-choice ${mark ? `is-${mark === 'missed' ? 'right is-missed' : mark}` : ''}`}
              data-option={s.id}
            >
              <button
                type="button"
                className="species-option"
                aria-disabled={locked || undefined}
                aria-keyshortcuts={key}
                onKeyDown={onKeyDown}
                onClick={() => {
                  if (!locked) onPick(s.id);
                }}
              >
                <Photo
                  key={s.id}
                  species={s}
                  decorative
                  className="species-option__photo"
                  onError={() => lightbox?.onPhotoError(s.id)}
                />
                <span className="species-option__label">
                  <span className="biome-option__key" aria-hidden="true">
                    {key}
                  </span>
                  <span className="species-option__name">{s.name}</span>
                  {mark && (
                    <span className="biome-option__mark">
                      {mark === 'wrong' ? <CrossIcon /> : <CheckIcon />}
                      {mark === 'right'
                        ? t.quiz.correct
                        : mark === 'missed'
                          ? t.quiz.rightAnswer
                          : t.quiz.wrong}
                    </span>
                  )}
                </span>
              </button>
              {lightbox?.canOpen(s.id) && (
                <EnlargeButton species={s} onOpen={() => lightbox.open(s.id)} />
              )}
              {showNames && (
                <TranslatedNames
                  names={s.names}
                  focus={i === 0}
                  className="species-choice__names"
                />
              )}
              {locked && (
                <div className="species-choice__after">
                  <p className="species-choice__biomes">
                    {s.biomes.map((id) => (
                      <span key={id} className="results__biome">
                        <span className="swatch" data-biome={id} aria-hidden="true" />{' '}
                        {getBiome(id).name}
                        {s.biomes.length > 1 && s.primaryBiome === id && (
                          <span className="biome-tag">{t.quiz.primary}</span>
                        )}
                      </span>
                    ))}
                  </p>
                  <Credit credit={catalog.credits[s.id]} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
