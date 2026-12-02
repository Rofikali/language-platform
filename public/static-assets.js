// Canonical explicit Free static asset contract. No discovery or wildcard admission.
const JS='text/javascript;charset=utf-8';
export const ASSETS=Object.freeze([
 ['_headers',null,false],
 ['app.js',JS,true],
 ['audio-analysis.js',JS,true],
 ['audio-controller.js',JS,true],
 ['audio-energy.js',JS,true],
 ['audio-resample.js',JS,true],
 ['audio-ui.js',JS,true],
 ['audio-wav.js',JS,true],
 ['audio-worker.js',JS,true],
 ['document-search.js',JS,true],
 ['document-templates.js',JS,true],
 ['documents.js',JS,true],
 ['docx-export.js',JS,true],
 ['icon.svg','image/svg+xml',true],
 ['index.html','text/html;charset=utf-8',true],
 ['keyboard.js',JS,true],
 ['manifest.webmanifest','application/manifest+json',true],
 ['microphone-controller.js',JS,true],
 ['microphone-lock.js',JS,true],
 ['microphone-pcm.js',JS,true],
 ['microphone-worklet.js',JS,true],
 ['offline-policy.js',JS,true],
 ['offline.js',JS,true],
 ['shell-integrity.js',JS,false],
 ['speech.js',JS,true],
 ['static-assets.js',JS,true],
 ['style.css','text/css;charset=utf-8',true],
 ['sw.js',JS,false],
 ['text.js',JS,true],
 ['transliteration.js',JS,true]
].map(([name,mime,cache])=>Object.freeze({name,mime,cache})));
export const PUBLIC_FILES=Object.freeze(ASSETS.map(a=>a.name));
export const HTTP_TYPES=Object.freeze(Object.fromEntries([['/','text/html;charset=utf-8'],...ASSETS.filter(a=>a.mime!==null).map(a=>['/'+a.name,a.mime])]));
export const SHELL_PATHS=Object.freeze(['/',...ASSETS.filter(a=>a.cache).map(a=>'/'+a.name)]);
