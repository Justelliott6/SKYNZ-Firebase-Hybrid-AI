import {validateDraft} from './draft.js';

const storageKey='skynz-launch-canvas:v2';
const legacyKey='skynz-launch-canvas:v1';
const prefix=storageKey+':project:';
const named=title=>prefix+encodeURIComponent(title.trim().normalize('NFC'));
const active=storageKey+':last';

export function saveDesign(storage,draft) {
  const page=validateDraft(draft);
  const name=named(page.title);
  storage.setItem(name,JSON.stringify(page));
  storage.setItem(active,name);
  return page;
}

export function loadDesign(storage,title) {
  const key=title?named(title):storage.getItem(active);
  const raw=key?.startsWith(prefix)?storage.getItem(key):storage.getItem(storageKey)||storage.getItem(legacyKey);
  if(!raw) return null;
  return parseProject(raw);
}

export function projectTitles(storage) {
  const names=[];
  for (let i=0;i<storage.length;i++) {
    const key=storage.key(i);
    if(key?.startsWith(prefix)) names.push(decodeURIComponent(key.slice(prefix.length)));
  }
  return names.sort((a,b)=>a.localeCompare(b));
}

export function parseProject(text) {
  if(typeof text!=='string'||text.length>1000000) throw new Error('Select a page JSON under 1 MB.');
  return validateDraft(JSON.parse(text));
}
