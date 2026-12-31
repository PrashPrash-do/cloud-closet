// Turns pasted order text (Myntra, Amazon, H&M, Ajio, Flipkart and similar) into closet items.
// Pure functions, no DOM, so it can be tested in Node.

export const CAT_RULES = [
  ['shoes', /\b(sneakers?|shoes?|loafers?|boots?|sandals?|slippers?|flip[- ]?flops?|heels?|sliders?|trainers?|oxfords?|derbys?|mules?|floaters?|crocs|ballerinas?|espadrilles?)\b/i],
  ['dress', /\b(dress(es)?|gown|saree|sari|lehenga|jumpsuit|playsuit|co[- ]?ord set|kaftan|anarkali|salwar suit|sherwani|romper)\b/i],
  ['outer', /\b(jackets?|blazers?|coats?|hoodies?|sweatshirts?|sweaters?|cardigans?|pullovers?|bombers?|shrugs?|windcheaters?|waistcoats?|puffers?|fleece|overshirts?|nehru jacket)\b/i],
  ['bottom', /\b(jeans?|trousers?|pants?|chinos?|shorts|skirts?|joggers?|track ?pants?|leggings?|jeggings?|palazzos?|churidars?|cargos?|dhotis?|pajamas?|pyjamas?|lowers?|culottes|salwar|bermudas?|capris?)\b|\bshort\b(?!\s*sleeve)/i],
  ['acc', /\b(caps?|hats?|beanies?|watch(es)?|belts?|scarf|scarves|stoles?|mufflers?|bags?|backpacks?|wallets?|sunglasses|glasses|ties?|socks?|gloves?|dupattas?|bracelets?|chains?|rings?|earrings?|handbags?|totes?)\b/i],
  ['top', /\b(t-?shirts?|tees?|shirts?|polos?|tops?|kurtas?|kurtis?|tanks?|crop tops?|blouses?|henleys?|tunics?|vests?|camisoles?|singlets?|jerseys?|bodysuits?)\b/i]
];
const NOISE = /(₹|\brs\.?\s*\d|\binr\b|\bmrp\b|\d+\s*%\s*off|\bqty\b|quantity|order\s*(id|no|number|#|placed|date)|ordered on|delivered|delivery|arriv|shipping|shipped|track|invoice|return|refund|exchange|sold by|seller|rated|rating|payment|subtotal|total|discount|coupon|gst|\bcod\b|address|pincode|phone|mobile|email|view details|buy it again|write a (product )?review|help|cancel|replace)/i;

export const COLORS = [
  ['navy blue', '#1d2a4d'], ['sky blue', '#8fb2e6'], ['light blue', '#8fb2e6'], ['dark blue', '#1d2a4d'], ['royal blue', '#2c4fc4'],
  ['off white', '#ece8df'], ['light grey', '#c9ccd3'], ['light gray', '#c9ccd3'], ['dark grey', '#383b42'], ['dark gray', '#383b42'],
  ['olive green', '#5d6b3b'], ['bottle green', '#1f5b3f'], ['mint green', '#a8dcc0'], ['rust', '#a8481f'],
  ['black', '#1b1c20'], ['white', '#f1f1f3'], ['grey', '#8a8d96'], ['gray', '#8a8d96'], ['charcoal', '#383b42'], ['navy', '#1d2a4d'],
  ['blue', '#3d66c4'], ['denim', '#3b5a8c'], ['red', '#c23a3a'], ['maroon', '#6e1f2b'], ['burgundy', '#6e1f2b'], ['wine', '#6e1f2b'],
  ['pink', '#e58aa8'], ['peach', '#f0b79a'], ['orange', '#e07b2d'], ['mustard', '#c9a227'], ['yellow', '#e8c93a'],
  ['olive', '#5d6b3b'], ['green', '#3f8f5b'], ['teal', '#2b8a8a'], ['turquoise', '#2fb5b0'], ['purple', '#6a4aa8'], ['lavender', '#b7a6e0'], ['violet', '#6a4aa8'],
  ['beige', '#d9c7a3'], ['cream', '#efe5cf'], ['khaki', '#c2a878'], ['tan', '#b58a5a'], ['brown', '#5a3a2a'], ['coffee', '#5a3a2a'], ['camel', '#b58a5a'], ['silver', '#b9bcc4'], ['gold', '#c9a64a']
];
const VIBE_RULES = [
  [/\b(formal|blazer|oxford|derby|dress shirt|trouser|waistcoat|suit)\b/i, ['work', 'formal']],
  [/\b(polo|chino|loafer|oxford shirt)\b/i, ['work', 'casual']],
  [/\b(t-?shirt|tee|jeans?|denim)\b/i, ['casual']],
  [/\b(hoodie|sweatshirt|sweater|fleece|cardigan|pullover)\b/i, ['cozy', 'casual']],
  [/\b(track ?pants?|jogger|sports?|running|gym|training|dri[- ]?fit|athletic|activewear|yoga)\b/i, ['sporty']],
  [/\b(sneakers?|trainers?|sliders?)\b/i, ['casual', 'street']],
  [/\b(cargo|oversized|graphic|bomber|baggy|streetwear|boots?)\b/i, ['street']],
  [/\b(kurta|kurti|lehenga|saree|sari|sherwani|anarkali|ethnic|festive|nehru)\b/i, ['formal', 'party']],
  [/\b(dress|gown|jumpsuit|playsuit|party|sequin|satin|heels?)\b/i, ['party', 'date']],
  [/\b(linen|solid|plain|basic|minimal)\b/i, ['minimal']]
];

export function classify(name){
  for(const [cat, re] of CAT_RULES) if(re.test(name)) return cat;
  return null;
}
export function findColor(text){
  const t = ' ' + text.toLowerCase() + ' ';
  for(const [w, hex] of COLORS) if(new RegExp('\\b' + w + '\\b').test(t)) return {name: w, hex};
  return null;
}
export function guessVibes(name){
  const out = new Set();
  for(const [re, v] of VIBE_RULES) if(re.test(name)) v.forEach(x => out.add(x));
  if(!out.size) out.add('casual');
  return [...out];
}
export function guessShape(name, cat){
  const n = name.toLowerCase();
  if(cat === 'shoes') return /oxford|derby|loafer|formal|boot|heel/.test(n) ? 'oxfords' : 'sneakers';
  if(cat === 'dress') return 'dress';
  if(cat === 'acc') return 'cap';
  if(cat === 'bottom') return /short|bermuda/.test(n) ? 'shorts' : /trouser|chino|formal|palazzo|pant/.test(n) && !/jean|denim/.test(n) ? 'trousers' : 'jeans';
  if(cat === 'outer') return /hoodie|sweatshirt|sweater|fleece|pullover/.test(n) ? 'hoodie' : 'jacket';
  if(/full sleeve|long sleeve/.test(n)) return 'longsleeve';
  if(/\bshirt\b/.test(n) && !/t-?shirt/.test(n)) return 'shirt';
  return 'tee';
}

function cleanLine(l){
  return l.replace(/\s+/g, ' ')
    .replace(/[•·|▪►»›]+/g, ' ')
    .replace(/\b(size|sz|colou?r|qty|quantity)\s*[:\-]\s*[^,;()]*/ig, '')
    .replace(/(₹|rs\.?|inr|\$)\s*[\d,]+(\.\d+)?/ig, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ').replace(/^[\s\-–—:,.]+|[\s\-–—:,.]+$/g, '').trim();
}
function sizeNear(lines, i){
  for(const k of [i, i+1, i+2]){
    const l = lines[k]; if(!l) continue;
    const m = l.match(/\b(?:size|sz)\s*[:\-]?\s*(XXS|XS|S|M|L|XL|XXL|XXXL|3XL|4XL|\d{2}(?:\.\d)?|free size|one size)\b/i);
    if(m) return m[1].toUpperCase();
  }
  return null;
}
function colorNear(lines, i){
  for(const k of [i, i+1, i+2]){
    const l = lines[k]; if(!l) continue;
    const m = l.match(/\bcolou?r\s*[:\-]\s*([A-Za-z ]{3,24})/i);
    if(m){ const c = findColor(m[1]); if(c) return c; }
  }
  return null;
}

export function parseOrderText(text){
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const out = [], seen = new Set();
  for(let i = 0; i < lines.length; i++){
    let line = lines[i];
    if(line.length < 5 || line.length > 220) continue;
    if(NOISE.test(line) && !classify(cleanLine(line))) continue;
    if(/^\W*(size|colou?r|qty|sold by|order|delivered)\b/i.test(line)) continue;
    let name = cleanLine(line);
    if(name.length < 5 || /^[\d\W]+$/.test(name)) continue;
    const cat = classify(name);
    if(!cat) continue;
    // Myntra style: brand on the line above, product on this one
    const prev = lines[i-1];
    if(prev && /^(men|women|boys|girls|kids|unisex)\b/i.test(name) && prev.length < 28 && !classify(prev) && !NOISE.test(prev) && !/\d/.test(prev)) name = prev.trim() + ' ' + name;
    // Amazon style: drop the long catalogue code in brackets
    name = name.replace(/\([^)]*\b[A-Z0-9]{6,}[^)]*\)/g, '').replace(/\s{2,}/g, ' ').trim();
    // very long titles lose their middle, never the end where the version and size usually sit
    if(name.length > 160) name = name.slice(0, 110).replace(/\s+\S*$/, '') + ' \u2026 ' + name.slice(-40).replace(/^\S*\s+/, '');
    const key = name.toLowerCase();
    if(seen.has(key)) continue; seen.add(key);
    const color = findColor(name) || findColor(line) || colorNear(lines, i);
    out.push({name, cat, color: color ? color.hex : null, colorName: color ? color.name : null, size: sizeNear(lines, i), vibes: guessVibes(name)});
  }
  return out;
}

const VB = {tee:'18 14 164 170', longsleeve:'8 12 184 176', shirt:'8 12 184 176', jacket:'6 10 188 178', hoodie:'6 6 188 180', jeans:'42 10 116 180', trousers:'48 10 104 180', shorts:'36 10 128 106', sneakers:'12 76 182 76', oxfords:'16 82 174 66', dress:'28 8 144 182', cap:'36 46 162 92'};
const SHAPES = {
  tee: '<path d="M60 30 90 20Q100 38 110 20L140 30 177 64 154 84 138 72V180H62V72L46 84 23 64Z"/>',
  longsleeve: '<path d="M60 28 90 18Q100 36 110 18L140 28 186 122 163 132 138 82V182H62V82L37 132 14 122Z"/>',
  shirt: '<path d="M62 26 88 18 100 40 112 18 138 26 186 122 163 132 138 82V182H62V82L37 132 14 122Z"/><path d="M100 40V182" fill="none"/>',
  jacket: '<path d="M60 26 88 16 100 36 112 16 140 26 188 126 164 136 138 86V184H62V86L36 136 12 126Z"/><path d="M100 36V184" fill="none"/>',
  hoodie: '<path d="M62 30Q70 10 100 10T138 30L188 124 164 134 138 84V182H62V84L36 134 12 124Z"/><path d="M82 28Q100 52 118 28" fill="none"/>',
  jeans: '<path d="M55 15H145L153 186H109L100 76 91 186H47Z"/><path d="M55 30H145" fill="none"/>',
  trousers: '<path d="M58 15H142L148 186H106L100 70 94 186H52Z"/><path d="M58 28H142" fill="none"/>',
  shorts: '<path d="M55 15H145L158 112H108L100 62 92 112H42Z"/><path d="M55 30H145" fill="none"/>',
  sneakers: '<path d="M18 124Q18 92 52 88L88 82Q108 104 150 104Q188 106 188 128V142H18Z"/><path d="M18 134H188V146H18Z" fill="#f4f4f6"/>',
  oxfords: '<path d="M22 118Q22 94 50 90L84 86Q104 104 146 106Q184 108 184 128V140H22Z"/>',
  dress: '<path d="M76 14 94 14Q100 30 106 14L124 14 130 64 166 186H34L70 64Z"/>',
  cap: '<path d="M42 114Q42 52 100 52T158 114L192 122Q192 134 158 128H42Z"/>'
};
/** A flat colour-coded outline, shown only until the person adds a real photo of the piece. */
export function placeholderUrl(shape, hex){
  const vb = VB[shape] || '0 0 200 200', [, , vw, vh] = vb.split(' ').map(Number);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${vw * 4}" height="${vh * 4}" viewBox="${vb}"><g fill="${hex}" stroke="rgba(38,52,140,.35)" stroke-width="2" stroke-linejoin="round" opacity=".55" stroke-dasharray="6 4">${SHAPES[shape] || SHAPES.tee}</g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
