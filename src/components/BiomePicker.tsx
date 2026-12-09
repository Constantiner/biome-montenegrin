import type { KeyboardEvent } from 'react';
import type { Biome, BiomeId } from '../content/types';
import { BIOME_GROUPS } from '../content/types';
import { t } from '../texts';
import { CheckIcon, CrossIcon } from './Icons';

/** Keys that choose the biomes in their fixed order: 1–9, 0, Q, W. */
export const BIOME_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'q', 'w'] as const;

export function biomeForKey(biomes: readonly Biome[], key: string): BiomeId | undefined {
  const i = (BIOME_KEYS as readonly string[]).indexOf(key.toLowerCase());
  return i >= 0 ? biomes[i]?.id : undefined;
}

export interface PickerFeedback {
  chosen: BiomeId;
  correct: BiomeId;
}

interface Props {
  biomes: readonly Biome[];
  /** Set once the question is answered; the picker is then locked. */
  feedback: PickerFeedback | null;
  onChoose: (biome: BiomeId) => void;
}

/** All twelve biomes in their groups and fixed order, with regional names visible. */
export function BiomePicker({ biomes, feedback, onChoose }: Props) {
  const locked = feedback !== null;

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const container = e.currentTarget.closest('.picker');
    if (!container) return;
    const buttons = [...container.querySelectorAll<HTMLButtonElement>('button.biome-option')];
    const i = buttons.indexOf(e.currentTarget);
    if (i < 0) return;
    let next: number | undefined;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % buttons.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft')
      next = (i - 1 + buttons.length) % buttons.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = buttons.length - 1;
    if (next !== undefined) {
      e.preventDefault();
      buttons[next]?.focus();
    }
  }

  return (
    <div className="picker" role="group" aria-label={t.quiz.biomesLabel}>
      {BIOME_GROUPS.map((group) => (
        <section key={group} className="picker__group" aria-labelledby={`grupa-${group}`}>
          <h2 id={`grupa-${group}`} className="picker__group-title">
            {t.groups[group]}
            {group === 'zonalni' && <span className="picker__hint"> ({t.zonalHint})</span>}
          </h2>
          <ul className="picker__list">
            {biomes
              .filter((b) => b.group === group)
              .map((b) => {
                const index = biomes.indexOf(b);
                const key = BIOME_KEYS[index] ?? '';
                const isChosen = feedback?.chosen === b.id;
                const isCorrect = feedback?.correct === b.id;
                const state = !feedback
                  ? ''
                  : isCorrect
                    ? 'is-right'
                    : isChosen
                      ? 'is-wrong'
                      : 'is-other';
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      className={`biome-option ${state}`}
                      data-biome={b.id}
                      aria-disabled={locked || undefined}
                      aria-keyshortcuts={key.toUpperCase()}
                      onKeyDown={onKeyDown}
                      onClick={() => {
                        if (!locked) onChoose(b.id);
                      }}
                    >
                      <span className="biome-option__key" aria-hidden="true">
                        {key.toUpperCase()}
                      </span>
                      <span className="swatch" data-biome={b.id} aria-hidden="true" />
                      <span className="biome-option__text">
                        <span className="biome-option__name">{b.name}</span>
                        <span className="biome-option__regional">
                          {b.regionalNames.map((r) => r.name).join(', ')}
                        </span>
                      </span>
                      {feedback && (isCorrect || isChosen) && (
                        <span className="biome-option__mark">
                          {isCorrect ? <CheckIcon /> : <CrossIcon />}
                          {isCorrect
                            ? isChosen
                              ? t.quiz.correct
                              : t.quiz.rightAnswer
                            : t.quiz.wrong}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
