// Lets Node tools import .ink files the same way the Vite plugin does.
import { register } from 'node:module';
register('./ink-hooks.mjs', import.meta.url);
