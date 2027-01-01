import { svg, group, path, dot, line, grad, text, mono, rect, halo, stars, use, repeat,
  random, fmt, white, cyan, pink, cream, muted } from './svg.mjs';

const roofs = ['#392769','#8c5bff','#bb78ff','#5fb2ff','#36efff','#64ffdc'];
const roof = 'M-19 1.1L-2-7.7L19-1.1L2 7.7Z';

// Two oblique basis vectors define the streets. Painter's order is the sum
// of the grid coordinates. Equal counts always get exactly the same height.
export function layout(days) {
  const max = Math.max(20, ...days.map(d => d[1]));
  const blocks = days.map(([date, count], i) => {
    const slot = i + 7;
    const col = slot % 31, row = Math.floor(slot / 31);
    const level = Math.log1p(count) / Math.log1p(max);
    return { date, count, col, row, x: 260 + col * 24 - row * 19,
      y: 150 + col * 7.5 + row * 10, level,
      tier: count ? Math.ceil(level * 5) : 0 };
  }).sort((a, b) => (a.col + a.row) - (b.col + b.row));
  // Keep even a peak on the back street below the panel's top edge.
  const span = Math.min(179, ...blocks.filter(b => b.count).map(b => (b.y-55)/b.level));
  return blocks.map(b => ({ ...b, height: b.count ? +(16 + span*b.level).toFixed(3) : 3 }));
}

function building({ date, count, x, y, col, row, height: h, tier }) {
  const info = `data-date="${date}" data-count="${count}" data-height="${h}"`;
  const title = `<title>${date} · ${fmt(count)} contribution${count === 1 ? '' : 's'}</title>`;
  if (count === 0) return group(x, y, title + use('empty'), 1, info);
  const r = random(Number(date.replaceAll('-', '')) * 2017);
  const color = roofs[tier];
  const phase = (col + row) % 5;
  const walls = path(`M-19 1.1L2 7.7v${h}l-21-6.6Z`, 'url(#west)') +
    path(`M2 7.7L19 -1.1v${h}l-17 8.8Z`, 'url(#east)') +
    line(`M2 7.7v${h}M-18 1v${h}`, color, 1, 'opacity=".22"');
  const panes = ['', '', '', ''];
  // Rows of windows are drawn in the local coordinate system of each face.
  for (let i = 6; i < h-3; i += 8) {
    for (const dx of [-15,-9,-3,5,11]) {
      if (r() > .37) continue;
      const dy = i + (dx < 0 ? (dx+19)*.31 + 1 : 7.7 - (dx-2)*.52);
      panes[Math.floor(r()*4)] += `M${dx} ${dy.toFixed(1)}l3 ${dx < 0 ? 1 : -1.6}v3.6l-3 ${dx < 0 ? -1 : 1.6}Z`;
    }
  }
  const windows = panes.map((d, i) => d && path(d, [cream,'#6aeaff','#d4b4ff','#ff93cc'][i],
    i % 2 ? `class="w${(phase+i)%5}"` : '')).join('');
  const mast = tier === 5 ? line('M-3 0v-15', '#abe5ff', 1.4) +
    dot(-3,-15,2.3,'#ff759c') + halo(-3,-15,9,9,'glow2',.75) : '';
  const light = halo(0,0,40,26,tier < 4 ? 'glow0':'glow1',.54);
  const top = `<g class="w${phase}">${light}</g>` +
    path(roof, color, 'stroke="#dadcff" stroke-width=".7" stroke-opacity=".65"') +
    line('M-19 1.1L2 7.7L19 -1.1', '#f2fbff', 1.6, 'opacity=".7"') + mast;
  const rise = `<g class="rise" style="transform-origin:0 ${h}px;animation-delay:${col*32}ms">${walls + windows + top}</g>`;
  return group(x, +(y-h).toFixed(3), title + rise, 1, info);
}

function sky() {
  const r = random(104);
  const mountains = repeat(3, i => {
    let d = 'M-20 560';
    for (let x=-20; x<1080; x+=20) {
      const y = Math.round(244 + i*42 + 40*Math.sin(x/108 + i) - r()*36);
      d += `L${x} ${y}`;
    }
    return path(d+'V560Z',['#7039a7','#372376','#171440'][i], 'opacity=".56"');
  });
  const moon = group(900, 100,
    halo(0,0,133,133,'glow3',.4) + halo(0,0,78,78,'glow3',.78) +
    dot(0,0,48,'url(#moon)') +
    `<g fill="#f5b4bf" opacity=".35">${repeat(16, () => {
      const angle = r()*Math.PI*2, radius = 40*Math.sqrt(r());
      return dot(Math.round(radius*Math.cos(angle)),Math.round(radius*Math.sin(angle)),Math.ceil(r()*6),'#efb8af');
    })}</g>` +
    path('M-143 21h67l10-5h47l18 5h43l21 4h-188Zm136 11h32l7-4h43l7 3h49l-34 4H5Z','#d8a2f9','opacity=".65"')
  );
  const streaks = [[478,84,1],[755,60,.64],[120,74,.47]].map(([x,y,s]) =>
    group(x,y,`<g class="shoot">${path('M0 0L124 -43L1 2Z','url(#streak)')}${dot(1,1,1.8,white)}</g>`,s)).join('');
  return rect(0,550,1040,160,'#0b0821') + rect(0,0,1040,560,'url(#sky)') + halo(570,260,640,235,'glow2',.28) +
    halo(0,260,390,200,'glow0',.55) + stars(1040,325,195,719) + moon + streaks +
    mountains + rect(0,210,1040,350,'url(#haze)');
}

function highway() {
  const route = 'M19 269L780 507L1010 386';
  const cars = repeat(12, i => {
    const reverse = i % 2;
    const color = reverse ? cream : '#ff668e';
    const light = halo(0,0,15,9,reverse?'glow3':'glow2',.69) + rect(-4,-1.4,8,2.8,color,1);
    const x = 30 + i*63;
    return `<g transform="translate(${x} ${x*.3125 + (reverse ? 3 : -3)})" class="car${reverse}" style="animation-delay:-${i*1.71}s">${light}</g>`;
  });
  return path('M19 269L249 148L1010 386v19L780 526L19 288Z','#090822') +
    line('M19 285L780 523L1010 402', '#7541de', 2) +
    line('M780 523L1010 402', cyan, 2) +
    path('M19 269L249 148L1010 386L780 507Z','#160e3b') +
    line(route,'#433069',14) + line(route,'#151336',11) +
    line(route,'#9584ef',1,'stroke-dasharray="8 12"') +
    group(22,270, cars) + repeat(10, i => dot(31+i*76,282+i*23.8,1.8,cyan,'class="pulse"')) +
    repeat(6, i => dot(792+i*41,511-i*21.6,1.8,pink,'class="twinkle"'));
}

export const totals = days => ({
  contributions: days.reduce((sum, [, n]) => sum + n, 0),
  active: days.filter(([, n]) => n > 0).length
});

export function city(data, mobile) {
  const { contributions } = totals(data.days);
  const date = d => new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
  });
  const period = date(data.days[0][0]) + ' – ' + date(data.asOf);
  const name = `Night City · ${fmt(contributions)} contributions · ${period}`;
  const defs = grad('sky', ['#050617','#21104c','#762e98','#3c146c','#0e0a26']) +
    grad('west', ['#292051','#100b2b','#0b0823']) +
    grad('east', ['#151435','#07091f','#040519']) +
    grad('moon', ['#fffde7','#fff3ce','#ffcfdd']) +
    '<linearGradient id="haze" x2="0" y2="1"><stop stop-color="#110a2d" stop-opacity="0"/><stop offset="1" stop-color="#0b0821"/></linearGradient>' +
    '<linearGradient id="streak"><stop stop-color="#bcdeff"/><stop offset="1" stop-color="#dfceff" stop-opacity="0"/></linearGradient>' +
    `<g id="empty">${path('M-19 -1.9L2 4.7L19 -4.1v3L2 7.7L-19 1.1Z','#0a0923')}${path(roof, '#291c51', 'transform="translate(0 -3)" stroke="#583e8a" stroke-width=".8"')}</g>`;
  const animation = repeat(5, i => `.w${i}{animation:lights ${4+i*1.2}s ease-in-out -${i*1.87}s infinite}`) +
    `@keyframes build{from{transform:scaleY(.82)}to{transform:scaleY(1)}}
    .rise{animation:build 1.15s cubic-bezier(.19,.78,.31,1) backwards}
    @keyframes eastbound{from{transform:translate(0px,-3px)}to{transform:translate(753px,232px)}}
    @keyframes westbound{from{transform:translate(753px,238px)}to{transform:translate(0px,3px)}}
    .car0{animation:eastbound 19s linear infinite}.car1{animation:westbound 21s linear infinite}
    @keyframes fall{0%,70%{transform:translate(90px,-31px);opacity:0}78%{opacity:1}91%,100%{transform:translate(-62px,22px);opacity:0}}
    .shoot{animation:fall 9s ease-in infinite}`;
  const legend = text(0,0,'Less',17,muted) + repeat(6, i =>
    rect(51 + i*23,-14,17,17,roofs[i],4)) + text(197,0,'More',17,muted);
  const label = mono(0,0,'NIGHT CITY',20,cyan,4) +
    text(0,67,fmt(contributions),65,white,700,'letter-spacing="-2"') +
    text(10 + fmt(contributions).length*35,65,'contributions',25,white,500) +
    text(1,104,period,20,muted);
  const content = sky() + halo(512,395,545,180,'glow0',.28) + highway() +
    layout(data.days).map(building).join('\n') +
    group(40,mobile ? 488 : 415,label,mobile ? 1.65 : 1) +
    group(mobile ? 560 : 747,mobile ? 655 : 553,legend,mobile ? 1.78 : 1);
  return svg(name,1040,mobile ? 705 : 580,content,defs,animation);
}
