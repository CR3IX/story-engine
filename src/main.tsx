import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/archivo/800.css';
import './ui/styles.css';
import './phone/phone.css';
import './blocks/evidence/v3/kinds.css';
import './blocks/evidence/visual/visual.css';
import { App } from './ui/App';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
