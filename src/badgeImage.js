/**
 * Image d'un badge dessinée sur le téléphone (même dessin que sur la page publique).
 * Elle s'affiche même si le salarié n'a pas encore choisi de montrer son badge.
 */
const STYLES = {
  1: { bf: '#F4DDB5', ic: '#1D3557', ol: '#1D3557' },
  2: { bf: '#1B7F73', ic: '#FFFFFF', ol: '#0E4A43' },
  3: { bf: '#1D3557', ic: '#FFFFFF', ol: '#0B1B33' },
  syn: { bf: '#E0A92A', ic: '#1D3557', ol: '#1D3557' },
};
const FAMILLES = {
  'savoir-etre': { forme: 'circle', icone: 'people' },
  langage: { forme: 'pent', icone: 'speech' },
  recyclerie: { forme: 'hex', icone: 'recycle' },
  debarras: { forme: 'shield', icone: 'truck' },
  'espaces-verts': { forme: 'arch', icone: 'leaf' },
};

function forme(nom, s) {
  const a = `fill="${s.bf}" stroke="${s.ol}" stroke-width="3" stroke-linejoin="round"`;
  if (nom === 'pent') return `<polygon points="50,5 96,38 78,94 22,94 4,38" ${a}/>`;
  if (nom === 'shield') return `<path d="M50 5 L90 17 V50 C90 74 72 90 50 96 C28 90 10 74 10 50 V17 Z" ${a}/>`;
  if (nom === 'arch') return `<path d="M12 95 V48 C12 24 28 5 50 5 C72 5 88 24 88 48 V95 Z" ${a}/>`;
  if (nom === 'hex') return `<polygon points="4,50 27,10 73,10 96,50 73,90 27,90" ${a}/>`;
  return `<circle cx="50" cy="50" r="46" ${a}/>`;
}
function icone(nom, s) {
  const g = `fill="none" stroke="${s.ic}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  const ICONES = {
    speech: '<path d="M7 9 H41 V32 H22 L13 41 V32 H7 Z"/><path d="M15 18 H33 M15 25 H26"/>',
    recycle: '<path d="M24 6 L35 24 H13 Z"/><path d="M10 30 L6 40 H20"/><path d="M38 30 L42 40 H28"/><path d="M17 40 L24 30 L31 40"/>',
    truck: '<path d="M5 14 H30 V34 H5 Z"/><path d="M30 20 H40 L44 27 V34 H30"/><circle cx="14" cy="36" r="4"/><circle cx="36" cy="36" r="4"/>',
    leaf: '<path d="M10 38 C8 20 22 8 40 8 C42 26 30 40 10 38 Z"/><path d="M10 38 L28 20"/>',
    box: '<path d="M24 6 L42 14 V34 L24 42 L6 34 V14 Z"/><path d="M6 14 L24 22 L42 14 M24 22 V42"/>',
  };
  const c = ICONES[nom] || '<circle cx="17" cy="16" r="6"/><path d="M6 39 C6 30 11 27 17 27 C23 27 28 30 28 39"/><circle cx="33" cy="18" r="5"/><path d="M32 28 C38 27 43 30 43 38"/>';
  return `<svg x="30" y="24" width="40" height="40" viewBox="0 0 48 48"><g ${g}>${c}</g></svg>`;
}

export function imageBadge({ famille, niveau, synthese, icone: iconeBadge }) {
  const f = FAMILLES[famille] || FAMILLES['savoir-etre'];
  const s = synthese ? STYLES.syn : STYLES[niveau] || STYLES[1];
  let corps = forme(f.forme, s);
  if (synthese) corps += `<g transform="translate(50 50) scale(0.84) translate(-50 -50)">${forme(f.forme, { ...s, bf: 'none' })}</g>`;
  corps += icone(iconeBadge || f.icone, s);
  if (synthese) {
    corps += `<polygon points="50,69 52.6,75.6 59.7,76 54.2,80.5 56,87.4 50,83.5 44,87.4 45.8,80.5 40.3,76 47.4,75.6" fill="${s.ic}"/>`;
  } else {
    [40, 50, 60].forEach((x, i) => { corps += `<circle cx="${x}" cy="78" r="3.6" fill="${i < niveau ? s.ic : 'none'}" stroke="${s.ic}" stroke-width="1.8"/>`; });
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">${corps}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
