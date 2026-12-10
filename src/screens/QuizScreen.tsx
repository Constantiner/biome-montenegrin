import { useEffect, useRef, useState } from 'react';
import { catalog, findSpecies, getBiome } from '../content/catalog';
import type { BiomeId } from '../content/types';
import { BiomePicker, biomeForKey } from '../components/BiomePicker';
import { Credit } from '../components/Credit';
import { AlmostIcon, CheckIcon, CrossIcon } from '../components/Icons';
import { MontenegroMark } from '../components/MontenegroMark';
import { Photo } from '../components/Photo';
import { Lightbox } from '../components/Lightbox';
import { RevealButton, TranslatedNames } from '../components/RevealNames';
import { useLightbox } from '../components/useLightbox';
import {
  currentQuestion,
  currentStreak,
  isMultiQuestion,
  isSpeciesQuestion,
  roundPosition,
  STREAK_MIN,
  type BiomeQuestion,
  type QuizState,
} from '../quiz/reducer';
import { ReverseQuiz } from './ReverseQuiz';
import { isDialogOpen } from '../components/dialog';
import { t } from '../texts';

interface Props {
  state: QuizState;
  /** Answers a single-biome question. */
  onChoose: (biome: BiomeId) => void;
  /** Ticks or unticks a biome in a multi-biome question. */
  onToggle: (biome: BiomeId) => void;
  /** Checks a multi-biome answer. */
  onCheck: () => void;
  /** Answers a reverse question. */
  onPick: (speciesId: string) => void;
  onNext: () => void;
}

/** Keys typed into these go to the field, not to the quiz. Checkboxes take quiz keys. */
export function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest('input:not([type="checkbox"]), textarea, select, [contenteditable="true"]') !==
      null
  );
}

const names = (ids: readonly BiomeId[]) => ids.map((id) => getBiome(id).name).join(', ');

/** "7 / 20", or the repeat badge with "1 / 3", with a full sentence for screen readers. */
export function QuizProgress({ state }: { state: QuizState }) {
  const pos = roundPosition(state);
  return (
    <p className="quiz__progress">
      {state.stage === 'repeat' && <span className="badge">{t.quiz.repeatBadge}</span>}
      <span aria-hidden="true">{t.quiz.progress(pos.n, pos.total)}</span>
      <span className="visually-hidden">
        {state.stage === 'repeat'
          ? t.quiz.repeatLabel(pos.n, pos.total)
          : t.quiz.progressLabel(pos.n, pos.total)}
      </span>
    </p>
  );
}

/** True on the first question of a round: the page has just opened, so focus stays where it is. */
export function isRoundStart(state: QuizState): boolean {
  return state.stage === 'main' && state.index === 0;
}

/** The question on screen: a reverse question, or a question about the biomes of one species. */
export function QuizScreen(props: Props) {
  const question = currentQuestion(props.state);
  if (!question) return null;
  return isSpeciesQuestion(question) ? (
    <ReverseQuiz
      state={props.state}
      question={question}
      onPick={props.onPick}
      onNext={props.onNext}
    />
  ) : (
    <BiomeQuiz {...props} question={question} />
  );
}

function BiomeQuiz({
  state,
  question,
  onChoose,
  onToggle,
  onCheck,
  onNext,
}: Props & { question: BiomeQuestion }) {
  const species = findSpecies(question.speciesId);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const verdictRef = useRef<HTMLHeadingElement>(null);
  const answered = state.status === 'answered';
  const multi = isMultiQuestion(question);
  // The question a "tick at least one" message belongs to; a new question clears it.
  const questionKey = `${state.stage}-${state.index}`;
  const [needOneFor, setNeedOneFor] = useState<string | null>(null);
  const needOne = needOneFor === questionKey;
  const setNeedOne = (on: boolean) => setNeedOneFor(on ? questionKey : null);
  // The question whose Russian and English names are revealed, on the page and in the lightbox.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealed = revealedFor === questionKey;
  const reveal = () => setRevealedFor(questionKey);
  const lightbox = useLightbox(species ? [species] : [], questionKey);

  function check() {
    if (state.chosen.length === 0) {
      setNeedOne(true);
      return;
    }
    onCheck();
  }

  // Keyboard: biome keys choose (or tick), Enter checks a multi-biome answer and moves on.
  // A held key repeats keydown events; those are ignored so feedback is never skipped.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (isDialogOpen() || e.ctrlKey || e.metaKey || e.altKey || e.repeat || isTyping(e.target))
        return;
      if (state.status === 'asking') {
        const biome = biomeForKey(catalog.biomes, e.key);
        if (biome) {
          e.preventDefault();
          if (multi) {
            onToggle(biome);
            setNeedOneFor(null);
          } else onChoose(biome);
        } else if (multi && e.key === 'Enter') {
          // Let links and buttons ("Provjeri") handle their own Enter.
          if (e.target instanceof HTMLElement && e.target.closest('a, button')) return;
          e.preventDefault();
          if (state.chosen.length === 0) setNeedOneFor(questionKey);
          else onCheck();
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
  }, [state.status, state.chosen.length, multi, questionKey, onChoose, onToggle, onCheck, onNext]);

  // A new question: start reading at the species name.
  // Mounted again after a reverse question, so "first" is known from the round, not the mount.
  const firstQuestion = useRef(isRoundStart(state));
  useEffect(() => {
    if (firstQuestion.current) {
      firstQuestion.current = false;
      return;
    }
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [questionKey]);

  // After an answer, bring the explanation into view if it is below the fold. A checked
  // multi-biome answer also takes focus: the "Provjeri" button it came from is gone.
  useEffect(() => {
    if (!answered) return;
    if (multi) verdictRef.current?.focus({ preventScroll: true });
    const el = feedbackRef.current;
    if (!el?.scrollIntoView) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight - 80) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [answered, multi]);

  if (!species) return null;

  const outcome = state.outcome;
  const congratulation = t.quiz.congratulations[state.index % t.quiz.congratulations.length];
  const streak = currentStreak(state);
  const primary = question.primaryBiome ? getBiome(question.primaryBiome) : undefined;
  const missed = question.biomes.filter((b) => !state.chosen.includes(b));

  const verdict =
    outcome === 'exact'
      ? `${t.quiz.correct}. ${congratulation}`
      : outcome === 'almost'
        ? t.quiz.almost
        : t.quiz.wrong;

  let lead = '';
  let announcement = '';
  if (answered && outcome) {
    if (multi) {
      lead =
        outcome === 'exact'
          ? t.quiz.rightLeadMulti
          : outcome === 'almost'
            ? t.quiz.almostLead(names(missed))
            : t.quiz.wrongLeadMulti;
      const word =
        outcome === 'exact'
          ? `${t.quiz.correct}.`
          : outcome === 'almost'
            ? t.quiz.almost
            : `${t.quiz.wrong}.`;
      announcement = t.quiz.announceMulti(word, names(question.biomes), primary?.name ?? null);
    } else {
      const correct = getBiome(question.biomes[0] as BiomeId);
      const chosen = getBiome(state.chosen[0] as BiomeId);
      lead = outcome === 'exact' ? t.quiz.rightLead(correct.name) : t.quiz.wrongLead(correct.name);
      announcement =
        outcome === 'exact'
          ? t.quiz.announceCorrect(correct.name)
          : t.quiz.announceWrong(chosen.name, correct.name);
    }
  }

  return (
    <div className="quiz">
      <div className="quiz__question">
        <QuizProgress state={state} />
        <Photo
          key={species.id}
          species={species}
          className="quiz__photo"
          onOpen={() => lightbox.open(species.id)}
          onError={() => lightbox.onPhotoError(species.id)}
        />
        <h1 ref={headingRef} tabIndex={-1} className="quiz__name">
          {species.name}
        </h1>
        <p className="quiz__scientific">
          <i lang="la">{species.scientificName}</i>
        </p>
        {revealed ? (
          <TranslatedNames key={questionKey} names={species.names} focus />
        ) : (
          <RevealButton onReveal={reveal} />
        )}
        <p className="quiz__ask" id="pitanje">
          {multi ? t.quiz.questionMulti : t.quiz.question}
          {multi && <span className="quiz__hint"> {t.quiz.multiHint(question.biomes.length)}</span>}
        </p>

        {/* Announced by screen readers when an answer is given. */}
        <p className="visually-hidden" role="status">
          {announcement}
        </p>
      </div>

      <div className="quiz__answers">
        <BiomePicker
          biomes={catalog.biomes}
          mode={multi ? 'multi' : 'single'}
          chosen={state.chosen}
          answer={answered ? { correct: question.biomes, primary: question.primaryBiome } : null}
          onPick={(b) => {
            if (multi) {
              onToggle(b);
              setNeedOne(false);
            } else onChoose(b);
          }}
          describedBy={multi ? 'pitanje' : undefined}
        />
        {multi && !answered && (
          <div className="quiz__check">
            <button
              type="button"
              className="button button--primary"
              aria-describedby={needOne ? 'oznaci-bar-jedan' : undefined}
              onClick={check}
            >
              {t.quiz.check}
            </button>
            {needOne && (
              <p id="oznaci-bar-jedan" className="form-error" role="alert">
                {t.quiz.needOne}
              </p>
            )}
          </div>
        )}
        <p className="quiz__keys">{multi ? t.quiz.multiKeyboardHint : t.quiz.keyboardHint}</p>
      </div>
      <div ref={feedbackRef} className="quiz__feedback">
        {answered && outcome && (
          <section
            className={`feedback feedback--${outcome === 'exact' ? 'right' : outcome === 'almost' ? 'almost' : 'wrong'}`}
            aria-labelledby="ishod"
          >
            <h2 id="ishod" ref={verdictRef} tabIndex={-1} className="feedback__verdict">
              {outcome === 'exact' ? (
                <CheckIcon />
              ) : outcome === 'almost' ? (
                <AlmostIcon />
              ) : (
                <CrossIcon />
              )}
              {verdict}
            </h2>
            {streak >= STREAK_MIN && <p className="feedback__streak">{t.quiz.streak(streak)}</p>}
            <p className="feedback__lead">{lead}</p>
            {multi && (
              <p className="feedback__biomes">
                {t.quiz.allBiomes(names(question.biomes))}
                {primary && <> {t.quiz.primaryLead(primary.name)}</>}
              </p>
            )}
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
      {lightbox.props && (
        <Lightbox {...lightbox.props} revealed={revealed} onReveal={reveal} showCredit={answered} />
      )}
    </div>
  );
}
