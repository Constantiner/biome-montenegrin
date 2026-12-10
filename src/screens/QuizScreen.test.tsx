import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { catalog, findSpecies } from '../content/catalog';
import { quizReducer, startRound, type Question } from '../quiz/reducer';
import { expectNoAxeViolations } from '../test/axe';
import { t } from '../texts';
import { QuizScreen } from './QuizScreen';

function question(id: string): Question {
  const s = findSpecies(id);
  if (!s) throw new Error(`No species ${id}`);
  return { speciesId: s.id, biomes: s.biomes, primaryBiome: s.primaryBiome };
}

// Two steppe species: saiga, then the American bison.
const QUESTIONS = [question('sajga'), question('bizon')];

function Harness({ questions = QUESTIONS }: { questions?: Question[] }) {
  const [state, dispatch] = useReducer(quizReducer, questions, startRound);
  return (
    <QuizScreen
      state={state}
      onChoose={(biome) => dispatch({ type: 'choose', biome })}
      onToggle={(biome) => dispatch({ type: 'toggle', biome })}
      onCheck={() => dispatch({ type: 'check' })}
      onPick={(speciesId) => dispatch({ type: 'pick', speciesId })}
      onNext={() => dispatch({ type: 'next' })}
    />
  );
}

const saiga = findSpecies('sajga');

describe('QuizScreen', () => {
  it('shows the photo, both names and the question, and gives nothing away', async () => {
    const { container } = render(<Harness />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sajga');
    expect(screen.getByText(saiga?.scientificName ?? '')).toBeInTheDocument();
    expect(screen.getByText('U kom biomu živi?')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAccessibleName('Fotografija: Sajga');
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.queryByText(saiga?.explanation ?? '')).not.toBeInTheDocument();
    expect(screen.queryByText(/Tačno|Netačno/)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('a right answer is marked green with check and "Tačno", congratulated and explained', async () => {
    const { container } = render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /Stepe/ }));
    const option = screen.getByRole('button', { name: /Stepe/ });
    expect(option).toHaveClass('is-right');
    expect(option).toHaveTextContent('Tačno');
    expect(screen.getByRole('heading', { level: 2, name: /Tačno\. Bravo!/ })).toBeInTheDocument();
    expect(screen.getByText(saiga?.explanation ?? '')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Tačno. Biom: Stepe.');
    expect(screen.getByText(/^Foto:/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('a wrong answer marks the choice red and the right biome green, and is announced', async () => {
    render(<Harness />);
    await userEvent.keyboard('7'); // Savane
    expect(screen.getByRole('button', { name: /Savane/ })).toHaveClass('is-wrong');
    expect(screen.getByRole('button', { name: /Savane/ })).toHaveTextContent('Netačno');
    expect(screen.getByRole('button', { name: /Stepe/ })).toHaveClass('is-right');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Netačno. Izabrao si Savane. Tačan odgovor je Stepe.',
    );
    expect(screen.getByText(saiga?.explanation ?? '')).toBeInTheDocument();
  });

  it('a second choice is ignored', async () => {
    render(<Harness />);
    await userEvent.keyboard('7');
    await userEvent.keyboard('4');
    await userEvent.click(screen.getByRole('button', { name: /Tundra/ }));
    expect(screen.getByRole('button', { name: /Savane/ })).toHaveClass('is-wrong');
    expect(screen.getByRole('button', { name: /Tundra/ })).not.toHaveClass('is-wrong');
    expect(screen.getByRole('status')).toHaveTextContent('Izabrao si Savane');
  });

  it('Enter moves to the next question with no biome marked', async () => {
    render(<Harness />);
    await userEvent.keyboard('4');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Američki bizon');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(document.querySelector('.is-right, .is-wrong')).toBeNull();
  });

  it('a photo that cannot load is replaced by a placeholder and the question still works', async () => {
    render(<Harness />);
    fireEvent.error(screen.getByRole('img'));
    const placeholder = screen.getByRole('img', { name: 'Fotografija: Sajga' });
    expect(placeholder).toHaveTextContent('Fotografija nije dostupna');
    await userEvent.keyboard('4');
    expect(screen.getByRole('button', { name: /Stepe/ })).toHaveClass('is-right');
  });
});

// The wolf: tundra (key 1), taiga (key 2, primary) and deciduous forest (key 3).
const wolf = findSpecies('vuk');
const WOLF_FIRST = [question('vuk'), question('sajga')];

describe('QuizScreen, multi-biome question', () => {
  it('asks in which biomes, says how many, and offers checkboxes and "Provjeri"', async () => {
    const { container } = render(<Harness questions={WOLF_FIRST} />);
    expect(wolf?.biomes).toEqual(['tajga', 'tundra', 'listopadne-sume']);
    expect(screen.getByText('U kojim biomima živi?')).toBeInTheDocument();
    expect(screen.getByText(/Živi u 3 bioma\./)).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')).toHaveLength(12);
    // The answers keep the fixed biome order, whatever the species' primary biome.
    const answerNames = screen.getAllByRole('checkbox').map((c) => c.closest('label')?.textContent);
    catalog.biomes.forEach((b, i) => expect(answerNames[i]).toContain(b.name));
    expect(screen.getByRole('group', { name: 'Izaberi biom' })).toHaveAccessibleDescription(
      /Živi u 3 bioma/,
    );
    expect(screen.getByRole('button', { name: 'Provjeri' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('"Provjeri" with nothing ticked explains instead of checking', async () => {
    render(<Harness questions={WOLF_FIRST} />);
    await userEvent.click(screen.getByRole('button', { name: 'Provjeri' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Označi bar jedan biom.');
    expect(screen.queryByText(wolf?.explanation ?? '')).not.toBeInTheDocument();
  });

  it('exact answer: "Tačno", all biomes named, primary pointed out and announced', async () => {
    const { container } = render(<Harness questions={WOLF_FIRST} />);
    for (const name of [/^Tundra/, /^Tajga/, /^Listopadne/]) {
      await userEvent.click(screen.getByRole('checkbox', { name }));
    }
    await userEvent.click(screen.getByRole('button', { name: 'Provjeri' }));
    expect(screen.getByRole('heading', { level: 2, name: /Tačno\./ })).toHaveFocus();
    const biomesLine = container.querySelector('.feedback__biomes');
    expect(biomesLine).toHaveTextContent(/Tajga, Tundra, Listopadne šume/);
    expect(biomesLine).toHaveTextContent(/Glavni biom: Tajga\./);
    expect(screen.getByRole('checkbox', { name: /^Tajga/ }).closest('label')).toHaveTextContent(
      'glavni biom',
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tačno. Biomi: Tajga, Tundra, Listopadne šume umjerenog pojasa. Glavni biom: Tajga.',
    );
    expect(screen.queryByRole('button', { name: 'Provjeri' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('primary ticked, one missed: "Skoro!" names what was missed', async () => {
    render(<Harness questions={WOLF_FIRST} />);
    await userEvent.keyboard('2'); // Tajga
    await userEvent.keyboard('1'); // Tundra
    await userEvent.click(screen.getByRole('button', { name: 'Provjeri' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Skoro!' })).toBeInTheDocument();
    expect(screen.getByText(/nisi označio: Listopadne šume umjerenog pojasa/)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /^Listopadne/ }).closest('label')).toHaveClass(
      'is-missed',
    );
    expect(screen.getByRole('status')).toHaveTextContent(/^Skoro! Biomi: Tajga, Tundra/);
  });

  it('a wrong biome ticked: "Netačno", the wrong one marked red', async () => {
    render(<Harness questions={WOLF_FIRST} />);
    await userEvent.keyboard('27'); // Tajga, Savane
    await userEvent.click(screen.getByRole('button', { name: 'Provjeri' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Netačno' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /^Savane/ }).closest('label')).toHaveClass(
      'is-wrong',
    );
    expect(screen.getByRole('status')).toHaveTextContent(/^Netačno\. Biomi:/);
  });

  it('no primary biome: no "glavni biom" anywhere', async () => {
    render(<Harness questions={[question('gavran')]} />);
    await userEvent.keyboard('1'); // Tundra
    await userEvent.click(screen.getByRole('button', { name: 'Provjeri' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Skoro!' })).toBeInTheDocument();
    expect(screen.queryByText(/glavni biom/i)).not.toBeInTheDocument();
  });

  it('keys tick biomes without checking the answer', async () => {
    render(<Harness questions={WOLF_FIRST} />);
    await userEvent.keyboard('1');
    await userEvent.keyboard('2');
    expect(screen.getByRole('checkbox', { name: /^Tundra/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^Tajga/ })).toBeChecked();
    expect(screen.queryByText(wolf?.explanation ?? '')).not.toBeInTheDocument();
    await userEvent.keyboard('1');
    expect(screen.getByRole('checkbox', { name: /^Tundra/ })).not.toBeChecked();
  });

  it('Enter checks, then moves on', async () => {
    render(<Harness questions={WOLF_FIRST} />);
    await userEvent.keyboard('2');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText(wolf?.explanation ?? '')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sajga');
    const biomes = screen.getByRole('group', { name: t.quiz.biomesLabel });
    expect(within(biomes).getAllByRole('button')).toHaveLength(12);
  });

  it('a held Enter checks once and stays on the feedback', () => {
    render(<Harness questions={WOLF_FIRST} />);
    fireEvent.keyDown(document.body, { key: '2' });
    fireEvent.keyDown(document.body, { key: 'Enter' });
    for (let i = 0; i < 5; i++) fireEvent.keyDown(document.body, { key: 'Enter', repeat: true });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vuk');
    expect(screen.getByText(wolf?.explanation ?? '')).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sajga');
  });
});

describe('QuizScreen, streak', () => {
  it('shows "N zaredom!" from three exact answers in a row', async () => {
    const steppe = ['sajga', 'bizon', 'prerijski-pas', 'hrcak'].map(question);
    render(<Harness questions={steppe} />);
    for (let i = 0; i < 2; i++) {
      await userEvent.keyboard('4');
      expect(screen.queryByText(/zaredom/)).not.toBeInTheDocument();
      await userEvent.keyboard('{Enter}');
    }
    await userEvent.keyboard('4');
    expect(screen.getByText('3 zaredom!')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('5');
    expect(screen.queryByText(/zaredom/)).not.toBeInTheDocument();
  });
});

// A reverse question about the tundra, then a biome question.
const REVERSE: Question = {
  kind: 'species',
  speciesId: 'sjeverni-jelen',
  biome: 'tundra',
  options: ['lav', 'sjeverni-jelen', 'dromedar', 'orangutan'],
};

describe('QuizScreen, reverse question', () => {
  it('names the biome and shows four species with photo and name', async () => {
    const { container } = render(<Harness questions={[REVERSE, question('sajga')]} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Koja od ovih životinja živi u biomu: Tundra?',
    );
    const group = screen.getByRole('group', { name: 'Izaberi životinju' });
    expect(group).toHaveAccessibleDescription(/Tundra/);
    expect(container.querySelectorAll('.species-option')).toHaveLength(4);
    // Each card also has its own button that opens the photo.
    expect(within(group).getAllByRole('button', { name: /^Uvećaj fotografiju/ })).toHaveLength(4);
    expect(container.querySelectorAll('.species-option img')).toHaveLength(4);
    await expectNoAxeViolations(container);
  });

  it('right answer: marked "Tačno", biomes under every species, the explanation, and announced', async () => {
    const { container } = render(<Harness questions={[REVERSE, question('sajga')]} />);
    await userEvent.click(screen.getByRole('button', { name: /^Sjeverni jelen/ }));
    expect(screen.getByRole('heading', { level: 2, name: /Tačno\./ })).toHaveFocus();
    for (const li of container.querySelectorAll('[data-option]'))
      expect(li.querySelector('.species-choice__biomes')).not.toBeNull();
    expect(screen.getByText(findSpecies('sjeverni-jelen')?.explanation ?? '?')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tačno. Sjeverni jelen (irvas) živi u biomu: Tundra.',
    );
    await expectNoAxeViolations(container);
  });

  it('wrong answer: marked "Netačno", the right one shown, and it comes back as a reverse question', async () => {
    const { container } = render(<Harness questions={[REVERSE, question('sajga')]} />);
    await userEvent.click(screen.getByRole('button', { name: /^1?\s*Lav/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Netačno' })).toBeInTheDocument();
    expect(container.querySelector('[data-option="lav"]')).toHaveClass('is-wrong');
    expect(container.querySelector('[data-option="sjeverni-jelen"]')).toHaveTextContent(
      'tačan odgovor',
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Netačno. Lav ne živi u biomu Tundra. Tačan odgovor: Sjeverni jelen (irvas).',
    );
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('4'); // Sajga: Stepe
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Ponavljanje')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('biomu: Tundra?');
  });

  it('keys 1 to 4 pick the species in the order shown; Enter moves on', async () => {
    render(<Harness questions={[REVERSE, question('sajga')]} />);
    await userEvent.keyboard('3');
    expect(document.querySelector('[data-option="dromedar"]')?.classList.contains('is-wrong')).toBe(
      true,
    );
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sajga');
  });

  it('a biome key does not answer a reverse question beyond 4', async () => {
    render(<Harness questions={[REVERSE]} />);
    await userEvent.keyboard('7');
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });
});

describe('QuizScreen, Russian and English names', () => {
  const wolfNames = findSpecies('vuk')?.names;
  const sajgaNames = findSpecies('sajga')?.names;

  it('hidden until asked, then shown without labels', async () => {
    const { container } = render(<Harness questions={[question('vuk'), question('sajga')]} />);
    expect(screen.queryByText(wolfNames?.ru ?? '?')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    expect(container.querySelector('.translated-names')).toHaveTextContent(
      `${wolfNames?.ru} ${wolfNames?.en}`,
    );
    await expectNoAxeViolations(container);
  });

  it('hidden at the start of each question, also when the same species comes back', async () => {
    render(<Harness questions={[question('sajga'), question('vuk')]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    expect(screen.getByText(sajgaNames?.ru ?? '?')).toBeInTheDocument();
    await userEvent.keyboard('1'); // wrong: Sajga lives in the steppe
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vuk');
    expect(screen.queryByText(wolfNames?.ru ?? '?')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Prikaži prevod' })).toBeInTheDocument();
  });

  it('does not change the outcome: revealed, then answered exactly, counts as exact', async () => {
    render(<Harness questions={[question('sajga'), question('vuk')]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    await userEvent.keyboard('4'); // Stepe
    expect(screen.getByRole('heading', { level: 2, name: /Tačno\./ })).toBeInTheDocument();
  });

  it('one button in a reverse question reveals the names on all four cards', async () => {
    const { container } = render(<Harness questions={[REVERSE, question('sajga')]} />);
    expect(screen.getAllByRole('button', { name: 'Prikaži prevod' })).toHaveLength(1);
    expect(container.querySelector('.translated-names')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    for (const id of REVERSE.kind === 'species' ? REVERSE.options : []) {
      const names = findSpecies(id)?.names;
      expect(container.querySelector(`[data-option="${id}"] .translated-names`)).toHaveTextContent(
        `${names?.ru} ${names?.en}`,
      );
    }
    expect(screen.queryByRole('button', { name: 'Prikaži prevod' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
    // The next question starts hidden.
    await userEvent.keyboard('2');
    await userEvent.keyboard('{Enter}');
    expect(container.querySelector('.translated-names')).toBeNull();
  });
});

describe('QuizScreen, photo lightbox', () => {
  const openPhoto = () =>
    userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Sajga' }));

  it('pressing the photo opens the lightbox and gives no answer; no credit before the answer', async () => {
    render(<Harness />);
    await openPhoto();
    const dialog = screen.getByRole('dialog', { name: 'Fotografija: Sajga' });
    expect(dialog).toHaveTextContent('Sajga');
    expect(dialog).not.toHaveTextContent('Foto:');
    expect(dialog).not.toHaveTextContent('Stepe');
    expect(
      screen.queryByRole('heading', { level: 2, name: /Tačno|Netačno/ }),
    ).not.toBeInTheDocument();
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Uvećaj fotografiju: Sajga' })).toHaveFocus();
  });

  it('while it is open, biome keys and Enter do nothing', async () => {
    render(<Harness />);
    await openPhoto();
    fireEvent.keyDown(window, { key: '4' });
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(
      screen.queryByRole('heading', { level: 2, name: /Tačno|Netačno/ }),
    ).not.toBeInTheDocument();
    expect(document.querySelector('.is-right, .is-wrong')).toBeNull();
  });

  it('follows the translation of the question and has no button of its own; the next question starts hidden', async () => {
    render(<Harness />);
    await openPhoto();
    const hidden = screen.getByRole('dialog');
    expect(within(hidden).queryByText(saiga?.names.en ?? '?')).not.toBeInTheDocument();
    expect(within(hidden).queryByRole('button', { name: 'Prikaži prevod' })).toBeNull();
    await userEvent.click(within(hidden).getByRole('button', { name: 'Zatvori' }));

    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    await openPhoto();
    expect(
      within(screen.getByRole('dialog')).getByText(saiga?.names.en ?? '?'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Zatvori/ }));

    await userEvent.click(screen.getByRole('button', { name: /Stepe/ }));
    await openPhoto();
    expect(screen.getByRole('dialog')).toHaveTextContent('Foto:');
    await userEvent.click(screen.getByRole('button', { name: /Zatvori/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Dalje' }));
    expect(screen.queryByText(findSpecies('bizon')?.names.en ?? '?')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Uvećaj fotografiju/ }));
    expect(
      within(screen.getByRole('dialog')).queryByText(findSpecies('bizon')?.names.en ?? '?'),
    ).not.toBeInTheDocument();
  });
});

describe('QuizScreen, reverse question photo lightbox', () => {
  it('the enlarge button chooses no species; the lightbox steps through the four, without credit or biome', async () => {
    const { container } = render(<Harness questions={[REVERSE, question('sajga')]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Lav' }));
    expect(screen.queryByRole('heading', { level: 2, name: /Tačno|Netačno/ })).toBeNull();
    const dialog = screen.getByRole('dialog');
    expect(screen.getByText('Fotografija 1 od 4')).toBeInTheDocument();
    expect(dialog).not.toHaveTextContent('Foto:');
    expect(dialog).not.toHaveTextContent('Savane');
    // Keys 1 to 4 belong to the page, which waits while the lightbox is open.
    fireEvent.keyDown(window, { key: '2' });
    expect(screen.queryByRole('heading', { level: 2, name: /Tačno|Netačno/ })).toBeNull();
    for (const name of ['Sjeverni jelen', 'Jednogrba kamila', 'Bornejski orangutan']) {
      await userEvent.click(within(dialog).getByRole('button', { name: 'Sljedeća fotografija' }));
      expect(dialog).toHaveTextContent(name);
    }
    await userEvent.click(within(dialog).getByRole('button', { name: /Zatvori/ }));
    expect(
      screen.getByRole('button', { name: 'Uvećaj fotografiju: Bornejski orangutan' }),
    ).toHaveFocus();
    await expectNoAxeViolations(container);

    // Closed: the keys work again.
    fireEvent.keyDown(window, { key: '2' });
    expect(screen.getByRole('heading', { level: 2, name: /Tačno\./ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Lav' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Foto:');
  });

  it('names revealed for the question show in the lightbox for each of the four', async () => {
    render(<Harness questions={[REVERSE, question('sajga')]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Lav' }));
    expect(within(screen.getByRole('dialog')).queryByText('Lion')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Zatvori' }));

    await userEvent.click(screen.getByRole('button', { name: 'Prikaži prevod' }));
    await userEvent.click(screen.getByRole('button', { name: 'Uvećaj fotografiju: Lav' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Lion')).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sljedeća fotografija' }));
    expect(
      within(dialog).getByText(findSpecies('sjeverni-jelen')?.names.en ?? '?'),
    ).toBeInTheDocument();
  });
});
