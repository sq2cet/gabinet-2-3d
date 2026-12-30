// Furniture registry (key = type in LAYOUT). A new piece of furniture = a new module (contract in common.js) registered
// here; every exported object with an id and build() becomes a catalog entry.
import * as instalacje from './instalacje.js';
import * as gabinet2 from './gabinet2.js';
import * as sekretarzyk from './sekretarzyk.js';
import * as krzeslo from './krzeslo.js';
import * as regal from './regal.js';
import * as sprzet from './sprzet.js';
import * as pax from './pax.js';
import * as kivik from './kivik.js';

export const CATALOG = Object.fromEntries([instalacje, gabinet2, sekretarzyk, krzeslo, regal, sprzet, pax, kivik]
  .flatMap(m => Object.values(m)).filter(d => d && typeof d === 'object' && d.id && typeof d.build === 'function').map(d => [d.id, d]));
