import { findSpecies, getBiome } from '../content/catalog';
import { roundScore, type QuizState } from '../quiz/reducer';
import { t } from '../texts';

interface Props {
  state: QuizState;
  onNewRound: () => void;
}

export function ResultsScreen({ state, onNewRound }: Props) {
  const { correct, total } = roundScore(state);
  const missed = state.firstAnswers.filter((a) => !a.correct);
  const message =
    correct === total
      ? t.results.perfect
      : correct >= total * 0.75
        ? t.results.good
        : t.results.keepGoing;

  return (
    <div className="results">
      <h1>{t.results.title}</h1>
      <p className="results__score">
        <strong>{t.results.score(correct, total)}</strong> {t.results.scoreLabel}
      </p>
      <p>{message}</p>

      {missed.length > 0 && (
        <section aria-labelledby="promasene">
          <h2 id="promasene">{t.results.missedTitle}</h2>
          <ul className="results__missed">
            {missed.map((a) => {
              const s = findSpecies(a.speciesId);
              if (!s) return null;
              const biome = getBiome(s.biome);
              return (
                <li key={s.id}>
                  <a href={`#/atlas/${s.biome}/${s.id}`}>{s.name}</a>{' '}
                  <i lang="la" className="muted">
                    {s.scientificName}
                  </i>
                  <span className="results__biome">
                    <span className="swatch" data-biome={biome.id} aria-hidden="true" />{' '}
                    {biome.name}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="results__actions">
        <button type="button" className="button button--primary button--large" onClick={onNewRound}>
          {t.results.newRound}
        </button>
        <a className="button button--quiet" href="#/atlas">
          {t.results.toAtlas}
        </a>
      </p>
    </div>
  );
}
