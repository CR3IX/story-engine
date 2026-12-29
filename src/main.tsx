import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/archivo/800.css';
import './ui/styles.css';
import './phone/phone.css';
import './blocks/evidence/v3/kinds.css';
import './blocks/evidence/visual/visual.css';
// Blocks v6 (docs/blocks-v6.md): the social app, the recap card, tone cues on message bubbles.
import './apps/social/social.css';
import './phone/recap.css';
import './apps/messages/tone.css';
import { App } from './ui/App';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
