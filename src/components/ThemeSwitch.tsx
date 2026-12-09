import { t } from '../texts';
import { useTheme, type ThemeChoice } from '../theme';

const CHOICES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: t.theme.system },
  { value: 'light', label: t.theme.light },
  { value: 'dark', label: t.theme.dark },
];

/** Three-way theme choice as a native radio group: arrow keys move, the label is read out. */
export function ThemeSwitch() {
  const { choice, setChoice } = useTheme();
  return (
    <fieldset className="theme-switch">
      <legend className="visually-hidden">{t.theme.label}</legend>
      {CHOICES.map((c) => (
        <label key={c.value} className="theme-switch__option">
          <input
            type="radio"
            name="theme"
            value={c.value}
            checked={choice === c.value}
            onChange={() => setChoice(c.value)}
          />
          <span>{c.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
