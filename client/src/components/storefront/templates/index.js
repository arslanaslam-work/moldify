// Page structures. A design's layout.template picks one; each provides its
// own Nav and Hero (and optionally replaces shared sections / card options).
import classic from './classic';
import minimal from './minimal';
import editorial from './editorial';
import luxury from './luxury';
import commercial from './commercial';
import artistic from './artistic';
import menu from './menu';
import showcase from './showcase';
import bold from './bold';

export const TEMPLATES = { classic, minimal, editorial, luxury, commercial, artistic, menu, showcase, bold };
export const getTemplate = (id) => TEMPLATES[id] || TEMPLATES.classic;
