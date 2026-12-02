import {SHELL_PATHS} from './static-assets.js';
// The cache contains application assets only, never documents, recordings or models.
export const CACHE_PREFIX='language-platform-shell-';
export const CACHE_NAME=CACHE_PREFIX+'v12';
export const SHELL=SHELL_PATHS;
export function cachePath(url,method,origin){const u=new URL(url);return method==='GET'&&u.origin===origin&&!u.search&&SHELL.includes(u.pathname)?u.pathname:null;}
export function ownedOldCache(name){return name.startsWith(CACHE_PREFIX)&&name!==CACHE_NAME;}
