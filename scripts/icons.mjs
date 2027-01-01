import { group, rect, dot, line, path, repeat, text, cyan, white } from './svg.mjs';

const strokes = {
  repo: 'M5 18V5q0-2 2-2h12v18H7a2 2 0 0 1 0-4h12M9 7h6M9 11h3',
  stars: 'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
  people: 'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M16 3a4 4 0 0 1 0 8M17 14q5 0 5 7',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4M16 3v4M8 15l3 3 5-5',
  lock: 'M6 10h12q2 0 2 2v8q0 1-2 1H6q-2 0-2-1v-8q0-2 2-2M7 10V7a5 5 0 0 1 10 0v3M12 14v3',
  link: 'M4 20L20 4M6 4h14v14',
  Frontend: 'M2 4h20v16H2ZM2 9h20M6 6.5h.3M9 6.5h.3M6 13h6M6 16h11',
  APIs: 'M5 4H3v16h2M19 4h2v16h-2M9 9l-3 3 3 3M15 9l3 3-3 3',
  Databases: 'M4 6v12c0 5 16 5 16 0V6M4 6c0-5 16-5 16 0s-16 5-16 0M4 12c0 5 16 5 16 0',
  code: 'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
  'Node.js': 'M12 1l9.6 5.5v11L12 23l-9.6-5.5v-11ZM8 16V8l8 8V8',
  SQLite: 'M4 6v12c0 5 16 5 16 0V6M4 6c0-5 16-5 16 0s-16 5-16 0M4 12c0 5 16 5 16 0',
  Express: 'M2 12h8a4 4 0 1 0-8 0q0 7 8 4M13 8l8 9M21 8l-8 9'
};

export function icon(name, x, y, size, color = cyan) {
  let shape;
  switch (name) {
    case 'JavaScript': case 'TypeScript':
      shape = rect(1,1,22,22,name === 'JavaScript' ? '#ffe16b' : '#478eff',3) +
        text(4,19,name === 'JavaScript' ? 'JS' : 'TS',13,name === 'JavaScript' ? '#211334' : white,700);
      break;
    case 'React':
      shape = dot(12,12,2,cyan) + repeat(3, i =>
        `<ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(${i*60} 12 12)" stroke="${cyan}" stroke-width="1.3" fill="none"/>`);
      break;
    case 'Dart':
      shape = path('M1 8L8 1h7l8 8v12H9Z','#50ddfa') +
        path('M1 8l8-1 14 14H9Z','#3ea1ff') + path('M9 21L7 14l8 7Z','#274dc8');
      break;
    case 'Flutter':
      shape = path('M2 12L14 0h7L5.5 15.5ZM7 17l7-7h7L10.5 20.5Z','#5ee7ff') +
        path('M7 17l3.5-3.5L21 24h-7Z','#4d94ff');
      break;
    case 'Rust':
      shape = dot(12,12,9,'none','stroke="#ffb089" stroke-width="3.5" stroke-dasharray="2.4 1.37"') +
        dot(12,12,8,'none','stroke="#ffb089" stroke-width="1.8"') + text(7,17,'R',13,'#ffb089',700);
      break;
    case 'Tauri 2':
      shape = line('M9 11a6 6 0 1 1 6 3','#ffda69',2.4) + dot(15,8,1.6,'#ffda69') +
        line('M15 13a6 6 0 1 1-6-3',cyan,2.4) + dot(9,16,1.6,cyan);
      break;
    default:
      shape = line(strokes[name] ?? strokes.code, name === 'Node.js' ? '#88ea94' : color, 1.9,
        'stroke-linejoin="round" stroke-linecap="round"');
  }
  return group(x,y,shape,size/24);
}
