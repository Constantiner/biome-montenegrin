import { useEffect, useRef, useState } from 'react';
import { catalog, speciesOfBiome } from '../content/catalog';
import type { BiomeId } from '../content/types';
import { BIOME_GROUPS } from '../content/types';
import { t } from '../texts';

interface Props {
  chosen: readonly BiomeId[];
  onChosenChange: (biomes: BiomeId[]) => void;
  /** Ids of the species learned on this device. */
  learned: ReadonlySet<string>;
  roundInProgress: boolean;
  onStart: () => void;
  onReset: () => void;
}

export function StartScreen({
  chosen,
  onChosenChange,
  learned,
  roundInProgress,
  onStart,
  onReset,
}: Props) {
  const [showError, setShowError] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Opening the confirmation puts focus on the safe choice.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);
  const chosenSet = new Set(chosen);
  // A multi-biome species counts in each of its biomes, and once in the total.
  const learnedCount = catalog.species.filter((s) => learned.has(s.id)).length;
  function biomeCount(id: BiomeId) {
    const list = speciesOfBiome(id);
    return { n: list.filter((s) => learned.has(s.id)).length, total: list.length };
  }
  const all = catalog.biomes.map((b) => b.id);

  function toggle(id: BiomeId) {
    const next = chosenSet.has(id)
      ? chosen.filter((x) => x !== id)
      : all.filter((x) => x === id || chosenSet.has(x));
    onChosenChange(next);
    if (next.length > 0) setShowError(false);
  }

  return (
    <div className="start">
      <h1>{t.start.title}</h1>
      <p className="lead">{t.start.intro}</p>

      {roundInProgress && (
        <p>
          <a className="button button--primary" href="#/kviz">
            {t.start.continueRound}
          </a>
        </p>
      )}

      <form
        className="start__form"
        onSubmit={(e) => {
          e.preventDefault();
          if (chosen.length === 0) {
            setShowError(true);
            return;
          }
          onStart();
        }}
      >
        <fieldset
          className="start__biomes"
          aria-describedby={showError ? 'izbor-greska' : undefined}
        >
          <legend>{t.start.chooseBiomes}</legend>
          <p className="start__bulk">
            <button
              type="button"
              className="button button--quiet"
              onClick={() => onChosenChange(all)}
            >
              {t.start.all}
            </button>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => onChosenChange([])}
            >
              {t.start.none}
            </button>
          </p>
          {BIOME_GROUPS.map((group) => (
            <div key={group} className="start__group">
              <p className="start__group-title">{t.groups[group]}</p>
              <ul>
                {catalog.biomes
                  .filter((b) => b.group === group)
                  .map((b) => {
                    const { n, total } = biomeCount(b.id);
                    // The count sits outside the label, so the checkbox is named by the biome alone.
                    return (
                      <li key={b.id} className="start__biome">
                        <label className="check">
                          <input
                            type="checkbox"
                            checked={chosenSet.has(b.id)}
                            onChange={() => toggle(b.id)}
                          />
                          <span className="swatch" data-biome={b.id} aria-hidden="true" />
                          {b.name}
                        </label>
                        <span className="start__count" data-biome-count={b.id}>
                          <span aria-hidden="true">{t.start.learnedInBiome(n, total)}</span>
                          <span className="visually-hidden">
                            {t.start.learnedInBiomeLabel(n, total)}
                          </span>
                        </span>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
          {showError && (
            <p id="izbor-greska" className="form-error" role="alert">
              {t.start.needOneBiome}
            </p>
          )}
        </fieldset>
        <p>
          <button type="submit" className="button button--primary button--large">
            {t.start.startRound}
          </button>
        </p>
      </form>

      <section className="start__progress">
        <p>{t.start.learned(learnedCount, catalog.species.length)}</p>
        {!confirming ? (
          <button
            type="button"
            className="button button--quiet"
            onClick={() => {
              setConfirming(true);
              setResetDone(false);
            }}
          >
            {t.start.reset}
          </button>
        ) : (
          <div className="confirm" role="group" aria-labelledby="potvrda">
            <p id="potvrda">{t.start.resetConfirm}</p>
            <button
              type="button"
              className="button button--danger"
              onClick={() => {
                onReset();
                setConfirming(false);
                setResetDone(true);
              }}
            >
              {t.start.resetYes}
            </button>{' '}
            <button
              type="button"
              className="button button--quiet"
              ref={cancelRef}
              onClick={() => setConfirming(false)}
            >
              {t.start.resetNo}
            </button>
          </div>
        )}
        <p role="status" className="start__status">
          {resetDone ? t.start.resetDone : ''}
        </p>
      </section>
    </div>
  );
}
