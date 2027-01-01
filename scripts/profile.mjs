import { svg, group, dot, line, grad, text, mono, rect, halo, stars, horizon,
  fmt, white, cyan, lilac, pink, cream, muted } from './svg.mjs';
import { icon } from './icons.mjs';
import { totals } from './city.mjs';

export function header(config, avatar, mobile) {
  const [w, h] = mobile ? [600,300] : [1040,288];
  const x = mobile ? 475 : 855, y = mobile ? 122 : 127;
  const defs = grad('rim',[cyan,'#7d6bff',pink],'x2=".85" y2="1"') +
    '<clipPath id="portrait"><circle r="81"/></clipPath>';
  const frame = group(x,y,
    halo(0,0,158,148,'glow0',.92) +
    dot(0,0,91,'#110d2e','stroke="url(#rim)" stroke-width="4"') +
    `<image x="-81" y="-81" width="162" height="162" clip-path="url(#portrait)" xlink:href="${avatar}"/>` +
    '<g class="orbit">' +
    dot(0,0,103,'none','stroke="url(#rim)" stroke-width="1.7" stroke-dasharray="112 13 5 15 32 146"') +
    dot(-103,0,4,cyan) + dot(103,0,4,pink) + halo(-103,0,13,13,'glow1') + halo(103,0,13,13,'glow2') + '</g>',
    mobile ? .8 : .94);
  const x0 = mobile ? 28 : 44;
  const body = halo(w*.62,h, w*.77, h*.81,'glow0',.78) +
    halo(w*.22,h, w*.36,h*.45,'glow2',.5) + stars(w,h,90,952) +
    horizon(w,h,mobile ? .7 : .86) + frame +
    mono(x0, mobile ? 70 : 66, '@' + config.login, mobile ? 23 : 24,cyan,1) +
    text(x0-2,mobile ? 135 : 145,config.name,mobile ? 54 : 80,white,700,
      `letter-spacing="${mobile ? -2 : -3.5}"`) +
    text(x0,mobile ? 180 : 189,config.role,mobile ? 24 : 30,'#dedbff',400);
  return svg(config.name+' · '+config.role+' · @'+config.login,w,h,body,defs,
    '@keyframes spin{to{transform:rotate(360deg)}} .orbit{animation:spin 38s linear infinite}');
}

export function breakdown(data, config) {
  if (!data.languages.length) return config.projectLanguages;
  const total = data.languages.reduce((sum, [, n]) => sum + n, 0);
  const rows = data.languages.length > 4
    ? [...data.languages.slice(0,3), ['Other', data.languages.slice(3).reduce((s,[,n]) => s+n,0)]]
    : data.languages;
  return rows.map(([name, n]) => [name, n/total < .001 ? '<0.1%' : (100*n/total).toFixed(1)+'%', n/total]);
}

export function stats(data, config, mobile) {
  const compact = mobile && data.languages.length > 0 && data.languages.length < 3;
  const [w,h] = mobile ? [600,compact ? 545 : 657] : [1040,349];
  const metrics = [
    [data.repositories, 'Public repos', 'repo', cyan],
    [data.stars, 'Stars received', 'stars', cream],
    [data.followers, 'Followers', 'people', lilac],
    [totals(data.days).active, 'Active days', 'calendar', pink]
  ];
  const pad = mobile ? 28 : 42;
  const divider = mobile ? 335 : 178;
  let body = rect(0,0,w,h,'#0c0922') + halo(w*.85,0,w*.58,h*.9,'glow0',.18) +
    halo(0,h,w*.5,h*.6,'glow1',.08) + stars(w,58,15,827) +
    mono(pad,42,'GITHUB ACTIVITY',mobile ? 21 : 18,cyan,3);
  const cols = mobile ? 2 : 4;
  const dx = (w-pad)/cols;
  metrics.forEach(([number,label,symbol,tint], i) => {
    const x = pad + i%cols*dx, y = 72+Math.floor(i/cols)*127;
    body += icon(symbol,x,y+4,34,tint) + text(x+48,y+37,fmt(number),46,white,700) +
      text(x,y+76,label,mobile ? 25 : 21,muted);
    if(i%cols) body += line(`M${x-24} ${y-1}v84`,'#362858');
  });
  const rows = breakdown(data,config);
  const live = data.languages.length > 0;
  const subtitle = live ? 'public code by bytes' : 'by featured project';
  body += line(`M${pad} ${divider}H${w-pad}`,'#443366') +
    mono(pad,divider+47,'LANGUAGES',mobile ? 21 : 18,lilac,3) +
    text(mobile ? 212 : 191,divider+47,subtitle,mobile ? 21 : 18,muted);
  const columnWidth = (w-pad)/Math.min(cols,rows.length);
  if (live) {
    let x = pad;
    rows.forEach(([, , pct], i) => {
      const part = (w-2*pad)*pct;
      body += rect(x,divider+64,part,6,[cyan,lilac,pink,cream][i]);
      x += part;
    });
  }
  rows.forEach(([name, value], i) => {
    const x = pad + i%cols*columnWidth, y = divider+91+Math.floor(i/cols)*111;
    const size = Math.min(mobile ? 26 : 23, Math.floor((columnWidth-55) / (name.length*.64)));
    body += icon(name,x,y-3,31,[cyan,lilac,pink,cream][i]) +
      text(x+43,y+21,name,size,white,700) + (rows.length === 1
        ? text(w-pad,y+21,value,26,cyan,700,'text-anchor="end"')
        : text(x,y+55,value,mobile ? 23 : 19,muted));
  });
  const summary = metrics.map(([n,k]) => fmt(n)+' '+k.toLowerCase()).join(', ') +
    '. Languages ' + subtitle + ' · ' + rows.map(([n,v]) => n+' ('+v+')').join(', ');
  return svg(summary,w,h,body);
}

export function divider(mobile) {
  const w = mobile ? 600 : 1040;
  return svg('Featured projects',w,88, halo(w-150,70,300,100,'glow0',.6) +
    stars(w,88,26,143) + group(w-270,0,horizon(270,88,.72)) +
    mono(mobile ? 28 : 42,52,'FEATURED PROJECTS',mobile ? 23 : 21,cyan,3));
}
