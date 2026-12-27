// Dibujo, teclado y sonido del microjuego. index.html?tv=1 = juega solo, sin sonido ni instrucciones.
const { MEJORAS, NIVELES } = Reglas, W = 320, H = 180, K = 1.4, PISO = 158, RX = Math.round(Reglas.RX * K);
const py = v => v * K - (Reglas.PISO * K - PISO);     // de unidades de juego a pixeles (x: solo por K)
const Q = new URLSearchParams(location.search), TV = Q.has("tv") || !!window.MODO_TV, ALTO = Q.get("tv") === "alto", CORRE = !TV ? 0 : ALTO ? 8 : 34, FOTO = Q.get("foto");
const lienzo = document.getElementById("c"), x = lienzo.getContext("2d");
const NOMBRES = ["robot_espia", "robot_cerrado", "vida12", "vida14", "platano", "lata", "pescado", "dorada", "iman", "propulsor", "escudo", "grito", "muerto", "cola", "flor", "robot", "robot_cuerpo", "robot_tapa", "casa", "titulo", "camion1", "camion2", "bolsa1", "bolsa2", "humo", ...["iman", "propulsor", "grito", "muerto", "cola"].map(n => "mini_" + n), "giro", "robot_feliz1", "robot_feliz2", "robot_feliz3", "robot_feliz4", ...["mapache", "tlacuache"].flatMap(p => ["quieto", "c1", "c2", "c3", "c4", "c5", "c6", "baja1", "baja2", "salta", "golpe", "muerto", "cuelga", "feliz"].map(n => p + "_" + n)), "reciclaje", ...["dia", "tarde", "noche"].flatMap(h => ["cielo", "ciudad", "cerros", "suelo"].map(c => "fondo_" + c + "_" + h)), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => "neumatico" + i),
  ...[1, 2, 3, 4].flatMap(i => ["perro" + i, "paloma" + i]), ...[1, 2, 3, 4, 5, 6, 7].map(i => "gato" + i), ...[1, 2, 3, 4, 5, 6].flatMap(i => ["cuerpo", "tapa", "hueco", "dolor"].map(p => "corre" + i + "_" + p))];
/* imagenes ["robot_espia","robot_cerrado","vida12","vida14","platano","lata","pescado","dorada","iman","propulsor","escudo","grito","muerto","cola","flor","robot","robot_cuerpo","robot_tapa","casa","titulo","camion1","camion2","bolsa1","bolsa2","humo","mini_iman","mini_propulsor","mini_grito","mini_muerto","mini_cola","giro","robot_feliz1","robot_feliz2","robot_feliz3","robot_feliz4","mapache_quieto","mapache_c1","mapache_c2","mapache_c3","mapache_c4","mapache_c5","mapache_c6","mapache_baja1","mapache_baja2","mapache_salta","mapache_golpe","mapache_muerto","mapache_cuelga","mapache_feliz","tlacuache_quieto","tlacuache_c1","tlacuache_c2","tlacuache_c3","tlacuache_c4","tlacuache_c5","tlacuache_c6","tlacuache_baja1","tlacuache_baja2","tlacuache_salta","tlacuache_golpe","tlacuache_muerto","tlacuache_cuelga","tlacuache_feliz","reciclaje","fondo_cielo_dia","fondo_ciudad_dia","fondo_cerros_dia","fondo_suelo_dia","fondo_cielo_tarde","fondo_ciudad_tarde","fondo_cerros_tarde","fondo_suelo_tarde","fondo_cielo_noche","fondo_ciudad_noche","fondo_cerros_noche","fondo_suelo_noche","neumatico0","neumatico1","neumatico2","neumatico3","neumatico4","neumatico5","neumatico6","neumatico7","perro1","paloma1","perro2","paloma2","perro3","paloma3","perro4","paloma4","gato1","gato2","gato3","gato4","gato5","gato6","gato7","corre1_cuerpo","corre1_tapa","corre1_hueco","corre1_dolor","corre2_cuerpo","corre2_tapa","corre2_hueco","corre2_dolor","corre3_cuerpo","corre3_tapa","corre3_hueco","corre3_dolor","corre4_cuerpo","corre4_tapa","corre4_hueco","corre4_dolor","corre5_cuerpo","corre5_tapa","corre5_hueco","corre5_dolor","corre6_cuerpo","corre6_tapa","corre6_hueco","corre6_dolor"] */
const EDICION = "6";                               // sube en cada publicacion, igual que version.txt y los ?v= de index.html
const I = {};
const caja = (c, a, b, w, h, k) => { (k || x).fillStyle = c; (k || x).fillRect(Math.round(a), Math.round(b), w, h); };
// tv=1: 16:9 corrido a la derecha, porque el marco tapa el borde izquierdo. tv=alto: solo 202 px de ancho, para una pantalla casi cuadrada
function escala() {
  if (ALTO) { Object.assign(lienzo.style, { width: innerWidth * W / 202 + "px", height: innerHeight + "px", margin: 0, inset: "0 auto auto 0" }); return; }
  const e = Math.min(innerWidth / W, innerHeight / H), n = TV || e < 3 ? e : Math.floor(e); lienzo.style.width = W * n + "px"; lienzo.style.height = H * n + "px"; }
addEventListener("resize", escala); escala();

// ---------- letras de 3x5
const LETRAS = Object.fromEntries("0:75557|1:26227|2:71747|3:71317|4:55711|5:74717|6:74757|7:71222|8:75757|9:75717|+:02720|A:75755|B:65656|C:74447|D:65556|E:74647|F:74644|G:74557|I:72227|J:11157|L:44447|M:57755|N:65555|O:75557|P:75744|Q:75573|R:75765|S:74717|T:72222|U:55557|V:55552|X:55255|Y:55722|Z:71247|-:00700|.:00002|!:22202".split("|").map(s => [s[0], s.slice(2)]));
function texto(s, a, b, e, c, centro) {
  s = String(s); if (centro) a -= (s.length * 4 - 1) * e / 2; a = Math.round(a); b = Math.round(b);
  for (const borde of [1, 0]) [...s].forEach((ch, i) => { const g = LETRAS[ch]; if (!g) return; for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) if (+g[f] & (4 >> k)) caja(borde ? "#160c1c" : c, a + (i * 4 + k) * e - borde, b + f * e - borde, e + 2 * borde, e + 2 * borde); });
}

// ---------- letras de 5x7 para titulos y avisos (cada signo es una fila: codigo - 48)
const GRANDES = Object.fromEntries("W:AAAEEKA|Ñ:>0AIECA|A:>AAOAAA|B:NAANAAN|C:?@@@@@?|D:NAAAAAN|E:O@@N@@O|F:O@@N@@@|G:?@@CAA?|H:AAAOAAA|I:O44444O|J:72222B<|K:ABDHDBA|L:@@@@@@O|M:AKEEAAA|N:AIIECCA|O:>AAAAA>|P:NAAN@@@|Q:>AAAEB=|R:NAANDBA|S:?@@>11N|T:O444444|U:AAAAAA>|V:AAAAA:4|X:AA:4:AA|Y:AA:4444|Z:O1248@O|0:>ACEIA>|1:4<4444>|2:>A168@O|3:N11>11N|4:26:BO22|5:O@N11A>|6:>@@NAA>|7:O124888|8:>AA>AA>|9:>AA?11>|-:000O000|+:044O440|!:4444404|.:0000044".split("|").map(s => [s[0], [...s.slice(2)].map(q => q.charCodeAt(0) - 48)]));
function letrero(s, a, b, e, c, sombra) {           // centrado en a; con sombra para los titulos
  s = String(s); a = Math.round(a - (s.length * 6 - 1) * e / 2);
  const pasa = (col, m, d) => [...s].forEach((ch, i) => GRANDES[ch]?.forEach((g, f) => { for (let k = 0; k < 5; k++) if (g & (16 >> k)) caja(col, a + (i * 6 + k) * e - m, b + f * e - m + d, e + 2 * m, e + 2 * m); }));
  if (sombra) { pasa("#160c1c", 2, 2); pasa("#160c1c", 2, 0); pasa(sombra, 0, 2); } else pasa("#160c1c", 1, 0);
  pasa(c, 0, 0);
}

// ---------- fondo por capas, cada una se repite al avanzar
function mover(c, d, y) { for (let o = -Math.floor(d % c.width) - (CORRE ? c.width : 0); o < W; o += c.width) x.drawImage(c, o, y); }

// ---------- robot: carrera de 6 cuadros (zancada, apoyo, impulso y los contrarios); la tapa va aparte
// personajes: Tarrito es el de siempre; los otros se abren con un codigo que se gana terminando su ruta sin un solo golpe
const PERSONAJES = [{ id: "tarrito", nombre: "TARRITO", listo: true }, { id: "dorado", nombre: "TARRITO DORADO", ruta: "CORTA", listo: true, c: [101, 113, 99, 127, 114, 123] }, { id: "mapache", nombre: "BORO", ruta: "NORMAL", listo: true, c: [107, 127, 101, 113, 113, 123] }, { id: "tlacuache", nombre: "KARYU", ruta: "LARGA", listo: true, c: [98, 113, 101, 103, 125, 127] }];
const codigo = p => String.fromCharCode(...p.c.map((n, i) => n ^ (41 + i * 7)));
let personaje = "tarrito"; const hechos = {};
function dora(n) {                                  // Tarrito dorado: se pinta sobre los mismos dibujos
  if (hechos[n]) return hechos[n]; const s = I[n], c = document.createElement("canvas"); c.width = s.width; c.height = s.height;
  try {
    const k = c.getContext("2d"); k.drawImage(s, 0, 0); const d = k.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const [r, v, z] = [p[i], p[i + 1], p[i + 2]], m = Math.max(r, z); if (!p[i + 3] || m < 60 || v > m * .62) continue;
      const lila = z > r * .6, u = Math.min(1.1, m / (lila ? 185 : 235)), base = lila ? [255, 158, 40] : [255, 212, 60]; for (let q = 0; q < 3; q++) p[i + q] = Math.min(255, base[q] * u + (v > 70 && z < r * .6 ? 40 : 0));
    }
    k.putImageData(d, 0, 0); return hechos[n] = c;
  } catch { return s; }
}
const R = new Proxy({}, { get: (_, n) => personaje === "dorado" && !TV ? dora(n) : I[n] });
const OJOS = [40, 32, 31.5, 40, 30.5, 30.5];         // columna de los ojos en cada cuadro: queda fija en pantalla
function anillo(g, y, a, b) { if (!g.escudo) return; x.strokeStyle = g.t % 20 < 10 ? "#de76ec" : "#fff"; x.lineWidth = 1; x.beginPath(); x.ellipse(RX + .5, y, a, b, 0, 0, 7); x.stroke(); }
// mapache y tlacuache: cuadros enteros de 130 de ancho, con la cabeza en la columna 74
const animal = () => !TV && ["mapache", "tlacuache"].includes(personaje);
function pose(n, base, corre = 0) { const s = I[personaje + "_" + n]; x.drawImage(s, RX - 72 + corre, Math.round(base - s.height)); return s; }
function moscas(g, y) { for (let i = 0; i < 3; i++) { const v = g.t / 9 + i * 2.1, a = RX + Math.cos(v) * 24, b = y + Math.sin(v * 1.7) * 11; caja("#160c1c", a, b, 3, 2); caja("#fff", a, b - (g.t % 6 < 3 ? 1 : 2), 1, 1); caja("#fff", a + 2, b - (g.t % 6 < 3 ? 1 : 2), 1, 1); } }
// hacerse el muerto: tarro cerrado, flor marchita saliendo por la tapa y moscas
function muerto(g, base) {
  if (animal()) { const s = pose("muerto", base); moscas(g, base - s.height); return anillo(g, base - 24.5, 34, 34); }
  const s = R.robot_cerrado, y = base - s.height - (g.suelo ? Math.floor(g.mundo / 5) % 2 : 0);
  if (!g.agachado) x.drawImage(I.flor, RX - 4, y - 17);
  x.drawImage(s, RX - 18, y);
  moscas(g, y + 4);
  anillo(g, base - 24.5, 30, 34);
}
// colgarse de la cola: baja desde arriba y se enrosca en el asa de la tapa
function colgado(g, base) {
  const an = animal(), s = an ? I[personaje + "_cuelga"] : R.robot_espia, vaiven = Math.sin(g.t / 14) * 3, X = Math.round(RX - (an ? 72 : 18) + vaiven), y = base - s.height, ax = X + (an ? 74 : 18), n = y + 3, P = [];
  for (let j = -4; j <= n; j++) P.push([ax + Math.sin((n - j) / 13 + g.t / 20) * 4 * Math.min(1, (n - j) / 14), j]);
  for (let i = 0; i <= 14; i++) { const v = i / 14 * 4.4; P.push([ax + 6 - Math.cos(v) * 6, n + Math.sin(v) * 5]); }
  x.drawImage(s, X, y);
  for (const [c, r, d] of [["#160c1c", 4, 0], ["#c8557f", 3, 0], ["#f48cb0", 2, -1]]) P.forEach(([a, b], i) => { const q = i > n + 4 ? 1 : 0; caja(c, a - r + q + d, b - r + q, 2 * (r - q) + 1, 2 * (r - q) + 1); });
  const [va, vb] = P[Math.max(0, n - 12)]; caja("#160c1c", va - 4, vb - 4, 9, 8); caja("#f4e4c0", va - 4, vb - 3, 9, 6); caja("#cdb48c", va - 4, vb, 9, 1);   // venda
  anillo(g, y + 19.5, 28, 28);
}
// de pie: en el menu y al entregar la basura
function quieto(g, abre) {
  const gana = g ? g.listo : modo === "final", brinco = gana ? Math.round(Math.abs(Math.sin(reloj / 9)) * 9) : abre ? Math.floor(reloj / 7) % 2 * 2 : 0;
  if (animal()) { pose(abre || gana ? "feliz" : "quieto", PISO + 3 - brinco); if (g) anillo(g, PISO - 31 - brinco, 36, 40); return; }
  if ((abre || gana) && !TV) {                     // celebra: saluda con la tapa mientras entrega y salta al terminar
    const s = R["robot_feliz" + (gana ? (brinco > 4 ? 4 : 3) : 1 + Math.floor(reloj / 24) % 2)]; x.drawImage(s, RX - 50, PISO + 3 - s.height - brinco); if (g) anillo(g, PISO - 31 - brinco, 33, 40); return;
  }
  const X = RX - 27, Y = PISO + 3 - I.robot.height, sube = abre ? 7 : 0;
  x.drawImage(R.robot_cuerpo, X, Y); if (abre) caja("#0a060e", X + 14, Y + 8, 27, 8);
  x.drawImage(R.robot_tapa, X, Y - sube); if (g) anillo(g, PISO - 31, 33, 38);
}
// recicladora andando: engranajes, luces, vapor, vibracion y cubitos que caen al tarro de su color
let cubos = [];
const COLOR_CUBO = { platano: 1, lata: 0, pescado: 2, dorada: 1 };
function recicladora(a, g) {
  const s = I.reciclaje, y = PISO - 4 - s.height, anda = g && g.etapa === "entrega" || cubos.length > 0, mueve = anda && reloj % 6 < 3 ? 1 : 0, k = Math.floor(reloj / (anda ? 2 : 9)) % 36;
  a = Math.round(a); x.drawImage(s, a, y - mueve); x.drawImage(I.giro, k % 12 * 46, Math.floor(k / 12) * 37, 46, 37, a + 27, y + 57 - mueve, 46, 37);
  const luz = (u, v, c, si, r) => { if (!si) return; x.globalAlpha = .28; caja(c, a + u - r, y + v - r + 1 - mueve, 2 * r + 1, 2 * r - 1); caja(c, a + u - r + 1, y + v - r - mueve, 2 * r - 1, 2 * r + 1); x.globalAlpha = 1; caja("#fff", a + u - 1, y + v - 1 - mueve, 3, 3); }, t = Math.floor(reloj / 8);
  if (anda) { luz(75, 53, "#5ff0ff", t % 2, 6); luz(86, 53, "#ffd83c", t % 2 === 0, 6); luz(98, 17, "#5ff0ff", t % 4 < 2, 7); luz(13, 46, "#ffb03c", t % 4 > 1, 7); }
  if (anda) for (let i = 0; i < 5; i++) { const q = (reloj * 1.2 + i * 11) % 55; x.globalAlpha = .55 * (1 - q / 55); caja("#e8dcf0", a + 108 + Math.sin(q / 7 + i) * 4, y + 22 - q * .7, 3 + q / 9, 3 + q / 9); } x.globalAlpha = 1;
  for (const c of cubos) { const u = Math.max(0, c.t) / 26, d = 121 + c.k * 29 + 6; if (c.t < 0) continue; const X = a + 104 + (d - 104) * u, Y = y + 74 + 16 * u - Math.sin(u * Math.PI) * 24; caja("#160c1c", X - 4, Y - 4, 9, 9); caja(["#18c8c8", "#ffc020", "#e8322c"][c.k], X - 3, Y - 3, 7, 7); caja("#fff", X - 2, Y - 2, 2, 1); }
}
function mueveCubos() { for (const c of cubos) c.t++; cubos = cubos.filter(c => c.t < 26); }
let vuelos = [];                                   // basura en el aire, del robot al embudo
const META = 104, EMBUDO = [48, 22];               // donde queda el punto de reciclaje al llegar; boca del embudo dentro del dibujo
const metaX = g => META + (g.meta - g.mundo) * K;
function efectos(g) {
  for (const e of g.eventos) if (e === "entrega") { vuelos.push({ s: I[g.vuelan], t: 0 }); cubos.push({ k: COLOR_CUBO[g.vuelan], t: -44 }); }
  for (const v of vuelos) v.t++; vuelos = vuelos.filter(v => v.t < 30);
}
function volando() {
  const x1 = META + EMBUDO[0], y1 = PISO - 4 - I.reciclaje.height + EMBUDO[1];
  for (const { s, t } of vuelos) { const u = t / 30, a = RX + (x1 - RX) * u, b = PISO - 68 + (y1 - PISO + 68) * u - Math.sin(u * Math.PI) * 34; x.drawImage(s, Math.round(a - s.width / 2), Math.round(b - s.height / 2)); }
}
function robot(g) {
  if (g.invul && !g.escudo && g.poder !== "propulsor" && g.poder !== "cola" && g.t % 8 < 3 && !g.fin && !duele) return;
  const base = PISO + 3 - Math.round(g.y * K);
  if (g.poder === "muerto" && !g.fin) return muerto(g, base);
  if (g.poder === "cola" && !g.fin) return colgado(g, base);
  if (g.etapa !== "corre" && !g.fin) return quieto(g, g.etapa === "entrega" && g.entregadas > 0);
  if (g.agachado) {
    if (animal()) pose("baja" + (1 + Math.floor(g.mundo / 12) % 2), base); else {          // se desliza dando saltitos y se cierra entero cuando algo le pasa encima
    const cerca = g.cosas.some(c => c.clase === "peligro" && c.x < Reglas.RX + 30 && c.x + c.w > Reglas.RX - 14), s = R[cerca ? "robot_cerrado" : "robot_espia"], b = Math.floor(g.mundo / 5) % 2;
    x.drawImage(s, RX - 18, base - s.height - b); }
    for (let i = 0; i < 3; i++) { const q = (g.t * 1.3 + i * 9) % 27; caja("#c47646", RX - 22 - q, base - 3 - (q * (i + 1)) % 7, 3 - q / 13 | 0 || 1, 1); }
    return;
  }
  const n = g.fin ? 1 : g.suelo ? Math.floor(g.mundo / 11) % 6 : g.vy > -.6 ? 2 : 3, X = Math.round(RX + 5 - OJOS[n]), s = p => R["corre" + (n + 1) + "_" + p], Y = base - s("cuerpo").height;
  if (animal()) pose(duele || g.fin ? "golpe" : g.suelo ? "c" + (n + 1) : "salta", base);
  const tapa = g.traga > 7 ? 7 : g.traga ? 4 : !g.suelo && g.vy < -1 ? 3 : 0;      // la tapa se levanta al tragar y al caer
  if (!animal()) for (let i = 0; i < tapa; i++) x.drawImage(s("hueco"), X, Y - i);
  if (!animal()) { x.drawImage(s("cuerpo"), X, Y); if (duele || (g.fin && !TV)) x.drawImage(s("dolor"), X, Y); x.drawImage(s("tapa"), X, Y - tapa); }
  if (g.poder === "propulsor") for (const [a, b] of [[X + 5, base - 6], [X + 42, base - 20]]) { const l = 8 + g.t % 3 * 3; caja("#ff8a2c", a - 1, b, 7, l); caja("#ffe67a", a + 1, b, 3, l - 3); }
  if (g.escudo) { x.strokeStyle = g.t % 20 < 10 ? "#de76ec" : "#fff"; x.lineWidth = 1; x.beginPath(); x.ellipse(RX + .5, base - 34.5, 33, 38, 0, 0, 7); x.stroke(); }
  if (g.poder === "iman") for (let i = 0; i < 3; i++) { const r = (g.t + i * 10) % 30; x.globalAlpha = 1 - r / 30; x.strokeStyle = "#ff6a60"; x.beginPath(); x.arc(RX + 12.5, base - 42.5, (34 - r) * K, -1, 1); x.stroke(); x.globalAlpha = 1; }
  if (g.gritoT) for (let i = 0; i < 3; i++) { x.strokeStyle = "#ffe67a"; x.beginPath(); x.arc(RX + 14.5, base - 45.5, ((45 - g.gritoT) * 3 + i * 9) * K, -.8, .8); x.stroke(); }
}
function cosa(c, g) {
  const f = Math.floor(c.fase / .12), ciclo = (n, v) => 1 + Math.floor(f / v) % n;
  const n = c.tipo === "neumatico" ? "neumatico" + Math.floor(c.fase / .12 / 5) % 8
    : c.tipo === "bolsa" ? "bolsa" + ciclo(2, 7)
    : c.tipo === "paloma" ? "paloma" + ciclo(4, 5)
    : c.tipo === "perro" ? "perro" + ({ agazapa: 3, salta: c.aire < 9 ? 4 : c.aire > 48 ? 2 : 1 }[c.pose] || ciclo(4, 5))
    : c.tipo === "gato" ? "gato" + ({ agazapa: 5, salta: c.aire > 50 ? 7 : 6 }[c.pose] || ciclo(4, c.huye ? 3 : 8)) : c.tipo, s = I[n];
  let a = Math.round(c.x * K), b;
  if (c.clase === "peligro" && c.tipo !== "neumatico") {
    a = Math.round((c.x + c.w / 2) * K - s.width / 2);
    b = c.tipo === "bolsa" ? Math.round(PISO - c.alza * K - 29) : c.tipo === "paloma" ? Math.round(PISO - c.alza * K - 45) : PISO + 2 - s.height - Math.round((c.alza || 0) * K);
    if (c.pose === "agazapa" && f % 4 < 2) a++;               // tiembla antes de saltar: es el aviso
  } else if (c.tipo === "neumatico") b = PISO + 2 - s.height;
  else {
    const flota = c.carril > 0; a = Math.round((c.x + c.w / 2) * K - s.width / 2);
    b = Math.round(flota ? py(c.y + c.h / 2) - s.height / 2 + Math.sin(c.fase) * 3 : py(c.y + c.h) - s.height + 2);
    if (c.tipo === "dorada") for (const [q, u, d] of [[-4, 5, 0], [s.width + 2, 1, 14], [s.width, 24, 27]]) { const z = (f + d) % 40; if (z < 16) { const m = z < 4 || z > 11 ? 1 : 2; caja("#fff6b0", a + q - m, b + u, 2 * m + 1, 1); caja("#fff6b0", a + q, b + u - m, 1, 2 * m + 1); } }   // destellos
  }
  if (c.huye) { x.save(); x.translate(a + s.width, b); x.scale(-1, 1); x.drawImage(s, 0, 0); x.restore(); } else x.drawImage(s, a, b);
}
// camion de la noche: tiembla al andar, abre la boca para lanzar y un aviso rojo muestra por donde viene
const ALTURA = [14, 58, 98];
function camion(g) {
  const j = g.jefe; if (!j || j.fuera) return;
  const a = Math.round(j.x * K), s = I[j.boca ? "camion2" : "camion1"], b = PISO + 4 - s.height - (j.t % 10 < 5 ? 1 : 0);
  sombra(a + 70, 150, 0); x.drawImage(s, a, b);
  for (let i = 0; i < 3; i++) { const q = (j.t + i * 12) % 36; x.globalAlpha = 1 - q / 36; caja("#8a7c94", a + 88 - q * .8, b - 2 - q * .5, 3 + q / 7, 3 + q / 7); } x.globalAlpha = 1;
  if (j.va !== null && j.t % 10 < 7) { const v = PISO - ALTURA[j.va]; flecha(a - 26, v - 5, "izq", "#ff5a5a"); caja("#ff5a5a", a - 20, v - 1, 8, 3); letrero("!", a - 4, v - 7, 2, "#ff5a5a"); }
}
const sombra = (a, w, alto) => { const m = Math.max(4, w - alto / 4) / 2; x.fillStyle = "#2e1628"; x.beginPath(); x.ellipse(Math.round(a), PISO + 3, m, 3, 0, 0, 7); x.fill(); };

const CASA = RX - 100, edificio = (s, a) => x.drawImage(s, Math.round(a), PISO - 4 - s.height);
function paisaje(h, m) {
  x.drawImage(I["fondo_cielo_" + h], -CORRE, 0); mover(I["fondo_ciudad_" + h], m * .1 * K, 66);
  mover(I["fondo_cerros_" + h], m * .3 * K, PISO - 7 - I["fondo_cerros_" + h].height); mover(I["fondo_suelo_" + h], m * K, PISO - 7);
}
// las 2 casillas de poderes, detras del robot; brillan cuando conviene usarlas y se apagan si hay otro poder andando
const CASILLA = i => [121 + i * 40, 154, 38, 25];
function casillas(g) {
  const animal = g.cosas.some(c => ["perro", "gato", "paloma"].includes(c.tipo) && !c.huye);
  g.casillas.forEach((t, i) => {
    const [a, b, w, h] = CASILLA(i), espera = t && t !== "grito" && g.poder, late = t && !espera && (animal || !["grito", "muerto"].includes(t)) && Math.floor(g.t / 8) % 2;
    x.globalAlpha = t ? 1 : .4; caja("#160c1c", a, b, w, h); caja(!t ? "#6a5478" : late ? "#ffd83c" : TURQ, a + 1, b + 1, w - 2, h - 2); caja("#2a1836", a + 2, b + 2, w - 4, h - 4);
    if (t) { x.globalAlpha = espera ? .35 : 1; const s = I["mini_" + t]; x.drawImage(s, Math.round(a + w / 2 - s.width / 2), Math.round(b + h / 2 - s.height / 2)); }
    x.globalAlpha = 1; if (t && !tactil && modo === "juega") letrero(i + 1, i ? a + w + 5 : a - 4, b + 9, 1, CREMA);
  });
}
function pintar(g) {
  paisaje(g.nivel < 0 ? "tarde" : NIVELES[g.nivel].nombre.toLowerCase(), g.mundo);
  if (g.nivel >= 0) { const c = CASA - g.mundo * K, m = metaX(g); if (c > -I.casa.width) edificio(I.casa, c); if (m < W) recicladora(m, g); }
  if (TV) texto(String(g.puntos).padStart(5, "0"), ALTO ? 76 : 86, ALTO ? 32 : 13, ALTO ? 2 : 3, "#fff4c4"); else texto(String(g.puntos).padStart(5, "0"), 12, 10, 2, "#fff4c4");
  if (!TV && g.nivel >= 0) {                      // multiplicador por juntar basura sin golpes
    const m = Reglas.multiplica(g), R = Reglas.RACHAS, d = R[m - 2] || 0, h = R[m - 1], c = ["#d0b0d0", "#96ff8c", "#ffd83c", "#ff9c4a"][m - 1];
    letrero("X" + m, 18, 25, 1, c); caja("#160c1c", 27, 26, 26, 5); caja(c, 28, 27, h ? Math.round(24 * (g.racha - d) / (h - d)) : 24, 3);
  }
  if (modo === "juega" && !g.fin) { caja("#160c1c", 234, 7, 15, 15); caja("#fff4c4", 238, 10, 3, 9); caja("#fff4c4", 243, 10, 3, 9); }
  if (g.nivel >= 0 && !TV) {                       // recorrido: de la casa al punto de reciclaje
    const u = Math.min(1, g.mundo / g.meta); caja("#160c1c", 119, 11, 82, 5); caja("#3fd9b8", 120, 12, Math.round(80 * u), 3); x.drawImage(I.vida12, Math.round(114 + 80 * u), 6);
    if (g.etapa === "corre") letrero(Reglas.metros(g) + " M", 160, 21, 1, "#fff4c4");
  }
  sombra(RX, 44, g.y * K); for (const c of g.cosas) { const alto = c.clase === "peligro" ? c.alza || 0 : Reglas.PISO - c.y - c.h; if (alto < 70) sombra((c.x + c.w / 2) * K, c.w * (c.clase === "peligro" ? 1.1 : 1.5), Math.max(0, alto * K)); }
  if (modo !== "demo" && g.nivel >= 0 && g.etapa === "corre") casillas(g);
  camion(g); for (const c of g.cosas) if (c.clase !== "peligro") cosa(c, g);
  robot(g); for (const c of g.cosas) if (c.clase === "peligro") cosa(c, g);
  volando();
  for (const t of trozos) x.drawImage(t.s, Math.round(t.x), Math.round(t.y));
  if (chispa) x.drawImage(I.humo, RX + 8, py(Reglas.PISO - g.y) - 38);
  for (const a of g.avisos) if (TV) texto(a.txt, a.x * K, py(a.y), 3, "#96ff8c"); else letrero(a.txt, a.x * K + 10, py(a.y), 1, a.txt === "LLENO" ? "#ff8a7a" : "#96ff8c");
  const [vx, vp, vw, vh] = ALTO ? [126, 15, 12, 14] : TV ? [174, 18, 14, 16] : [262, 16, 12, 14];      // en el televisor todo va mas grande y hacia el centro
  for (let i = 0; i < 3; i++) { x.globalAlpha = i < g.vidas ? 1 : .25; x.drawImage(I["vida" + vw], vx + i * vp, ALTO ? 30 : TV ? 12 : 8); x.globalAlpha = 1; }
  if (g.poder && MEJORAS[g.poder]) { const l = vp * 2 + vw, y = (ALTO ? 33 : TV ? 15 : 11) + vh; caja("#160c1c", vx, y, l, 5); caja(["muerto", "cola"].includes(g.poder) ? "#ff5a5a" : "#de76ec", vx + 1, y + 1, Math.round((l - 2) * g.poderT / MEJORAS[g.poder]), 3); }
}

// ---------- sonido, solo cuando juega una persona
let audio;
// el audio se abre dentro del toque o la tecla: iPhone lo exige
function abreAudio() { if (TV) return; try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume(); } catch { } }
for (const ev of ["pointerdown", "pointerup", "touchend", "keydown"]) addEventListener(ev, abreAudio, true);
function nota(f0, f1, t, d, tipo, v, sale) { const o = audio.createOscillator(), g = audio.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(sale); o.start(t); o.stop(t + d); }
let salida = null;
function maestro() {
  if (salida?.context === audio) return salida; const c = audio.createDynamicsCompressor(), v = audio.createGain();
  c.threshold.value = -24; c.ratio.value = 10; c.attack.value = .003; c.release.value = .15; v.gain.value = 1.3; c.connect(v).connect(audio.destination); return salida = c;
}
function pip(f0, f1, d, tipo = "square", v = .05) { if (TV || modo === "demo" || !conSonido || !audio) return; nota(f0, f1, audio.currentTime, d, tipo, v * 5, maestro()); }
const SONIDO = { salto: () => pip(220, 620, .16), traga: () => pip(520, 1040, .09), mejora: () => { pip(440, 1320, .3); }, golpe: () => pip(300, 60, .3, "sawtooth", .08), entrega: () => pip(660, 1320, .06), llega: () => pip(330, 990, .35), nivel: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => pip(f, f, .14), i * 110)); }, agacha: () => pip(180, 90, .08, "triangle", .15), escudo: () => pip(900, 300, .2), suelta: () => pip(700, 260, .14), fin: () => pip(400, 50, .8, "sawtooth", .08), usa: () => pip(330, 1320, .25), nada: () => pip(160, 120, .1), grito: () => { [0, 90, 180].forEach(t => setTimeout(() => pip(620, 980, .1, "sawtooth", .08), t)); }, racha: () => { [660, 880, 1320].forEach((f, i) => setTimeout(() => pip(f, f, .09), i * 60)); }, jefe: () => { [0, 260].forEach(t => setTimeout(() => pip(196, 185, .22, "sawtooth", .07), t)); }, abre: () => pip(120, 240, .2, "sawtooth", .05), lanza: () => pip(500, 140, .15, "square", .05), huye: () => pip(160, 700, .6, "sawtooth", .05), guia: () => { [523, 784, 1047].forEach((f, i) => setTimeout(() => pip(f, f, .12), i * 90)); } };

// ---------- musica: melodias propias, una por nivel. Cada signo es una corchea; "." es silencio y "|" separa compases
const CANCIONES = {
  menu: [104, "Am F G Em", "A4 . C5 E5 . D5 C5 . | A4 . C5 F5 . E5 C5 . | B4 . D5 G5 . F5 D5 . | E5 . D5 B4 . G4 B4 ."],
  dia: [132, "C G Am F C G F G", "E5 . G5 E5 C5 . D5 E5 | D5 . B4 . G4 . B4 D5 | C5 . E5 C5 A4 . B4 C5 | A4 . C5 . F5 E5 D5 C5 | E5 . G5 A5 G5 . E5 . | D5 . G5 . B5 A5 G5 D5 | F5 E5 D5 C5 A4 . C5 . | B4 . D5 . G5 . . ."],
  tarde: [138, "Dm Bb C A Dm Gm A Dm", "D5 . F5 A5 . G5 F5 E5 | D5 . A#4 . D5 F5 . . | E5 . G5 C6 . A#5 A5 G5 | A5 . E5 . C#5 . E5 . | A5 . F5 D5 . F5 A5 . | A#5 A5 G5 . D5 . G5 . | A5 G5 E5 C#5 . E5 A4 . | D5 . . D5 . F5 D5 ."],
  noche: [146, "Em C D B Em Am B Em", "E5 . . B4 E5 . G5 . | E5 . C5 . G4 . C5 . | F#5 . . D5 F#5 . A5 . | F#5 . D#5 . B4 . D#5 . | B5 . G5 E5 . G5 B5 . | C6 B5 A5 . E5 . A5 . | B5 A5 F#5 D#5 . F#5 B4 . | E5 . B4 . E5 . . ."],
  jefe: [168, "Em F Em F Em G F B", "E5 E5 . E5 G5 . E5 . | F5 F5 . F5 A5 . F5 . | E5 E5 . E5 B5 . A5 G5 | F5 . A5 . C6 . A5 F5 | E5 G5 B5 G5 E5 G5 B5 G5 | D5 G5 B5 G5 D5 G5 B5 G5 | F5 A5 C6 A5 F5 A5 C6 A5 | B4 D#5 F#5 B5 . F#5 D#5 ."],
};
const TONO = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, Bb: 10, B: 11 }, herz = m => 440 * 2 ** ((m - 69) / 12);
let suena = null, banda = null, paso8 = 0, sigueNota = 0, ruido;
const cual = () => { if (TV || !conMusica || modo === "demo" || modo === "pausa" || modo === "fin") return null; if (modo !== "juega") return "menu"; if (g.fin || g.listo || vuelve) return null; return g.jefe && !g.jefe.fuera ? "jefe" : NIVELES[g.nivel].nombre.toLowerCase(); };
function musica() {
  if (!audio || audio.state !== "running") return; const t = audio.currentTime, q = cual();
  if (q !== suena) { if (banda) { banda.gain.setTargetAtTime(0, t, .04); } suena = q; paso8 = 0; sigueNota = t + .06; if (q) { banda = audio.createGain(); banda.connect(maestro()); } }
  if (!q) return; if (sigueNota < t - .1) sigueNota = t + .05;
  if (!ruido) { ruido = audio.createBuffer(1, 2205, 44100); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const [bpm, acordes, mel] = CANCIONES[q], A = acordes.split(" "), M = mel.split("|").map(c => c.trim().split(" ")), oct = 30 / bpm;
  while (sigueNota < t + .15) {
    const c = Math.floor(paso8 / 8) % M.length, k = paso8 % 8, n = M[c][k], ac = A[c % A.length], menor = ac.endsWith("m"), base = TONO[ac.replace("m", "")];
    if (n !== ".") { const [, l, o] = /^(.+)(\d)$/.exec(n); const f = herz(12 * (+o + 1) + TONO[l]); nota(f, f, sigueNota, oct * 1.7, "square", .11, banda); }
    const bajo = herz(48 + base + [0, 0, 7, 0, 12, 0, 7, menor ? 3 : 4][k] - (base > 7 ? 12 : 0)); nota(bajo, bajo, sigueNota, oct * .95, "triangle", .2, banda); nota(bajo * 2, bajo * 2, sigueNota, oct * .8, "sawtooth", .035, banda);
    if (k % 4 === 0) nota(420, 90, sigueNota, .11, "triangle", .3, banda);
    const h = audio.createBufferSource(), v = audio.createGain(); h.buffer = ruido; v.gain.setValueAtTime(k % 4 === 2 ? .16 : .05, sigueNota); v.gain.exponentialRampToValueAtTime(.0005, sigueNota + .05); h.connect(v).connect(banda); h.start(sigueNota);
    paso8++; sigueNota += oct;
  }
}

// ---------- control
// menu -> nivel 1, 2 y 3 -> final -> iniciales -> tabla. Si nadie toca, la maquina juega sola; en el televisor siempre.
const RUTAS = { CORTA: [150, 200, 250], NORMAL: [300, 400, 500], LARGA: [600, 800, 1000] }, NOMBRE_RUTA = Object.keys(RUTAS), PASO_M = 50, MIN_M = 100, MAX_M = 1000;
const LISTA = 10, SIGNOS = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789-";
let modo = "menu", g, piloto, espera = 0, reloj = 0, elegido = 0, zonas = []; const tecla = {};
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
let conMusica = lee("tarrito_musica", true) !== false, conSonido = lee("tarrito_sonido", true) !== false;
let abiertos = lee("tarrito_personajes", []); if (!Array.isArray(abiertos)) abiertos = [];
const usables = () => PERSONAJES.filter(p => p.listo && (!p.c || abiertos.includes(p.id)));
personaje = (usables().find(p => p.id === lee("tarrito_personaje", "tarrito")) || PERSONAJES[0]).id;
function elige(id) { personaje = id; guarda("tarrito_personaje", id); }
function cambia(d) { const l = usables(); if (l.length < 2) return; elige(l[(l.findIndex(p => p.id === personaje) + d + l.length) % l.length].id); reloj = 0; pip(520, 780, .08); }
function abre(p) { if (!abiertos.includes(p.id)) { abiertos.push(p.id); guarda("tarrito_personajes", abiertos); } if (p.listo) elige(p.id); }
let clave = "", aviso = null, premio = null;
function escribe(c) {
  if (clave.length >= 6) clave = ""; clave += c; aviso = null; reloj = 0; pip(520, 560, .04); if (clave.length < 6) return;
  const p = PERSONAJES.find(p => p.c && codigo(p) === clave); aviso = p || "malo"; if (p) { abre(p); SONIDO.nivel(); } else pip(200, 90, .3, "sawtooth");
}
let largo = lee("tarrito_ruta", RUTAS.NORMAL); if (!Array.isArray(largo) || largo.length !== 3 || largo.some(m => !(m >= MIN_M && m <= MAX_M))) largo = [...RUTAS.NORMAL];
const rutaDe = l => NOMBRE_RUTA.find(r => RUTAS[r].every((m, i) => m === l[i])) || "PROPIA";

// ---------- tabla de puntajes: la del PC si el juego se abrio por la red; si no, la de este equipo
let tabla = lee("tarrito_tabla2", {}), mira = "NORMAL", nuevoPuesto = -1, letras = [...lee("tarrito_letras", "AAA")], cursor = 0, enRed = location.protocol === "http:";
const filas = r => tabla[r] || [], puesto = (r, p) => { const i = filas(r).findIndex(f => p > f.p); return i < 0 ? filas(r).length : i; };
const entra = () => p0() > 0 && rutaDe(largo) !== "PROPIA" && puesto(rutaDe(largo), p0()) < LISTA, p0 = () => g ? g.puntos : 0;
async function traer() { if (!enRed) return; try { const r = await fetch("puntajes", { cache: "no-store" }); if (r.ok) tabla = await r.json(); } catch { } }
async function anotar() {
  const ruta = rutaDe(largo), f = { n: letras.join(""), p: g.puntos }, i = puesto(ruta, f.p); mira = ruta; nuevoPuesto = i;
  tabla = { ...tabla, [ruta]: [...filas(ruta).slice(0, i), f, ...filas(ruta).slice(i)].slice(0, LISTA) }; guarda("tarrito_letras", f.n);
  if (enRed) try {
    const r = await fetch("puntajes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ruta, ...f }) });
    if (r.ok) { const d = await r.json(); tabla = d.tabla; nuevoPuesto = d.puesto; return; }
  } catch { }
  guarda("tarrito_tabla2", tabla);                   // sin red queda guardado solo en este equipo
}

function empezar(m, nivel = 0, previo) { modo = m; g = Reglas.nuevo(Date.now(), nivel, previo, m === "juega" ? largo[nivel] : 0, m === "juega" && nivel === 0 && (Q.has("guia") || !lee("tarrito_guia", false))); g.soltado = false; piloto = Reglas.piloto(.09); espera = vuelve = duele = tiembla = paro = chispa = 0; trozos = []; vuelos = []; cubos = []; }
function irMenu() { modo = "menu"; tras = false; reloj = 0; elegido = 0; traer(); }
function irTabla(r, i = -1) { modo = "tabla"; tras = false; reloj = 0; mira = r; nuevoPuesto = i; }
function sigue() { if (g.nivel < NIVELES.length - 1) empezar(modo, g.nivel + 1, g); else if (modo === "juega") { premio = Reglas.perfecta(g) && PERSONAJES.find(p => p.ruta === rutaDe(largo)) || null; if (premio) { abre(premio); SONIDO.nivel(); } modo = premio ? "premio" : "final"; espera = 0; elegido = 0; reloj = 0; } else TV ? empezar("demo") : irTabla(rutaDe(largo) === "PROPIA" ? "NORMAL" : rutaDe(largo)); }
function terminar() { if (entra()) { modo = "iniciales"; cursor = 0; reloj = 0; } else irMenu(); }
const gira = (l, v, d) => l[(l.indexOf(v) + d + l.length) % l.length];
// pausa, fin y final comparten la forma de elegir: una lista de botones
let vuelve = 0, tras = false;
function pausa() { if (modo !== "juega" || g.fin || g.listo) return; modo = "pausa"; elegido = 0; reloj = 0; for (const k in tecla) tecla[k] = false; dedos.clear(); pip(500, 250, .12); }
const seguir = () => { modo = "juega"; vuelve = 90; g.soltado = false; }, otraVez = () => empezar("juega");
const conoce = () => lee("tarrito_letras", null) !== null;
function botones() {
  if (modo === "pausa") return [["SEGUIR", seguir], ["REINICIAR", otraVez], ["MUSICA " + (conMusica ? "SI" : "NO"), cambiaMusica], ["SONIDO " + (conSonido ? "SI" : "NO"), cambiaSonido], ["SALIR", irMenu]];
  if (modo === "tabla") return tras ? [["OTRA VEZ", otraVez], ["MENU", irMenu]] : [["VOLVER", irMenu]];
  if (!entra()) return [["OTRA VEZ", otraVez], ["MENU", irMenu]];
  if (!conoce()) return [["GUARDAR PUNTAJE", terminar]];
  return [["OTRA VEZ", () => { anotar(); otraVez(); }], ["CAMBIAR LETRAS", terminar]];
}
const cambiaMusica = () => { conMusica = !conMusica; guarda("tarrito_musica", conMusica); }, cambiaSonido = () => { conSonido = !conSonido; guarda("tarrito_sonido", conSonido); pip(440, 880, .1); };
function ajusta(fila, d) {                          // fila 0 = ruta armada; 1 a 3 = metros de cada nivel
  if (fila === 4) return cambiaMusica(); if (fila === 5) return cambiaSonido();
  if (fila === 0) { const r = rutaDe(largo); largo = [...RUTAS[r === "PROPIA" ? "NORMAL" : gira(NOMBRE_RUTA, r, d)]]; }
  else largo = largo.map((m, i) => i === fila - 1 ? Math.max(MIN_M, Math.min(MAX_M, m + d * PASO_M)) : m);
  guarda("tarrito_ruta", largo); pip(440, 520, .05);
}
const letra = d => { letras[cursor] = gira([...SIGNOS], letras[cursor], d); pip(520, 560, .04); };
const confirma = () => { if (cursor < 2) cursor++; else { modo = "tabla"; reloj = 0; elegido = 0; tras = true; anotar(); pip(523, 1046, .3); } };
const MENU = [["START", () => empezar("juega")], ["PUNTAJES", () => { traer(); irTabla(rutaDe(largo) === "PROPIA" ? "NORMAL" : rutaDe(largo)); }], ["INSTRUCCIONES", () => { modo = "instrucciones"; pagina = 0; reloj = 0; }], ["CODIGOS", () => { modo = "codigos"; clave = ""; aviso = null; elegido = 0; reloj = 0; }], ["OPCIONES", () => { modo = "opciones"; elegido = 0; reloj = 0; }]];
let pagina = 0; const HOJAS = 3, pasaHoja = d => { pagina = (pagina + d + HOJAS) % HOJAS; reloj = 0; pip(440, 520, .05); };
function accion(a) {                                // arriba, abajo, izq, der, ok, volver
  const v = a === "arriba" ? -1 : a === "abajo" ? 1 : 0, h = a === "izq" ? -1 : a === "der" ? 1 : 0;
  if (modo === "menu") { reloj = 0; if (v) { elegido = (elegido + v + MENU.length) % MENU.length; pip(440, 520, .05); } else if (h) cambia(h); else if (a === "ok") MENU[elegido][1](); }
  else if (modo === "codigos") { if (a === "volver") irMenu(); }
  else if (modo === "premio") { if (a === "ok" && reloj > 40) { modo = "final"; reloj = 0; } }
  else if (modo === "opciones") { reloj = 0; if (v) elegido = (elegido + v + 7) % 7; else if (h && elegido < 6) ajusta(elegido, h); else if (a === "volver" || (a === "ok" && elegido === 6)) irMenu(); else if (a === "ok") ajusta(elegido, 1); }
  else if (modo === "tabla") { if (h) { mira = gira(NOMBRE_RUTA, mira, h); nuevoPuesto = -1; reloj = 0; } else if (v) elegido = (elegido + v + botones().length) % botones().length; else if (a === "volver") irMenu(); else if (a === "ok" && reloj > 20) botones()[elegido % botones().length][1](); }
  else if (modo === "instrucciones") { if (h || v) pasaHoja(h || v); else if (a === "volver" || pagina === HOJAS - 1) irMenu(); else pasaHoja(1); }
  else if (modo === "iniciales") { reloj = 0; if (v) letra(v); else if (h) cursor = Math.max(0, Math.min(2, cursor + h)); else if (a === "ok") confirma(); else if (a === "volver" && cursor) cursor--; }
  else if (modo === "demo") irMenu();
  else if (["pausa", "fin", "final"].includes(modo)) { const l = botones(); if (v || h) { elegido = (elegido + (v || h) + l.length) % l.length; pip(440, 520, .05); } else if (a === "volver") modo === "pausa" ? seguir() : irMenu(); else if (a === "ok" && reloj > 20) l[elegido % l.length][1](); }
  else if (a === "volver") pausa();
  else if (g.listo && espera > 25) sigue();
}
const MAPA = { Space: "salto", Enter: "salto", ArrowUp: "salto", KeyW: "salto", ArrowDown: "abajo", KeyS: "abajo", Digit1: "uno", Numpad1: "uno", Digit2: "dos", Numpad2: "dos" };
const ACCION = { Space: "ok", Enter: "ok", ArrowUp: "arriba", KeyW: "arriba", ArrowDown: "abajo", KeyS: "abajo", ArrowLeft: "izq", KeyA: "izq", ArrowRight: "der", KeyD: "der", Escape: "volver", Backspace: "volver" };
addEventListener("keydown", e => {
  if (TV || e.ctrlKey || e.altKey || e.metaKey) return;
  if (modo === "iniciales" && e.key.length === 1 && e.key !== " ") { const c = e.key.toUpperCase(); if (SIGNOS.includes(c) && !e.repeat) { letras[cursor] = c; if (cursor < 2) cursor++; reloj = 0; pip(520, 560, .04); } return; }
  if (modo === "codigos" && !e.repeat) { if (e.code === "Backspace") { e.preventDefault(); clave = clave.slice(0, -1); aviso = null; reloj = 0; return; } const c = e.key.length === 1 ? e.key.toUpperCase() : ""; if (c && SIGNOS.includes(c)) return escribe(c); }
  if (e.code === "KeyM") { const v = !(conMusica || conSonido); if (conMusica !== v) cambiaMusica(); if (conSonido !== v) cambiaSonido(); }
  if (e.code === "KeyP" && !e.repeat) return modo === "pausa" ? seguir() : pausa();
  if (modo === "juega" && ["uno", "dos"].includes(MAPA[e.code])) { e.preventDefault(); tecla[MAPA[e.code]] = true; return; }
  const a = ACCION[e.code]; if (!a) return; e.preventDefault(); if (e.repeat && !(a !== "ok" && ["opciones", "iniciales"].includes(modo))) return;
  if (modo === "juega" && MAPA[e.code]) tecla[MAPA[e.code]] = true; accion(a);
});
addEventListener("keyup", e => { const k = MAPA[e.code]; if (k) tecla[k] = false; });
// tactil: jugando, mitad derecha salta y mitad izquierda se agacha; en las pantallas se toca cada boton
let tactil = matchMedia("(pointer: coarse)").matches; const dedos = new Map(), PANTALLAS = ["menu", "instrucciones", "opciones", "tabla", "iniciales", "pausa", "fin", "final", "codigos", "premio"];
const zona = (a, b, w, h, f) => zonas.push({ a, b, w, h, f });
addEventListener("pointerdown", e => {
  if (TV) return; tactil = e.pointerType !== "mouse";
  if (PANTALLAS.includes(modo)) {
    const r = lienzo.getBoundingClientRect(), a = (e.clientX - r.left) * W / r.width, b = (e.clientY - r.top) * H / r.height;
    const z = zonas.find(z => a >= z.a && b >= z.b && a < z.a + z.w && b < z.b + z.h); if (z) { reloj = 0; z.f(); } return;
  }
  if (modo === "juega" && !g.fin) { const r = lienzo.getBoundingClientRect(), a = (e.clientX - r.left) * W / r.width, b = (e.clientY - r.top) * H / r.height; if (a > 222 && a < 259 && b < 36) return pausa(); if (b > 140 && a > 110 && a < 210) { const i = a < 160 ? 0 : 1; if (g.casillas[i]) { const k = ["uno", "dos"][i]; dedos.set(e.pointerId, k); tecla[k] = true; return; } } }
  if (modo === "juega") { const k = tactil && e.clientX < innerWidth / 2 ? "abajo" : "salto"; dedos.set(e.pointerId, k); tecla[k] = true; } accion("ok");
});
for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, e => { const k = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (k && ![...dedos.values()].includes(k)) tecla[k] = false; });
addEventListener("contextmenu", e => e.preventDefault());
addEventListener("blur", () => { for (const k in tecla) tecla[k] = false; if (!TV) pausa(); });
addEventListener("visibilitychange", () => { if (document.hidden && !TV) { pausa(); audio?.suspend(); } else if (audio) audio.resume(); });
// golpe: la pantalla se sacude, el tiempo se frena un instante y vuela basura (en el televisor no)
let duele = 0, tiembla = 0, paro = 0, chispa = 0, trozos = [];
function golpea() {
  duele = 40; tiembla = 18; paro = 6; chispa = 14; if (modo === "juega") try { navigator.vibrate?.(g.fin ? [90, 50, 160] : 90); } catch { }
  trozos = ["lata", "platano", "pescado", "lata"].map((n, i) => ({ s: I[n], x: RX - 26 + i * 12, y: py(Reglas.PISO - g.y) - 92, vx: -2.4 + i * 1.3, vy: -2.6 - i % 2 }));
}
function avanzar() {
  reloj++; if (modo !== "pausa") mueveCubos(); if (duele) duele--; if (tiembla) tiembla--; if (chispa) chispa--; if (paro) { paro--; return; }
  if (trozos.length) { for (const t of trozos) { t.x += t.vx; t.y += t.vy; t.vy += .25; } trozos = trozos.filter(t => t.y < H); }
  if (modo === "pausa") return; if (modo === "fin") { if (reloj > 3600) irMenu(); return; }
  if (modo === "juega" && vuelve) { vuelve--; return; }
  if (modo === "menu") { if (reloj > 1500) empezar("demo"); return; }
  if (modo === "tabla") { if (reloj > 900) irMenu(); return; }
  if (modo === "premio") return; if (modo === "opciones" || modo === "instrucciones" || modo === "codigos") { if (reloj > 3600) irMenu(); return; }
  if (modo === "iniciales") { if (reloj > 3600) { cursor = 2; confirma(); } return; }
  if (modo === "final") { if (++espera > 1800) terminar(); return; }
  if (g.fin) { espera++; if (modo === "juega" && espera > 40) { modo = "fin"; elegido = 0; reloj = 0; return; } if (espera > (modo === "juega" ? 900 : 200)) { if (TV) empezar("demo"); else if (modo === "juega") terminar(); else irTabla("NORMAL"); } return; }
  if (g.listo) { espera++; for (const v of vuelos) v.t++; vuelos = vuelos.filter(v => v.t < 30); if (modo === "demo" && espera > 150) sigue(); return; }
  Reglas.paso(g, modo === "juega" ? { ...tecla, usa: tecla.uno ? 1 : tecla.dos ? 2 : 0 } : piloto(g)); efectos(g);
  for (const e of g.eventos) { SONIDO[e]?.(); if (e === "golpe" && !TV) golpea(); if (e === "guia") guarda("tarrito_guia", true); if ((e === "grito" || e === "usa") && modo === "juega") guarda("tarrito_poderes", true); }
}
const parpadea = () => Math.floor(reloj / 32) % 3 < 2, velo = (a = .55) => { x.globalAlpha = a; caja("#160c1c", -CORRE, 0, W, H); x.globalAlpha = 1; };
const cuantas = g => Object.values(g.bolsa).reduce((a, b) => a + b);
const CREMA = "#fff4c4", VERDE = "#96ff8c", TURQ = "#3fd9b8", LILA = "#de76ec";
const marco = (a, b, w, h) => { caja("#160c1c", a, b, w, h); caja(TURQ, a + 2, b + 2, w - 4, h - 4); caja("#160c1c", a + 4, b + 4, w - 8, h - 8); };
function flecha(a, b, d, c) { for (let i = 0; i < 6; i++) { if (d === "izq") caja(c, a + i, b + 5 - i, 1, 2 * i + 1); if (d === "der") caja(c, a + 5 - i, b + 5 - i, 1, 2 * i + 1); if (d === "arriba") caja(c, a + 5 - i, b + i, 2 * i + 1, 1); if (d === "abajo") caja(c, a + 5 - i, b + 5 - i, 2 * i + 1, 1); } }
const mejor = () => { const r = rutaDe(largo), f = filas(r)[0]; return f ? "RECORD " + f.n + " " + f.p : r === "PROPIA" ? "RUTA PROPIA" : "RUTA " + r; };
function menu() {
  paisaje("tarde", 60); edificio(I.casa, (W - I.casa.width) / 2 + 14);
  sombra(RX - 6, 44, 0); x.save(); x.translate(-6, 0); quieto(); x.restore();
  x.drawImage(I.titulo, Math.round((W - I.titulo.width) / 2), 8);
  marco(119, 85, 110, 76);                          // START grande y el resto mas chico, para que se vea la casa
  MENU.forEach(([n, f], i) => { const b = i ? 97 + i * 12 : 91, h = i ? 12 : 17, si = i === elegido; if (si) caja("#8c2a9c", 124, b - 2, 100, h - 1); if (!si || parpadea()) letrero(n, 174, b, i ? 1 : 2, si ? CREMA : "#d0b0d0"); zona(110, b - 3, 128, h, () => { elegido = i; f(); }); });
  letrero(mejor(), 174, 167, 1, VERDE);
  if (usables().length > 1) {                       // con las flechas o tocando al personaje se cambia
    flecha(3, 118, "izq", VERDE); flecha(74, 118, "der", VERDE); letrero(PERSONAJES.find(p => p.id === personaje).nombre, 42, 167, 1, CREMA);
    zona(0, 80, 38, 80, () => cambia(-1)); zona(38, 80, 44, 80, () => cambia(1));
  }
  letrero("BETA", 30, 6, 2, VERDE); letrero("V0." + EDICION, 302, 169, 1, CREMA);
}
function opciones() {
  paisaje("tarde", 200); velo(.72); letrero("OPCIONES", W / 2, 6, 2, TURQ);
  const r = rutaDe(largo), F = [["RUTA", r], ...NIVELES.map((n, i) => [n.nombre, largo[i] + " M"]), ["MUSICA", conMusica ? "SI" : "NO"], ["SONIDO", conSonido ? "SI" : "NO"]];
  F.forEach(([n, v], i) => {
    const b = 28 + i * 17, si = i === elegido; if (si) caja("#8c2a9c", 34, b - 2, 252, 17);
    letrero(n, 80, b, 2, si ? CREMA : "#b894b8"); letrero(v, 208, b, 2, si ? CREMA : "#b894b8");
    flecha(154, b + 1, "izq", VERDE); flecha(256, b + 1, "der", VERDE);
    zona(140, b - 2, 36, 17, () => { elegido = i; ajusta(i, -1); }); zona(240, b - 2, 40, 17, () => { elegido = i; ajusta(i, 1); });
  });
  const seg = largo.reduce((s, m, i) => s + m * 20 / [95, 110, 124][i] + 6, 0);
  letrero("TOTAL " + largo.reduce((a, b) => a + b) + " M - UNOS " + Math.max(1, Math.round(seg / 60)) + " MIN", W / 2, 133, 1, VERDE);
  letrero(r === "PROPIA" ? "LA RUTA PROPIA NO ENTRA EN LA TABLA" : "CADA RUTA TIENE SU TABLA DE PUNTAJES", W / 2, 144, 1, r === "PROPIA" ? "#ff8a7a" : CREMA);
  if (elegido === 6) caja("#8c2a9c", 100, 155, 120, 20); letrero("VOLVER", W / 2, 158, 2, elegido === 6 ? CREMA : "#b894b8"); zona(100, 151, 120, 28, irMenu);
}
// fila de botones; el elegido va en morado
function fila(l, b, ancho) {
  const listo = reloj > 20, total = l.length * ancho + (l.length - 1) * 8;
  l.forEach(([n, f], i) => { const a = (W - total) / 2 + i * (ancho + 8), si = i === elegido % l.length; marco(a, b, ancho, 26); if (si) caja("#8c2a9c", a + 4, b + 4, ancho - 8, 18); letrero(n, a + ancho / 2, n.length * 12 > ancho - 8 ? b + 10 : b + 6, n.length * 12 > ancho - 8 ? 1 : 2, si ? CREMA : "#d0b0d0"); zona(a - 4, b - 4, ancho + 8, 34, () => { if (listo) f(); }); });
}
function enPausa() {
  escena(); velo(.72); letrero("PAUSA", W / 2, 10, 3, TURQ);
  botones().forEach(([n, f], i) => { const b = 42 + i * 26, si = i === elegido; marco(85, b, 150, 24); if (si) caja("#8c2a9c", 89, b + 4, 142, 16); letrero(n, W / 2, b + 5, 2, si ? CREMA : "#d0b0d0"); zona(80, b - 1, 160, 26, () => { elegido = i; f(); }); });
}
const guardado = () => entra() ? (conoce() ? "PUESTO " + (puesto(rutaDe(largo), g.puntos) + 1) + " - SE GUARDA COMO " + letras.join("") : "ENTRASTE A LA TABLA DE PUNTAJES") : mejor();
function perdiste() {
  escena(); velo(.72); letrero("FIN", W / 2, 14, 6, "#ff5a5a"); letrero(g.puntos + " PUNTOS", W / 2, 68, 3, CREMA);
  letrero("NIVEL " + (g.nivel + 1) + " - FALTARON " + Reglas.metros(g) + " M", W / 2, 98, 1, VERDE); letrero(guardado(), W / 2, 112, 1, LILA);
  fila(botones(), 132, 126);
}
// instrucciones: tres hojas, con los mismos dibujos del juego
const pon = (n, a, b) => { const s = I[n]; x.drawImage(s, Math.round(a - s.width / 2), Math.round(b - s.height)); };
function instrucciones() {
  paisaje("tarde", 200); velo(.78); letrero(["COMO SE JUEGA", "BASURA Y PELIGROS", "PODERES"][pagina], W / 2, 8, 2, TURQ);
  if (pagina === 0) {
    for (const p of ["cuerpo", "tapa"]) x.drawImage(I["corre3_" + p], 57, 29); pon("robot_cerrado", 236, 102);
    letrero("SALTAR", 84, 110, 2, CREMA); letrero(tactil ? "TOCA A LA DERECHA" : "ESPACIO", 84, 127, 1, VERDE);
    letrero("AGACHARSE", 236, 110, 2, CREMA); letrero(tactil ? "TOCA A LA IZQUIERDA" : "FLECHA ABAJO", 236, 127, 1, VERDE);
    letrero("JUNTA BASURA SIN GOLPES Y MULTIPLICA LOS PUNTOS", W / 2, 142, 1, CREMA);
  } else if (pagina === 1) {
    [["platano", 10], ["lata", 25], ["pescado", 50], ["dorada", 100]].forEach(([n, p], i) => { pon(n, 48 + i * 75, 58); letrero("+" + p, 48 + i * 75, 61, 2, VERDE); });
    ["neumatico0", "perro1", "gato1", "paloma1"].forEach((n, i) => pon(n, 40 + i * 78, i === 3 ? 139 : 128));
    letrero("ABAJO SALTA - AL MEDIO AGACHATE - ARRIBA SIGUE", W / 2, 133, 1, CREMA); letrero("AGACHADO NO JUNTAS BASURA", W / 2, 143, 1, "#ff8a7a");
  } else [["iman", "IMAN", "ATRAE LA BASURA"], ["grito", "GRITO", "ESPANTA ANIMALES"], ["propulsor", "PROPULSOR", "VUELA SIN DAÑO"], ["muerto", "MUERTO", "NO TE ATACAN"], ["escudo", "ESCUDO", "AGUANTA UN GOLPE"], ["cola", "COLA", tactil ? "IZQUIERDA SUELTA" : "ABAJO TE SUELTA"]].forEach(([n, t, d], i) => {
    const a = i % 2 * 158, b = 28 + (i >> 1) * 41; x.drawImage(I[n], Math.round(a + 30 - I[n].width / 2), Math.round(b + 18 - I[n].height / 2)); letrero(t, a + 107, b + 4, 2, i % 2 ? "#ff8a7a" : LILA); letrero(d, a + 107, b + 23, 1, CREMA);
  });
  if (pagina === 2) letrero(tactil ? "GUARDA 2 - TOCA SU CASILLA PARA USARLOS" : "GUARDA 2 - TECLAS 1 Y 2 PARA USARLOS", W / 2, 147, 1, VERDE);
  flecha(76, 160, "izq", VERDE); flecha(238, 160, "der", VERDE); letrero("VOLVER", W / 2, 159, 2, CREMA);
  for (let i = 0; i < HOJAS; i++) caja(i === pagina ? VERDE : "#6a5478", 149 + i * 9, 176, 4, 2);
  zona(56, 150, 50, 30, () => pasaHoja(-1)); zona(214, 150, 50, 30, () => pasaHoja(1)); zona(110, 150, 100, 30, irMenu);
}
const COLOR = ["#ffd83c", "#ff9c4a", "#ff6a60", LILA, "#b48cff", "#7ab0ff", TURQ, VERDE, CREMA, "#c8b8c8"];
function puntajes() {
  paisaje("noche", 200); velo(.72); letrero("MEJORES PUNTAJES", W / 2, 8, 2, "#ffd83c");
  letrero("RUTA " + mira, W / 2, 32, 2, CREMA); flecha(72, 33, "izq", VERDE); flecha(242, 33, "der", VERDE);
  zona(50, 26, 60, 26, () => accion("izq")); zona(210, 26, 60, 26, () => accion("der"));
  for (let i = 0; i < LISTA; i++) { const f = filas(mira)[i], a = i < 5 ? 84 : 238, b = 58 + i % 5 * 18; if (i !== nuevoPuesto || parpadea()) letrero(String(i + 1).padStart(2, " ") + " " + (f ? f.n + " " + String(f.p).padStart(5, "0") : "--- -----"), a, b, 2, f ? COLOR[i] : "#6a5478"); }
  fila(botones(), 148, 116);
}
function iniciales() {
  paisaje("noche", 200); velo(.72); const i = puesto(rutaDe(largo), g.puntos);
  letrero(i ? "PUESTO " + (i + 1) : "NUEVO RECORD", W / 2, 10, 3, "#ffd83c"); letrero(g.puntos + " PUNTOS", W / 2, 40, 2, CREMA);
  letras.forEach((c, k) => {
    const a = 100 + k * 60, si = k === cursor; if (si) { flecha(a - 5, 62, "arriba", VERDE); flecha(a - 5, 122, "abajo", VERDE); }
    if (!si || parpadea()) letrero(c, a, 78, 5, si ? CREMA : LILA); caja(si ? VERDE : "#6a5478", a - 14, 116, 28, 2);
    zona(a - 28, 54, 56, 28, () => { cursor = k; letra(-1); }); zona(a - 28, 82, 56, 24, () => { cursor = k; }); zona(a - 28, 106, 56, 32, () => { cursor = k; letra(1); });
  });
  marco(115, 143, 90, 27); letrero("OK", W / 2, 150, 2, CREMA); zona(110, 140, 100, 34, () => { cursor = 2; confirma(); });
}
function final() {
  paisaje("noche", 0); recicladora(META); sombra(RX, 44, 0); quieto(); velo();
  velo(.6); letrero("BASURERO LIMPIO", W / 2, 14, 3, TURQ); letrero(g.puntos, W / 2, 46, 5, CREMA); letrero("PUNTOS", W / 2, 86, 1, CREMA); letrero(guardado(), W / 2, 104, 1, LILA);
  fila(botones(), 126, 126);
}
function carteles() {
  if (g.fin) { velo(); const c = ALTO ? 114 : W / 2 - CORRE / 2; letrero("FIN", c, 40, 7, "#ff5a5a"); letrero(g.puntos, c, 102, 4, "#fff4c4"); if (modo === "juega") letrero(mejor(), W / 2, 142, 2, "#de76ec"); return; }
  if (g.nivel < 0) return;
  const n = NIVELES[g.nivel], otro = NIVELES[g.nivel + 1], sale = modo === "demo" && !TV && parpadea();
  if (TV) { const c = ALTO ? 108 : 146; if (g.t < 130) letrero(n.nombre, c, ALTO ? 60 : 42, 3, "#fff4c4"); return; }
  if (g.etapa !== "corre") {                       // en la meta los textos van sobre la tierra, sin tapar la maquina
    letrero(g.listo ? "NIVEL " + (g.nivel + 1) + " COMPLETO" : "RECICLANDO", 204, 155, 2, g.listo ? "#3fd9b8" : "#fff4c4");
    const extra = g.listo && otro && g.vidas < 3 ? " +1 VIDA" : "", va = g.listo && modo === "juega" ? "  START - " + (otro ? otro.nombre : "FINAL") : "";
    if (g.listo && !TV) {
      const b = g.bono; marco(70, 26, 180, 60); [["BASURA", b.pieza], ["VIDAS", b.vida], ["SIN GOLPES", b.limpio]].forEach(([n, p], i) => { if (espera > i * 14) { letrero(n, 118, 35 + i * 15, 1, "#fff4c4"); letrero("+" + p, 206, 35 + i * 15, 1, p ? "#96ff8c" : "#6a5478"); } });
    }
    letrero(g.entregadas + (g.entregadas === 1 ? " PIEZA" : " PIEZAS") + extra + (parpadea() ? va : va.replace(/./g, " ")), 204, 171, 1, "#fff4c4"); return;
  }
  if (vuelve) { letrero(Math.ceil(vuelve / 30), W / 2, 56, 7, "#fff4c4"); return; }
  if (g.pide) {                                    // practica: el juego espera la jugada correcta
    const alto = g.pide === "salto";
    if (tactil) { x.globalAlpha = .16 + .1 * Math.sin(reloj / 8); caja("#96ff8c", alto ? W / 2 : 0, 0, W / 2, H); x.globalAlpha = 1; }
    letrero(alto ? "SALTA" : "AGACHATE", W / 2 + 20, 40, 4, "#96ff8c"); letrero(tactil ? (alto ? "TOCA A LA DERECHA" : "MANTEN APRETADO A LA IZQUIERDA") : alto ? "APRIETA ESPACIO" : "MANTEN APRETADA LA FLECHA ABAJO", W / 2 + (tactil && alto ? 78 : 20), 76, 1, "#fff4c4"); return;
  }
  if (g.casillas.some(t => t) && modo === "juega" && g.t >= 130 && !(g.jefe && g.jefe.t < 110) && !lee("tarrito_poderes", false)) letrero(tactil ? "TOCA LA CASILLA PARA USAR EL PODER" : "TECLAS 1 Y 2 PARA USAR LOS PODERES", W / 2, 84, 1, "#ffd83c");
  if (g.guia >= 0 && g.t >= 130) letrero("PRACTICA", W / 2, 84, 1, "#96ff8c");
  if (g.jefe && !g.jefe.fuera && (g.jefe.t < 110 || g.jefe.sale) && parpadea()) letrero(g.jefe.sale ? "HUYE" : "CUIDADO", W / 2, 42, 4, g.jefe.sale ? "#96ff8c" : "#ff5a5a");
  if (g.t < 130) { letrero("NIVEL " + (g.nivel + 1), W / 2 + 30, 42, 4, "#fff4c4"); letrero(n.nombre + " - " + g.meta / Reglas.METRO + " M", W / 2 + 30, 78, 2, "#96ff8c"); }
  if (sale) letrero("START", W / 2, 162, 2, "#fff4c4");
}
const escena = () => { pintar(g); };
// codigos: como en las consolas sin memoria; se escribe con el teclado o tocando las letras
function codigos() {
  paisaje("noche", 200); velo(.8); letrero("CODIGOS", W / 2, 6, 2, TURQ);
  for (let i = 0; i < 6; i++) { const a = 85 + i * 30, c = clave[i]; if (c) letrero(c, a, 28, 3, aviso === "malo" ? "#ff5a5a" : aviso ? VERDE : CREMA); caja(i === clave.length ? (parpadea() ? VERDE : "#160c1c") : "#6a5478", a - 10, 52, 20, 2); }
  if (aviso === "malo") letrero("CODIGO INCORRECTO", W / 2, 60, 1, "#ff8a7a"); else if (aviso) letrero("DESBLOQUEASTE A " + aviso.nombre + (aviso.listo ? "" : " - LLEGA PRONTO"), W / 2, 60, 1, VERDE);
  else letrero("DICEN QUE HAY QUE TERMINAR UNA RUTA SIN UN GOLPE", W / 2, 60, 1, "#b894b8");
  [...SIGNOS].forEach((c, i) => { const a = 16 + i % 13 * 24, b = 72 + Math.floor(i / 13) * 22; caja("#160c1c", a - 10, b, 21, 20); caja("#3a2448", a - 9, b + 1, 19, 18); letrero(c, a + 1, b + 3, 2, CREMA); zona(a - 12, b - 1, 24, 22, () => escribe(c)); });
  marco(38, 144, 110, 28); letrero("BORRAR", 93, 151, 2, "#d0b0d0"); zona(34, 141, 118, 36, () => { clave = clave.slice(0, -1); aviso = null; });
  marco(172, 144, 110, 28); letrero("VOLVER", 227, 151, 2, CREMA); zona(168, 141, 118, 36, irMenu);
}
function secreto() {
  paisaje("noche", 0); velo(.75); letrero("RUTA PERFECTA", W / 2, 10, 3, "#ffd83c"); letrero("TERMINASTE SIN UN SOLO GOLPE", W / 2, 38, 1, CREMA);
  marco(70, 52, 180, 46); [...codigo(premio)].forEach((c, i) => letrero(c, 90 + i * 28, 61, 4, VERDE));
  letrero("DESBLOQUEASTE A " + premio.nombre, W / 2, 106, 1, LILA); letrero(premio.listo ? "ANOTA EL CODIGO - SIRVE EN CUALQUIER EQUIPO" : "ANOTA EL CODIGO - EL PERSONAJE LLEGA PRONTO", W / 2, 120, 1, CREMA);
  marco(100, 138, 120, 28); caja("#8c2a9c", 104, 142, 112, 20); letrero("SEGUIR", W / 2, 145, 2, CREMA); const listo = reloj > 40; zona(90, 132, 140, 40, () => { if (listo) { modo = "final"; reloj = 0; } });
}
const VISTAS = { codigos, premio: secreto, pausa: enPausa, fin: perdiste, menu, instrucciones, opciones, tabla: puntajes, iniciales, final };
const pantalla = () => { zonas = []; if (VISTAS[modo]) VISTAS[modo](); else {
  const m = tiembla ? Math.ceil(tiembla / 5) : 0;
  x.save(); x.translate(CORRE + (m ? (tiembla % 4 < 2 ? m : -m) : 0), (ALTO ? -8 : 0) + (m && tiembla % 3 ? 1 : 0)); pintar(g); x.restore(); if (tiembla > 13) { x.globalAlpha = .35; caja("#ff3a3a", 0, 0, W, H); x.globalAlpha = 1; }
  x.save(); x.translate(CORRE, ALTO ? -8 : 0); carteles(); x.restore(); } };
let ultimo = 0, resto = 0;
function cuadro(t) { resto = Math.min(100, resto + t - ultimo); ultimo = t; while (resto >= 1000 / 60) { avanzar(); resto -= 1000 / 60; } pantalla(); musica(); requestAnimationFrame(cuadro); }

// cada dibujo se reintenta hasta 5 veces: con mala señal no se cae el juego entero
let cargados = 0; const avance = () => { cargados++; caja("#0b070f", 0, 0, W, H); letrero("CARGANDO", W / 2, 76, 2, CREMA); caja("#3a1c4c", 100, 100, 120, 6); caja(TURQ, 100, 100, Math.round(120 * cargados / NOMBRES.length), 6); };
Promise.all(NOMBRES.map(n => new Promise((ok, mal) => { const i = I[n] = new Image(); let v = 0; i.onload = () => { avance(); ok(); }; i.onerror = () => ++v < 5 ? setTimeout(() => { i.src = "img/" + n + ".png?r=" + v; }, 300 * v) : mal(n); i.src = "img/" + n + ".png"; }))).then(() => {
  TV ? empezar("demo") : irMenu();
  if (FOTO) {                    // ?foto=semilla&quiero=condicion : cuadro fijo para revisar
    const NV = +(Q.get("nivel") ?? -1); modo = "demo"; reloj = 1;
    if (VISTAS[Q.get("quiero")]) {
      g = { puntos: 5670 }; modo = Q.get("quiero"); enRed = false; if (Q.has("propia")) largo = [250, 400, 700]; elegido = +(Q.get("sel") || 0); pagina = elegido % 3; cursor = 1; letras = [..."KAR"]; clave = Q.get("clave") || ""; premio = PERSONAJES[+(Q.get("sel") || 1)]; if (Q.has("pj")) { abiertos = ["dorado"]; personaje = Q.get("pj"); } nuevoPuesto = 3;
      tabla = { NORMAL: [["BOR", 8450], ["KAR", 7925], ["MAP", 6610], ["TLA", 5400], ["BOR", 4120], ["KAR", 3055], ["LAT", 1870]].map(([n, p]) => ({ n, p })) }; pantalla(); return;
    }
    const RR = Reglas.RX, hay = (g, t, k, d) => g.vidas === 3 && g.cosas.some(c => c.tipo === t && c.carril === k && Math.abs(c.x + c.w / 2 - RR) < d);
    const c = { perro0: g => g.y > 36 && hay(g, "perro", 0, 8), perro1: g => g.agachado && hay(g, "perro", 1, 6), perro2: g => g.suelo && hay(g, "perro", 2, 6), gato0: g => g.y > 36 && hay(g, "gato", 0, 8), gato1: g => g.agachado && hay(g, "gato", 1, 6), gato2: g => g.suelo && hay(g, "gato", 2, 6), paloma0: g => g.y > 36 && hay(g, "paloma", 0, 8), paloma1: g => g.agachado && hay(g, "paloma", 1, 6), paloma2: g => g.suelo && hay(g, "paloma", 2, 6),
      aviso: g => g.cosas.some(c => c.pose === "agazapa" && c.tipo === "gato"), traga: g => g.traga === 10 && g.suelo, mejora: g => g.cosas.some(c => c.tipo === Q.get("cual") && c.x < 130), dorada: g => g.cosas.some(c => c.tipo === "dorada" && c.x < 150) && g.cosas.some(c => c.tipo === "pescado"), rueda: g => g.y > 36 && g.cosas.some(c => c.tipo === "neumatico" && Math.abs(c.x + 10 - RR) < 8), vuela: g => g.poder === "propulsor" && g.poderT === 120, muerto: g => g.poder === "muerto" && g.poderT < 230 && g.cosas.some(c => ["perro", "gato"].includes(c.tipo) && Math.abs(c.x + c.w / 2 - RR) < 34), cola: g => g.poder === "cola" && g.poderT < 170 && g.cosas.some(c => c.clase === "basura" && c.carril === 2 && c.x < 90) && g.cosas.some(c => c.clase === "peligro"), entrega: g => g.etapa === "entrega" && g.entregadas > 12, listo: g => g.listo, jefe: g => g.jefe && g.jefe.t === +(Q.get("t") || 142), huye: g => g.jefe && g.jefe.sale && g.jefe.vx > .9, bolsa: g => g.cosas.some(c => c.tipo === "bolsa" && c.x < 110), llegando: g => g.meta - g.mundo < 90, corre: g => g.t === +(Q.get("t") || 220) }[Q.get("quiero")];
    let n = 0; do { g = Reglas.nuevo(+FOTO + n, NV); vuelos = []; piloto = Reglas.piloto(0); while (!g.fin && g.t < 20000 && !c(g)) { Reglas.paso(g, piloto(g)); efectos(g); } } while (!c(g) && ++n < 300);
    pantalla(); return;
  }
  requestAnimationFrame(t => { ultimo = t; cuadro(t); });
}).catch(n => { document.body.textContent = "No se pudo cargar img/" + n + ".png"; document.body.style.color = "#fff"; });
