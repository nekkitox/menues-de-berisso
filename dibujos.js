/* Dibujos de la app. Cada hamburguesa se arma capa por capa con lo que nombra la carta: no son fotos del plato. */
const DIBUJOS = (() => {
  const plano = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* Cada capa: [alto, dibujo a la altura y] */
  const CAPAS = {
    carne: [13, y => `<rect x="13" y="${y}" width="94" height="13" rx="6.5" fill="#5b3524"/><rect x="19" y="${y + 2}" width="60" height="3" rx="1.5" fill="#8a5a40"/>`],
    pollo: [13, y => `<path d="M12 ${y + 7}q3-8 12-6 6-3 14 0 8-3 16 0 9-3 16 0 9-3 16 0 10-2 22 1 6 6-1 11H20q-9 0-8-6z" fill="#d18d34"/><path d="M24 ${y + 4}h50" stroke="#f0bd6b" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="7 6"/>`],
    veggie: [13, y => `<rect x="13" y="${y}" width="94" height="13" rx="6.5" fill="#7d8438"/><path d="M22 ${y + 4}h70M28 ${y + 9}h60" stroke="#c3c46a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 9"/>`],
    cheddar: [5, y => `<path d="M9 ${y}h102l-9 5-7 0-8 8-9-8H52l-8 6-8-6H18z" fill="#ff9f1c"/><path d="M12 ${y + 1}h70" stroke="#ffc873" stroke-width="1.6"/>`],
    blanco: [5, y => `<path d="M9 ${y}h102l-9 5H84l-8 7-8-7H40l-8 8-8-8h-6z" fill="#fff0c4"/><path d="M14 ${y + 4}h84" stroke="#e2c987" stroke-width="1.4"/>`],
    azul: [5, y => `<path d="M9 ${y}h102l-9 5H84l-8 7-8-7H40l-8 8-8-8h-6z" fill="#fff0c4"/><g fill="#6d8fae"><circle cx="26" cy="${y + 2.5}" r="1.7"/><circle cx="44" cy="${y + 2}" r="1.4"/><circle cx="61" cy="${y + 3}" r="1.8"/><circle cx="77" cy="${y + 2}" r="1.4"/><circle cx="93" cy="${y + 2.5}" r="1.6"/></g>`],
    bacon: [7, y => `<path d="M8 ${y + 4}q8-7 17 0t17 0 17 0 17 0 17 0 17 0" fill="none" stroke="#a55f3c" stroke-width="6" stroke-linecap="round"/><path d="M10 ${y + 4}q7-6 15 0t17 0 17 0 17 0 17 0 16 0" fill="none" stroke="#f3cfa6" stroke-width="1.8"/>`],
    lechuga: [7, y => `<path d="M5 ${y + 3}q6-6 13-1 6-4 12 0 6-4 12 0 6-4 12 0 6-4 12 0 6-4 12 0 6-4 12 0 6-4 13 0 7-3 12 1-3 9-11 4-6 7-13 0-6 6-12 0-6 7-12 0-6 6-12 0-6 7-12 0-6 6-13 0-6 7-12 0-9 4-14-4z" fill="#62ad3a"/><path d="M14 ${y + 3}h88" stroke="#a8db76" stroke-width="1.6" stroke-dasharray="10 5"/>`],
    palta: [6, y => `<rect x="12" y="${y}" width="96" height="6" rx="3" fill="#9cbf4a"/><path d="M18 ${y + 2}h70" stroke="#d3e694" stroke-width="1.8" stroke-linecap="round"/>`],
    tomate: [6, y => `<rect x="15" y="${y}" width="42" height="6" rx="3" fill="#f58a45"/><rect x="61" y="${y}" width="42" height="6" rx="3" fill="#f58a45"/><path d="M20 ${y + 2}h30M66 ${y + 2}h30" stroke="#ffc49b" stroke-width="1.5"/>`],
    morron: [5, y => `<g fill="none" stroke="#e9762b" stroke-width="4" stroke-linecap="round"><path d="M18 ${y + 2}q12 4 24 0M48 ${y + 3}q12-4 24 0M80 ${y + 2}q10 4 22 0"/></g>`],
    berenjena: [6, y => `<rect x="16" y="${y}" width="40" height="6" rx="3" fill="#6b4a86"/><rect x="62" y="${y}" width="42" height="6" rx="3" fill="#6b4a86"/><path d="M21 ${y + 3}h30M67 ${y + 3}h32" stroke="#e6dcc0" stroke-width="2.4" stroke-linecap="round"/>`],
    cebolla: [5, y => `<path d="M16 ${y + 3}h26M46 ${y + 2}h24M74 ${y + 3}h28" stroke="#b77fcb" stroke-width="4" stroke-linecap="round"/><path d="M18 ${y + 2}h22M48 ${y + 1}h20M76 ${y + 2}h24" stroke="#f0dcf6" stroke-width="1.6"/>`],
    crispy: [7, y => `<path d="M12 ${y + 6}l7-6 6 6 7-6 7 6 7-6 6 6 7-6 7 6 7-6 7 6 7-6 6 6 7-6 6 6" fill="none" stroke="#dca03e" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`],
    papaspay: [6, y => `<path d="M12 ${y + 5}l9-4M22 ${y + 1}l10 4M34 ${y + 5}l9-4M45 ${y + 1}l10 4M57 ${y + 5}l9-4M68 ${y + 1}l10 4M80 ${y + 5}l9-4M91 ${y + 1}l10 4" stroke="#ffd45a" stroke-width="3" stroke-linecap="round"/>`],
    pepino: [5, y => `<g fill="#8fae3c"><rect x="18" y="${y}" width="24" height="5" rx="2.5"/><rect x="48" y="${y}" width="24" height="5" rx="2.5"/><rect x="78" y="${y}" width="24" height="5" rx="2.5"/></g>`],
    huevo: [8, y => `<path d="M10 ${y + 5}q8-6 22-4 12-6 30-3 14-3 26 2 14-1 22 5-6 6-20 3-10 5-24 1-16 5-28 0-20 4-28-4z" fill="#fffaf0"/><ellipse cx="60" cy="${y + 2}" rx="14" ry="5.5" fill="#ffb81f"/>`],
    jamon: [5, y => `<path d="M10 ${y + 1}q12 5 25 1t25 1 25 0 25 0" fill="none" stroke="#efb4b8" stroke-width="5" stroke-linecap="round"/>`]
  };
  /* Qué palabra de la carta pone cada capa de arriba */
  const REGLAS = [['huevo', /huevo/], ['papaspay', /papas pay/], ['crispy', /cebolla crispy/], ['cebolla', /cebolla(?! crispy)|criolla/], ['bacon', /panceta|bacon/], ['jamon', /jamon/],
    ['morron', /morron/], ['tomate', /tomate/], ['berenjena', /berenjena/], ['pepino', /pepin/], ['palta', /palta/], ['lechuga', /lechuga|verdes/]];
  const PAN = '<path d="M10 37q-2-33 50-34 52 1 50 34-1 3-5 3H15q-4 0-5-3z" fill="#d98c35"/><path d="M20 27q5-17 33-19" fill="none" stroke="#f3bf73" stroke-width="4" stroke-linecap="round"/><g fill="#fff0c9"><ellipse cx="50" cy="16" rx="3" ry="1.8"/><ellipse cx="66" cy="12" rx="3" ry="1.8"/><ellipse cx="80" cy="19" rx="3" ry="1.8"/><ellipse cx="63" cy="23" rx="3" ry="1.8"/><ellipse cx="92" cy="28" rx="3" ry="1.8"/><ellipse cx="38" cy="26" rx="3" ry="1.8"/></g>';

  const burger = (detalle, medallones) => {
    const t = plano(detalle);
    const base = /pollo/.test(t) ? 'pollo' : /veggie|quinoa/.test(t) ? 'veggie' : 'carne';
    const queso = /cheddar/.test(t) ? 'cheddar' : /roquefort|queso azul/.test(t) ? 'azul' : /queso|provoleta|muzza|danbo|dambo/.test(t) ? 'blanco' : '';
    const enCapas = t.replace(/salsa de tomate/g, ''); // la salsa no va dibujada como rodaja
    const capas = REGLAS.filter(([, r]) => r.test(enCapas)).map(([c]) => c);
    for (let i = 0; i < medallones; i++) { if (queso) capas.push(queso); capas.push(base); }
    let y = 36, s = '';
    for (const c of capas) { s += CAPAS[c][1](y); y += CAPAS[c][0]; }
    const abajo = `<path d="M11 ${y}h98v7q0 11-12 11H23Q11 ${y + 18} 11 ${y + 7}z" fill="#d98c35"/><path d="M11 ${y}h98v4H11z" fill="#f3cf94"/>`;
    return {svg: abajo + s + PAN, H: y + 20};
  };
  const cuadro = (b, w = 120) => { const L = Math.max(w, b.H); return `<svg viewBox="${(w - L) / 2} ${b.H - L} ${L} ${L}" aria-hidden="true">${b.svg}</svg>`; };
  const PAPAS = (x, y) => `<g transform="translate(${x} ${y})"><g fill="#ffd45a" stroke="#d99a24" stroke-width="1.4"><path d="M6 6h9v40H6zM19-4h9v50h-9zM32 3h9v43h-9zM44-7h9v53h-9zM56 5h9v41h-9z"/></g><path d="M0 28q35 14 72 0l-8 52H8z" fill="#7a3f86"/><path d="M6 36q30 12 60 0" stroke="#b77fcb" stroke-width="3" fill="none"/></g>`;
  const ICO = {
    papas: `<g transform="translate(24 24)">${PAPAS(0, 0)}</g>`,
    pollo: '<g fill="#d18d34"><path d="M18 60q0-22 24-20 22 2 18 24-4 20-24 16-18-4-18-20z"/><path d="M60 40q6-20 26-14 20 8 12 26-8 16-24 10-16-8-14-22z"/><path d="M58 88q0-18 20-18 22 2 20 20-4 16-22 14-18-2-18-16z"/></g><g stroke="#f3c678" stroke-width="4" stroke-linecap="round" fill="none"><path d="M28 54q6-7 14-5M70 38q6-6 13-4M68 84q5-6 12-5"/></g>',
    sanguche: '<path d="M12 46q0-26 48-26t48 26z" fill="#d98c35"/><path d="M26 38q8-10 26-11" stroke="#f3bf73" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M8 52q8-8 16 0t16 0 16 0 16 0 16 0 16 0 8 0v8H8z" fill="#62ad3a"/><rect x="12" y="60" width="96" height="9" rx="4" fill="#fff0c4"/><rect x="12" y="69" width="96" height="13" rx="6" fill="#8a5a40"/><path d="M12 84h96v6q0 12-14 12H26q-14 0-14-12z" fill="#d98c35"/>',
    mila: '<ellipse cx="60" cy="72" rx="54" ry="34" fill="#e8dcea"/><path d="M20 70q0-24 30-26 20-8 38 4 20 10 10 28-10 18-40 16-38 0-38-22z" fill="#c98534"/><path d="M36 62q10-10 24-9M58 78q14 2 24-6" stroke="#f0bd6b" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M74 54q12-6 18 6l-16 8z" fill="#ffe27a"/>',
    pizza: '<path d="M60 108 14 30q46-24 92 0z" fill="#ffc64a"/><path d="M12 32q48-28 96 0l-4 9q-44-24-88 0z" fill="#d98c35"/><g fill="#fff0c4"><circle cx="46" cy="52" r="8"/><circle cx="72" cy="56" r="8"/><circle cx="58" cy="78" r="7"/></g><g fill="#62ad3a"><circle cx="60" cy="42" r="3.4"/><circle cx="56" cy="64" r="3.4"/><circle cx="78" cy="42" r="3.4"/></g>',
    empanada: '<path d="M12 78q4-44 48-46 44 2 48 46-46 18-96 0z" fill="#dc9a42"/><path d="M26 66q8-22 34-24" stroke="#f6cf8c" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M12 78q8 9 14 3t14 6 14 2 14 1 14-3 14-3 12-6" stroke="#b06f24" stroke-width="5" fill="none" stroke-linecap="round"/>',
    sushi: '<g stroke="#1e2a24" stroke-width="7"><circle cx="38" cy="46" r="26" fill="#fff"/><circle cx="84" cy="54" r="26" fill="#fff"/><circle cx="52" cy="88" r="22" fill="#fff"/></g><g><circle cx="38" cy="46" r="12" fill="#ff8f5a"/><circle cx="84" cy="54" r="12" fill="#ff8f5a"/><circle cx="52" cy="88" r="10" fill="#ff8f5a"/><path d="M38 34a12 12 0 0 1 12 12H38zM84 42a12 12 0 0 1 12 12H84zM52 78a10 10 0 0 1 10 10H52z" fill="#9cbf4a"/></g>',
    pasta: '<path d="M22 60q0-30 38-32 38 2 38 32z" fill="#ffd45a"/><g fill="none" stroke="#d99a24" stroke-width="3.500" stroke-linecap="round"><path d="M30 56q4-18 22-18M44 56q2-12 16-12t18 12M62 34q22 2 28 20M56 30q-10 2-14 8"/></g><path d="M44 40q16-14 32 0-2 10-16 10t-16-10z" fill="#c9472f"/><circle cx="56" cy="38" r="4" fill="#fff0c4"/><path d="M10 58h100q-2 44-50 46-48-2-50-46z" fill="#7a3f86"/><path d="M20 68h60" stroke="#b77fcb" stroke-width="4" stroke-linecap="round"/>',
    casera: '<path d="M40 26q-6-8 0-16M60 24q-6-8 0-16M80 26q-6-8 0-16" stroke="#cdbdd1" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M20 46h80v44q0 14-14 14H34q-14 0-14-14z" fill="#7a3f86"/><path d="M4 56h16v10H4zM100 56h16v10h-16z" fill="#b77fcb"/><path d="M14 38q46-14 92 0v10H14z" fill="#b77fcb"/><circle cx="60" cy="31" r="6" fill="#ffcf3f"/><path d="M32 60v26" stroke="#b77fcb" stroke-width="5" stroke-linecap="round"/>',
    helado: '<path d="M34 62h52L60 114z" fill="#d98c35"/><path d="M42 66l26 30M56 64l18 22M78 66 52 96M64 64 46 86" stroke="#b06f24" stroke-width="3" stroke-linecap="round"/><circle cx="44" cy="46" r="20" fill="#f6b8c6"/><circle cx="76" cy="46" r="20" fill="#8a5a40"/><circle cx="60" cy="26" r="20" fill="#fff0c4"/><path d="M28 56q8 14 16 4t16 4 16-2 16-6" fill="none" stroke="#f3bf73" stroke-width="6" stroke-linecap="round"/>',
    ensalada: '<path d="M18 58q-4-22 18-22 6-18 26-10 20-10 26 10 20 2 14 22z" fill="#62ad3a"/><path d="M32 50q6-10 14-8M66 44q8-8 16 0" stroke="#a8db76" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="58" cy="48" r="8" fill="#fff0c4"/><circle cx="58" cy="48" r="4" fill="#ffb81f"/><path d="M10 58h100q-2 44-50 46-48-2-50-46z" fill="#7a3f86"/><path d="M20 68h60" stroke="#b77fcb" stroke-width="4" stroke-linecap="round"/>',
    cafe: '<path d="M44 30q-6-8 0-16M62 30q-6-8 0-16" stroke="#cdbdd1" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M86 52h8q14 0 14 14t-14 14h-10" fill="none" stroke="#b77fcb" stroke-width="7"/><path d="M20 42h68v36q0 20-20 20H40q-20 0-20-20z" fill="#7a3f86"/><path d="M20 42h68v8H20z" fill="#8a5a40"/><path d="M31 60v16" stroke="#b77fcb" stroke-width="5" stroke-linecap="round"/><ellipse cx="54" cy="106" rx="46" ry="6" fill="#e8dcea"/>',
    extra: '<path d="M20 44h80l-10 50q-2 10-12 10H42q-10 0-12-10z" fill="#7a3f86"/><ellipse cx="60" cy="44" rx="42" ry="14" fill="#fff0c4"/><path d="M36 44q12-9 24 0t24 0" stroke="#ff9f1c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M34 66l5 26" stroke="#b77fcb" stroke-width="4" stroke-linecap="round"/>',
    bebida: '<path d="M36 26q0-8 8-8h32q8 0 8 8v72q0 8-8 8H44q-8 0-8-8z" fill="#7a3f86"/><path d="M36 48h48v32H36z" fill="#ffcf3f"/><path d="M42 18h36l-3-6H45z" fill="#cdbdd1"/><path d="M43 28v68" stroke="#b77fcb" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="64" r="9" fill="#fff"/>'
  };

  /* Cuántos medallones trae: por el tamaño, por el nombre o por lo que dice la carta */
  const medallones = (p, tam) => {
    const t = tam ?? p.precios[0].tam, i = t ? ['simple', 'doble', 'triple', 'cuadruple'].findIndex(x => plano(t).endsWith(x)) : -1;
    return i >= 0 ? i + 1 : /5 medallones/.test(p.detalle) ? 5 : /triple/i.test(p.nombre) ? 3 : /doble/i.test(p.nombre) ? 2 : 1;
  };
  const plato = (p, tipo, tam) => {
    if (tipo === 'burger') {
      const ts = p.precios.map(x => x.tam);
      return cuadro(burger(p.nombre === 'Burger solo carne' ? '' : p.nombre + ' ' + p.detalle, medallones(p, ts.includes(tam) ? tam : ts[0])));
    }
    if (tipo === 'promo' && !p.de && (p.rinde || /burger|hamburguesa|bacon/i.test(p.nombre + p.detalle))) {
      const b = burger(p.detalle, /triple/i.test(p.nombre + p.detalle) ? 3 : /simple/i.test(p.nombre) ? 1 : 2);
      if (!(p.rinde?.n > 1)) return cuadro(b);
      return `<svg viewBox="0 ${b.H - 150} 150 150" aria-hidden="true"><g transform="translate(38 ${b.H * .2}) scale(.8)">${b.svg}</g><g transform="translate(0 ${b.H * .2}) scale(.8)">${b.svg}</g></svg>`;
    }
    if (tipo === 'promo') tipo = ICO[p.de] ? p.de : /^kid/i.test(p.nombre) ? 'papas' : /empanada/i.test(p.nombre) ? 'empanada' : 'pizza';
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${ICO[tipo] || ''}</svg>`;
  };
  /* El mismo dibujo, pero sin el margen de arriba: para mostrarlo grande */
  const grande = (p, tipo, tam) => {
    if (tipo !== 'burger') { // las promos de dos traen aire arriba: se recorta
      const s = plato(p, tipo, tam), v = s.match(/viewBox="0 (-?[\d.]+) 150 150"/), H = v && +v[1] + 150;
      return v ? s.replace(v[0], `viewBox="0 ${H * .2} 134 ${H * .8}"`) : s;
    }
    const ts = p.precios.map(x => x.tam), b = burger(p.nombre === 'Burger solo carne' ? '' : p.nombre + ' ' + p.detalle, medallones(p, ts.includes(tam) ? tam : ts[0]));
    return `<svg viewBox="0 0 120 ${b.H}" style="aspect-ratio:120/${b.H}" aria-hidden="true">${b.svg}</svg>`;
  };
  /* Portada: una burger y sus papas, o varias si son más */
  const portada = (n, tam) => {
    const b = burger('cheddar', ['Simple', 'Doble', 'Triple'].indexOf(tam) + 1), v = Math.min(n, 3), alto = Math.max(b.H, 122) + (v > 1 ? 6 : 0);
    const paso = v > 1 ? 84 : 0, ancho = 124 + paso * (v - 1) + 80;
    let s = '';
    for (let i = v - 1; i >= 0; i--) s += `<g transform="translate(${4 + paso * i} ${alto - 2 - b.H - (i % 2 ? 6 : 0)})">${b.svg}</g>`;
    return {svg: PAPAS(ancho - 78, alto - 82) + s, ancho, alto};
  };
  return {plato, grande, medallones, portada, plano};
})();
