import { useEffect, useState, type ReactNode } from 'react';
import { catalog, getBiome } from '../content/catalog';
import { isMultiBiome, type Species } from '../content/types';
import { Credit } from '../components/Credit';
import { MontenegroMark } from '../components/MontenegroMark';
import { Photo } from '../components/Photo';
import { Lightbox } from '../components/Lightbox';
import { RevealButton, TranslatedNames } from '../components/RevealNames';
import { useLightbox } from '../components/useLightbox';
import { navigate, type Route } from '../router';
import { t } from '../texts';
import { isDialogOpen } from '../components/dialog';
import { isTyping } from './QuizScreen';

interface Props {
  /** The species in the order shown. */
  list: readonly Species[];
  /** Position from 1, as in the address; past the end shows the last species. */
  position: number;
  /** The address of a position. */
  routeFor: (position: number) => Route;
  /** What the cards are of: "Upoznaj životinje" or "Upoznaj životinje: Stepe". */
  context: string;
  /** The way back, above the card. */
  back: { href: string; label: string };
  /** The offer on the last card. */
  end: ReactNode;
}

/**
 * "Upoznaj životinje": one species at a time, best-known first, with no question and no
 * score. Each move changes the address, so the app's screen-change focus puts the reader
 * on the new name, and the browser's back button steps back.
 */
export function MeetScreen({ list, position, routeFor, context, back, end }: Props) {
  const total = list.length;
  const n = Math.min(position, total);

  // Left and right arrows move; a held key is ignored so species are not skipped unseen.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        isDialogOpen() ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        e.repeat ||
        isTyping(e.target)
      )
        return;
      const to = e.key === 'ArrowRight' ? n + 1 : e.key === 'ArrowLeft' ? n - 1 : 0;
      if (to < 1 || to > total) return;
      e.preventDefault();
      navigate(routeFor(to));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n, total, routeFor]);

  const backlink = (
    <p className="backlink">
      <a href={back.href}>{back.label}</a>
    </p>
  );
  const species = list[n - 1];
  const pageKey = species?.id ?? '';
  // The species whose Russian and English names are revealed, on the page and in the lightbox.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealed = revealedFor === pageKey;
  const reveal = () => setRevealedFor(pageKey);
  const lightbox = useLightbox(species ? [species] : [], pageKey);
  if (!species) {
    return (
      <div className="meet">
        {backlink}
        <h1>{context}</h1>
        <p>{t.meet.empty}</p>
        <p>
          <a href="#/">{t.meet.chooseBiomes}</a>
        </p>
      </div>
    );
  }

  const several = isMultiBiome(species);
  return (
    <article className="meet">
      {backlink}
      <p className="meet__context">
        <span>{context}</span>
        <span className="meet__position">
          <span aria-hidden="true">{t.meet.position(n, total)}</span>
          <span className="visually-hidden">{t.meet.positionLabel(n, total)}</span>
        </span>
      </p>
      <Photo
        key={species.id}
        species={species}
        className="meet__photo"
        onOpen={() => lightbox.open(species.id)}
        onError={() => lightbox.onPhotoError(species.id)}
      />
      <h1 className="meet__name">{species.name}</h1>
      <p className="meet__scientific">
        <i lang="la">{species.scientificName}</i>
      </p>
      {revealed ? (
        <TranslatedNames key={`names-${species.id}`} names={species.names} focus />
      ) : (
        <RevealButton onReveal={reveal} />
      )}
      <ul className="species__biomes meet__biomes">
        {species.biomes.map((id) => (
          <li key={id}>
            <span className="swatch" data-biome={id} aria-hidden="true" /> {getBiome(id).name}
            {several && species.primaryBiome === id && (
              <span className="biome-tag">{t.quiz.primary}</span>
            )}
          </li>
        ))}
      </ul>
      <p className="meet__explanation">{species.explanation}</p>
      {species.inMontenegro && <MontenegroMark />}
      <Credit credit={catalog.credits[species.id]} />

      <nav className="meet__nav" aria-label={t.meet.navLabel}>
        {n > 1 && (
          <button
            type="button"
            className="button button--quiet"
            onClick={() => navigate(routeFor(n - 1))}
          >
            {t.meet.previous}
          </button>
        )}
        {n < total && (
          <button
            type="button"
            className="button button--primary"
            onClick={() => navigate(routeFor(n + 1))}
          >
            {t.meet.next}
          </button>
        )}
      </nav>
      {n === total && (
        <div className="meet__end">
          <p>{t.meet.last}</p>
          {end}
        </div>
      )}
      <p className="quiz__keys">{t.meet.keyboardHint}</p>
      {lightbox.props && (
        <Lightbox {...lightbox.props} revealed={revealed} onReveal={reveal} showCredit />
      )}
    </article>
  );
}
