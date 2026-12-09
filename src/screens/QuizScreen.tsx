import { useEffect, useRef } from 'react';
import { catalog, findSpecies, getBiome } from '../content/catalog';
import type { BiomeId } from '../content/types';
import { BiomePicker, biomeForKey } from '../components/BiomePicker';
import { Credit } from '../components/Credit';
import { CheckIcon, CrossIcon } from '../components/Icons';
import { MontenegroMark } from '../components/MontenegroMark';
import { Photo } from '../components/Photo';
import { currentQuestion, roundPosition, type QuizState } from '../quiz/reducer';
import { t } from '../texts';

interface Props {
  state: QuizState;
  onChoose: (biome: BiomeId) => void;
  onNext: () => void;
}

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest('input, textarea, select, [contenteditable="true"]') !== null
  );
}

export function QuizScreen({ state, onChoose, onNext }: Props) {
  const question = currentQuestion(state);
  const species = question ? findSpecies(question.speciesId) : undefined;
  const feedbackRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const answered = state.status === 'answered';

  // Keyboard: biome keys choose, Enter moves on after an answer.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (state.status === 'asking') {
        const biome = biomeForKey(catalog.biomes, e.key);
        if (biome) {
          e.preventDefault();
          onChoose(biome);
        }
      } else if (state.status === 'answered' && e.key === 'Enter') {
        // Let links and the "Dalje" button handle their own Enter.
        if (e.target instanceof HTMLElement && e.target.closest('a, [data-next]')) return;
        e.preventDefault();
        onNext();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.status, onChoose, onNext]);

  // A new question: start reading at the species name.
  const questionKey = `${state.stage}-${state.index}`;
  const firstQuestion = useRef(true);
  useEffect(() => {
    if (firstQuestion.current) {
      firstQuestion.current = false;
      return;
    }
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [questionKey]);

  // After an answer, bring the explanation into view if it is below the fold.
  useEffect(() => {
    if (!answered) return;
    const el = feedbackRef.current;
    if (!el?.scrollIntoView) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight - 80) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [answered]);

  if (!question || !species) return null;

  const correctBiome = getBiome(question.biome);
  const pos = roundPosition(state);
  const isRight = state.chosen === question.biome;
  const chosenBiome = state.chosen ? getBiome(state.chosen) : undefined;
  const congratulation = t.quiz.congratulations[state.index % t.quiz.congratulations.length];

  return (
    <div className="quiz">
      <div className="quiz__question">
        <p className="quiz__progress">
          {state.stage === 'repeat' && <span className="badge">{t.quiz.repeatBadge}</span>}
          <span aria-hidden="true">{t.quiz.progress(pos.n, pos.total)}</span>
          <span className="visually-hidden">
            {state.stage === 'repeat'
              ? t.quiz.repeatLabel(pos.n, pos.total)
              : t.quiz.progressLabel(pos.n, pos.total)}
          </span>
        </p>
        <Photo key={species.id} species={species} className="quiz__photo" />
        <h1 ref={headingRef} tabIndex={-1} className="quiz__name">
          {species.name}
        </h1>
        <p className="quiz__scientific">
          <i lang="la">{species.scientificName}</i>
        </p>
        <p className="quiz__ask">{t.quiz.question}</p>

        {/* Announced by screen readers when an answer is given. */}
        <p className="visually-hidden" role="status">
          {answered && chosenBiome
            ? isRight
              ? t.quiz.announceCorrect(correctBiome.name)
              : t.quiz.announceWrong(chosenBiome.name, correctBiome.name)
            : ''}
        </p>
      </div>

      <div className="quiz__answers">
        <BiomePicker
          biomes={catalog.biomes}
          feedback={
            answered && state.chosen ? { chosen: state.chosen, correct: question.biome } : null
          }
          onChoose={onChoose}
        />
        <p className="quiz__keys">{t.quiz.keyboardHint}</p>
      </div>
      <div ref={feedbackRef} className="quiz__feedback">
        {answered && (
          <section
            className={`feedback ${isRight ? 'feedback--right' : 'feedback--wrong'}`}
            aria-labelledby="ishod"
          >
            <h2 id="ishod" className="feedback__verdict">
              {isRight ? <CheckIcon /> : <CrossIcon />}
              {isRight ? `${t.quiz.correct}. ${congratulation}` : t.quiz.wrong}
            </h2>
            <p className="feedback__lead">
              {isRight ? t.quiz.rightLead(correctBiome.name) : t.quiz.wrongLead(correctBiome.name)}
            </p>
            <p className="feedback__explanation">{species.explanation}</p>
            {species.inMontenegro && <MontenegroMark />}
            <Credit credit={catalog.credits[species.id]} />
            <p className="feedback__next">
              <button type="button" className="button button--primary" data-next onClick={onNext}>
                {t.quiz.next}
              </button>
              <span className="feedback__hint">{t.quiz.nextHint}</span>
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
