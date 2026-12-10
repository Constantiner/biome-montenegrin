import { useEffect, useRef, useState } from 'react';
import { findSpecies, getBiome } from '../content/catalog';
import { MontenegroMark } from '../components/MontenegroMark';
import { CheckIcon, CrossIcon } from '../components/Icons';
import { Lightbox } from '../components/Lightbox';
import { RevealButton } from '../components/RevealNames';
import { useLightbox } from '../components/useLightbox';
import type { Species } from '../content/types';
import { SPECIES_KEYS, SpeciesPicker } from '../components/SpeciesPicker';
import { currentStreak, STREAK_MIN, type QuizState, type SpeciesQuestion } from '../quiz/reducer';
import { t } from '../texts';
import { isDialogOpen } from '../components/dialog';
import { isRoundStart, isTyping, QuizProgress } from './QuizScreen';

interface Props {
  state: QuizState;
  question: SpeciesQuestion;
  onPick: (speciesId: string) => void;
  onNext: () => void;
}

/** "Koja od ovih životinja živi u biomu …?": four species, one of which lives there. */
export function ReverseQuiz({ state, question, onPick, onNext }: Props) {
  const biome = getBiome(question.biome);
  const right = findSpecies(question.speciesId);
  const answered = state.status === 'answered';
  const headingRef = useRef<HTMLHeadingElement>(null);
  const verdictRef = useRef<HTMLHeadingElement>(null);

  // Keys 1–4 pick a species; Enter moves on once answered. A held key is ignored.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (isDialogOpen() || e.ctrlKey || e.metaKey || e.altKey || e.repeat || isTyping(e.target))
        return;
      if (state.status === 'asking') {
        const i = (SPECIES_KEYS as readonly string[]).indexOf(e.key);
        const id = question.options[i];
        if (i >= 0 && id) {
          e.preventDefault();
          onPick(id);
        }
      } else if (state.status === 'answered' && e.key === 'Enter') {
        if (e.target instanceof HTMLElement && e.target.closest('a, [data-next]')) return;
        e.preventDefault();
        onNext();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.status, question.options, onPick, onNext]);

  // A new question: start reading at the question, unless the round has just opened.
  const questionKey = `${state.stage}-${state.index}`;
  // The question whose translations are shown; any other question starts hidden.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealed = revealedFor === questionKey;
  const reveal = () => setRevealedFor(questionKey);
  const optionSpecies = question.options
    .map((id) => findSpecies(id))
    .filter((s): s is Species => !!s);
  const lightbox = useLightbox(optionSpecies, questionKey);
  const firstQuestion = useRef(isRoundStart(state));
  useEffect(() => {
    if (firstQuestion.current) {
      firstQuestion.current = false;
      return;
    }
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [questionKey]);

  // The picked card's button is now locked: move focus to the verdict.
  useEffect(() => {
    if (answered) verdictRef.current?.focus({ preventScroll: true });
  }, [answered]);

  if (!right) return null;
  const picked = state.picked ? findSpecies(state.picked) : undefined;
  const exact = state.outcome === 'exact';
  const streak = currentStreak(state);
  const congratulation = t.quiz.congratulations[state.index % t.quiz.congratulations.length];

  return (
    <div className="quiz quiz--reverse">
      <div className="quiz__question">
        <QuizProgress state={state} />
        <h1 ref={headingRef} tabIndex={-1} className="quiz__reverse-title" id="pitanje">
          <span className="swatch swatch--large" data-biome={biome.id} aria-hidden="true" />
          {t.quiz.questionReverse(biome.name)}
        </h1>
        <p className="visually-hidden" role="status">
          {answered && picked
            ? exact
              ? t.quiz.announceReverseRight(right.name, biome.name)
              : t.quiz.announceReverseWrong(picked.name, right.name, biome.name)
            : ''}
        </p>
      </div>

      <div className="quiz__answers">
        {!revealed && <RevealButton onReveal={reveal} />}
        <SpeciesPicker
          showNames={revealed}
          lightbox={lightbox}
          options={question.options}
          answer={answered && state.picked ? { right: right.id, picked: state.picked } : null}
          onPick={onPick}
          describedBy="pitanje"
        />
        <p className="quiz__keys">{t.quiz.reverseKeyboardHint}</p>
      </div>

      <div className="quiz__feedback">
        {answered && (
          <section
            className={`feedback feedback--${exact ? 'right' : 'wrong'}`}
            aria-labelledby="ishod"
          >
            <h2 id="ishod" ref={verdictRef} tabIndex={-1} className="feedback__verdict">
              {exact ? <CheckIcon /> : <CrossIcon />}
              {exact ? `${t.quiz.correct}. ${congratulation}` : t.quiz.wrong}
            </h2>
            {streak >= STREAK_MIN && <p className="feedback__streak">{t.quiz.streak(streak)}</p>}
            <p className="feedback__lead">
              {exact
                ? t.quiz.rightLeadReverse(right.name, biome.name)
                : t.quiz.wrongLeadReverse(right.name, biome.name)}
            </p>
            <p className="feedback__explanation">{right.explanation}</p>
            {right.inMontenegro && <MontenegroMark />}
            <p className="feedback__next">
              <button type="button" className="button button--primary" data-next onClick={onNext}>
                {t.quiz.next}
              </button>
              <span className="feedback__hint">{t.quiz.nextHint}</span>
            </p>
          </section>
        )}
      </div>
      {lightbox.props && (
        <Lightbox {...lightbox.props} revealed={revealed} onReveal={reveal} showCredit={answered} />
      )}
    </div>
  );
}
