import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Layout } from './components/Layout';
import { catalog, findSpecies } from './content/catalog';
import type { BiomeId } from './content/types';
import { drawRound, type Random } from './quiz/draw';
import { readProgress, resetProgress, writeProgress } from './quiz/progress';
import { currentQuestion, quizReducer, startRound, type QuizState } from './quiz/reducer';
import { navigate, useRoute, type Route } from './router';
import { AtlasScreen } from './screens/AtlasScreen';
import { BiomeScreen } from './screens/BiomeScreen';
import { CreditsScreen } from './screens/CreditsScreen';
import { SourcesScreen } from './screens/SourcesScreen';
import { SpeciesScreen } from './screens/SpeciesScreen';
import { QuizScreen } from './screens/QuizScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { StartScreen } from './screens/StartScreen';
import { t } from './texts';

// Only referenced in development, so the production build leaves it out entirely.
const ContactSheet = import.meta.env.DEV ? lazy(() => import('./dev/ContactSheet')) : null;

const ALL_BIOMES = catalog.biomes.map((b) => b.id);

/**
 * The round in progress and the learned set live here, at the top of the app, so a visit
 * to the atlas does not lose the round. The round is not kept across restarts.
 */
function useQuiz(random: Random) {
  const [round, setRound] = useState<QuizState | null>(null);
  const [chosenBiomes, setChosenBiomes] = useState<BiomeId[]>(ALL_BIOMES);
  const [learned, setLearned] = useState<Set<string>>(() => readProgress());

  const start = useCallback(() => {
    const drawn = drawRound(catalog.species, chosenBiomes, learned, random);
    setRound(startRound(drawn.map((s) => ({ speciesId: s.id, biome: s.biome }))));
  }, [chosenBiomes, learned, random]);

  const choose = useCallback(
    (biome: BiomeId) => {
      if (!round || round.status !== 'asking') return;
      const q = currentQuestion(round);
      // Only a first-attempt right answer counts as learned.
      if (q && round.stage === 'main' && q.biome === biome && !learned.has(q.speciesId)) {
        const next = new Set(learned).add(q.speciesId);
        writeProgress(next);
        setLearned(next);
      }
      setRound(quizReducer(round, { type: 'choose', biome }));
    },
    [round, learned],
  );

  const next = useCallback(() => {
    setRound((r) => (r ? quizReducer(r, { type: 'next' }) : r));
  }, []);

  const reset = useCallback(() => {
    resetProgress();
    setLearned(new Set());
  }, []);

  return { round, chosenBiomes, setChosenBiomes, learned, start, choose, next, reset };
}

export function App({ random = Math.random }: { random?: Random }) {
  const route = useRoute();
  const quiz = useQuiz(random);
  useFocusOnScreenChange(route);

  // Keep the address in step with the round: a finished round shows its results;
  // the quiz and results addresses without a round lead back to the start.
  const status = quiz.round?.status;
  useEffect(() => {
    if (route.screen === 'quiz' && status === 'done')
      navigate({ screen: 'results' }, { replace: true });
    else if (route.screen === 'quiz' && !status) navigate({ screen: 'start' }, { replace: true });
    else if (route.screen === 'results' && status !== 'done')
      navigate({ screen: 'start' }, { replace: true });
  }, [route.screen, status]);

  if (ContactSheet && route.screen === 'photo-review') {
    return (
      <Suspense fallback={null}>
        <ContactSheet />
      </Suspense>
    );
  }

  let screen;
  switch (route.screen) {
    case 'start':
      screen = (
        <StartScreen
          chosen={quiz.chosenBiomes}
          onChosenChange={quiz.setChosenBiomes}
          learnedCount={catalog.species.filter((s) => quiz.learned.has(s.id)).length}
          roundInProgress={!!quiz.round && quiz.round.status !== 'done'}
          onStart={() => {
            quiz.start();
            navigate({ screen: 'quiz' });
          }}
          onReset={quiz.reset}
        />
      );
      break;
    case 'quiz':
      screen = quiz.round && quiz.round.status !== 'done' && (
        <QuizScreen state={quiz.round} onChoose={quiz.choose} onNext={quiz.next} />
      );
      break;
    case 'results':
      screen = quiz.round?.status === 'done' && (
        <ResultsScreen
          state={quiz.round}
          onNewRound={() => {
            quiz.start();
            navigate({ screen: 'quiz' });
          }}
        />
      );
      break;
    case 'atlas':
      screen = <AtlasScreen />;
      break;
    case 'biome':
      screen = catalog.biomes.some((b) => b.id === route.biomeId) ? (
        <BiomeScreen biomeId={route.biomeId} />
      ) : (
        <NotFound />
      );
      break;
    case 'species':
      screen =
        findSpecies(route.speciesId)?.biome === route.biomeId ? (
          <SpeciesScreen biomeId={route.biomeId} speciesId={route.speciesId} />
        ) : (
          <NotFound />
        );
      break;
    case 'sources':
      screen = <SourcesScreen />;
      break;
    case 'credits':
      screen = <CreditsScreen />;
      break;
    default:
      screen = <NotFound />;
  }

  const roundOpen = !!quiz.round && quiz.round.status !== 'done';
  return (
    <Layout route={route} quizHref={roundOpen ? '#/kviz' : '#/'}>
      {screen}
    </Layout>
  );
}

function NotFound() {
  return (
    <>
      <h1>{t.notFound}</h1>
      <p>
        <a href="#/">{t.home}</a>
      </p>
    </>
  );
}

/**
 * After moving to another screen, put focus on its main heading, so keyboard and screen
 * reader users start reading the new screen from the top. Coming back from a species to
 * its biome (close link or browser back), return to that species in the list instead.
 * Nothing happens on first load.
 */
function useFocusOnScreenChange(route: Route) {
  const previous = useRef<Route | null>(null);
  const key = routeToKey(route);
  useEffect(() => {
    const prev = previous.current;
    previous.current = route;
    if (!prev) return;
    if (prev.screen === 'species' && route.screen === 'biome' && prev.biomeId === route.biomeId) {
      const card = document.querySelector<HTMLElement>(`[data-species="${prev.speciesId}"] a`);
      if (card) {
        card.focus({ preventScroll: true });
        card.scrollIntoView?.({ block: 'center' });
        return;
      }
    }
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (h1) {
      h1.tabIndex = -1;
      h1.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
    // Runs only when the screen changes; `route` is read through the key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

function routeToKey(route: Route): string {
  return JSON.stringify(route);
}
