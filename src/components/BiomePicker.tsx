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

/** The right answer, given once the question is answered; the picker is then locked. */
export interface PickerAnswer {
  correct: readonly BiomeId[];
  /** Shown as "glavni biom" in multi mode. */
  primary: BiomeId | null;
}

interface Props {
  biomes: readonly Biome[];
  /** single: each biome is a button that answers; multi: each biome is a checkbox. */
  mode: 'single' | 'multi';
  /** The biome chosen (single, once answered) or the biomes ticked (multi). */
  chosen: readonly BiomeId[];
  answer: PickerAnswer | null;
  /** A biome was chosen (single) or ticked or unticked (multi). */
  onPick: (biome: BiomeId) => void;
  /** Id of the element that explains the question, for the group's description. */
  describedBy?: string;
}

type Mark = 'right' | 'missed' | 'wrong' | null;

function markOf(id: BiomeId, chosen: readonly BiomeId[], answer: PickerAnswer | null): Mark {
  if (!answer) return null;
  const isCorrect = answer.correct.includes(id);
  const isChosen = chosen.includes(id);
  if (isCorrect) return isChosen ? 'right' : 'missed';
  return isChosen ? 'wrong' : null;
}

const MARK_CLASS: Record<Exclude<Mark, null>, string> = {
  right: 'is-right',
  missed: 'is-right is-missed',
  wrong: 'is-wrong',
};

/**
 * All twelve biomes in their groups and fixed order, with regional names visible. The rows
 * look the same in both modes, so the list does not move between kinds of question.
 */
export function BiomePicker({ biomes, mode, chosen, answer, onPick, describedBy }: Props) {
  const locked = answer !== null;
  const control = mode === 'single' ? 'button.biome-option' : 'input.biome-option__check';

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    const container = e.currentTarget.closest('.picker');
    if (!container) return;
    const items = [...container.querySelectorAll<HTMLElement>(control)];
    const i = items.indexOf(e.currentTarget);
    if (i < 0) return;
    let next: number | undefined;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % items.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft')
      next = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next !== undefined) {
      e.preventDefault();
      items[next]?.focus();
    }
  }

  return (
    <div
      className={`picker picker--${mode}`}
      role="group"
      aria-label={t.quiz.biomesLabel}
      aria-describedby={describedBy}
    >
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
                const key = BIOME_KEYS[biomes.indexOf(b)] ?? '';
                const mark = markOf(b.id, chosen, answer);
                const className = `biome-option ${mark ? MARK_CLASS[mark] : ''}`;
                const isPrimary = mode === 'multi' && answer?.primary === b.id;
                const content = (
                  <>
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
                    {(mark || isPrimary) && (
                      <span className="biome-option__marks">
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
                        {isPrimary && (
                          <span className="biome-option__primary">{t.quiz.primary}</span>
                        )}
                      </span>
                    )}
                  </>
                );
                return (
                  <li key={b.id}>
                    {mode === 'single' ? (
                      <button
                        type="button"
                        className={className}
                        data-biome={b.id}
                        aria-disabled={locked || undefined}
                        aria-keyshortcuts={key.toUpperCase()}
                        onKeyDown={onKeyDown}
                        onClick={() => {
                          if (!locked) onPick(b.id);
                        }}
                      >
                        {content}
                      </button>
                    ) : (
                      <label className={`${className} biome-option--check`} data-biome={b.id}>
                        <input
                          type="checkbox"
                          className="biome-option__check"
                          checked={chosen.includes(b.id)}
                          aria-disabled={locked || undefined}
                          aria-keyshortcuts={key.toUpperCase()}
                          onKeyDown={onKeyDown}
                          onChange={() => {
                            if (!locked) onPick(b.id);
                          }}
                        />
                        {content}
                      </label>
                    )}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
