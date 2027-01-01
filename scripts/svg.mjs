export const cyan = '#58f7fa', lilac = '#bd93ff', pink = '#ff8eda', cream = '#ffe4a0';
export const white = '#f6f5ff', muted = '#c6c5e7';
export const fmt = n => n.toLocaleString('en-US');
export const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
export function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}
export const text = (x, y, label, size, color = white, weight = 400, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" ${extra}>${esc(label)}</text>`;
export const mono = (x, y, label, size = 17, color = cyan, spacing = 3) =>
  text(x, y, label, size, color, 700, `class="mono" letter-spacing="${spacing}"`);
export const rect = (x, y, w, h, color, rx = 0, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}" ${extra}/>`;
export const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, color, w = 1, extra = '') =>
  path(d, 'none', `stroke="${color}" stroke-width="${w}" ${extra}`);
export const dot = (x, y, r, color, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${extra}/>`;
export const group = (x, y, content, scale = 1, extra = '') =>
  `<g transform="translate(${x} ${y}) scale(${scale})" ${extra}>${content}</g>`;
export const use = (id, x = 0, y = 0, extra = '') =>
  `<use xlink:href="#${id}" x="${x}" y="${y}" ${extra}/>`;
export const grad = (id, colors, direction = 'x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${direction}>${colors.map((c, i) =>
    `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const halo = (x, y, rx, ry, id, opacity = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${opacity}"/>`;

export function svg(title, w, h, content, defs = '', animation = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" id="still" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${esc(title)}</title>
<defs>
<clipPath id="panel"><rect width="${w}" height="${h}" rx="22"/></clipPath>
${grad('night', ['#07071a', '#170d39', '#361359'])}
${grad('edge', ['#533d89', '#352556', '#4f4279'], 'x2="1" y2="1"')}
${['#7d40ff','#00eaff','#ff52bb','#ffebae'].map((c, i) =>
  `<radialGradient id="glow${i}"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
<path id="spark" d="M0-8Q.6-.7 6 0Q.6.7 0 8Q-.6.7-6 0Q-.6-.7 0-8Z"/>
${defs}
</defs>
<style>
text{font-family:Arial,Helvetica,sans-serif}
.mono{font-family:'Courier New',monospace}
@media (prefers-reduced-motion:no-preference){
@keyframes glint{0%,100%{opacity:1}50%{opacity:.28}}
@keyframes lights{0%,35%,100%{opacity:1}42%,82%{opacity:.16}}
@keyframes hover{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.twinkle{animation:glint 4s ease-in-out infinite}
.pulse{animation:glint 2.7s ease-in-out -1.3s infinite}
.float{animation:hover 6s ease-in-out infinite}
${animation}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
#still:target *{animation:none!important}
</style>
<g clip-path="url(#panel)">${rect(0,0,w,h,'url(#night)')}${content}</g>
${rect(1,1,w-2,h-2,'none',21,'stroke="url(#edge)" stroke-width="2"')}
</svg>
`;
}

export function stars(w, h, count, seed) {
  const r = random(seed);
  return repeat(4, layer => {
    const color = [white, '#bdaeff', '#abedff', '#fff7db'][layer];
    const points = repeat(Math.ceil(count / 4), i => {
      const x = Math.floor(r() * w), y = Math.floor(r() * h);
      return i % 19 === 0 ? group(x, y, use('spark'), (.48 + r() * .54).toFixed(2))
        : dot(x, y, (.45 + r() * 1.15).toFixed(1), color, `opacity="${(.24 + r() * .72).toFixed(2)}"`);
    });
    return `<g fill="${color}" class="twinkle" style="animation-delay:-${layer * .83}s">${points}</g>`;
  });
}

// Decorative, flat skyline for the masthead and the project divider.
export function horizon(w, y, scale = 1) {
  const r = random(7351);
  let result = '';
  for (let layer = 0; layer < 3; layer++) {
    let x = 0, walls = '', lights = '', trim = '';
    while (x < w / scale) {
      const width = Math.floor(9 + r() * 20);
      const tower = r() > .82;
      const h = Math.round((tower ? 87 : 30) * (r() * .5 + .5) +
        Math.sin(x * .016) * 9 + 13 - layer * 6);
      const top = -h;
      walls += `M${x} 0v${top}h${width}V0Z`;
      if (tower) {
        walls += `M${x+3} ${top}v-6h${width-6}v6M${x+6} ${top}v-17h1v17`;
        trim += `M${x+6} ${top-17}v-2M${x} ${top}h${width}`;
      }
      for (let i=3;i<width-1;i+=5) {
        for (let j=4;j<h;j+=7) if (r()<.34) lights += `M${x+i} ${j-h}h2`;
      }
      x += width + Math.floor(r() * 4);
    }
    const tint = ['#9768fe', '#9078ff', '#48f9ff'][layer];
    result += `<g opacity="${[.35,.78,1][layer]}">` +
      path(walls, ['#6329a7','#291557','#0a0925'][layer]) +
      line(lights, tint, 2, 'class="twinkle"') + line(trim, layer === 1 ? pink : tint, 1.6) + '</g>';
  }
  return group(0, y, result, scale);
}
