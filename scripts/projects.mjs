import { svg, group, path, dot, line, grad, text, mono, rect, halo, stars, repeat,
  white, cyan, lilac, pink, cream, muted } from './svg.mjs';
import { icon } from './icons.mjs';

function platform(tint) {
  return halo(0,65,157,67,'glow0',.57) +
    path('M-141 58L-6 14L141 58v11l-135 49-147-49Z','#110e36','stroke="#7a51d7" stroke-width="2"') +
    path('M-141 58L-6 10L141 58L6 107Z','url(#stage)','stroke="#9e6aff" stroke-width="2"') +
    line('M-134 66L6 112L134 66',tint,2,'class="pulse"') +
    repeat(6,i => line(`M${-125+i*23} ${53-i*8}l144 48`,'#8058dc',1,'opacity=".4"')) +
    repeat(6,i => line(`M${-115+i*23} ${66+i*8}l133-47`,'#8058dc',1,'opacity=".4"'));
}

function bakery() {
  const awning = repeat(10,i => group(-78+i*11,-19,
    path('M0 0h11l-10 18h-11Z',i%2 ? '#ffe9bc':'#fc5bad') +
    path('M-10 18H1v3a5.5 5.5 0 1 1-11 0Z',i%2 ? '#ffbc91':'#af298b')));
  const bread = path('M-17 7q-2-13 8-13q8-7 17-1q12 0 10 14q-16 5-35 0Z','#ffb066','stroke="#ffe191" stroke-width="2"') +
    line('M-10-5l5 6M-2-8l5 6M6-7l5 6','#a34746',2.5);
  const front = rect(-78,-56,110,122,'#61326f') + rect(-78,-51,110,30,'#201339') +
    text(-70,-30,'BAKERY',20,'#ffe29e',700,'letter-spacing="1.5" class="twinkle"') +
    rect(-70,0,58,51,'#301842',2,'stroke="#f680bc" stroke-width="3"') +
    rect(-67,4,52,43,'url(#glass)') + line('M-67 27h52M-72 50h62','#ffc676',3) +
    repeat(6,i => group(-58+i%3*17,21+Math.floor(i/3)*21,bread,.41)) +
    rect(-5,-1,29,66,'#25163e',1,'stroke="#d28ddd" stroke-width="2"') +
    rect(-1,5,21,40,'url(#glass)') + dot(1,36,2,cream) + awning;
  return platform(pink) +
    path('M32-46L88-69V53L32 76Z','#341855') +
    path('M-78-80L-22-103L88-69L32-46Z','#8150bd','stroke="#ee9ee6" stroke-width="2"') +
    path('M-61-80L-22-96L72-68L32-52Z','#4b297e') +
    line('M36-40L84-59M36 65L84 46',pink,3,'class="twinkle"') +
    `<g transform="skewY(17)">${front}</g>` +
    `<g transform="skewY(-22)">${rect(44,3,34,40,'url(#glass)',1,'stroke="#fd92bc" stroke-width="3"')}
    ${line('M61 3v40M44 25h34','#74315b',3)}${dot(61,-9,4,cream)}${halo(61,-9,25,25,'glow3',.6)}</g>` +
    line('M-33-74v-15M-9-67v-16','#2b1649',4) +
    group(-21,-88,dot(0,0,24,'#46134d','stroke="#ff9dc6" stroke-width="3"') +
      halo(0,0,34,34,'glow2',.56) + bread) +
    group(60,59,path('M-7 10L0-17L20-13L27 17Z','#8e5482') +
      path('M-7 10L0-17L20-13L14 17Z','#2c1949','stroke="#ffc686" stroke-width="2"') +
      line('M3-9l11 3M1-3l10 3M0 3l7 2',cream,2));
}

function monitor() {
  const plot = 'M-69 7l14-13 12 10 12-24 14 32 13-15 16 5 19-26 13 15 19-12';
  const screen = rect(-95,-87,184,127,'#171235',9,'stroke="#5cc9ff" stroke-width="3"') +
    rect(-87,-78,168,100,'#090b29',4) +
    repeat(3,i => dot(-76+i*8,-68,2.2,[pink,cream,cyan][i])) +
    line('M-75-53H68M-75-34H68M-75-15H68M-75 4H68','#2c2253',1.4) +
    path(plot+'V15H-69Z','#2a5491','opacity=".38"') +
    line(plot,cyan,3,'stroke-linejoin="round"') +
    repeat(9,i=>rect(-70+i*15,-45,8,4+(i*5)%14,i%3? lilac : pink,1,'class="twinkle"')) +
    dot(-3,31,2.5,cyan,'class="pulse"') +
    group(40,-54,rect(-7,-19,74,45,'#291e54',6,'stroke="#c18aff" stroke-width="2"') +
      repeat(3,i=>rect(3,-11+i*12,50-i*11,5,[pink,lilac,cyan][i],2,'class="pulse"'))) +
    group(-111,-7,rect(0,0,40,44,'#231853',6,'stroke="#7e77fa" stroke-width="2"') +
      icon('code',7,8,27,cyan));
  return platform(cyan) +
    path('M-44 54L-12 42L41 59L11 72Z','#6049d4','stroke="#9a8ffc" stroke-width="2"') +
    path('M-17 23H14V57L-17 48Z','#715cc8') + path('M14 31l12-4v25l-12 5Z','#312075') +
    path('M-95-109l11-5 185 48V59l-12 6-6-118Z','#746ada') +
    `<g transform="skewY(15)">${screen}</g>` +
    path('M-94 52l26-8 80 26-24 9Z','#100c32','stroke="#8c72ff" stroke-width="2"') +
    repeat(3,i=>line(`M${-83+i*6} ${52-i*2}l69 23`,cyan,1.5,'stroke-dasharray="5 2"')) +
    halo(-15,65,90,20,'glow1',.23);
}

function journal() {
  const page = path('M0 1Q-33-24-81-24l-31 56q68 2 112 33Z','#43276d','stroke="#e391ff" stroke-width="3"') +
    path('M0-8Q-38-34-81-33l-29 55q63 4 110 35Z','#9388ed') +
    path('M0-14Q-38-41-81-39l-29 55q65 3 110 34Z','url(#paper)') +
    repeat(5,i=>line(`M${-72-4*i} ${-26+8*i}q37 4 ${56-i*3} ${17-i}`,'#7450c3',2.7));
  return platform(lilac) + group(0,11, page + `<g transform="scale(-1 1)">${page}</g>` +
    path('M44 28l15-5 14 26-10-1-3 7Z','#ff5eb2')) +
    halo(0,-26,97,103,'glow1',.45) +
    path('M-56-60L-10 42H10L56-60Z','#43f6ff','opacity=".12"') +
    `<g class="float">${icon('code',-42,-96,84,cyan)}${dot(-60,-40,3,pink)}
    ${dot(51,-70,3,lilac)}${line('M-75-39v-21M68-15v-38M50-7v-22M-51-10v-14',cyan,1.5,'class="pulse"')}</g>`;
}

const art = { bakery, monitor, journal };
const colors = { bakery: pink, monitor: cyan, journal: lilac };

// Text in an SVG image cannot reflow like HTML. Budget widths by glyph and
// wrap on word boundaries, recalculating the card height for each layout.
function width(s, size) {
  return [...s].reduce((n, c) => n + (/[ .,ilI'!]/.test(c) ? .27 : /[MWmw@]/.test(c)
    ? .87 : /[A-Z]/.test(c) ? .69 : /[frt-]/.test(c) ? .36 : .56), 0)*size;
}
function wrap(s, size, maxWidth) {
  const rows = [''];
  for (const word of s.split(' ')) {
    const trial = (rows.at(-1) + ' ' + word).trim();
    if (width(trial, size) > maxWidth) rows.push(word);
    else rows[rows.length-1] = trial;
  }
  return rows;
}

export function project(p, url, mobile) {
  const tint = colors[p.id];
  const [w, pad, max, size] = mobile ? [600,28,544,25] : [1040,40,647,22];
  const rows = wrap(p.description,size,max);
  const yTitle = mobile ? 273 : 99;
  const titleSize = Math.min(mobile ? 43 : 37, Math.floor(max / width(p.title,1.08)));
  const lineHeight = mobile ? 34 : 30;
  const yDesc = yTitle + (mobile ? 47 : 42);
  let x = pad, y = yDesc + (rows.length-1)*lineHeight + 28;
  const techSize = mobile ? 21 : 17;
  let tags = '';
  for (const [i,name] of p.stack.entries()) {
    const tagWidth = Math.ceil(width(name,techSize)*1.04) + (mobile ? 53 : 49);
    if ((mobile && i===3) || x+tagWidth > pad+max+20) { x=pad; y+=54; }
    tags += group(x,y,rect(0,0,tagWidth,40,'#191335',11,'stroke="#49376e" stroke-width="1.4"') +
      icon(name,10,9,22,tint) + text(40,mobile ? 27 : 26,name,techSize,white,500));
    x += tagWidth+9;
  }
  const h = y + 72;
  const badge = url ? 'Public repo' : 'Private Project';
  const badgeWidth = mobile ? 204 : 165;
  const label = group(pad,mobile ? 91 : 25,
    rect(0,0,badgeWidth,mobile?40:32,'#1e173d',18,'stroke="#514073"') +
    icon(url ? 'link':'lock',12,mobile ? 9:7,mobile?21:18,muted) +
    text(mobile?43:37,mobile?27:22,badge,mobile?21:17,muted,500)) +
    mono(mobile ? pad : pad+badgeWidth+22,mobile ? 174:47,p.label.toUpperCase(),mobile?20:16,tint,1.5);
  const illustration = group(mobile ? 445 : 850,mobile ? 125 : h/2,art[p.id](),mobile ? .86 : 1.06);
  const body = rect(0,0,w,h,'#0c0922') +
    halo(mobile?465:872,mobile?117:h/2,mobile?300:474,251,'glow0',.34) +
    halo(w,h,420,230,p.id==='bakery'?'glow2':'glow1',.13) +
    group(mobile ? 260 : 674,0,stars(w-260,mobile?232:h,49,19)) +
    illustration + label + text(pad,yTitle,p.title,titleSize,white,700,'letter-spacing="-.9"') +
    rows.map((row,i)=>text(pad,yDesc+i*lineHeight,row,size,muted)).join('') + tags;
  const defs = grad('stage',['#4a2596','#231555']) +
    grad('glass',['#fc86b1','#ffb35f','#873453']) +
    grad('paper',['#fff3ff','#bcb5ff']);
  return svg(`${p.title} · ${badge} · ${p.label}. ${p.description} ${p.stack.join(', ')}.`, w,h,body,defs);
}
