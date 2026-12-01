// The cache contains application assets only, never documents, recordings or models.
export const CACHE_PREFIX='language-platform-shell-';
export const CACHE_NAME=CACHE_PREFIX+'v1';
export const SHELL=Object.freeze(['/','/index.html','/app.js','/documents.js','/keyboard.js','/speech.js','/style.css','/text.js','/offline.js','/offline-policy.js','/manifest.webmanifest','/icon.svg']);
export function cachePath(url,method,origin){const u=new URL(url);return method==='GET'&&u.origin===origin&&!u.search&&SHELL.includes(u.pathname)?u.pathname:null;}
export function ownedOldCache(name){return name.startsWith(CACHE_PREFIX)&&name!==CACHE_NAME;}
