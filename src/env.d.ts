/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />
declare module '*.ink' {
  /** Compiled ink story as a JSON string (compiled at build time). */
  const json: string;
  export default json;
}
