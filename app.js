/* Menúes de Berisso.
   Los datos (locales, platos, precios, fuentes) viven en datos.json; los dibujos, en dibujos.js; los colores y tamaños, en estilo.css.
   Lo que marca cada persona (favoritas, probadas, pedido) queda solo en su teléfono.

   Qué entiende la app de cada local en datos.json, además de lo obvio:
     horario       7 días desde el domingo; cada día es una lista de turnos ["19:30","23:00"], [] es cerrado, "25:30" es la 1:30 del otro día. null: sin confirmar
     vuelve/cartel "2027-01-02" y el texto de su aviso, cuando la carta dice que cierra unos días. Se vence solo ese día
     referencia    el id de su hamburguesa con cheddar para la portada (o uno por tamaño). null: no tiene
     descEfectivo  {pct, visto, enPlatos}: descuento que mostró la carta y cuándo. enPlatos: true si las promos ya tienen su precio en efectivo y no lo suman
     logo          su imagen en logos/, cuadrada. Sin logo se ve solo el nombre
     instagram     su usuario, sin arroba. También en "pendientes". Sin él, dice "sin confirmar"
     pausado       no toma pedidos: se ve el menú, no entra en Comparar
     sinPrecios    hay menú pero no precios
     hace          en "pendientes", qué venden: claves de TIPOS u OTRAS. Sin él, hamburguesas
     ig            {seg, gusta, n, ultima, visto, nota}: seguidores; me gusta por publicación (el valor del medio de las n que los muestran, null si los oculta); fecha de la última publicación. También en "pendientes"
     promos        [{dias, titulo, detalle, plato, pct, efectivo, publicado, visto, url}]: descuentos de días fijos. dias: 0 es domingo; plato y pct, si es sobre un plato de su carta; efectivo: true si ese día reemplaza a descEfectivo. También en "pendientes"
     apto          en "pendientes", {vegetariano, vegano, tacc: true}
   Y de cada plato:
     precios       [{tam, precio, antes}]; sin precio, {precio: null, estado: "agotado" o "sin confirmar"}
     papas         true solo si la carta dice que viene con papas
     de            en las promos, de qué son si no son de hamburguesas: "pizza", "empanada". También puede ir en el rubro
     rinde         {n, tam, cheddar}: promo que trae n hamburguesas de ese tamaño
     pago          {soloEfectivo: true} si ese precio vale solo en efectivo, o {recargo: 3} si por transferencia suma 3%
     mes           "2026-12": promo de ese mes; después deja de usarse en las cuentas
     apto          {vegetariano, vegano, tacc}: true si la carta lo dice, o un texto con la condición: "pidiéndola con el medallón veggie"
     sinCarne      true si no nombra ninguna carne pero tampoco dice que sea vegetariano */
{
const {plato: dib, grande, medallones, portada} = DIBUJOS;
const plano = t => DIBUJOS.plano(t).replace(/['’´`]/g, ''); // sin acentos, mayúsculas ni apóstrofos: "conos" encuentra a CONO'S
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const m = $('#m'), q = $('#q'), hoja = $('#hoja'), tostada = $('#toast');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const plata = n => '$\u00a0' + Math.round(n).toLocaleString('es-AR');
const dia = f => f.split('-').reverse().join('/'), diaCorto = f => { const [, me, d] = f.split('-'); return +d + '/' + +me; };
const minus = t => t ? t[0].toLowerCase() + t.slice(1) : '';
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
/* Lo que se puede elegir en "Otra cosa" */
const OTRAS = {pizza: 'Pizzas', empanada: 'Empanadas', sushi: 'Sushi y ramen', mila: 'Milanesas', sanguche: 'Sánguches y wraps', pollo: 'Pollo frito', papas: 'Papas', ensalada: 'Ensaladas', pasta: 'Pastas', casera: 'Comida casera y picadas', helado: 'Helados', cafe: 'Cafetería'};
/* Los rubros de Comparar: los mismos nombres, más lo que no es una comida */
const TIPOS = {burger: 'Hamburguesas', ...OTRAS, promo: 'Promos', extra: 'Extras', bebida: 'Bebidas'};
/* Para quien no come de todo: clave, en singular, nombre del filtro */
const DIETA = {vegetariano: 'Vegetariano', vegano: 'Vegano', tacc: 'Sin TACC'};
const TAM = ['Simple', 'Doble', 'Triple'], SC = 'sin confirmar';
/* Ingredientes que se pueden pedir o evitar: clave, cómo se muestra, qué buscar en la carta */
const INGR = [['cheddar', 'Cheddar', /cheddar/], ['panceta', 'Panceta', /panceta|bacon/], ['huevo', 'Huevo', /huevo/], ['cebolla', 'Cebolla', /cebolla|criolla/], ['pepino', 'Pepino', /pepin/], ['lechuga', 'Lechuga', /lechuga|verdes/], ['tomate', 'Tomate', /tomate/],
  ['jamon', 'Jamón', /jamon/], ['azul', 'Roquefort', /roquefort|azul/], ['provoleta', 'Provoleta', /provo/], ['bbq', 'Barbacoa', /bbq|barbacoa/], ['palta', 'Palta', /palta/], ['pollo', 'Pollo', /pollo/], ['veggie', 'Veggie', /veggie|quinoa|vegetarian/]];
/* Otras palabras para lo mismo, en el buscador */
const IGUAL = Object.fromEntries([
  ['bacon panceta', 'panceta|bacon'], ['azul roquefort', 'azul|roquefort'], ['barbacoa bbq', 'bbq|barbacoa'], ['pepino pepinos pepinillo pepinillos', 'pepin'], ['gaseosa gaseosas', 'coca|sprite|fanta|schweppes'], ['cerveza cervezas birra birras', 'cerveza|birra|heineken|schneider'],
  ['veggie vegetariana vegetariano vegetarianas', 'veggie|quinoa|vegetarian'], ['vegana vegano veganas', 'vegan'], ['hamburguesa hamburguesas burger burgers', 'burger|hamburguesa'], ['sandwich sandwiches sanguche sanguches', 'sanguche|sandwich'], ['milanesa milanesas mila milas', 'mila'],
  ['celiaco celiaca celiacos tacc gluten', 'tacc|gluten'], ['papa papas fritas', 'papas'], ['palta', 'palta|avo'], ['muza muzza muzarella mozarella mozzarella muzzarella', 'm[uo]zz?a'], ['nugget', 'nuggets'], ['empanadas', 'empanada'], ['pizzas', 'pizza'], ['ensaladas', 'ensalada'], ['wraps', 'wrap'], ['helados heladeria', 'helado'], ['pasta', 'pastas'], ['rolls', 'roll'], ['focaccias', 'focaccia'], ['promos promocion', 'promo'], ['bebidas', 'bebida']
].flatMap(([ps, r]) => ps.split(' ').map(x => [x, r])));
const DE_TIPO = {burger: 'hamburguesa', promo: 'promo', papas: 'papas', pollo: 'pollo', sanguche: 'sanguche', mila: 'milanesa', pizza: 'pizza', empanada: 'empanada', sushi: 'sushi', ensalada: 'ensalada', pasta: 'pastas', casera: 'comida casera', helado: 'helado', cafe: 'cafeteria', extra: 'extra', bebida: 'bebida'};

let D = null, filas = [], burgers = [], vista = 'locales', elegida = null, grupal = null, propia = false;
let st = {q: '', tam: 'Doble', tipo: 'burger', papas: false, local: '', orden: 'menor', n: 1, abiertos: false, ingr: {}, eTam: 'Todas', eTope: 0, eIngr: '', eAbierto: false, eNuevas: false, aVer: 'todas', efectivo: false, antojo: '', pTipo: '', pOrden: '', pDia: 0, dieta: ''};
/* Lo de cada persona. fav: platos; loc: locales; ped: pedidos con nombre; prob: probadas; gente, items y extra: el pedido en curso; hist: pedidos hechos */
const NADA = () => ({fav: [], loc: [], ped: [], prob: {}, gente: [], items: [], extra: {}, hist: []});
let mio = NADA();
/* Perfiles de este teléfono. Son opcionales: sin perfil, todo va a "menues-mio"; con perfil, a "menues-mio-" y su id */
let per = {activo: '', lista: []}, porBorrar = false;
const cajon = id => 'menues-mio' + (id ? '-' + id : '');
const elPerfil = () => per.lista.find(p => p.id === per.activo);
const leer = (k, o) => { try { return {...o, ...JSON.parse(localStorage.getItem(k) || '{}')}; } catch (e) { return o; } };
const guardar = () => { try { const {q: _, ...r} = st; localStorage.setItem('menues', JSON.stringify(r)); localStorage.setItem(cajon(per.activo), JSON.stringify(mio)); localStorage.setItem('menues-perfiles', JSON.stringify(per)); return true; } catch (e) { return false; } };
/* En cada plato del pedido, "de" dice cuántas unidades son de cada persona: {Nico: 2, Fede: 1} */
const poner = o => ({...o, items: (o.items || []).map(i => ({...i, de: Array.isArray(i.de) ? Object.fromEntries(i.de.map(g => [g, i.de.length === 1 ? i.cant : 1])) : i.de || {}}))});
/* Lo guardado y las copias pegadas pasan por acá: se toma solo lo que la app usa, con su forma */
const limpio = o => poner(limpiar(o));
const limpiar = o => {
  const s = (v, n) => String(v ?? '').slice(0, n), num = v => Math.max(0, Math.min(1e7, Math.round(+v) || 0)), arr = v => Array.isArray(v) ? v : [];
  const lista = v => arr(v).slice(0, 40).map(x => ({k: s(x?.k, 60), cant: Math.max(1, Math.min(30, num(x?.cant))), n: s(x?.n, 60)})).filter(x => x.k), unico = v => v.filter((x, i) => v.findIndex(y => y.k === x.k) === i);
  return {fav: [...new Set(arr(o.fav).slice(0, 500).map(x => s(x, 40)))], loc: [...new Set(arr(o.loc).slice(0, 60).map(x => s(x, 30)))], ped: arr(o.ped).slice(0, 30).map(x => ({n: s(x?.n, 40).trim() || 'Pedido', its: lista(x?.its)})).filter(x => x.its.length), prob: Object.fromEntries(Object.entries(o.prob || {}).slice(0, 500).filter(([, v]) => v && typeof v.f === 'string' && /^\d{4}-\d\d-\d\d$/.test(v.f)).map(([k, v]) => [s(k, 40), {f: v.f, n: Math.min(5, num(v.n)), t: s(v.t, 80)}])), gente: [...new Set(arr(o.gente).slice(0, 20).map(x => s(x, 20).replace(/__/g, '').trim()).filter(Boolean))], items: unico(arr(o.items).slice(0, 60).map(i => ({k: s(i?.k, 60), cant: Math.max(1, Math.min(30, num(i?.cant))), n: s(i?.n, 60), de: Array.isArray(i?.de) ? i.de.map(x => s(x, 20)) : Object.fromEntries(Object.entries(i?.de || {}).slice(0, 20).map(([g, v]) => [s(g, 20), num(v)]))})).filter(x => x.k)),
    extra: Object.fromEntries(Object.entries(o.extra || {}).slice(0, 30).map(([k, v]) => [s(k, 30), {envio: num(v?.envio), desc: Math.max(0, Math.min(100, +v?.desc || 0))}])), hist: arr(o.hist).slice(0, 40).filter(h => h && typeof h.f === 'string' && /^\d{4}-\d\d-\d\d$/.test(h.f)).map(h => ({f: h.f, l: s(h.l, 40), total: num(h.total), g: num(h.g), its: lista(h.its)})).filter(h => h.its.length)};
};
st = {...leer('menues', st), q: '', pDia: 0}; per = leer('menues-perfiles', per);
per.lista = (Array.isArray(per.lista) ? per.lista : []).filter(p => p && /^[a-z0-9]+$/.test(p.id) && typeof p.n === 'string'); if (!elPerfil()) per.activo = '';
mio = limpio(leer(cajon(per.activo), NADA()));

/* ---------- hora y horarios (siempre con la hora de Buenos Aires) ---------- */
const ahora = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(new Date()).map(x => [x.type, x.value]));
  return {iso: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute};
};
const aMin = h => { const [a, b] = h.split(':'); return +a * 60 + +b; };
const hora = h => { const x = aMin(h) % 1440; return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
const masDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diaSem = iso => new Date(iso + 'T12:00:00Z').getUTCDay();
const turnos = (l, iso) => l.vuelve && iso < l.vuelve ? [] : [...l.horario[diaSem(iso)]].sort((a, b) => aMin(a[0]) - aMin(b[0]));
/* Horarios "de 20:00 a 25:30" quiere decir que cierra a la 1:30 del otro día */
let sello = '', hechos = new Map();
const estado = l => { const a = ahora(), s = a.iso + a.min; if (s !== sello) { sello = s; hechos = new Map(); } if (!hechos.has(l)) hechos.set(l, calcular(l)); return hechos.get(l); };
const calcular = l => {
  if (!l.horario) return {abierto: false, espera: 1e9, txt: 'Horario sin confirmar'};
  const {iso, min} = ahora(), t = [...turnos(l, masDias(iso, -1)).map(([a, b]) => [aMin(a) - 1440, aMin(b) - 1440, b]), ...turnos(l, iso).map(([a, b]) => [aMin(a), aMin(b), b])].find(([a, b]) => min >= a && min < b);
  if (t) { const f = t[1] - min; return {abierto: true, espera: 0, txt: f <= 45 ? `Cierra en ${f} min` : `En horario, hasta las ${hora(t[2])}`}; }
  for (let n = 0; n < 40; n++) {
    const f = masDias(iso, n), s = turnos(l, f).find(([a]) => n || aMin(a) > min);
    if (!s) continue;
    const de = l.vuelve && iso < l.vuelve ? `Cerrado unos días, vuelve el ${minus(DIAS[diaSem(f)])} ${diaCorto(f)} a las` : n === 0 ? 'Abre hoy a las' : n === 1 ? 'Abre mañana a las' : `Abre el ${minus(DIAS[diaSem(f)])} a las`;
    return {abierto: false, espera: n * 1440 + aMin(s[0]) - min, txt: `${de} ${hora(s[0])}`};
  }
  return {abierto: false, espera: 1e9, txt: 'Cerrado'};
};
/* El nombre del local con su logo adelante. Sin alt: el nombre ya está escrito al lado */
const conLogo = l => (l.logo ? `<img class="logo" src="${esc(l.logo)}" alt="" width="44" height="44">` : '') + `<span>${esc(l.nombre)}</span>`;
const CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700A4.700 4.700 0 0 1 12 6.800a4.700 4.700 0 0 1 9 1.900c0 3.300-2 6.800-9 11.800z"/></svg>';
const logoChico = l => l.logo ? `<img class="logo chico" src="${esc(l.logo)}" alt="" width="26" height="26" loading="lazy">` : '';
const corazon = l => `<button class="cor" data-local="${esc(l.id)}" aria-pressed="${mio.loc.includes(l.id)}" aria-label="Local favorito: ${esc(l.nombre)}">${CORAZON}</button>`;
const urlIg = x => `https://www.instagram.com/${encodeURIComponent(x.instagram)}/`;
const pestanas = v => `<div class="seg pest">${[['locales', 'Hamburguesas'], ['otra', 'Otra cosa'], ['panel', 'Locales']].map(([k, t]) => `<a href="#${k}"${k === v ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div>`;
/* ¿Se le puede pedir hoy? Abierto, o abre más tarde. Sin horario publicado no se sabe: no se lo da por cerrado */
const hoyAbre = l => { if (!l.horario) return true; const e = estado(l); return e.abierto || e.espera < 1440 - ahora().min; };
const est = l => { const e = estado(l); return e.abierto ? `<span class="si">${e.txt}</span>` : e.txt; };
const estV = l => `<span data-h="${esc(l.id)}">${est(l)}</span>`;
/* Fechas en las que muchos locales cambian el horario. Solo las que caen siempre el mismo día. */
const ESPECIAL = {'12-24': 'Nochebuena', '12-25': 'Navidad', '12-31': 'fin de año', '01-01': 'Año Nuevo', '03-24': 'feriado', '04-02': 'feriado', '05-01': 'el Día del Trabajador', '05-25': 'feriado', '06-20': 'feriado', '07-09': 'feriado', '12-08': 'feriado'};
const avisoDia = (iso = ahora().iso) => { const e = ESPECIAL[iso.slice(5)]; return e ? `<p class="aviso">${iso === ahora().iso ? 'Hoy' : 'Ese día'} es ${e}: puede que cambien los horarios. Confirmalo en la carta antes de pedir.</p>` : ''; };

/* ---------- datos derivados ---------- */
const armar = () => {
  filas = []; burgers = []; sello = '';
  for (const l of D.locales) for (const r of l.menu) for (const p of r.platos) {
    const tipo = p.tipo || r.tipo, ing = plano(p.nombre + ' ' + p.detalle), k = l.id + '/' + p.id;
    if (tipo === 'burger') burgers.push({l, p, k, ing});
    for (const x of p.precios) filas.push({l, p, x, tipo, de: p.de || r.de || tipo, k, ing, kt: k + '/' + (x.tam || ''), med: medallones(p, x.tam), dePlato: plano([DE_TIPO[tipo], DE_TIPO[p.de || r.de] || '', p.nombre, p.detalle, x.tam || ''].join(' ')), txt: plano([l.nombre, ...Object.keys(p.apto || {}).map(a => a === 'tacc' ? 'sin tacc' : a), DE_TIPO[tipo], DE_TIPO[p.de || r.de] || '', p.nombre, p.detalle, x.tam || ''].join(' '))});
  }
};
const sugerir = () => { $('#sug').innerHTML = [...D.locales.map(l => l.nombre), 'roquefort', 'huevo', 'panceta', 'cebolla crispy', 'palta', 'pollo', 'veggie', 'wrap', 'nuggets', 'milanesa', 'empanadas', 'pizza', 'ensalada', 'papas cheddar', 'sushi', 'focaccia', 'cerveza', 'sin tacc'].map(x => `<option value="${esc(x)}">`).join(''); };
/* ¿Vende esto? Vale para locales con carta y para los que todavía no la tienen */
const vende = (x, t) => x.menu ? filas.some(f => f.l === x && f.de === t) : (x.hace || ['burger']).includes(t);
const elLocal = id => D.locales.find(l => l.id === id);
const elPlato = k => { const [a, b] = k.split('/'), l = elLocal(a); if (l) for (const r of l.menu) for (const p of r.platos) if (String(p.id) === b) return {l, p, tipo: p.tipo || r.tipo, k: a + '/' + b}; return null; };
const laFila = kt => filas.find(f => f.kt === kt);
const activos = () => D.locales.filter(l => !l.pausado && !l.sinPrecios);
const vigente = (p, iso = ahora().iso) => !p.mes || iso.slice(0, 7) === p.mes;
/* ¿Sirve para esa dieta? 2: lo dice la carta; 1: no nombra carne; 0: no se sabe */
const sirve = (p, d) => p.apto?.[d] ? 2 : d === 'vegetariano' && p.sinCarne ? 1 : 0;
const notaApto = p => Object.entries(p.apto || {}).filter(([d]) => DIETA[d]).map(([d, v]) => `<p class="mut"><span class="si">${DIETA[d]}</span>${v === true ? ', según la carta' : ': ' + esc(v)}</p>`).join('');
const fte = (l, p) => p?.fuente || (l.fuente.porPlato && p ? {...l.fuente, url: l.fuente.url + 'product/' + p.id} : l.fuente);
const link = (l, p) => { const f = fte(l, p); return `<a class="src" href="${esc(f.url)}">${esc(f.nombre)}, ${dia(f.fecha)}</a>`; };
/* En las listas: lo que se paga de la forma elegida, igual que en el pedido */
const prF = f => f.x.precio == null ? esc(f.x.estado || SC) : (f.x.antes ? `<s>${plata(Math.round(f.x.antes * precio(f) / f.x.precio))}</s> ` : '') + plata(precio(f));
const avisoEf = () => st.efectivo ? '<p class="aviso">Precios pagando en efectivo. <button class="txt" data-tog="efectivo">Ver los otros</button></p>' : '';
const conPapas = p => p.papas ? '<span class="si">con papas</span>' : 'papas: ' + SC;
const dir = l => l.direccion === SC ? 'Dirección sin confirmar' : esc(l.direccion);
const mapa = l => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([l.nombre, l.direccion, 'Berisso, Buenos Aires'].join(', '));
/* El cambio dice "Pollo frito XL, doble": es del plato con el nombre más largo que calce, no de "Pollo frito" */
const cambioDe = (l, p) => (D.cambios || []).find(c => c.local === l.nombre && l.menu.flatMap(r => r.platos).filter(o => plano(c.plato).startsWith(plano(o.nombre))).sort((a, b) => b.nombre.length - a.nombre.length)[0] === p && c.antes != null && c.ahora != null && masDias(c.fecha, 30) >= ahora().iso);
const tamAparte = (p, x) => x.tam && !plano(p.nombre).split(' ').includes(plano(x.tam)); // "Simple", no "Simple simple"
const nomTam = (p, x) => esc(p.nombre) + (tamAparte(p, x) ? ', ' + esc(minus(x.tam)) : '');
const nomTxt = f => f.p.nombre + (tamAparte(f.p, f.x) ? ' ' + minus(f.x.tam) : '');
/* Lo que se paga: hay promos que por transferencia suman un recargo */
const precio = (f, ef = st.efectivo) => Math.round(f.x.precio * (f.p.pago?.recargo && !ef ? 1 + f.p.pago.recargo / 100 : ef && f.l.descEfectivo?.enPlatos && !f.p.pago ? 1 - f.l.descEfectivo.pct / 100 : 1));
/* ¿Cambia el precio según cómo se paga? */
const segunPago = f => !!(f.p.pago || f.l.descEfectivo?.enPlatos);
const notaPago = f => f.p.pago?.soloEfectivo ? 'pagando en efectivo' : f.p.pago?.recargo ? `en efectivo ${plata(f.x.precio)}, por transferencia ${plata(precio(f, false))}` : '';
const viejaPromo = p => vigente(p) ? '' : 'Era la promo de otro mes: confirmá si sigue.';
const tamPortada = () => TAM.includes(st.tam) ? st.tam : 'Doble';
const refe = (l, t) => { const id = l.referencia?.[t] ?? l.referencia; return typeof id === 'number' ? elPlato(l.id + '/' + id)?.p : null; };

/* La cheeseburger de cada local para n personas, usando las promos de 2 cuando convienen */
const grupo = (l, t, n, ef) => {
  const p = refe(l, t), x = p?.precios.find(x => x.tam === t);
  if (x?.precio == null) return null;
  const solo = precio({l, p, x}, ef), ops = [{n: 1, precio: solo, kt: `${l.id}/${p.id}/${t}`, p, x}];
  for (const f of filas) if (f.l === l && f.p.rinde?.cheddar && f.p.rinde.tam === t && f.x.precio != null && vigente(f.p) && (ef || !f.p.pago?.soloEfectivo)) ops.push({n: f.p.rinde.n, precio: precio(f, ef), kt: f.kt, p: f.p, x: f.x});
  const mejor = [{total: 0, partes: []}];
  for (let i = 1; i <= n; i++) for (const o of ops) if (o.n <= i) {
    const v = mejor[i - o.n].total + o.precio;
    if (!mejor[i] || v < mejor[i].total) mejor[i] = {total: v, partes: [...mejor[i - o.n].partes, o]};
  }
  const partes = new Map(); for (const o of mejor[n].partes) partes.set(o, (partes.get(o) || 0) + 1);
  return {total: mejor[n].total, partes: [...partes], solas: solo * n};
};

/* ---------- pedazos que se repiten ---------- */
const cajaGente = () => `<div class="gente">${mio.gente.map(g => `<button data-chau="${esc(g)}" aria-label="Sacar a ${esc(g)}">${esc(g)} ×</button>`).join('')}</div><div class="linea"><input id="nombre" placeholder="Nombre" aria-label="Nombre de quien come" autocomplete="off" maxlength="20" enterkeyhint="done"><button class="btn" data-nombre>Sumar</button></div>`;
const seg = (ops, v, k = 'tam') => `<div class="seg" role="group" aria-label="Tamaño">${ops.map(t => `<button data-set="${k}" data-v="${t}" aria-pressed="${t === v}">${t}</button>`).join('')}</div>`;
const paso = (n, txt, menos, mas, min = 1, max = 12) => `<div class="paso"><button data-${menos} aria-label="Menos"${n <= min ? ' disabled' : ''}>−</button><output>${txt}</output><button data-${mas} aria-label="Más"${n >= max ? ' disabled' : ''}>+</button></div>`;
const cantDe = kt => mio.items.find(i => i.k === kt)?.cant || 0;
const mas = f => f.x.precio == null || f.l.pausado ? '' : `<button class="mas${cantDe(f.kt) ? ' puesto' : ''}" data-sumar="${esc(f.kt)}" aria-label="Sumar ${nomTam(f.p, f.x)} al pedido">${cantDe(f.kt) ? cantDe(f.kt) + '×' : '+'}</button>`;
const aHoja = k => '#p-' + k.replace('/', '-');
const puntos = n => n ? `<span class="puntos" role="img" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>` : '';
const barra = (v, mx) => `<span class="bar"><i style="width:${Math.max(0, Math.min(100, v / mx * 100))}%"></i></span>`;
const chipsIngr = v => `<div class="chips" role="group" aria-label="${v === 'con' ? 'Que tenga' : 'Que no tenga'}">${INGR.map(([k, n]) => `<button data-ingr="${k}" data-v="${v}" aria-pressed="${st.ingr[k] === v}">${n}</button>`).join('')}</div>`;
const pasaIngr = f => INGR.every(([k, , r]) => !st.ingr[k] || (st.ingr[k] === 'con' ? r.test(f.ing) : f.p.detalle && !r.test(f.ing)));

/* Renglón corto para comparar: el detalle entero y la fuente están al tocar el plato */
const renglon = (f, orden) => {
  const {l, p, x, tipo} = f, v = x.precio != null && precio(f), porMed = tipo === 'burger' && orden === 'medallon', gr = porMed && p.detalle.match(/(\d{2,3}) ?gr?s?\b/)?.[1], c = p.rinde?.n > 1 && v ? `, ${plata(v / p.rinde.n)} cada burger` : '';
  return `<li class="ren"><div class="lado"><a class="fig" href="${aHoja(f.k)}" tabindex="-1" aria-hidden="true">${dib(p, tipo, x.tam)}</a><a href="#${esc(l.id)}" tabindex="-1" aria-hidden="true">${logoChico(l)}</a></div><div><a class="nom" href="${aHoja(f.k)}"><b>${nomTam(p, x)}</b></a><p class="mut"><a href="#${esc(l.id)}">${esc(l.nombre)}</a>${l.pausado ? ', sin pedidos al leerlo' : tipo === 'burger' && p.papas ? ', ' + conPapas(p) : ''}${porMed ? `, ${plata(v / f.med)} por medallón${gr ? ` de ${gr} g` : ''}` : ''}${c}${l.horario && !hoyAbre(l) ? '. ' + estado(l).txt : ''}</p>${p.detalle ? `<p class="mut corto">${esc(p.detalle)}</p>` : ''}${DIETA[st.dieta] ? notaApto(p) : ''}${notaPago(f) ? `<p class="mut">Precio ${notaPago(f)}.</p>` : ''}${viejaPromo(p) ? `<p class="mut">${viejaPromo(p)}</p>` : ''}</div><div class="der"><span class="pre">${prF(f)}</span>${mas(f)}</div></li>`;
};
const TANDA = 40; let muestra = TANDA;
/* Primero lo que hoy se puede pedir; adentro de cada parte, por precio */
const lista = (f, orden = st.orden, antes = () => 0) => {
  const val = r => r.x.precio == null ? 1e9 : precio(r) / (orden === 'medallon' && r.tipo === 'burger' ? r.med : 1), s = orden === 'mayor' ? -1 : 1;
  const hoy = r => !r.l.pausado && hoyAbre(r.l), parte = f.some(hoy) && !f.every(hoy);
  const o = [...f].sort((a, b) => (parte ? hoy(b) - hoy(a) : 0) || antes(a) - antes(b) || (a.x.precio == null) - (b.x.precio == null) || s * (val(a) - val(b)));
  let corte = parte;
  return `<ul class="lista">${o.slice(0, muestra).map(r => (corte && !hoy(r) ? (corte = false, '<li class="corte"><h3>Hoy no abren</h3></li>') : '') + renglon(r, orden)).join('')}</ul>${o.length > muestra ? `<div class="btns"><button class="btn dos2" data-vermas>Ver ${Math.min(TANDA, o.length - muestra)} más</button></div>` : ''}`;
};

/* ---------- Locales ---------- */
const cuadroHoras = quienes => {
  const {iso, min} = ahora(), ls = quienes.filter(l => l.horario && !l.pausado).sort((a, b) => estado(a).espera - estado(b).espera), A = 11 * 60, B = 24 * 60, pos = v => (Math.max(A, Math.min(B, v)) - A) / (B - A) * 100;
  return `<section class="sec" id="horas"><h2>Quién abre hoy, ${minus(DIAS[diaSem(iso)])} ${diaCorto(iso)}</h2>
  <div class="horas">${ls.map(l => { const t = turnos(l, iso), e = estado(l); return `<div class="r"><a href="#${esc(l.id)}">${esc(l.nombre)}</a><span class="pista${e.abierto ? ' ya' : ''}">${t.length ? t.map(([a, b]) => `<i style="left:${pos(aMin(a))}%;right:${100 - pos(aMin(b))}%" title="${hora(a)} a ${hora(b)}"></i>`).join('') : l.vuelve && iso < l.vuelve ? `Vuelve el ${minus(DIAS[diaSem(l.vuelve)])} ${diaCorto(l.vuelve)}` : 'Hoy no abre'}${min >= A ? `<u style="left:${pos(min)}%"></u>` : ''}</span></div>`; }).join('')}
  <div class="r"><span></span><span class="eje">${[12, 15, 18, 21].map(h => `<span style="left:${pos(h * 60)}%">${h}</span>`).join('')}</span></div></div>
  <p class="nota">Sale del horario que publica cada local. ${min >= A ? 'La línea oscura es ahora.' : ''}</p></section>`;
};
const vLocales = () => {
  const t = tamPortada(), n = st.n, ef = st.efectivo;
  const casas = D.locales.filter(l => vende(l, 'burger')), pend = D.pendientes.filter(p => vende(p, 'burger')); let f = casas.filter(l => !l.pausado).map(l => ({l, e: estado(l), g: grupo(l, t, n, ef), otro: grupo(l, t, n, !ef), de: Math.min(...filas.filter(r => r.l === l && r.tipo === 'burger' && r.x.precio != null).map(r => precio(r))) * n}));
  const nAb = f.filter(x => x.e.abierto).length, prox = [...f].sort((a, b) => a.e.espera - b.e.espera)[0];
  if (st.abiertos) f = f.filter(x => x.e.abierto);
  f.sort((a, b) => (a.g?.total ?? (a.l.sinPrecios ? 1e9 : 9e8)) - (b.g?.total ?? (b.l.sinPrecios ? 1e9 : 9e8)));
  /* Los que hoy ya no abren van al final, así lo de arriba es lo que se puede pedir */
  const hoy = f.filter(x => hoyAbre(x.l)), otros = hoy.length ? f.filter(x => !hoyAbre(x.l)) : []; if (!hoy.length) hoy.push(...f);
  const vs = hoy.map(x => x.g?.total).filter(x => x != null), mn = Math.min(...vs), mx = Math.max(...vs), mxT = Math.max(...f.map(x => x.g?.total ?? 0)), d = portada(n, t);
  const cc = (D.cambios || []).filter(c => masDias(c.fecha, 30) >= ahora().iso).slice(0, 3);
  const filaL = ({l, g, otro, de}) => `<li class="${g && g.total === mn && hoy.some(x => x.l === l) ? 'min' : ''}"><a class="ir" href="#${esc(l.id)}"><span class="fila"><h3 class="cl">${conLogo(l)}</h3><span class="pre">${g ? plata(g.total) : l.sinPrecios ? SC : 'desde ' + plata(de)}</span></span><span class="mut">${estV(l)}. Demora${l.demora === SC ? ':' : ''} ${esc(l.demora)}.<br>${g ? g.partes.map(([o, c]) => `${n > 1 ? c + ' × ' : ''}${esc(o.p.nombre)}${o.p.rinde ? '' : ', ' + conPapas(o.p)}`).join(' + ') : l.sinPrecios ? 'No publica los precios. Tocá para ver el menú' : burgers.some(b => b.l === l && !b.ing.includes('pollo')) ? `La carta no da precio para la ${minus(t)} con cheddar` : 'Burgers de pollo, <span class="si">con papas</span>'}${g?.partes.some(([o]) => o.p.pago) ? `, ${ef ? 'pagando en efectivo' : 'por transferencia'}` : ''}${n > 1 && g ? `.<br>${plata(g.total / n)} cada uno${g.solas > g.total ? `, ahorran ${plata(g.solas - g.total)} con la promo` : ''}` : ''}${!ef && g && otro.total < g.total ? `<br>Pagando en efectivo: ${plata(otro.total)}` : ''}${n === 1 && g?.partes[0][0].x.antes ? `<br>En oferta, antes ${plata(g.partes[0][0].x.antes)}` : ''}</span>${g ? barra(g.total, mxT) : ''}</a>${n > 1 && g ? `<button class="txt" data-armar="${esc(l.id)}">Pasar esto al pedido</button>` : ''}</li>`;
  return `<section class="campo hero"><div class="w"><div>${pestanas('locales')}<h2>La ${minus(t)} con cheddar${n > 1 ? ` para ${n}` : ', local por local'}</h2><p class="dato" style="margin-top:8px">${vs.length ? mn === mx ? plata(mn) : `${plata(mn)} a ${plata(mx)}` : hoy.length ? 'Los abiertos no publican este precio' : 'Ahora no hay abiertos'}</p></div>
  <div class="dibujo"><svg viewBox="0 0 ${d.ancho} ${d.alto}" role="img" aria-label="Hamburguesa ${minus(t)} con cheddar y papas">${d.svg}</svg></div>
  <div class="par">${seg(TAM, t)}${paso(n, n === 1 ? '1 persona' : n + ' personas', 'nmenos', 'nmas', 1, 10)}</div></div></section>
  <div class="w"><div class="chips" style="margin-top:12px"><button data-tog="abiertos" aria-pressed="${st.abiertos}">Abiertos ahora: ${nAb}</button><button data-tog="efectivo" aria-pressed="${ef}">Pago en efectivo</button></div><div class="btns" style="margin-top:8px"><a class="btn dos2" href="#elegir">No me decido, elegí vos</a><button class="btn dos2" data-ir="horas">Horarios de hoy</button></div>
  ${avisoDia()}${st.abiertos && !f.length ? `<div class="vacio"><p>Ahora no hay ninguno en horario. El primero es <a href="#${esc(prox.l.id)}">${esc(prox.l.nombre)}</a>: ${minus(prox.e.txt)}.</p><button class="btn dos2" data-tog="abiertos">Ver todos</button></div>` : ''}
  ${masDias(D.leido, 21) < ahora().iso ? `<p class="aviso">Estos precios se leyeron el ${dia(D.leido)}: confirmalos en la carta antes de pedir.</p>` : ''}
  <ul class="lista loc">${hoy.map(filaL).join('')}</ul>${otros.length ? `<h3 class="sec">Hoy no abren</h3><ul class="lista loc">${otros.map(filaL).join('')}</ul>` : ''}
  <p class="nota">Precios de la carta de cada local, leídos el ${dia(D.leido)}, sin el envío. Las ofertas cambian seguido.${n > 1 ? ' Cuando una promo para varios sale menos, la cuenta la usa.' : ''}</p>
  ${cuadroHoras(casas)}
  ${cc.length ? `<section class="sec"><h2>Lo último que cambió</h2>${cambios(cc)}<p class="nota"><a href="#fuentes">Todos los cambios y las fuentes</a></p></section>` : ''}
  <section class="sec"><h2>Sin tomar pedidos por ahora</h2><ul class="lista loc dos">${casas.filter(l => l.pausado).map(l => `<li><a class="ir" href="#${esc(l.id)}"><h3 class="cl">${conLogo(l)}</h3><span class="mut">Tocá para ver el menú que se llegó a leer.</span></a></li>`).join('')}</ul></section>
  ${pend.length ? plegado('pend', cuantos(pend.length), `<p class="nota">Tocá uno para ver lo que se sabe.</p>${listaPend(pend)}`) : ''}</div>`;
};
/* Lo que no se ve de entrada. Queda como estaba al sumar un plato o volver atrás: ver abiertas() */
const cuantos = (n, otros = true) => n === 1 ? `${otros ? 'Otro' : 'Un'} local, sin precios cargados` : `${otros ? 'Otros ' : ''}${n} locales, sin precios cargados`;
const plegado = (k, t, adentro, abierto) => `<details class="pliegue" data-d="${k}"${abierto ? ' open' : ''}><summary>${t}</summary>${adentro}</details>`;
const listaPend = ps => `<ul class="lista pend dos">${ps.map(p => `<li><details><summary><b>${esc(p.nombre)}</b><span class="mut">Delivery: ${esc(minus(p.delivery))}</span></summary><p class="mut">Dirección: ${esc(p.direccion)}<br>Horario: ${esc(p.horario)}<br>Teléfono: ${esc(p.telefono)}<br>Menú y precios: ${SC}. ${esc(p.nota)}</p>${p.instagram ? `<a class="src" href="${esc(urlIg(p))}">Instagram: @${esc(p.instagram)}</a><br>` : ''}<a class="src" href="${esc(p.fuente.url)}">${esc(p.fuente.nombre)}, visto el ${dia(p.fuente.fecha)}</a></details></li>`).join('')}</ul>`;
const cambios = cs => `<ul class="lista fu">${cs.map(c => `<li><span class="fila"><b>${esc(c.plato)}</b><span class="pre">${c.antes == null ? 'nuevo' : plata(c.antes)} a ${c.ahora == null ? 'sin precio' : plata(c.ahora)}</span></span><span class="fila mut"><span>${esc(c.local)}, ${dia(c.fecha)}</span>${c.antes != null && c.ahora != null ? `<span class="${c.ahora < c.antes ? 'baja' : 'sube'}">${c.nota ? esc(minus(c.nota)) : `${c.ahora < c.antes ? 'bajó' : 'subió'} ${plata(Math.abs(c.ahora - c.antes))}`}</span>` : ''}</span></li>`).join('')}</ul>`;

/* ---------- Entrada: hamburguesa u otra cosa ---------- */
const casa = () => ({burger: 'locales', otra: 'otra'})[st.antojo] || 'inicio';
const deCarta = (nombre, detalle, tipo) => dib({nombre, detalle, precios: [{tam: 'Doble'}]}, tipo, 'Doble');
const vInicio = () => `<section class="campo entrada"><div class="w"><h2>¿Qué comemos hoy?</h2><div class="elige">
  <a href="#locales">${deCarta('', 'cheddar, panceta, lechuga', 'burger')}<b>Hamburguesa</b></a>
  <a href="#otra"><span class="trio">${['empanada', 'pizza', 'sushi'].map(t => deCarta('', '', t)).join('')}</span><b>Otra cosa</b></a></div>
  <div class="btns"><a class="btn dos2" href="#elegir">No me decido, elegí vos</a><a class="btn dos2" href="#panel">Todos los locales</a></div></div></section>`;
/* ---------- Otra cosa: por rubro ---------- */
const vOtra = () => {
  const hay = t => activos().filter(l => vende(l, t)).length, tot = t => hay(t) + D.pendientes.filter(p => vende(p, t)).length, otros = activos().filter(l => Object.keys(OTRAS).some(t => vende(l, t)));
  return `<section class="campo"><div class="w" style="padding-block:18px 22px">${pestanas('otra')}<h2>¿Qué tenés ganas de comer?</h2><div class="rubros">${Object.entries(OTRAS).map(([k, v]) => `<a href="#otra-${k}">${deCarta('', '', k)}<b>${v}</b><span class="mut">${tot(k)} ${tot(k) === 1 ? 'local' : 'locales'}${hay(k) ? '' : ', sin precios'}</span></a>`).join('')}</div><h3 style="margin-top:20px">Si no comés de todo</h3><div class="chips libre" style="margin-top:8px">${Object.entries(DIETA).map(([k, v]) => `<button data-irdieta="${k}">${v}</button>`).join('')}</div></div></section><div class="w">${avisoDia()}${cuadroHoras(otros)}</div>`;
};
const vRubro = t => {
  const con = activos().filter(l => vende(l, t)).map(l => { const ps = filas.filter(f => f.l === l && f.de === t && f.x.precio != null), solas = ps.filter(f => f.tipo === t); const b = (solas.length ? solas : ps).reduce((a, f) => !a || precio(f) < precio(a) ? f : a, null); return {l, promo: !solas.length, b, de: b && precio(b)}; }).filter(x => x.b).filter(x => !st.abiertos || estado(x.l).abierto).sort((a, b) => hoyAbre(b.l) - hoyAbre(a.l) || a.promo - b.promo || a.de - b.de);
  const pend = D.pendientes.filter(p => vende(p, t)), fs = filas.filter(f => f.de === t && f.x.precio != null && !f.l.pausado && (!st.abiertos || estado(f.l).abierto)), algo = activos().some(l => vende(l, t));
  return `<section class="campo"><div class="w" style="padding-block:18px 16px">${pestanas('otra')}<a class="vol" href="#otra">Todas las comidas</a><h2>${OTRAS[t]}</h2></div></section>
  <div class="w">${algo ? `<div class="chips" style="margin-top:12px"><button data-tog="abiertos" aria-pressed="${st.abiertos}">Abiertos ahora</button></div>${avisoDia()}${avisoEf()}${con.length ? `<ul class="lista loc">${con.map(({l, de, promo, b}) => `<li><a class="ir" href="#${esc(l.id)}"><span class="fila"><h3 class="cl">${conLogo(l)}</h3><span class="pre">desde ${plata(de)}</span></span><span class="mut">${estV(l)}. Demora${l.demora === SC ? ':' : ''} ${esc(l.demora)}.<br>Lo de menor precio: ${nomTam(b.p, b.x)}${promo ? ', en promo' : ''}.</span></a></li>`).join('')}</ul>` : `<div class="vacio"><p>Ahora no hay ninguno en horario.</p><button class="btn dos2" data-tog="abiertos">Ver todos</button></div>`}` : `<p class="aviso">Todavía no hay cartas con precios de este rubro. Abajo están los locales, con su Instagram.</p>`}
  ${fs.length ? `<section class="sec"><h2>Por precio</h2>${lista(fs, 'menor')}</section>` : ''}
  ${pend.length ? `<section class="sec"><h2>${algo ? 'Otros, sin precios cargados' : 'Locales'}</h2><p class="nota">Tocá uno para ver lo que se sabe.</p>${listaPend(pend)}</section>` : ''}</div>`;
};

/* ---------- Buscar y Comparar ---------- */
const rangos = f => {
  const g = new Map(); for (const r of f) g.set(r.l, [...(g.get(r.l) || []), precio(r)]);
  if (g.size < 2) return '';
  const ts = f.map(r => precio(r)), a = Math.min(...ts), z = Math.max(...ts), pos = v => z === a ? 50 : (v - a) / (z - a) * 100;
  return plegado('rangos', 'De cuánto a cuánto va cada local', `<p class="mut">Cada punto es un plato: a la izquierda los más baratos, a la derecha los más caros. Tocá un local para ver solo lo suyo.</p><div class="rangos">${[...g].map(([l, ps]) => ({l, ps: [...new Set(ps)].sort((x, y) => x - y)})).sort((x, y) => hoyAbre(y.l) - hoyAbre(x.l) || x.ps[0] - y.ps[0]).map(({l, ps}) => `<button data-set="local" data-v="${esc(l.id)}" aria-pressed="${l.id === st.local}"><span class="fila"><b>${logoChico(l)}${esc(l.nombre)}</b><span class="mut">${hoyAbre(l) ? '' : 'hoy no abre, '}${plata(ps[0])}${ps.length > 1 ? ' a ' + plata(ps[ps.length - 1]) : ''}</span></span><span class="tira"><i style="left:${pos(ps[0])}%;right:${100 - pos(ps[ps.length - 1])}%"></i>${ps.map(v => `<u style="left:${pos(v)}%"></u>`).join('')}</span></button>`).join('')}</div>`);
};
const vBuscar = () => {
  const ps = plano(st.q).split(/\s+/).filter(Boolean).map(w => new RegExp(IGUAL[w] || w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))), va = t => ps.every(w => w.test(t));
  const f = filas.filter(r => va(r.txt) && (!st.abiertos || estado(r.l).abierto)), pend = D.pendientes.filter(p => va(plano([p.nombre, p.nota, ...(p.hace || ['burger']).map(k => DE_TIPO[k] || OTRAS[k])].join(' ')))), pocos = pend.length < 3;
  const aviso = pocos ? pend.map(p => `<p class="aviso"><b>${esc(p.nombre)}</b> está en la lista, pero todavía sin menú con precio. ${esc(p.nota)}</p>`).join('') : `<p class="aviso">También coinciden, todavía sin menú con precio: ${pend.map(p => esc(p.nombre)).join(', ')}.</p>`;
  return `<div class="w sec"><h2>${f.length ? `${f.length} ${f.length === 1 ? 'precio' : 'precios'} para "${esc(st.q)}"` : `Nada con "${esc(st.q)}" ${st.abiertos ? 'en los locales abiertos ahora' : 'en las cartas'}`}</h2><p class="mut" style="margin-top:6px">${f.length ? `De menor a mayor, en ${st.abiertos ? 'los abiertos ahora' : 'todos los locales'}.` : st.abiertos ? 'Sacá "Abiertos ahora" para buscar en todos.' : 'Probá con un ingrediente (cheddar, huevo, veggie) o el nombre de un local.'}</p><div class="chips" style="margin-top:8px"><button data-tog="abiertos" aria-pressed="${st.abiertos}">Abiertos ahora</button></div>${avisoEf()}${pocos ? aviso : ''}${f.length ? lista(f, 'menor', r => va(r.dePlato) ? 0 : 1) : ''}${pocos ? '' : aviso}</div>`;
};
let verFiltros = false; // el panel de "Filtros" de Comparar, abierto o cerrado
const vComparar = () => {
  if (!activos().some(l => l.id === st.local)) st.local = ''; // el local elegido pudo salir de la lista
  const di = DIETA[st.dieta] ? st.dieta : '', base = filas.filter(r => !r.l.pausado && r.x.precio != null && (!st.abiertos || estado(r.l).abierto) && (!di || sirve(r.p, di))), delLocal = r => !st.local || r.l.id === st.local;
  const tipos = Object.entries(TIPOS).filter(([k]) => !di || base.some(r => r.tipo === k && delLocal(r))), todo = di && !tipos.some(([k]) => k === st.tipo), tipo = todo ? 'todo' : TIPOS[st.tipo] ? st.tipo : 'burger';
  /* Con una dieta elegida son pocos platos: no se filtra además por tamaño ni ingredientes */
  const b = tipo === 'burger' && !di, sinLocal = base.filter(r => (todo || r.tipo === tipo) && (!b || ((st.tam === 'Todas' || r.x.tam === st.tam) && (!st.papas || r.p.papas) && pasaIngr(r)))), f = sinLocal.filter(delLocal), vs = f.map(r => precio(r));
  const sin = b && Object.values(st.ingr).includes('sin'), orden = st.orden === 'mayor' || st.orden === 'medallon' && b ? st.orden : 'menor';
  const dice = f.filter(r => sirve(r.p, di) === 2), quiza = f.filter(r => sirve(r.p, di) === 1), pend = di ? D.pendientes.filter(p => p.apto?.[di]) : [], n = minus(DIETA[di]);
  /* Lo que está puesto adentro de "Filtros" se ve afuera y se saca con un toque */
  const puestos = [st.local && elLocal(st.local) && ['local', elLocal(st.local).nombre], di && ['dieta', DIETA[di]], st.efectivo && ['efectivo', 'Precio en efectivo'], b && st.papas && ['papas', 'Con papas'], ...(b ? INGR.filter(([k]) => st.ingr[k]).map(([k, t]) => ['ingr-' + k, (st.ingr[k] === 'con' ? 'Con ' : 'Sin ') + minus(t)]) : [])].filter(Boolean);
  const nada = `<div class="vacio"><p>No hay platos con estos filtros.</p>${puestos.length || st.abiertos ? '<button class="btn dos2" data-limpiar>Sacar los filtros</button>' : ''}</div>`;
  return `<div class="w suave"><div class="filtros"><h2>Comparar precios</h2><div class="chips" role="group" aria-label="Rubro">${[...(di ? [['todo', 'Todo']] : []), ...tipos].map(([k, v]) => `<button data-set="tipo" data-v="${k}" aria-pressed="${k === tipo}">${v}</button>`).join('')}</div>${b ? seg([...TAM, 'Todas'], st.tam) : ''}
  <div class="tres"><button data-tog="abiertos" aria-pressed="${st.abiertos}">Abiertos</button><select id="orden" aria-label="Orden">${[['menor', 'Más barato'], ['mayor', 'Más caro'], ...(b ? [['medallon', 'Por medallón']] : [])].map(([k, v]) => `<option value="${k}"${orden === k ? ' selected' : ''}>${v}</option>`).join('')}</select><button data-verfiltros aria-expanded="${verFiltros}" aria-controls="filtros">Filtros${puestos.length ? ` (${puestos.length})` : ''}</button></div>
  <div id="filtros" class="cajon"${verFiltros ? '' : ' hidden'}><h3>Local</h3><div class="opc"><select id="local" aria-label="Local"><option value="">Todos los locales</option>${activos().map(l => `<option value="${esc(l.id)}"${l.id === st.local ? ' selected' : ''}>${esc(l.nombre)}</option>`).join('')}</select></div>
  <h3>Qué comés</h3><div class="chips libre" role="group" aria-label="Qué comés">${Object.entries(DIETA).map(([k, v]) => `<button data-dieta="${k}" aria-pressed="${k === di}">${v}</button>`).join('')}</div>
  ${b ? `<h3>Que tenga</h3>${chipsIngr('con')}<h3>Que no tenga</h3>${chipsIngr('sin')}` : ''}
  <h3>${b ? 'Precio y papas' : 'Precio'}</h3><div class="chips libre"><button data-tog="efectivo" aria-pressed="${st.efectivo}">Pago en efectivo</button>${b ? `<button data-tog="papas" aria-pressed="${st.papas}">Solo si dice con papas</button>` : ''}</div>
  <div class="btns"><button class="btn" data-verfiltros>${f.length === 1 ? 'Ver el plato' : f.length ? `Ver los ${f.length} platos` : 'Cerrar'}</button></div></div>
  ${puestos.length ? `<div class="gente" role="group" aria-label="Filtros puestos" style="margin:0">${puestos.map(([k, t]) => `<button data-saca="${k}" aria-label="Sacar el filtro ${esc(t)}">${esc(t)} ×</button>`).join('')}${puestos.length > 1 ? '<button class="txt" data-limpiar style="background:none">Sacar todos</button>' : ''}</div>` : ''}</div>
  ${f.length ? `<p class="mut">${f.length} ${f.length === 1 ? 'precio' : 'precios'}, ${Math.min(...vs) === Math.max(...vs) ? '' : `de ${plata(Math.min(...vs))} a `}${plata(Math.max(...vs))}. Tocá un plato para ver el detalle.</p>` : ''}${avisoDia()}${sin ? '<p class="aviso">"Sin" quiere decir que la carta no lo nombra. Si es por alergia, preguntale al local.</p>' : ''}${orden === 'medallon' ? '<p class="aviso">Es el precio dividido la cantidad de carnes. No todas las cartas dicen cuánto pesa cada una.</p>' : ''}
  ${di ? `${di === 'vegetariano' ? '' : `<p class="aviso">${di === 'tacc' ? 'Ninguna carta aclara cómo evita la contaminación cruzada. Si sos celíaco, preguntale al local antes de pedir.' : 'Que un plato sea vegetariano no quiere decir que sea vegano: acá va solo lo que el local anuncia así.'}</p>`}${dice.length ? `<section class="sec"><h2>Lo dice la carta</h2>${lista(dice, orden)}</section>` : f.length ? '' : `<div class="vacio"><p>Ninguna de las cartas con precios anuncia algo ${n}${st.local || st.abiertos ? ' con estos filtros' : ''}.</p></div>`}
  ${quiza.length ? `<section class="sec"><h2>No nombran carne</h2><p class="nota">La carta no nombra carne, pollo ni pescado, pero tampoco dice que sean vegetarianos. Confirmalo al pedir.</p>${lista(quiza, orden)}</section>` : ''}
  ${pend.length ? `<section class="sec"><h2>Otros, sin precios cargados</h2><p class="nota">Tocá uno para ver lo que se sabe.</p>${listaPend(pend)}</section>` : ''}` : rangos(sinLocal) + (f.length ? lista(f, orden) : nada)}</div>`;
};

/* ---------- Promos por día ---------- */
const abreEl = (l, iso) => !Array.isArray(l.horario) || turnos(l, iso).length > 0;
const deDias = p => p.dias.length === 7 ? 'Todos los días' : [...p.dias].sort((a, b) => (a || 7) - (b || 7)).map((d, i) => i ? minus(DIAS[d]) : DIAS[d]).join(', ').replace(/, ([^,]*)$/, ' y $1');
const precioPromo = (l, p) => { const o = p.plato && p.pct && elPlato(l.id + '/' + p.plato)?.p; return o ? o.precios.filter(x => x.precio != null).map(x => `${x.tam ? x.tam + ': ' : ''}<s>${plata(x.precio)}</s> <b>${plata(x.precio * (1 - p.pct / 100))}</b>`).join('. ') : ''; };
const datosPromo = (l, p) => `<span class="mut">${esc(p.detalle)}</span>${precioPromo(l, p) ? `<br>${precioPromo(l, p)}` : ''}<br><a class="src" href="${esc(p.url)}">${p.publicado ? `Publicado el ${dia(p.publicado)}` : 'Fuente'}, visto el ${dia(p.visto)}</a>`;
const vPromos = () => {
  const n = Math.max(0, Math.min(6, +st.pDia || 0)), {iso: hoy} = ahora(), iso = masDias(hoy, n), d = diaSem(iso), cuando = n === 0 ? 'hoy' : n === 1 ? 'mañana' : 'el ' + minus(DIAS[d]);
  const deHoy = [...D.locales, ...D.pendientes].filter(l => !l.pausado).flatMap(l => (l.promos || []).filter(p => p.dias.includes(d)).map(p => ({l, p, abre: abreEl(l, iso)}))).sort((a, b) => b.abre - a.abre);
  const efe = D.locales.filter(l => l.descEfectivo && !l.pausado && abreEl(l, iso) && !(l.promos || []).some(p => p.efectivo && p.dias.includes(d)));
  const fijas = filas.filter(f => f.tipo === 'promo' && f.x.precio != null && !f.l.pausado && vigente(f.p, iso) && abreEl(f.l, iso)), ofertas = filas.filter(r => r.x.antes && r.x.precio != null && !r.l.pausado && abreEl(r.l, iso)).sort((a, b) => a.x.precio / a.x.antes - b.x.precio / b.x.antes), g = {}; for (const f of fijas) (g[f.de === 'promo' ? 'burger' : f.de] ??= []).push(f);
  return `<section class="campo"><div class="w" style="padding-block:18px 22px"><h2>Promos para ${cuando}</h2><p style="margin-top:6px">${DIAS[d]} ${diaCorto(iso)}. Confirmalas con el local: cambian seguido.</p></div></section>
  <div class="w"><div class="chips" style="margin-top:12px" role="group" aria-label="Día">${[0, 1, 2, 3, 4, 5, 6].map(i => `<button data-set="pDia" data-v="${i}" aria-pressed="${i === n}">${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DIAS[diaSem(masDias(hoy, i))]}</button>`).join('')}</div>${avisoDia(iso)}${avisoEf()}
  <section class="sec"><h2>Los ${minus(DIAS[d])}${/s$/.test(DIAS[d]) ? '' : 's'}</h2>${deHoy.length ? `<ul class="lista loc">${deHoy.map(({l, p, abre}) => `<li><h3 class="cl">${l.menu ? `<a class="nom cl" href="#${esc(l.id)}">${conLogo(l)}</a>` : l.instagram ? `<a class="nom" href="${esc(urlIg(l))}">${esc(l.nombre)}</a>` : esc(l.nombre)}</h3><b>${esc(p.titulo)}</b><br>${abre ? '' : `<span class="mut">Ese día no abre${l.vuelve && iso < l.vuelve ? `: vuelve el ${diaCorto(l.vuelve)}` : ''}.</span><br>`}${datosPromo(l, p)}</li>`).join('')}</ul>` : `<p class="nota">No encontré promos fijas para este día.</p>`}</section>
  ${efe.length ? `<section class="sec"><h2>Menos pagando en efectivo</h2><ul class="lista fu dos">${efe.map(l => `<li><span class="fila"><a class="nom" href="#${esc(l.id)}"><b>${esc(l.nombre)}</b></a><span class="pre">${l.descEfectivo.pct}%</span></span><span class="mut">Visto el ${dia(l.descEfectivo.visto)}</span></li>`).join('')}</ul></section>` : ''}
  ${ofertas.length ? `<section class="sec"><h2>Con precio rebajado</h2><div class="riel">${ofertas.map(r => `<a href="${aHoja(r.k)}">${dib(r.p, r.tipo, r.x.tam)}<b>${nomTam(r.p, r.x)}</b><span class="mut">${esc(r.l.nombre)}</span><br><span class="pre">${prF(r)}</span><br><span class="baja">${Math.round((1 - r.x.precio / r.x.antes) * 100)}% menos</span></a>`).join('')}</div></section>` : ''}
  ${fijas.length ? `<section class="sec"><h2>Promos sin día fijo</h2><p class="nota">Tocá una comida para verlas.</p>${Object.entries(g).sort((a, b) => (b[0] === 'burger') - (a[0] === 'burger') || b[1].length - a[1].length).map(([k, fs]) => plegado('promo-' + k, `${TIPOS[k]} (${fs.length})`, `<ul class="lista">${fs.sort((a, b) => precio(a) - precio(b)).map(f => renglon(f, 'menor')).join('')}</ul>`, k === 'burger')).join('')}</section>` : ''}
  <p class="nota">Las "sin día fijo" están en la carta o en Instagram y no aclaran qué días valen. Solo aparecen locales que abren ese día o no publican su horario.</p></div>`;
};

/* ---------- Números de Instagram ---------- */
const mil = n => n.toLocaleString('es-AR');
/* Interacción: de cada 100 seguidores, cuántos dan me gusta a una publicación típica */
const inter = x => x.ig?.gusta != null && x.ig.seg ? x.ig.gusta / x.ig.seg * 100 : null;
const enPor = v => v.toLocaleString('es-AR', {maximumFractionDigits: v < 1 ? 2 : 1}) + '%';
/* Entra al ranking con 3 publicaciones o más y si publicó en los últimos 6 meses */
const vivaIg = x => x.ig && x.ig.n >= 3 && (!x.ig.ultima || x.ig.ultima >= masDias(x.ig.visto, -183));
const numeroIg = {seguidores: x => x.ig?.seg ?? null, gusta: x => vivaIg(x) ? x.ig.gusta : null, interaccion: x => vivaIg(x) ? inter(x) : null};
const ORDEN_PANEL = {'': 'Abiertos primero', seguidores: 'Más seguidores', gusta: 'Más me gusta', interaccion: 'Mayor interacción'};
const renIg = x => !x.ig ? '' : `<p class="mut igs"><b>${mil(x.ig.seg)}</b> seguidores${x.ig.gusta == null ? '. Me gusta: sin datos' : `, <b>${mil(x.ig.gusta)}</b> me gusta por post, <b>${enPor(inter(x))}</b> de interacción`}${x.ig.nota ? '. ' + esc(x.ig.nota) : '.'}${x.ig.ultima && x.ig.ultima < masDias(x.ig.visto, -183) ? ` Última publicación: ${dia(x.ig.ultima)}.` : ''}</p>`;
const redes = x => {
  if (!x.ig) return '';
  const todos = [...D.locales, ...D.pendientes].map(numeroIg.interaccion).filter(v => v != null), v = numeroIg.interaccion(x), puesto = v == null ? 0 : todos.filter(o => o > v).length + 1, {seg, gusta, n, ultima, visto, nota} = x.ig;
  return `<section class="sec"><h2>En Instagram</h2><div class="redes"><div><b>${mil(seg)}</b><span>seguidores</span></div><div><b>${gusta == null ? 'Sin datos' : mil(gusta)}</b><span>me gusta por publicación</span></div><div><b>${gusta == null ? 'Sin datos' : enPor(inter(x))}</b><span>de interacción</span></div></div>
  <p class="nota">${gusta == null ? 'Oculta los me gusta o no tiene publicaciones propias donde verlos. ' : `Sale de ${n === 1 ? 'una publicación' : `sus últimas ${n} publicaciones con me gusta a la vista`}. ${puesto ? `Puesto ${puesto} de ${todos.length} en interacción. ` : 'No entra en el ranking: ' + (n < 3 ? 'son pocas publicaciones. ' : 'hace más de 6 meses que no publica. ')}`}${ultima ? `Última publicación: ${dia(ultima)}. ` : ''}Leído el ${dia(visto)}.${nota ? ' ' + esc(nota) : ''} <a href="#fuentes">Cómo se calcula</a>.</p></section>`;
};

/* ---------- Panel de locales ---------- */
/* Qué vende, empezando por lo que más tiene en la carta (o por el rubro elegido), y desde cuánto */
const queVende = (l, t) => {
  const c = {}; for (const f of filas) if (f.l === l && (f.de === 'burger' || OTRAS[f.de] && (f.de !== 'papas' || t === 'papas'))) c[f.de] = (c[f.de] || 0) + 1;
  const ks = Object.keys(c).sort((a, b) => (b === t) - (a === t) || c[b] - c[a]), k = ks[0]; if (!k) return '';
  const de = filas.filter(f => f.l === l && f.de === k && f.x.precio != null), solas = de.filter(f => f.tipo === k), v = (solas.length ? solas : de).map(f => precio(f)), otros = ks.slice(1, 4).map(x => minus(TIPOS[x]));
  return `<p><b>${TIPOS[k]}${v.length ? ` desde ${plata(Math.min(...v))}` : ''}</b>${otros.length ? `<br><span class="mut">También ${otros.join(', ').replace(/, ([^,]*)$/, ' y $1')}</span>` : ''}</p>`;
};
const tarjeta = (l, t) => `<li class="tarj"><div class="fila"><a class="ir" href="#${esc(l.id)}"><h3 class="cl">${conLogo(l)}</h3></a>${corazon(l)}</div><p class="mut">${l.pausado ? 'Sin tomar pedidos por ahora' : estV(l)}.</p>${queVende(l, t)}${renIg(l)}<div class="btns"><a class="btn dos2" href="#${esc(l.id)}" aria-label="Ver menú de ${esc(l.nombre)}">Ver menú</a>${l.instagram ? `<a class="btn dos2" href="${esc(urlIg(l))}" aria-label="Instagram de ${esc(l.nombre)}">Instagram</a>` : '<span class="mut nada">Instagram: sin confirmar</span>'}</div></li>`;
const vPanel = () => {
  const t = st.pTipo in {burger: 1, ...OTRAS} ? st.pTipo : '', va = x => !t || vende(x, t) || t === 'burger' && filas.some(f => f.l === x && f.p.rinde), pend = D.pendientes.filter(va), fav = l => mio.loc.includes(l.id), num = numeroIg[st.pOrden], porIg = (a, b) => (num(b) ?? -1) - (num(a) ?? -1) || a.nombre.localeCompare(b.nombre, 'es'), ls = D.locales.filter(va).sort(num ? porIg : (a, b) => fav(b) - fav(a) || !!a.pausado - !!b.pausado || estado(a).espera - estado(b).espera || a.nombre.localeCompare(b.nombre, 'es')); if (num) pend.sort(porIg);
  return `<section class="campo"><div class="w" style="padding-block:18px 22px">${pestanas('panel')}<h2>Todos los locales</h2><p style="margin-top:6px">Tocá el corazón para guardar tus favoritos${num ? '' : ': van primero'}.</p></div></section>
  <div class="w"><div class="chips" style="margin-top:12px" role="group" aria-label="Qué venden">${[['', 'Todos'], ['burger', 'Hamburguesas'], ...Object.entries(OTRAS)].map(([k, v]) => `<button data-set="pTipo" data-v="${k}" aria-pressed="${k === t}">${v}</button>`).join('')}</div><div class="opc suave" style="margin-top:10px"><select id="pOrden" aria-label="Orden">${Object.entries(ORDEN_PANEL).map(([k, v]) => `<option value="${k}"${k === st.pOrden ? ' selected' : ''}>${v}</option>`).join('')}</select></div>${num ? `<p class="nota">Son números de Instagram, no dicen nada de la comida. ${st.pOrden === 'seguidores' ? '' : 'Al final van los que ocultan los me gusta, tienen pocas publicaciones o hace más de 6 meses que no publican. '}<a href="#fuentes">Cómo se calcula</a>.</p>` : ''}${avisoEf()}${ls.length ? `<ul class="lista panel">${ls.map(l => tarjeta(l, t)).join('')}</ul>` : ''}
  ${pend.length ? plegado('sinprecio-' + t, cuantos(pend.length, ls.length > 0), `<ul class="lista panel">${pend.map(p => `<li class="tarj"><h3>${esc(p.nombre)}</h3><p class="mut">Horario: ${esc(minus(p.horario))}.</p>${renIg(p)}<div class="btns">${p.instagram ? `<a class="btn dos2" href="${esc(urlIg(p))}" aria-label="Instagram de ${esc(p.nombre)}">Instagram</a>` : '<span class="mut nada">Instagram: sin confirmar</span>'}</div></li>`).join('')}</ul>`, !ls.length) : ''}</div>`;
};

/* ---------- Un local ---------- */
const enCarta = l => /^Carta web/.test(l.fuente.nombre) ? 'Abrir su carta para pedir' : 'Ver en ' + esc(l.fuente.nombre.split(',')[0]);
/* De dónde se vino, para volver al mismo lugar */
let desde = 'panel';
const volverA = () => memo[desde]?.q ? 'Volver a la búsqueda' : ({inicio: 'Volver al inicio', otra: 'Volver a Otra cosa', comparar: 'Volver a Comparar', promos: 'Volver a Promos', pedido: 'Volver al pedido', perfil: 'Volver a Guardados', album: 'Volver al álbum', locales: 'Volver a Hamburguesas', elegir: 'Volver al sorteo', fuentes: 'Volver a las fuentes'})[desde] || (desde.startsWith('otra-') ? 'Volver a ' + OTRAS[desde.slice(5)] : 'Todos los locales');
const vLocal = l => {
  const {iso} = ahora(), hoy = diaSem(iso), bs = burgers.filter(b => b.l === l), pr0 = bs.filter(b => mio.prob[b.k]).length;
  return `<section class="campo hero"><div class="w" style="display:block"><a class="vol" data-vuelve href="#${desde}">${volverA()}</a><div class="fila" style="align-items:center"><h2 class="cl gr" style="font-size:clamp(32px,9vw,52px)">${conLogo(l)}</h2>${corazon(l)}</div><p style="margin:8px 0 0">${estV(l)}. Demora${l.demora === SC ? ':' : ''} ${esc(l.demora)}.</p>
  <div class="btns"><a class="btn" href="${esc(l.fuente.url)}">${enCarta(l)}</a>${l.instagram && !/instagram\.com/.test(l.fuente.url) ? `<a class="btn dos2" href="${esc(urlIg(l))}">Instagram</a>` : ''}${l.direccion !== SC ? `<a class="btn dos2" href="${esc(mapa(l))}">Cómo llegar</a>` : ''}${l.telefono ? `<a class="btn dos2" href="tel:${esc(l.telefono.replace(/[^\d+]/g, ''))}">Llamar</a>` : ''}</div></div></section>
  <div class="w">${l.cartel && l.vuelve && iso < l.vuelve ? `<p class="aviso">${esc(l.cartel)} Visto el ${dia(l.fuente.fecha)}.</p>` : avisoDia()}${avisoEf()}${l.pausado ? '<p class="aviso">No tomaba pedidos cuando se leyó su carta.</p>' : ''}${l.descEfectivo ? `<p class="aviso"><b>${l.descEfectivo.pct}% menos pagando en efectivo.</b> Visto el ${dia(l.descEfectivo.visto)}.</p>` : ''}${plegado('datos', 'Horarios, dirección y avisos', `<dl class="ficha"><div><dt>Dirección</dt><dd>${dir(l)}</dd><dt>Cómo se pide</dt><dd>${esc(l.pedir)}</dd><dt>Entrega</dt><dd>${esc(l.entrega)}. Demora: ${esc(l.demora)}</dd>${l.instagram ? `<dt>Instagram</dt><dd><a href="${esc(urlIg(l))}">@${esc(l.instagram)}</a></dd>` : ''}<dt>Número de teléfono</dt><dd>${esc(l.telefono || (l.fuente.porPlato ? 'Sin confirmar, el botón está en su carta' : 'Sin confirmar'))}</dd>${l.contactoDe ? `<dt>${esc(l.contactoDe.dato)} según</dt><dd><a href="${esc(l.contactoDe.url)}">${esc(l.contactoDe.nombre)}</a></dd>` : ''}${l.notas.length ? `<dt>Para tener en cuenta</dt><dd>${l.notas.map(esc).join('<br>')}</dd>` : ''}${bs.length ? `<dt>Tu álbum</dt><dd>Probaste ${pr0} de ${bs.length} hamburguesas</dd>` : ''}</div>
  <div><dt>Horario publicado</dt><dd class="hs">${!l.horario ? '<span>Sin confirmar</span>' : [1, 2, 3, 4, 5, 6, 0].map(d => `<span class="${d === hoy ? 'hoy' : ''}">${DIAS[d]}</span><span class="${d === hoy ? 'hoy' : ''}">${[...l.horario[d]].sort((a, b) => aMin(a[0]) - aMin(b[0])).map(x => x.map(hora).join(' a ')).join(', ') || 'Cerrado'}</span>`).join('')}</dd></div></dl>`)}
  ${l.promos ? plegado('promos', `Promos por día (${l.promos.length})`, `<ul class="lista fu">${l.promos.map(p => `<li><b>${deDias(p)}: ${esc(minus(p.titulo))}</b><br>${datosPromo(l, p)}</li>`).join('')}</ul>`) : ''}<div class="pega"><div class="chips">${l.menu.map((r, i) => `<button data-ir="r${i}">${esc(r.rubro)}</button>`).join('')}</div></div>
  ${l.menu.map((r, i) => `<section class="sec" id="r${i}"><h2>${esc(r.rubro)}</h2><ul class="lista dos">${r.platos.map(p => {
    const tipo = p.tipo || r.tipo, k = l.id + '/' + p.id;
    return `<li class="pla"><a class="fig" href="${aHoja(k)}" tabindex="-1" aria-hidden="true">${dib(p, tipo, st.tam)}</a><div><a class="nom" href="${aHoja(k)}"><b>${esc(p.nombre)}</b></a>${mio.fav.includes(k) ? ' <span class="si">favorita</span>' : ''}${mio.prob[k] ? ` <span class="si">probada</span> ${puntos(mio.prob[k].n)}` : ''}${p.detalle ? `<p class="mut">${esc(p.detalle)}</p>` : ''}${tipo === 'burger' && !p.papas ? `<p class="mut">Papas: ${SC}</p>` : ''}${notaApto(p)}${p.pago ? `<p class="mut">Precio ${notaPago({p, l, x: p.precios[0]})}.</p>` : ''}${viejaPromo(p) ? `<p class="mut">${viejaPromo(p)}</p>` : ''}</div><div class="ps">${p.precios.map(x => { const f = laFila(`${k}/${x.tam || ''}`), c = cantDe(f.kt); return x.precio == null || l.pausado ? `<span class="tam solo"><span>${esc(x.tam || '')}<strong>${prF(f)}</strong></span></span>` : `<button class="tam toca${c ? ' puesto' : ''}" data-sumar="${esc(f.kt)}" aria-label="Sumar ${nomTam(p, x)} al pedido, ${plata(precio(f))}"><span>${esc(x.tam || 'Sumar')}<strong>${prF(f)}</strong></span><i>${c ? c + '×' : '+'}</i></button>`; }).join('')}</div></li>`;
  }).join('')}</ul></section>`).join('')}<p class="nota">Tocá un plato para ver el detalle. Precios de: ${link(l)}</p>${redes(l)}</div>`;
};

/* ---------- Elegir: que lo decida la app ---------- */
const candidatas = () => {
  const r = INGR.find(i => i[0] === st.eIngr)?.[2];
  return filas.filter(f => f.tipo === 'burger' && f.x.precio != null && !f.l.pausado && !(f.l.vuelve && ahora().iso < f.l.vuelve) && (st.eTam === 'Todas' || f.x.tam === st.eTam) && (!st.eTope || precio(f) <= st.eTope) && (!r || r.test(f.ing)) && (!st.eAbierto || estado(f.l).abierto) && (!st.eNuevas || !mio.prob[f.k]));
};
const sortear = () => { const c = candidatas(), o = c.filter(f => f.k !== elegida?.split('/').slice(0, 2).join('/')); const de = o.length ? o : c; elegida = de.length ? de[Math.floor(Math.random() * de.length)].kt : null; };
/* Una burger para cada persona, todas del mismo local: un solo pedido y un solo envío */
const mezclar = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sortearGrupo = () => {
  const c = candidatas(), ids = [...new Set(c.map(f => f.l.id))], otros = ids.filter(id => id !== grupal?.l), id = mezclar(otros.length ? otros : ids)[0];
  if (!id) { grupal = null; return; }
  const platos = mezclar([...new Set(c.filter(f => f.l.id === id).map(f => f.k))]);
  grupal = {l: id, reparto: mio.gente.map((g, i) => ({g, kt: mezclar(c.filter(f => f.k === platos[i % platos.length]))[0].kt}))};
};
const cuadroGrupo = () => {
  const G = mio.gente, l = grupal && elLocal(grupal.l), rs = l ? grupal.reparto.map(x => ({...x, f: laFila(x.kt)})).filter(x => x.f && G.includes(x.g)) : [];
  return `<section class="sec" id="grupal"><h2>Una para cada uno</h2><p class="mut" style="margin:6px 0 4px">Sorteo una burger por persona, todas del mismo local y con los filtros de arriba.</p>${cajaGente()}
  ${rs.length ? `<p style="margin-top:16px"><a href="#${esc(l.id)}"><b>${esc(l.nombre)}</b></a>. <span class="mut">${estV(l)}.</span></p><ul class="lista fu">${rs.map(({g, f}) => `<li class="rep"><a href="${aHoja(f.k)}" tabindex="-1" aria-hidden="true">${dib(f.p, 'burger', f.x.tam)}</a><span><b>${esc(g)}</b><br><a class="nom" href="${aHoja(f.k)}">${nomTam(f.p, f.x)}</a></span><span class="pre">${plata(precio(f))}</span></li>`).join('')}</ul><div class="cuenta"><div class="t"><span>Total, sin el envío</span><span>${plata(rs.reduce((s, x) => s + precio(x.f), 0))}</span></div></div>` : ''}
  ${G.length > 1 && !candidatas().length ? '<p class="aviso">Ninguna burger cumple con los filtros de arriba.</p>' : G.length > 1 ? `<div class="btns"><button class="btn" data-grupo>${rs.length ? 'Sortear de nuevo' : 'Sortear'}</button>${rs.length ? '<button class="btn dos2" data-pasargrupo>Pasar al pedido</button>' : ''}</div>` : '<p class="nota">Sumá dos nombres o más.</p>'}</section>`;
};
const vElegir = () => {
  const c = candidatas(); if (!c.some(f => f.kt === elegida)) sortear();
  const f = elegida && laFila(elegida), ps = filas.filter(f => f.tipo === 'burger' && f.x.precio != null && !f.l.pausado).map(f => precio(f)), a = Math.floor(Math.min(...ps) / 500) * 500, z = Math.ceil(Math.max(...ps) / 500) * 500, tope = st.eTope || z;
  return `<section class="campo"><div class="w premio cae" aria-live="polite">${f ? `<a href="${aHoja(f.k)}" aria-label="Ver ${nomTam(f.p, f.x)}">${grande(f.p, 'burger', f.x.tam)}</a><h2>${nomTam(f.p, f.x)}</h2><p class="dato">${plata(precio(f))}</p><p>${esc(f.l.nombre)}, ${f.p.papas ? 'con papas' : 'papas: ' + SC}. ${estV(f.l)}.</p>${f.p.detalle ? `<p class="mut">${esc(f.p.detalle)}</p>` : ''}` : '<h2>Ninguna cumple con todo</h2><p>Aflojá algún filtro de abajo y te muestro una.</p>'}</div>
  <div class="w" style="padding-bottom:20px"><div class="btns"><button class="btn" data-otra${c.length < 2 ? ' disabled' : ''}>Otra</button>${f ? `<button class="btn dos2" data-sumar="${esc(f.kt)}">Sumar al pedido</button>` : ''}</div></div></section>
  <div class="w suave">${avisoDia()}${avisoEf()}<div class="filtros"><h2>Entre ${c.length} ${c.length === 1 ? 'opción' : 'opciones'}</h2>
  <label class="tope"><span class="fila"><b>Hasta <span id="topev">${plata(tope)}</span></b><span class="mut">por hamburguesa</span></span><input type="range" id="tope" min="${a}" max="${z}" step="500" value="${tope}" aria-label="Tope de precio"></label>
  ${seg([...TAM, 'Todas'], st.eTam, 'eTam')}
  <div class="chips libre" role="group" aria-label="Antojo"><button data-set="eIngr" data-v="" aria-pressed="${!st.eIngr}">Cualquiera</button>${INGR.filter(([k]) => !['lechuga', 'tomate', 'cheddar'].includes(k)).map(([k, n]) => `<button data-set="eIngr" data-v="${k}" aria-pressed="${st.eIngr === k}">${n}</button>`).join('')}</div>
  <div class="opc"><label><input type="checkbox" id="eAbierto"${st.eAbierto ? ' checked' : ''}>Abiertos ahora</label><label><input type="checkbox" id="eNuevas"${st.eNuevas ? ' checked' : ''}>Que no haya probado</label></div></div>${cuadroGrupo()}</div>`;
};

/* ---------- Pedido entre amigos ---------- */
/* Qué parte de un plato paga cada uno. Lo que nadie marcó va entre todos; si hay más marcas que unidades, se comparte. */
const partes = it => {
  const G = mio.gente, de = G.map(g => Math.min(it.de[g] || 0, it.cant)), marcadas = de.reduce((s, x) => s + x, 0), libres = Math.max(0, it.cant - marcadas), base = Math.max(it.cant, marcadas);
  return Object.fromEntries(G.map((g, i) => [g, (de[i] + libres / G.length) / base]));
};
const cuenta = () => {
  const locs = {}, faltan = [];
  for (const it of mio.items) {
    const f = laFila(it.k); if (!f || f.x.precio == null) { faltan.push({it, f}); continue; }
    (locs[f.l.id] ??= {l: f.l, its: [], sub: 0}).its.push({it, f, sub: precio(f) * it.cant}); locs[f.l.id].sub += precio(f) * it.cant;
  }
  const G = mio.gente, porG = Object.fromEntries(G.map(g => [g, 0])), ls = Object.values(locs);
  for (const o of ls) {
    const e = mio.extra[o.l.id] || {}; o.pct = Math.min(100, Math.max(0, +e.desc || 0)); o.envio = Math.max(0, +e.envio || 0); o.desc = Math.round(o.sub * o.pct / 100); o.total = o.sub - o.desc + o.envio;
    if (!G.length) continue;
    const parte = Object.fromEntries(G.map(g => [g, 0])), fac = o.sub ? (o.sub - o.desc) / o.sub : 1;
    for (const {it, sub} of o.its) { const ps = partes(it); for (const g of G) parte[g] += sub * fac * ps[g]; }
    const comen = G.filter(g => o.its.some(({it}) => partes(it)[g] > 0));
    for (const g of comen) parte[g] += o.envio / comen.length;
    for (const g of G) porG[g] += parte[g];
  }
  const total = ls.reduce((s, o) => s + o.total, 0);
  /* Pesos enteros que suman justo el total */
  if (G.length) { let resto = total - G.reduce((s, g) => s + Math.floor(porG[g] + 1e-6), 0); const orden = [...G].sort((a, b) => (porG[b] % 1) - (porG[a] % 1)); for (const g of G) porG[g] = Math.floor(porG[g] + 1e-6); for (let i = 0; resto > 0; i++, resto--) porG[orden[i % orden.length]]++; }
  return {ls, faltan, total, porG};
};
const deQuien = it => { const ms = mio.gente.filter(g => it.de[g]), n = ms.reduce((s, g) => s + Math.min(it.de[g], it.cant), 0); return ms.length ? ms.map(g => it.cant > 1 ? `${g} ${Math.min(it.de[g], it.cant)}` : g).join(', ') + (n < it.cant ? `, ${it.cant - n} entre todos` : '') : ''; };
const textoPedido = c => c.ls.map(o => `Pedido en ${o.l.nombre}\n${o.its.map(({it, f, sub}) => `${it.cant} x ${nomTxt(f)}: ${plata(sub)}${mio.gente.length > 1 && deQuien(it) ? ` (${deQuien(it)})` : ''}`).join('\n')}${o.desc ? `\nDescuento ${o.pct}%: -${plata(o.desc)}` : ''}${o.envio ? `\nEnvío: ${plata(o.envio)}` : ''}\nTotal: ${plata(o.total)}${o.envio ? '' : ', sin el envío'}${o.its.some(({f}) => segunPago(f)) ? `, ${st.efectivo || o.its.some(({f}) => f.p.pago?.soloEfectivo) ? 'pagando en efectivo' : 'por transferencia'}` : ''}`).join('\n\n') + (c.ls.length > 1 ? `\n\nTodo junto: ${plata(c.total)}` : '') + (mio.gente.length ? `\n\nCada uno:\n${mio.gente.map(g => `${g}: ${plata(c.porG[g])}`).join('\n')}` : '') + `\n\nPrecios leídos el ${dia(D.leido)}${c.ls.some(o => !o.l.fuente.porPlato) ? `. ${c.ls.filter(o => !o.l.fuente.porPlato).map(o => `${o.l.nombre}: ${o.l.fuente.nombre}`).join(". ")}` : ""}.`;
const vPedido = () => {
  const c = cuenta(), G = mio.gente, hist = mio.hist.length ? `<section class="sec"><h2>Pedidos anteriores</h2><ul class="lista fu">${mio.hist.map((h, i) => `<li><span class="fila"><b>${esc(h.l)}, ${dia(h.f)}</b><span class="pre">${plata(h.total)}</span></span><span class="mut">${h.its.map(x => `${x.cant} × ${esc(x.n)}`).join(', ')}${h.g > 1 ? `. Entre ${h.g}` : ''}</span><br><button class="txt" data-repetir="${i}">Repetir</button> &nbsp; <button class="txt" data-guardarhist="${i}">Guardar en favoritos</button> &nbsp; <button class="txt" data-borrar="${i}">Borrar</button></li>`).join('')}</ul></section>` : '';
  if (!mio.items.length) return `<section class="campo"><div class="w vacio"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M22 40h76l6 70H16z" fill="#d98c35"/><path d="M22 40h76l1 10H21z" fill="#f3bf73"/><path d="M42 40c0-26 36-26 36 0" fill="none" stroke="#7a3f86" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="78" r="17" fill="#ffcf3f"/><path d="M50 75a10 8 0 0 1 20 0zM49 79h22M51 83h18" fill="#7a3f86" stroke="#7a3f86" stroke-width="2"/></svg><h2>Armá el pedido entre todos</h2><p>Tocá el + de cualquier plato. Acá sumás los nombres, ves cuánto pone cada uno y lo mandás por WhatsApp a tus amigos. Al local le pedís aparte.</p><div class="btns"><a class="btn" href="#comparar">Comparar precios</a><a class="btn dos2" href="#elegir">Que elija la app</a></div></div></section><div class="w">${hist}</div>`;
  return `<section class="campo"><div class="w" data-vivo="arriba" style="padding-block:18px 22px"><h2>El pedido</h2>${c.ls.length ? `<p class="dato" style="margin-top:6px">${plata(c.total)}</p><p class="mut">${c.ls.some(o => !o.envio) ? 'Sin el envío: poné abajo lo que te diga el local.' : 'Con el envío que cargaste.'} Esto hace la cuenta: al local le pedís aparte, en su carta.</p>
  ${G.length ? `<div class="cuenta">${G.map(g => `<div><span>${esc(g)}</span><b>${plata(c.porG[g])}</b></div>`).join('')}</div>` : ''}` : '<p style="margin-top:6px">Lo que habías sumado hoy no se puede pedir.</p>'}</div></section>
  <div class="w">${avisoDia()}<section class="sec"><h2>Quiénes comen</h2>${cajaGente()}${G.length ? '' : '<p class="nota">Con los nombres, la cuenta se divide sola.</p>'}</section>
  ${c.ls.length > 1 ? `<p class="aviso">Hay platos de ${c.ls.length} locales: son ${c.ls.length} pedidos y ${c.ls.length} envíos.</p>` : ''}
  ${c.ls.map(o => `<section class="sec"><h2 class="cl">${conLogo(o.l)}</h2><p class="mut">${estV(o.l)}. Demora ${esc(o.l.demora)}.</p>${o.its.map(({it, f, sub}) => `<div class="it">${dib(f.p, f.tipo, f.x.tam)}<div><span class="fila"><a class="nom" href="${aHoja(f.k)}"><b>${nomTam(f.p, f.x)}</b></a><span class="pre">${plata(sub)}</span></span>${notaPago(f) || viejaPromo(f.p) ? `<p class="mut">${[notaPago(f) && 'Precio ' + notaPago(f) + '.', viejaPromo(f.p)].filter(Boolean).join(' ')}</p>` : ''}<div class="fila" style="align-items:center;margin-top:6px">${paso(it.cant, it.cant, `resta="${esc(it.k)}"`, `sumar="${esc(it.k)}" data-callado`, 0, 30)}<span class="mut">${it.cant > 1 ? plata(precio(f)) + ' c/u' : ''}</span></div>${G.length > 1 ? `<div class="gente" role="group" aria-label="De quién es">${G.map((g, i) => { const v = Math.min(it.de[g] || 0, it.cant); return `<button data-de="${esc(it.k)}" data-g="${i}" aria-pressed="${v > 0}">${esc(g)}${v && it.cant > 1 ? ' ' + v : ''}</button>`; }).join('')}</div>${(n => n ? `<p class="mut" style="margin-top:4px">${n === it.cant ? 'Entre todos' : `${n} sin dueño: va entre todos`}${it.cant > 1 && n === it.cant ? '. Tocá un nombre para sumarle uno' : ''}</p>` : '')(Math.max(0, it.cant - G.reduce((s, g) => s + Math.min(it.de[g] || 0, it.cant), 0)))}` : ''}</div></div>`).join('')}
  <div class="linea"><label>Envío<input id="envio-${esc(o.l.id)}" data-extra="envio" data-l="${esc(o.l.id)}" inputmode="numeric" maxlength="9" autocomplete="off" placeholder="$" value="${o.envio ? o.envio.toLocaleString('es-AR') : ''}"></label><label>Descuento %<input id="desc-${esc(o.l.id)}" data-extra="desc" data-l="${esc(o.l.id)}" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="%" value="${o.pct ? o.pct.toLocaleString('es-AR') : ''}"></label></div>${o.l.descEfectivo && !o.l.descEfectivo.enPlatos && o.pct !== o.l.descEfectivo.pct ? `<button class="txt" data-efectivo="${esc(o.l.id)}" style="text-align:left">Pagamos en efectivo: probar con ${o.l.descEfectivo.pct}% menos</button><p class="nota" style="margin-top:0">Su carta lo ofrecía el ${dia(o.l.descEfectivo.visto)}. Confirmalo con el local.</p>` : ''}
  ${o.its.some(({f}) => f.p.pago?.recargo || f.l.descEfectivo?.enPlatos) ? `<label class="tilde"><input type="checkbox" id="efectivo-${esc(o.l.id)}"${st.efectivo ? ' checked' : ''}>Pagamos en efectivo</label>` : ''}<div class="cuenta" data-vivo="t-${esc(o.l.id)}"><div class="t"><span>Total ${esc(o.l.nombre)}</span><span>${plata(o.total)}</span></div></div><div class="btns"><a class="btn dos2" href="${esc(o.l.fuente.url)}">${enCarta(o.l)}</a><button class="btn dos2" data-hecho="${esc(o.l.id)}">Ya lo pedimos</button></div></section>`).join('')}
  ${c.faltan.length ? `<p class="aviso">${c.faltan.map(({it, f}) => f ? `${nomTam(f.p, f.x)}, de ${esc(f.l.nombre)}: ${esc(f.x.estado || SC)}.` : `${esc(it.n || 'Un plato que habías sumado')}: ya no está en la carta.`).join('<br>')} <button class="txt" data-sacarfaltan>Sacar del pedido</button></p>` : ''}
  ${c.ls.length ? `<section class="sec"><h2>Mandarlo al grupo</h2><div class="btns"><a class="btn" id="wa" href="https://wa.me/?text=${encodeURIComponent(textoPedido(c))}">WhatsApp</a><button class="btn dos2" data-copiar="pedido">Copiar</button></div><p class="nota">Es un texto para tus amigos: elegís vos a quién. El pedido al local se hace aparte, en su carta o como él indique.</p></section>` : ''}${c.ls.length ? `<section class="sec"><h2>Guardarlo en favoritos</h2><p>Queda en Guardados para pedirlo de nuevo con un toque.</p><div class="linea"><input id="nomped" placeholder="Ej.: El de los viernes" aria-label="Nombre del pedido favorito" autocomplete="off" maxlength="40" enterkeyhint="done"><button class="btn" data-guardarped>Guardar</button></div></section>` : ''}<button class="txt" data-vaciar>Vaciar el pedido</button>${hist}</div>`;
};

/* ---------- Álbum de hamburguesas ---------- */
const vAlbum = () => {
  const si = burgers.filter(b => mio.prob[b.k]), con = si.filter(b => mio.prob[b.k].n), prom = con.length ? con.reduce((s, b) => s + mio.prob[b.k].n, 0) / con.length : 0, top = [...con].sort((a, b) => mio.prob[b.k].n - mio.prob[a.k].n).slice(0, 5);
  const pasa = b => st.aVer === 'probadas' ? mio.prob[b.k] : st.aVer === 'faltan' ? !mio.prob[b.k] : st.aVer === 'favoritas' ? mio.fav.includes(b.k) : true;
  const secs = D.locales.map(l => [l, burgers.filter(b => b.l === l && pasa(b))]).filter(x => x[1].length), otras = mio.fav.map(elPlato).filter(p => p && p.tipo !== 'burger');
  return `<section class="campo"><div class="w"><a class="vol" href="#perfil">Volver a Guardados</a></div><div class="w num" style="padding-block:6px"><div><b>${si.length}</b><span>probadas de ${burgers.length}</span></div><div><b>${mio.fav.length}</b><span>favoritas</span></div><div><b>${prom ? prom.toLocaleString('es-AR', {maximumFractionDigits: 1}) : 0}</b><span>puntaje promedio</span></div></div><div class="w" style="padding-bottom:22px">${barra(si.length, burgers.length)}<p class="mut" style="margin-top:10px">${si.length ? 'Tocá cualquiera para puntuarla o anotar algo.' : 'Tocá una que ya hayas comido y marcala: se pinta en el álbum.'}</p></div></section>
  <div class="w"><div class="chips" style="margin-top:12px">${[['todas', 'Todas'], ['probadas', 'Probadas'], ['faltan', 'Por probar'], ['favoritas', 'Favoritas']].map(([k, v]) => `<button data-set="aVer" data-v="${k}" aria-pressed="${st.aVer === k}">${v}</button>`).join('')}</div>
  ${top.length ? `<section class="sec"><h2>Tu podio</h2><ul class="lista fu">${top.map(b => `<li class="fila"><a class="nom" href="${aHoja(b.k)}"><b>${esc(b.p.nombre)}</b><br><span class="mut">${esc(b.l.nombre)}${mio.prob[b.k].t ? '. ' + esc(mio.prob[b.k].t) : ''}</span></a>${puntos(mio.prob[b.k].n)}</li>`).join('')}</ul><div class="btns"><button class="btn dos2" data-copiar="podio">Copiar mi podio</button></div></section>` : ''}
  ${secs.length ? secs.map(([l, bs]) => { const de = burgers.filter(b => b.l === l); return `<section class="sec"><span class="fila"><h2 class="cl" style="font-size:24px">${conLogo(l)}</h2><span class="mut">${de.filter(b => mio.prob[b.k]).length} de ${de.length}</span></span><div class="album">${bs.map(b => { const x = mio.prob[b.k]; return `<a href="${aHoja(b.k)}" class="${x ? '' : 'sil'}">${dib(b.p, 'burger', 'Doble')}<span>${esc(b.p.nombre)}</span>${x ? puntos(x.n) : ''}${mio.fav.includes(b.k) ? '<span class="si">favorita</span>' : ''}</a>`; }).join('')}</div></section>`; }).join('') : `<div class="vacio"><p>${st.aVer === 'favoritas' ? 'Todavía no marcaste favoritas.' : st.aVer === 'probadas' ? 'Todavía no marcaste ninguna.' : 'Las probaste todas.'}</p></div>`}
  ${otras.length && ['todas', 'favoritas'].includes(st.aVer) ? `<section class="sec"><h2 style="font-size:24px">Otras favoritas</h2><div class="album">${otras.map(o => `<a href="${aHoja(o.k)}">${dib(o.p, o.tipo)}<span>${esc(o.p.nombre)}</span><span class="mut">${esc(o.l.nombre)}</span></a>`).join('')}</div></section>` : ''}
  </div>`;
};

/* ---------- Fuentes ---------- */
const vFuentes = () => {
  const np = l => l.menu.reduce((s, r) => s + r.platos.reduce((a, p) => a + p.precios.filter(x => x.precio != null).length, 0), 0), tot = D.locales.reduce((s, l) => s + np(l), 0), conP = D.locales.filter(l => !l.sinPrecios), sinP = D.locales.filter(l => l.sinPrecios).map(l => l.nombre);
  return `<section class="campo"><div class="w num"><div><b>${D.locales.length + D.pendientes.length}</b><span>locales encontrados</span></div><div><b>${conP.length}</b><span>con menú y precios</span></div><div><b>${tot}</b><span>precios cargados</span></div></div></section>
  <div class="w"><section class="sec"><h2>De dónde sale cada precio</h2><p style="margin-top:8px">Salen de la carta web donde cada local toma pedidos, los de Chevere Burger, de Rappi, y los de ${D.locales.filter(l => l.fuente.nombre.startsWith('Instagram')).map(l => esc(l.nombre)).join(', ')}, de su Instagram. La fecha es el día en que se leyó la carta: el local no publica cuándo cambió cada precio.</p><ul class="lista fu dos" style="margin-top:8px">${D.locales.map(l => `<li><span class="fila"><b>${esc(l.nombre)}</b><span class="pre">${np(l) ? np(l) + ' precios' : 'sin precios'}</span></span><a class="src" href="${esc(l.fuente.url)}">${esc(l.fuente.url.replace(/^https:\/\/|\/$/g, ''))}, ${dia(l.fuente.fecha)}</a></li>`).join('')}</ul></section>
  <section class="sec"><h2>Cambios de precio</h2>${(D.cambios || []).length ? cambios(D.cambios.slice(0, 30)) : '<p class="nota">Todavía no hubo cambios de precio desde la primera lectura.</p>'}<p class="nota">Claude relee las cartas web los jueves a la noche y actualiza los precios que cambiaron. Los que no tienen carta web se pueden cargar con una foto del menú.</p></section>
  <section class="sec"><h2>Qué falta</h2><ul style="padding-left:20px;margin:10px 0 0">${D.locales.filter(l => l.direccion === SC).map(l => `<li>Dirección de ${esc(l.nombre)}.</li>`).join('')}<li>Teléfono de ${D.locales.filter(l => !l.telefono).map(l => esc(l.nombre)).join(', ')}.</li>${sinP.length ? `<li>Precios de ${sinP.map(esc).join(', ')}.</li>` : ''}<li>Menú y precios de ${D.pendientes.map(p => esc(p.nombre)).join(', ')}.</li><li>Costo de envío: las cartas no lo muestran, no está cargado en ningún local.</li></ul></section>
  ${(D.masAdelante || []).length ? `<section class="sec"><h2>Para más adelante: otros deliverys</h2><ul class="lista fu dos" style="margin-top:8px">${D.masAdelante.map(x => `<li><b>${esc(x.nombre)}</b><br><span class="mut">${esc(x.que)}. ${esc(x.dato)}</span></li>`).join('')}</ul></section>` : ''}
  <section class="sec"><h2>Qué hace cada cuenta</h2><ul style="padding-left:20px;margin:10px 0 0"><li>Para varias personas: suma las cheeseburgers y usa la promo para varios cuando sale menos. La promo puede traer otros ingredientes.</li><li>Por medallón: el precio dividido la cantidad de carnes. No compara el peso: hay medallones de 80 a 180 g y varias cartas no lo dicen.</li><li>El puesto de una burger se saca entre las sueltas de su mismo tamaño, sin contar promos.</li><li>Instagram: los me gusta son el valor del medio de sus últimas publicaciones propias (hasta 12) que los muestran, así una que se hizo viral no tapa al resto. La interacción es ese número dividido los seguidores. Las cuentas chicas suelen dar más alto. No mide la calidad de la comida.</li><li>Pago en efectivo: usa los precios que la carta da solo en efectivo. Por transferencia, suma el recargo que publica.</li></ul></section></div>`;
};

/* ---------- Hoja de un plato ---------- */
const vHoja = ({l, p, tipo, k}) => {
  const fs = filas.filter(f => f.k === k), x = mio.prob[k], c = cambioDe(l, p), b = tipo === 'burger';
  const puesto = f => { if (!b || !f.x.tam || f.x.precio == null || l.pausado) return ''; const o = filas.filter(g => g.tipo === 'burger' && g.x.tam === f.x.tam && g.x.precio != null && !g.l.pausado), n = o.filter(g => precio(g) < precio(f)).length; const ig = o.filter(g => precio(g) === precio(f)).length - 1, pm = Math.min(...filas.filter(g => g.p.rinde?.tam === f.x.tam && g.x.precio != null && vigente(g.p) && !g.l.pausado).map(g => precio(g) / g.p.rinde.n)); return `${n ? `${n} de ${o.length} ${minus(f.x.tam)}s ${n > 1 ? 'salen' : 'sale'} menos` : `La ${minus(f.x.tam)} suelta de menor precio${ig ? `, igual que ${ig === 1 ? 'otra' : 'otras ' + ig}` : ''}${pm < precio(f) ? `. En promo hay desde ${plata(pm)}` : ''}`}${f.med > 1 ? `, ${plata(precio(f) / f.med)} por medallón` : ''}`; };
  return `<div class="campo"><button class="x" data-cerrar aria-label="Cerrar">×</button>${grande(p, tipo, st.tam)}<h2>${esc(p.nombre)}</h2><p><a href="#${esc(l.id)}">${esc(l.nombre)}</a>. ${estV(l)}.</p></div>
  <div class="cu">${p.detalle ? `<p>${esc(p.detalle)}</p>` : `<p class="mut">Ingredientes: ${SC}.</p>`}${b ? `<p class="mut">${p.papas ? '<span class="si">Viene con papas</span>' : 'Papas: ' + SC}</p>` : ''}${notaApto(p)}${p.pago ? `<p class="mut">Precio ${notaPago({p, l, x: p.precios[0]})}.</p>` : ''}${(l.promos || []).filter(o => o.plato === p.id).map(o => `<p class="si">${deDias(o)}: ${esc(minus(o.titulo))}</p>`).join('')}${viejaPromo(p) ? `<p class="mut">${viejaPromo(p)}</p>` : ''}
  <div class="tams">${fs.map(f => { const bt = mas(f), pu = p.rinde?.n > 1 && f.x.precio != null ? plata(precio(f) / p.rinde.n) + ' cada burger' : puesto(f); return `<div class="tam${bt ? '' : ' solo'}"><span>${esc(f.x.tam || '')}<strong>${prF(f)}</strong>${pu ? `<em>${pu}</em>` : ''}</span>${bt}</div>`; }).join('')}</div>
  ${c ? `<p class="${c.ahora < c.antes ? 'baja' : 'sube'}">${esc(c.plato)}: ${c.nota ? esc(minus(c.nota)) + `, de ${plata(c.antes)} a ${plata(c.ahora)}` : `${c.ahora < c.antes ? 'bajó' : 'subió'} ${plata(Math.abs(c.ahora - c.antes))}`}, visto el ${dia(c.fecha)}</p>` : ''}
  <div class="btns"><button class="btn dos2" data-fav="${esc(k)}" aria-pressed="${mio.fav.includes(k)}">${mio.fav.includes(k) ? 'Sacar de favoritas' : 'Favorita'}</button><button class="btn dos2" data-copiar="plato" data-k="${esc(k)}">Copiar para mandar</button></div>
  ${b ? `<label class="tilde"><input type="checkbox" id="probada" data-k="${esc(k)}"${x ? ' checked' : ''}>${x ? `Probada el ${dia(x.f)}` : 'La probé'}</label>${x ? `<div class="nota5" role="group" aria-label="Puntaje">${[1, 2, 3, 4, 5].map(i => `<button data-puntaje="${i}" data-k="${esc(k)}" aria-pressed="${i <= x.n}" aria-label="${i} de 5">${i}</button>`).join('')}</div><input class="campoinp" id="apunte" data-k="${esc(k)}" maxlength="80" placeholder="Anotá algo: punto, papas, si repetirías" aria-label="Tu nota" value="${esc(x.t || '')}">` : ''}` : ''}
  <p>${link(l, p)}</p></div>`;
};

/* ---------- Perfil ---------- */
const vPerfil = () => {
  const p = elPerfil(), ls = mio.loc.map(elLocal).filter(Boolean), pl = mio.fav.map(elPlato).filter(Boolean), nuevo = per.lista.length < 8;
  const crear = `<div class="linea"><input id="nperfil" placeholder="Tu nombre" aria-label="Nombre del perfil" autocomplete="off" maxlength="20" enterkeyhint="done"><button class="btn" data-crearperfil>Crear</button></div>`;
  return `<section class="campo"><div class="w" style="padding-block:18px 22px"><h2>${p ? 'Guardados de ' + esc(p.n) : 'Guardados'}</h2><p style="margin-top:6px">${per.lista.length && !p ? 'Estás sin perfil. Elegí uno o seguí así.' : 'Tus locales, pedidos y platos favoritos, y tu álbum.'}</p>
  ${per.lista.length ? `<div class="chips libre" style="margin-top:12px" role="group" aria-label="Elegir perfil">${per.lista.map(x => `<button data-perfil="${x.id}" aria-pressed="${x.id === per.activo}">${esc(x.n)}</button>`).join('')}<button data-perfil="" aria-pressed="${!per.activo}">Sin perfil</button></div>` : ''}</div></section>
  <div class="w"><section class="sec"><h2>Locales favoritos</h2>${ls.length ? `<ul class="lista panel">${ls.map(l => tarjeta(l)).join('')}</ul>` : '<p class="nota">Todavía no marcaste ninguno. Tocá el corazón en la <a href="#panel">lista de locales</a>.</p>'}</section>
  <section class="sec"><h2>Pedidos favoritos</h2>${mio.ped.length ? `<ul class="lista fu">${mio.ped.map((o, i) => { const fs = o.its.map(x => ({x, f: laFila(x.k)})), va = fs.filter(y => sePide(y.f)); return `<li><span class="fila"><b>${esc(o.n)}</b><span class="pre">${va.length ? plata(va.reduce((s, y) => s + precio(y.f) * y.x.cant, 0)) : 'sin precio'}</span></span><span class="mut">${fs.map(({x, f}) => `${x.cant} × ${esc(f ? nomTxt(f) + ', ' + f.l.nombre : x.n)}`).join('. ')}${va.length < fs.length ? '. Algo de este pedido ahora no se puede pedir' : ''}</span><br><button class="txt" data-pedirfav="${i}" aria-label="Sumar al pedido: ${esc(o.n)}">Sumar al pedido</button> &nbsp; <button class="txt" data-borrarped="${i}" aria-label="Borrar ${esc(o.n)}">Borrar</button></li>`; }).join('')}</ul>` : '<p class="nota">Armá un pedido y tocá "Guardar" en la sección Pedido. También podés guardar uno anterior.</p>'}</section>
  <section class="sec"><h2>Platos favoritos</h2>${pl.length ? `<div class="album">${pl.map(o => `<a href="${aHoja(o.k)}">${dib(o.p, o.tipo, 'Doble')}<span>${esc(o.p.nombre)}</span><span class="mut">${esc(o.l.nombre)}</span></a>`).join('')}</div>` : '<p class="nota">Abrí un plato y tocá "Favorita".</p>'}</section>
  <section class="sec"><h2>Álbum</h2><p>Probaste ${burgers.filter(b => mio.prob[b.k]).length} de ${burgers.length} hamburguesas.</p><div class="btns"><a class="btn dos2" href="#album">Ver el álbum</a></div></section>
  ${nuevo ? `<section class="sec"><h2>${per.lista.length ? 'Otro perfil' : 'Tu perfil, si querés'}</h2><p>${per.lista.length ? 'Empieza vacío. Sirve si comparten el teléfono.' : 'Poné un nombre y lo que ya marcaste pasa a tu perfil. Sirve si comparten el teléfono.'}</p>${crear}</section>` : ''}
  ${plegado('copia', 'Pasar mis datos a otro teléfono', `<p>Los perfiles quedan solo en este teléfono, sin cuenta ni contraseña. Para pasar ${p ? 'este' : 'lo tuyo'} a otro, copiá este texto y pegalo allá.</p><div class="btns"><button class="btn dos2" data-copiar="copia">Copiar mis datos</button></div><div style="margin-top:12px"><textarea id="copia" aria-label="Pegar una copia" placeholder="Pegá acá una copia"></textarea><div class="btns"><button class="btn dos2" data-cargar>Cargar la copia</button></div></div>`)}
  ${p ? porBorrar ? `<div class="aviso" id="borrar"><p>¿Borrar el perfil de ${esc(p.n)}? Se pierden sus favoritos, su álbum y sus pedidos.</p><div class="btns"><button class="btn dos2" data-noborrar>No, dejarlo</button><button class="btn" data-siborrar>Sí, borrar</button></div></div>` : '<button class="txt" data-borrarperfil>Borrar este perfil</button>' : ''}</div>`;
};
/* Cambiar de perfil guarda lo que está abierto y trae lo del otro */
const usarPerfil = id => { if (id === per.activo) return true; if (!guardar()) { avisar('Este navegador no deja guardar datos, así que no se pueden usar perfiles.'); return false; } per.activo = id; mio = limpio(leer(cajon(id), NADA())); grupal = null; porBorrar = false; return true; };
const crearPerfil = () => {
  const x = $('#nperfil'), n = x.value.trim(), ya = per.lista.find(p => plano(p.n) === plano(n)); if (!n) { x.focus(); return; }
  if (ya) { avisar(`Ya hay un perfil de ${esc(ya.n)}.`); x.select(); return; }
  soltar(); const id = Date.now().toString(36), primero = !per.lista.length, tenia = mio;
  if (!usarPerfil(id)) return; per.lista = [...per.lista, {id, n}];
  if (primero) { mio = tenia; if (guardar()) try { localStorage.removeItem(cajon('')); } catch (e) {} } // lo marcado sin perfil pasa al primero
  x.value = ''; rehacer(); scrollTo(0, 0); avisar(`Listo, ${esc(n)}. Ya podés guardar tus favoritos.`);
};
/* Con el mismo nombre, el pedido nuevo reemplaza al anterior */
const guardarPedido = (n, its) => {
  foto(); const i = mio.ped.findIndex(o => plano(o.n) === plano(n)), o = {n, its: its.map(({k, cant, n}) => ({k, cant, n}))};
  if (i >= 0) mio.ped[i] = o; else mio.ped = [o, ...mio.ped].slice(0, 30);
  rehacer(); avisar(`${i >= 0 ? 'Actualicé' : 'Guardé'} "${esc(n)}".`, '<span><a href="#perfil">Ver</a> &nbsp; <button data-deshacer>Deshacer</button></span>');
};
const guardarActual = () => { const c = cuenta(), x = $('#nomped'), n = x.value.trim() || c.ls.map(o => o.l.nombre).join(' y ').slice(0, 40); x.value = ''; guardarPedido(n, c.ls.flatMap(o => o.its.map(({it, f}) => ({k: it.k, cant: it.cant, n: nomTxt(f)})))); };
/* Se puede sumar: está en la carta, tiene precio y el local toma pedidos */
const sePide = f => f?.x.precio != null && !f.l.pausado;
/* Suma al pedido una lista guardada, con los precios de ahora */
const repetir = its => {
  foto(); const no = []; let si = 0;
  for (const x of its) { const f = laFila(x.k); if (!sePide(f)) { no.push(`${esc(x.n)}: ${f?.l.pausado ? esc(f.l.nombre) + ' no toma pedidos' : f ? esc(f.x.estado || SC) : 'ya no está en la carta'}`); continue; } si++; for (let i = 0; i < x.cant; i++) sumar(x.k, true); }
  rehacer(); if (vista === 'pedido') scrollTo(0, 0); avisar([si ? `Sumado, con los precios leídos el ${dia(D.leido)}.` : 'No sumé nada.', no.length ? 'No se puede: ' + no.join(', ') + '.' : ''].join(' '), si ? `<span>${vista === 'pedido' ? '' : '<a href="#pedido">Ver</a> &nbsp; '}<button data-deshacer>Deshacer</button></span>` : '');
};

/* ---------- navegación ---------- */
const ruta = () => { const h = location.hash.slice(1) || casa(), p = h.match(/^p-([a-z]+)-(\d+)$/); return p ? {plato: elPlato(p[1] + '/' + p[2]), local: p[1]} : {vista: h}; };
const VISTAS = {locales: vLocales, comparar: vComparar, elegir: vElegir, pedido: vPedido, album: vAlbum, fuentes: vFuentes, panel: vPanel, perfil: vPerfil, inicio: vInicio, otra: vOtra, promos: vPromos}, DENTRO_DE = {inicio: 'locales', panel: 'locales', otra: 'locales', elegir: 'locales', album: 'perfil'};
for (const k in OTRAS) { VISTAS['otra-' + k] = () => vRubro(k); DENTRO_DE['otra-' + k] = 'locales'; }
const pintar = () => {
  if (!D) return;
  const l = elLocal(vista), buscando = st.q.trim();
  m.innerHTML = buscando ? vBuscar() : l ? vLocal(l) : (VISTAS[vista] || vLocales)();
  const t = l ? 'locales' : VISTAS[vista] ? vista : 'locales'; document.body.className = buscando ? 'adentro' : vista === 'inicio' ? 'inicio' : vista === 'locales' || vista === 'otra' || !l && !VISTAS[vista] ? '' : 'adentro';
  $$('nav a').forEach((a, i) => { if (!i) a.setAttribute('href', '#' + casa()); }); // "Inicio" vuelve a lo que se eligió: hamburguesas u otra cosa
  $$('nav a').forEach((a, i) => !buscando && (i ? a.hash.slice(1) : 'locales') === (DENTRO_DE[t] || t) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const n = mio.items.reduce((s, i) => s + i.cant, 0); $('#cant').hidden = !n; $('#cant').textContent = n;
  if (hoja.open && ruta().plato) { const y = hoja.scrollTop; hoja.innerHTML = vHoja(ruta().plato); if (!tostada.hidden) hoja.append(tostada); hoja.scrollTop = y; }
};
/* Qué partes plegadas están abiertas, para dejarlas igual después de volver a dibujar */
const abiertas = () => Object.fromEntries($$('details[data-d]', m).map(x => [x.dataset.d, x.open])), reabrir = a => $$('details[data-d]', m).forEach(x => { if (x.dataset.d in a) x.open = a[x.dataset.d]; });
const rehacer = () => {
  for (const id in mio.extra) if (!mio.items.some(i => i.k.startsWith(id + '/'))) delete mio.extra[id];
  guardar(); const escrito = ['nombre', 'copia', 'nomped', 'nperfil'].map(id => [id, $('#' + id)?.value]).filter(x => x[1]); const c = $$('.chips', m).map(x => x.scrollLeft), r = $$('.riel', m).map(x => x.scrollLeft), ab = abiertas(); pintar(); reabrir(ab); $$('.chips', m).forEach((x, i) => x.scrollLeft = c[i] || 0); $$('.riel', m).forEach((x, i) => x.scrollLeft = r[i] || 0);
  for (const [id, v] of escrito) if ($('#' + id)) $('#' + id).value = v;
};
const ir = () => {
  if (!location.hash) { location.replace('#' + casa()); return; }
  const r = ruta(); if (r.vista === 'locales') st.antojo = 'burger'; else if (r.vista?.startsWith('otra')) st.antojo = 'otra'; guardar();
  if ('plato' in r) { if (!r.plato) { location.replace('#' + (elLocal(r.local) ? r.local : casa())); return; } if (!m.dataset.lista) { vista = r.local; pintar(); m.dataset.lista = 1; } hoja.innerHTML = vHoja(r.plato); if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0; $('.x', hoja).focus({preventScroll: true}); return; }
  if (hoja.open) { hoja.close(); document.body.append(tostada); }
  if (r.vista === vista && m.dataset.lista) { rehacer(); tocado = false; return; }
  if (m.dataset.lista) { memo[vista] = {q: st.q, muestra, y: altura, ab: abiertas(), desde}; if (tocado && elLocal(r.vista) && (VISTAS[vista] || st.q.trim())) desde = vista; }
  const v = !tocado && memo[r.vista]; if (v && elLocal(r.vista)) desde = v.desde; tocado = false;
  porBorrar = verFiltros = false; vista = r.vista; muestra = v ? v.muestra : TANDA; st.q = q.value = v ? v.q : ''; m.dataset.lista = 1; pintar(); if (v) reabrir(v.ab); scrollTo(0, v ? v.y : 0);
};
/* tocado: se llegó por un enlace de la app, no con el botón atrás. altura: dónde estaba la pantalla antes de cambiar */
let tocado = false, altura = 0; const memo = {};
addEventListener('scroll', () => { const h = location.hash.slice(1); if (!hoja.open && h === vista) altura = scrollY; }, {passive: true});
/* Suelta en el teléfono, cerrar es volver atrás. Adentro de Claude no, para no salirse de la página. */
let enMarco = true; try { enMarco = self !== top; } catch (e) {}
const cerrar = () => { if (propia && !enMarco) { propia = false; history.back(); setTimeout(() => { if (hoja.open) location.replace('#' + vista); }, 250); } else location.replace('#' + vista); };

let reloj; const avisar = (t, boton = '') => { tostada.innerHTML = `<span>${t}</span>${boton}`; tostada.hidden = false; (hoja.open ? hoja : document.body).append(tostada); clearTimeout(reloj); reloj = setTimeout(() => tostada.hidden = true, 5000); };
const copiar = async (t, ok) => {
  try { await navigator.clipboard.writeText(t); avisar(ok); } catch (e) {
    const a = document.createElement('textarea'); a.value = t; (hoja.open ? hoja : document.body).append(a); a.select(); let bien = false; try { bien = document.execCommand('copy'); } catch (e) {} a.remove(); avisar(bien ? ok : 'No se pudo copiar en este navegador.');
  }
};
const sumar = (kt, callado) => {
  const it = mio.items.find(i => i.k === kt), f = laFila(kt); if (!f) return; it ? it.cant++ : mio.items.push({k: kt, cant: 1, de: {}, n: nomTxt(f)});
  if (!callado) { const n = mio.items.reduce((s, i) => s + i.cant, 0); avisar(`${nomTam(f.p, f.x)} al pedido. ${n} ${n === 1 ? 'cosa' : 'cosas'}, ${plata(cuenta().total)}`, '<a href="#pedido">Ver</a>'); }
};
/* "Deshacer" vuelve atrás una sola cosa: cualquier otro cambio lo cancela */
let previo = null; const soltar = () => { if (previo && $('[data-deshacer]', tostada)) tostada.hidden = true; previo = null; };
const CAMBIAN = ['sumar', 'resta', 'armar', 'nombre', 'cargar', 'pasargrupo', 'chau', 'de', 'efectivo', 'hecho', 'repetir', 'borrar', 'sacarfaltan', 'vaciar', 'fav', 'puntaje', 'local', 'siborrar', 'guardarped', 'guardarhist', 'borrarped', 'pedirfav'];
const deshacer = t => { avisar(t, '<button data-deshacer>Deshacer</button>'); };
const foto = () => { previo = JSON.stringify(mio); };
const listo = () => avisar(`${plata(cuenta().total)} en el pedido`, '<span><a href="#pedido">Ver</a> &nbsp; <button data-deshacer>Deshacer</button></span>');

q.addEventListener('input', () => { st.q = q.value; muestra = TANDA; pintar(); });
addEventListener('hashchange', ir);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a) {
    if (a.hash.startsWith('#p-')) { propia = !hoja.open; return; }
    propia = false; tocado = a.hash !== location.hash && !('vuelve' in a.dataset);
    if (hoja.open && a.hash !== '#' + vista) { e.preventDefault(); location.replace(a.hash); return; } // así atrás no vuelve a abrir la hoja
    if (a.hash === location.hash || a.hash === '#' + vista && st.q) { st.q = q.value = ''; vista = a.hash.slice(1); pintar(); scrollTo(0, 0); } if (hoja.open && a.hash === '#' + vista) { e.preventDefault(); cerrar(); } return; }
  const b = e.target.closest('button'); if (!b) { if (e.target === hoja) cerrar(); return; }
  const d = b.dataset, foco = s => $(s, hoja.open ? hoja : m)?.focus({preventScroll: true});
  if (CAMBIAN.some(k => k in d)) soltar();
  if ('set' in d) { st[d.set] = d.set === 'local' && st.local === d.v ? '' : d.v; if (d.set[0] === 'e') grupal = null; if (d.set !== 'aVer') muestra = TANDA; rehacer(); foco(`[data-set="${d.set}"][data-v="${d.v}"]`); }
  else if ('dieta' in d) { st.dieta = st.dieta === d.dieta ? '' : d.dieta; st.tipo = st.dieta ? 'todo' : 'burger'; muestra = TANDA; rehacer(); foco(`[data-dieta="${d.dieta}"]`); }
  else if ('irdieta' in d) { Object.assign(st, {dieta: d.irdieta, tipo: 'todo', local: '', abiertos: false}); tocado = true; location.hash = '#comparar'; }
  else if ('ingr' in d) { st.ingr = {...st.ingr, [d.ingr]: st.ingr[d.ingr] === d.v ? '' : d.v}; muestra = TANDA; rehacer(); foco(`[data-ingr="${d.ingr}"][data-v="${d.v}"]`); }
  else if ('verfiltros' in d) { verFiltros = !verFiltros; rehacer(); foco('.tres [data-verfiltros]'); if (!verFiltros && !b.closest('.tres')) scrollTo(0, 0); }
  else if ('saca' in d) { if (d.saca.startsWith('ingr-')) st.ingr = {...st.ingr, [d.saca.slice(5)]: ''}; else st[d.saca] = ['papas', 'efectivo'].includes(d.saca) ? false : ''; if (d.saca === 'dieta' && st.tipo === 'todo') st.tipo = 'burger'; muestra = TANDA; rehacer(); foco('.tres [data-verfiltros]'); }
  else if ('tog' in d) { st[d.tog] = !st[d.tog]; muestra = TANDA; rehacer(); foco(`[data-tog="${d.tog}"]`); }
  else if ('limpiar' in d) { Object.assign(st, {ingr: {}, papas: false, efectivo: false, local: '', abiertos: false, dieta: '', tipo: TIPOS[st.tipo] ? st.tipo : 'burger'}); muestra = TANDA; rehacer(); foco('.tres [data-verfiltros]'); }
  else if ('nmas' in d || 'nmenos' in d) { st.n = Math.max(1, Math.min(10, st.n + ('nmas' in d ? 1 : -1))); rehacer(); foco('nmas' in d ? '[data-nmas]' : '[data-nmenos]'); }
  else if ('vermas' in d) { muestra += TANDA; rehacer(); }
  else if ('ir' in d) document.getElementById(d.ir).scrollIntoView({block: 'start'});
  else if ('otra' in d) { sortear(); rehacer(); foco('[data-otra]'); }
  else if ('sumar' in d) { sumar(d.sumar, 'callado' in d); rehacer(); foco(`[data-sumar="${d.sumar}"]`); }
  else if ('resta' in d) { const i = mio.items.findIndex(x => x.k === d.resta); if (mio.items[i].cant < 2) { foto(); mio.items.splice(i, 1); deshacer('Lo saqué del pedido.'); } else mio.items[i].cant--; rehacer(); foco(`[data-resta="${d.resta}"]`); }
  else if ('armar' in d) { foto(); for (const [o, c] of grupo(elLocal(d.armar), tamPortada(), st.n, st.efectivo).partes) for (let i = 0; i < c; i++) sumar(o.kt, true); rehacer(); listo(); }
  else if ('nombre' in d) sumarNombre();
  else if ('cargar' in d) cargarCopia();
  else if ('grupo' in d) { sortearGrupo(); rehacer(); foco('[data-grupo]'); }
  else if ('pasargrupo' in d) { foto(); for (const {g, kt} of grupal.reparto) { sumar(kt, true); const it = mio.items.find(x => x.k === kt); it.de = {...it.de, [g]: (it.de[g] || 0) + 1}; } rehacer(); listo(); }
  else if ('chau' in d) { foto(); const tenia = mio.items.some(i => i.de[d.chau]); mio.gente = mio.gente.filter(g => g !== d.chau); for (const i of mio.items) { const {[d.chau]: _, ...de} = i.de; i.de = de; } grupal = null; rehacer(); deshacer(`Saqué a ${esc(d.chau)}.${tenia ? ' Lo suyo quedó entre todos.' : ''}`); }
  else if ('de' in d) { const it = mio.items.find(x => x.k === d.de), g = mio.gente[+d.g], v = Math.min(it.de[g] || 0, it.cant); it.de = {...it.de, [g]: v >= it.cant ? 0 : v + 1}; rehacer(); foco(`[data-de="${d.de}"][data-g="${d.g}"]`); }
  else if ('efectivo' in d) { mio.extra[d.efectivo] = {...mio.extra[d.efectivo], desc: elLocal(d.efectivo).descEfectivo.pct}; rehacer(); }
  else if ('hecho' in d) { foto(); const o = cuenta().ls.find(o => o.l.id === d.hecho); mio.hist = [{f: ahora().iso, l: o.l.nombre, total: o.total, g: mio.gente.length, its: o.its.map(({it, f}) => ({k: it.k, cant: it.cant, n: nomTxt(f)}))}, ...mio.hist].slice(0, 40); mio.items = mio.items.filter(i => !i.k.startsWith(d.hecho + '/')); delete mio.extra[d.hecho]; rehacer(); scrollTo(0, 0); deshacer('Guardado en tus pedidos.'); }
  else if ('repetir' in d) repetir(mio.hist[+d.repetir].its);
  else if ('pedirfav' in d) repetir(mio.ped[+d.pedirfav].its);
  else if ('guardarped' in d) guardarActual();
  else if ('guardarhist' in d) { const h = mio.hist[+d.guardarhist]; guardarPedido(`${h.l}, ${diaCorto(h.f)}`, h.its); }
  else if ('borrarped' in d) { foto(); mio.ped.splice(+d.borrarped, 1); rehacer(); deshacer('Pedido favorito borrado.'); }
  else if ('local' in d) { mio.loc = mio.loc.includes(d.local) ? mio.loc.filter(x => x !== d.local) : [...mio.loc, d.local]; rehacer(); foco(`[data-local="${d.local}"]`); if (!$(`[data-local="${d.local}"]`, m)) (m.tabIndex = -1, m.focus({preventScroll: true})); }
  else if ('perfil' in d) { if (d.perfil !== per.activo) soltar(); usarPerfil(d.perfil); rehacer(); foco(`[data-perfil="${d.perfil}"]`); }
  else if ('crearperfil' in d) crearPerfil();
  else if ('borrarperfil' in d) { porBorrar = true; rehacer(); foco('[data-noborrar]'); $('#borrar').scrollIntoView({block: 'center'}); }
  else if ('noborrar' in d) { porBorrar = false; rehacer(); foco('[data-borrarperfil]'); }
  else if ('siborrar' in d) { const {id, n} = elPerfil(); if (!usarPerfil('')) return; per.lista = per.lista.filter(p => p.id !== id); try { localStorage.removeItem(cajon(id)); } catch (e) {} rehacer(); scrollTo(0, 0); avisar(`Borré el perfil de ${esc(n)}.`); }
  else if ('borrar' in d) { foto(); mio.hist.splice(+d.borrar, 1); rehacer(); deshacer('Pedido borrado.'); }
  else if ('sacarfaltan' in d) { const f = cuenta().faltan; mio.items = mio.items.filter(i => !f.some(x => x.it === i)); rehacer(); }
  else if ('vaciar' in d) { foto(); mio.items = []; mio.extra = {}; rehacer(); scrollTo(0, 0); deshacer('Pedido vacío.'); }
  else if ('deshacer' in d) { if (previo) mio = JSON.parse(previo); previo = null; tostada.hidden = true; rehacer(); }
  else if ('fav' in d) { mio.fav = mio.fav.includes(d.fav) ? mio.fav.filter(x => x !== d.fav) : [...mio.fav, d.fav]; rehacer(); foco('[data-fav]'); }
  else if ('puntaje' in d) { const x = mio.prob[d.k]; x.n = x.n === +d.puntaje ? 0 : +d.puntaje; rehacer(); foco(`[data-puntaje="${d.puntaje}"]`); }
  else if ('cerrar' in d) cerrar();
  else if (d.copiar === 'pedido') copiar(textoPedido(cuenta()), 'Copiado. Pegalo en el grupo.');
  else if (d.copiar === 'plato') { const {l, p} = elPlato(d.k); copiar(`${p.nombre}, de ${l.nombre}\n${p.detalle ? p.detalle + '\n' : ''}${p.precios.map(x => `${x.tam ? x.tam + ': ' : ''}${x.precio == null ? x.estado || SC : plata(x.precio)}`).join('\n')}\nPrecio al ${dia(fte(l, p).fecha)}: ${fte(l, p).url}`, 'Copiado.'); }
  else if (d.copiar === 'podio') copiar('Mi podio de hamburguesas de Berisso\n' + burgers.filter(b => mio.prob[b.k]?.n).sort((a, b) => mio.prob[b.k].n - mio.prob[a.k].n).slice(0, 5).map((b, i) => `${i + 1}. ${b.p.nombre}, ${b.l.nombre}: ${mio.prob[b.k].n} de 5${mio.prob[b.k].t ? '. ' + mio.prob[b.k].t : ''}`).join('\n'), 'Copiado.');
  else if (d.copiar === 'copia') copiar(JSON.stringify(mio), 'Copiado. Pegalo en el otro teléfono.');
});
document.addEventListener('change', e => {
  const t = e.target;
  if (['local', 'orden', 'pOrden'].includes(t.id)) { st[t.id] = t.value; muestra = TANDA; rehacer(); $('#' + t.id)?.focus({preventScroll: true}); }
  else if (['eAbierto', 'eNuevas'].includes(t.id)) { st[t.id] = t.checked; if (t.id[0] === 'e') grupal = null; muestra = TANDA; rehacer(); $('#' + t.id)?.focus({preventScroll: true}); }
  else if (t.id === 'tope') { st.eTope = +t.value >= +t.max ? 0 : +t.value; grupal = null; rehacer(); $('#tope')?.focus({preventScroll: true}); }
  else if (t.id === 'probada') { soltar(); if (t.checked) mio.prob[t.dataset.k] = {f: ahora().iso, n: 0, t: ''}; else { foto(); delete mio.prob[t.dataset.k]; deshacer('La saqué de probadas.'); } rehacer(); $('#probada')?.focus({preventScroll: true}); }
  else if (t.id.startsWith('efectivo-')) { st.efectivo = t.checked; rehacer(); $('#' + t.id)?.focus({preventScroll: true}); }
});
/* "1.500" y "1500" son mil quinientos; "12,5" es doce y medio */
const enPesos = s => Math.min(1e7, +s.replace(/,\d*$/, '').replace(/\D/g, '') || 0), enPorc = s => Math.min(100, Math.max(0, parseFloat(s.replace(',', '.')) || 0));
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'tope') $('#topev').textContent = plata(+t.value);
  else if (t.id === 'apunte') { soltar(); mio.prob[t.dataset.k].t = t.value.trim(); guardar(); }
  else if (t.dataset.extra) {
    soltar(); mio.extra[t.dataset.l] = {...mio.extra[t.dataset.l], [t.dataset.extra]: t.dataset.extra === 'envio' ? enPesos(t.value) : enPorc(t.value)}; guardar();
    const n = document.createElement('template'); n.innerHTML = vPedido();
    $$('[data-vivo]', m).forEach(x => { const y = n.content.querySelector(`[data-vivo="${x.dataset.vivo}"]`); if (y) x.innerHTML = y.innerHTML; }); $('#wa').href = n.content.querySelector('#wa').getAttribute('href');
  }
});
const sumarNombre = () => {
  const x = $('#nombre'), n = x.value.replace(/__/g, '').trim(), ya = mio.gente.find(g => plano(g) === plano(n));
  if (ya) { avisar(`${esc(ya)} ya está en la lista.`); x.select(); return; }
  if (n) { soltar(); mio.gente = [...mio.gente, n]; grupal = null; } x.value = ''; rehacer(); $('#nombre')?.focus({preventScroll: true});
};
const CON_ENTER = {nombre: sumarNombre, nperfil: crearPerfil, nomped: guardarActual};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && Object.hasOwn(CON_ENTER, e.target.id)) { e.preventDefault(); CON_ENTER[e.target.id](); } });
const cargarCopia = () => {
  let o = null; try { o = JSON.parse($('#copia').value); } catch (e) {}
  if (!o || typeof o !== 'object' || !Array.isArray(o.fav) || typeof o.prob !== 'object') { avisar('Eso no parece una copia de esta app.'); return; }
  foto(); mio = limpio(o); $('#copia').value = ''; rehacer(); scrollTo(0, 0); deshacer('Copia cargada.');
};
hoja.addEventListener('close', () => document.body.append(tostada));
hoja.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });

setInterval(() => { if (D && !document.hidden) $$('[data-h]').forEach(s => s.innerHTML = est(elLocal(s.dataset.h))); }, 60000);
const traer = async () => { const r = await fetch('datos.json'); if (!r.ok) throw Error('datos.json ' + r.status); return r.json(); };
const arrancar = async prev => {
  if (prev?.per) per = prev.per; if (prev?.st) { st = {...st, ...prev.st}; mio = poner({...mio, ...prev.mio}); elegida = prev.elegida || null; grupal = prev.grupal || null; q.value = st.q || ''; } else if (prev?.q) { st.q = q.value = prev.q; }
  try { D = await traer(); armar(); sugerir(); if (st.q) { vista = ruta().vista || ruta().local; m.dataset.lista = 1; pintar(); } else { vista = ''; ir(); } }
  catch (e) { console.error(e); m.innerHTML = '<div class="w sec"><p>No se pudieron cargar los menúes. Cerrá la página y volvé a abrirla.</p></div>'; }
};
/* Al volver a la app después de un rato, trae los precios nuevos. */
let visto = Date.now();
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) return; if (D) $$('[data-h]').forEach(s => s.innerHTML = est(elLocal(s.dataset.h)));
  if (Date.now() - visto < 18e5) return; visto = Date.now();
  try { const n = await traer(); if (JSON.stringify(n) !== JSON.stringify(D)) { D = n; armar(); rehacer(); } } catch (e) {}
});
addEventListener('offline', () => { if (D) avisar(`Sin conexión: ves los precios del ${dia(D.leido)}.`); });

/* Instalar: solo fuera de Claude y si todavía no está instalada. */
let suelta = false; try { suelta = self === top && !/claude|anthropic/.test(location.hostname); } catch (e) {}
if (suelta && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  const caja = $('#inst'), puesta = matchMedia('(display-mode: standalone)').matches || navigator.standalone; let pedidoInst = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInst = e; caja.hidden = false; });
  addEventListener('appinstalled', () => caja.hidden = true);
  $('#instbtn').addEventListener('click', async () => { if (!pedidoInst) return; pedidoInst.prompt(); await pedidoInst.userChoice; pedidoInst = null; caja.hidden = true; });
  if (!puesta && /iphone|ipad/i.test(navigator.userAgent)) { caja.hidden = false; $('#instbtn').hidden = true; $('#insttxt').textContent = 'Para tenerla como app: botón Compartir y "Agregar a inicio".'; }
}
window.claude?.hot?.snapshot?.(() => ({st: {...st}, mio, per, elegida, grupal}));
window.claude?.hot?.ready ? window.claude.hot.ready(arrancar) : arrancar(window.claude?.hot?.data);
}
