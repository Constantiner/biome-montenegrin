import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { applyThemeChoice, readThemeChoice } from './theme';
import './styles.css';

// The pre-paint script already set the page theme; this also tells the desktop app's frame.
applyThemeChoice(readThemeChoice());

const root = document.getElementById('root');
if (!root) throw new Error('Nedostaje element #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
