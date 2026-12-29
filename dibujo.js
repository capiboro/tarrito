// Dibujo, teclado y sonido del microjuego. index.html?tv=1 = juega solo, sin sonido ni instrucciones.
const { MEJORAS, NIVELES, TIROS, VILLANOS, DERROTAS, HUIDA, VIAJE, LANZA, LLENA, COLA } = Reglas, K = 1.4;
// dos medidas: el juego se ve en 480x270 (camara lejos) y los menus en 320x180 (letra grande); en pantalla ocupan lo mismo
let W = 320, H = 180, PISO = 158, RX = 62;
const py = v => v * K - (Reglas.PISO * K - PISO);     // de unidades de juego a pixeles (x: solo por K)
const Q = new URLSearchParams(location.search), TV = Q.has("tv") || !!window.MODO_TV, ALTO = Q.get("tv") === "alto", CORRE = !TV ? 0 : ALTO ? 12 : 51, FOTO = Q.get("foto");
const lienzo = document.getElementById("c"), pincel = lienzo.getContext("2d"); let x = pincel;
const grande = si => { [W, H, PISO, RX] = si ? [480, 270, 236, Math.round(Reglas.RX * K)] : [320, 180, 158, 62]; };
function medida() { grande(!VISTAS[modo] || modo === "album"); if (lienzo.width !== W) { lienzo.width = W; lienzo.height = H; } }
const NOMBRES = ["robot_espia", "robot_cerrado", "vida12", "vida14", "platano", "lata", "pescado", "dorada", "iman", "escudo", "grito", "muerto", "flor", "robot", "robot_cuerpo", "robot_tapa", "casa", "titulo", ...["raton", "mosca", "bolsa", "esmog"].flatMap(v => ["villano_" + v + 1, "villano_" + v + 3, "vivo_" + v, "camion_" + v, "cam_" + v + "_r", "huye_" + v, "cuarto_" + v]), "rata_mov", "resorte_mov", "nube_mov", "bolsita_mov", "bolsa_mov", "perro_mov", "paloma_mov", ...["tarrito", "mapache", "tlacuache"].flatMap(p => [p + "_mov", p + "_gesto", p + "_tira"]), "acecho_mov", "avion1", "avion2", "papel1", "papel2", "papel3", "panal1", "panal2", "monton", "gigante", "columna", "humo", ...["iman", "grito", "muerto"].map(n => "mini_" + n), "giro", "robot_feliz3", ...["mapache", "tlacuache"].flatMap(p => ["quieto", "muerto", "feliz"].map(n => p + "_" + n)), "reciclaje", ...["dia", "tarde", "noche"].flatMap(h => ["cielo", "ciudad", "cerros", "suelo", "cielog", "tierra"].map(c => "fondo_" + c + "_" + h)), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => "neumatico" + i),
  "boro_hurga", "boro_taller", "karyu_sillon", "tarrito_canon", "perro1", "vuela1", ...[1, 2, 3, 4, 5, 6, 7].map(i => "calico" + i), "corre3_cuerpo", "corre3_tapa"];
/* imagenes ["robot_espia","robot_cerrado","vida12","vida14","platano","lata","pescado","dorada","iman","escudo","grito","muerto","flor","robot","robot_cuerpo","robot_tapa","casa","titulo","villano_raton1","villano_raton3","vivo_raton","camion_raton","cam_raton_r","huye_raton","cuarto_raton","villano_mosca1","villano_mosca3","vivo_mosca","camion_mosca","cam_mosca_r","huye_mosca","cuarto_mosca","villano_bolsa1","villano_bolsa3","vivo_bolsa","camion_bolsa","cam_bolsa_r","huye_bolsa","cuarto_bolsa","villano_esmog1","villano_esmog3","vivo_esmog","camion_esmog","cam_esmog_r","huye_esmog","cuarto_esmog","rata_mov","resorte_mov","nube_mov","bolsita_mov","bolsa_mov","perro_mov","paloma_mov","tarrito_mov","tarrito_gesto","tarrito_tira","mapache_mov","mapache_gesto","mapache_tira","tlacuache_mov","tlacuache_gesto","tlacuache_tira","acecho_mov","avion1","avion2","papel1","papel2","papel3","panal1","panal2","monton","gigante","columna","humo","mini_iman","mini_grito","mini_muerto","giro","robot_feliz3","mapache_quieto","mapache_muerto","mapache_feliz","tlacuache_quieto","tlacuache_muerto","tlacuache_feliz","reciclaje","fondo_cielo_dia","fondo_ciudad_dia","fondo_cerros_dia","fondo_suelo_dia","fondo_cielog_dia","fondo_tierra_dia","fondo_cielo_tarde","fondo_ciudad_tarde","fondo_cerros_tarde","fondo_suelo_tarde","fondo_cielog_tarde","fondo_tierra_tarde","fondo_cielo_noche","fondo_ciudad_noche","fondo_cerros_noche","fondo_suelo_noche","fondo_cielog_noche","fondo_tierra_noche","neumatico0","neumatico1","neumatico2","neumatico3","neumatico4","neumatico5","neumatico6","neumatico7","boro_hurga","boro_taller","karyu_sillon","tarrito_canon","perro1","vuela1","calico1","calico2","calico3","calico4","calico5","calico6","calico7","corre3_cuerpo","corre3_tapa"] */
const EDICION = "12";                               // sube en cada publicacion, igual que version.txt y los ?v= de index.html
const I = {};
// hojas de cuadros, 8 por fila: [ancho, alto de cada cuadro, columna que va al centro o, en los villanos, donde se dibuja en el camion (x, y) y el medio del cuerpo]
const TIRAS = { perro_mov: [75, 58], paloma_mov: [51, 55], rata_mov: [35, 33], resorte_mov: [34, 40], nube_mov: [38, 29, 17], bolsita_mov: [28, 21, 14], bolsa_mov: [41, 41], vivo_bolsa: [117, 86, 22, 15, 89], vivo_esmog: [107, 86, 26, 13, 88], tarrito_mov: [130, 100], mapache_mov: [130, 100], tlacuache_mov: [130, 100], vivo_mosca: [120, 94, 18, 5, 87], vivo_raton: [109, 86, 22, 13, 85], acecho_mov: [62, 53], huye_raton: [100, 126], huye_mosca: [110, 132], huye_bolsa: [112, 116], huye_esmog: [96, 102] };
for (const p of ["tarrito", "mapache", "tlacuache"]) TIRAS[p + "_gesto"] = TIRAS[p + "_tira"] = [130, 100];
function saca(n, i, a, b, img = I[n]) { const [w, h] = TIRAS[n]; x.drawImage(img, i % 8 * w, (i >> 3) * h, w, h, Math.round(a), Math.round(b), w, h); }
const caja = (c, a, b, w, h, k) => { (k || x).fillStyle = c; (k || x).fillRect(Math.round(a), Math.round(b), w, h); };
// tv=1: 16:9 corrido a la derecha, porque el marco tapa el borde izquierdo. tv=alto: solo 202 px de ancho, para una pantalla casi cuadrada
function escala() {
  if (ALTO) { Object.assign(lienzo.style, { width: innerWidth * 320 / 202 + "px", height: innerHeight + "px", margin: 0, inset: "0 auto auto 0" }); return; }
  const e = Math.min(innerWidth / 480, innerHeight / 270), n = TV || e < 3 ? e : Math.floor(e); lienzo.style.width = 480 * n + "px"; lienzo.style.height = 270 * n + "px"; }
addEventListener("resize", escala); escala();

// ---------- letras de 3x5
const LETRAS = Object.fromEntries("0:75557|1:26227|2:71747|3:71317|4:55711|5:74717|6:74757|7:71222|8:75757|9:75717|+:02720|A:75755|B:65656|C:74447|D:65556|E:74647|F:74644|G:74557|I:72227|J:11157|L:44447|M:57755|N:65555|O:75557|P:75744|Q:75573|R:75765|S:74717|T:72222|U:55557|V:55552|X:55255|Y:55722|Z:71247|-:00700|.:00002|!:22202".split("|").map(s => [s[0], s.slice(2)]));
function texto(s, a, b, e, c, centro) {
  s = String(s); if (centro) a -= (s.length * 4 - 1) * e / 2; a = Math.round(a); b = Math.round(b);
  for (const borde of [1, 0]) [...s].forEach((ch, i) => { const g = LETRAS[ch]; if (!g) return; for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) if (+g[f] & (4 >> k)) caja(borde ? "#160c1c" : c, a + (i * 4 + k) * e - borde, b + f * e - borde, e + 2 * borde, e + 2 * borde); });
}

// ---------- letras de 5x7 para titulos y avisos (cada signo es una fila: codigo - 48)
const GRANDES = Object.fromEntries("W:AAAEEKA|Ñ:>0AIECA|A:>AAOAAA|B:NAANAAN|C:?@@@@@?|D:NAAAAAN|E:O@@N@@O|F:O@@N@@@|G:?@@CAA?|H:AAAOAAA|I:O44444O|J:72222B<|K:ABDHDBA|L:@@@@@@O|M:AKEEAAA|N:AIIECCA|O:>AAAAA>|P:NAAN@@@|Q:>AAAEB=|R:NAANDBA|S:?@@>11N|T:O444444|U:AAAAAA>|V:AAAAA:4|X:AA:4:AA|Y:AA:4444|Z:O1248@O|0:>ACEIA>|1:4<4444>|2:>A168@O|3:N11>11N|4:26:BO22|5:O@N11A>|6:>@@NAA>|7:O124888|8:>AA>AA>|9:>AA?11>|-:000O000|+:044O440|!:4444404|.:0000044|?:>A16404|,:0000448|/:11248@@|::0440440".split("|").map(s => [s[0], [...s.slice(2)].map(q => q.charCodeAt(0) - 48)]));
function letrero(s, a, b, e, c, sombra) {           // centrado en a; con sombra para los titulos
  s = String(s); a = Math.round(a - (s.length * 6 - 1) * e / 2);
  const pasa = (col, m, d) => [...s].forEach((ch, i) => GRANDES[ch]?.forEach((g, f) => { for (let k = 0; k < 5; k++) if (g & (16 >> k)) caja(col, a + (i * 6 + k) * e - m, b + f * e - m + d, e + 2 * m, e + 2 * m); }));
  if (sombra) { pasa("#160c1c", 2, 2); pasa("#160c1c", 2, 0); pasa(sombra, 0, 2); } else pasa("#160c1c", 1, 0);
  pasa(c, 0, 0);
}

// ---------- fondo por capas, cada una se repite al avanzar
function mover(c, d, y) { for (let o = -Math.floor(d % c.width) - (CORRE ? c.width : 0); o < W; o += c.width) x.drawImage(c, o, y); }

// ---------- robot: carrera de 6 cuadros (zancada, apoyo, impulso y los contrarios). La tapa es otro dibujo, pero nunca se separa del cuerpo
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
const respira = (s, a, b, c) => { const u = Math.floor(reloj / 28) % 2; a = Math.round(a); b = Math.round(b); if (!u) return x.drawImage(s, a, b); x.drawImage(s, 0, c, s.width, s.height - c, a, b + c, s.width, s.height - c); x.drawImage(s, 0, 0, s.width, c, a, b + 1, s.width, c); };
// de pie: en el menu y al entregar la basura
function quieto(g, abre) {
  const gana = g ? g.listo : modo === "final", brinco = gana ? Math.round(Math.abs(Math.sin(reloj / 9)) * 9) : abre ? Math.floor(reloj / 7) % 2 * 2 : 0;
  const e = G();
  if ((gana || abre) && e.fiesta && !TV) {         // baila mientras recicla y salta al terminar
    const q = reloj % 34, h = gana && q < 28 ? Math.max(0, Math.round(52 * (q / 28) * (1 - q / 28))) : 0;
    dibuja("_gesto", !gana ? e.fiesta + Math.floor(reloj / 3.6) % 10 : q >= 28 || q < 2 ? e.fiesta : e.aire + (q < 9 ? 0 : q < 19 ? 1 : 2), PISO + 3 - h); if (g) anillo(g, PISO - 31 - h, 36, 40); return;
  }
  if (animal()) { if (abre || gana) pose("feliz", PISO + 3 - brinco); else { const s = I[personaje + "_quieto"]; respira(s, RX - 72, PISO + 3 - s.height, 46); } if (g) anillo(g, PISO - 31 - brinco, 36, 40); return; }
  const X = RX - 27, Y = PISO + 3 - I.robot.height - brinco;
  if (brinco || TV) { x.drawImage(R.robot_cuerpo, X, Y); x.drawImage(R.robot_tapa, X, Y); } else { respira(R.robot_cuerpo, X, Y, 44); respira(R.robot_tapa, X, Y, 44); } if (g) anillo(g, PISO - 31 - brinco, 33, 38);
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
const META = () => RX + 42, EMBUDO = [48, 22];               // donde queda el punto de reciclaje al llegar; boca del embudo dentro del dibujo
const metaX = g => META() + (g.meta - g.mundo) * K;
let polvo = [], pisaba = true, caida = 0, desde = 0, bajando = 0, sale = 0, perdido = 0;     // bajando: pasos agachado; sale: lo que falta para pararse; perdido: pasos desde que se quedo sin vidas; caida: pasos que faltan para terminar de amortiguar; desde: donde retomo la carrera
function efectos(g) {
  if (g.suelo && !pisaba && g.etapa === "corre") for (let i = 0; i < 10; i++) { const d = i % 2 ? 1 : -1, n = i >> 1; polvo.push({ x: RX + d * (8 + n * 3), y: PISO + 2 - n % 2 * 2, vx: d * (1.7 + n * .5), vy: -.5 - n * .24, r: 14 - n * 1.5, t: 0 }); }
  if (g.suelo && !pisaba && g.etapa === "corre") { SONIDO.cae(); caida = 7; } if (!g.suelo) caida = 0; else if (caida && !--caida) desde = g.mundo; gestos(g);
  if (g.agachado) { bajando++; sale = 0; } else { if (bajando) sale = 8; else if (sale) sale--; bajando = 0; } if (!g.suelo) sale = 0;
  for (const c of g.cosas) if (c.sale && !nacidos.has(c)) nacidos.set(c, g.t);
  pisaba = g.suelo; for (const p of polvo) { p.t++; p.x += p.vx - g.vel * .35; p.y += p.vy; p.vx *= .91; p.vy *= .93; } polvo = polvo.filter(p => p.t < 28);
  for (const e of g.eventos) if (e === "entrega") { vuelos.push({ s: I[g.vuelan], t: 0 }); cubos.push({ k: COLOR_CUBO[g.vuelan], t: -44 }); }
  for (const v of vuelos) v.t++; vuelos = vuelos.filter(v => v.t < 30);
}
function volando() {
  const x1 = META() + EMBUDO[0], y1 = PISO - 4 - I.reciclaje.height + EMBUDO[1];
  for (const { s, t } of vuelos) { const u = t / 30, a = RX + (x1 - RX) * u, b = PISO - 68 + (y1 - PISO + 68) * u - Math.sin(u * Math.PI) * 34; x.drawImage(s, Math.round(a - s.width / 2), Math.round(b - s.height / 2)); }
}
// lanzar el paquete: lo levanta sobre la cabeza y lo suelta con el brazo estirado
// 12 cuadros de carrera, 5 de salto segun la velocidad y 3 de caida
const enMarcha = g => g.suelo ? caida ? 17 + Math.min(2, (7 - caida) >> 1) : Math.floor((((g.mundo - desde) / 66 + .06) % 1 + 1) % 1 * 12) : 12 + (g.vy > 3 ? 0 : g.vy > 1.2 ? 1 : g.vy > -1.2 ? 2 : g.vy > -3 ? 3 : 4);
// gestos de cada uno, por cuadro de su hoja: 8 de golpe; entra: agacharse; baja: deslizarse; fin: sin vidas y, desde sigue, lo que repite; fiesta y aire: celebrar
const GESTOS = {
  tarrito: { entra: [8, 9, 10], baja: 11, cierra: 17, sale: [23, 24, 25], fiesta: 26, aire: 36, fin: [0, 1, 2, 39, 40, 41, 42, 43], pasos: 5 },
  mapache: { entra: [8, 9], baja: 10, sale: [9, 8], fin: [0, 1, 16, 17, 18], sigue: 19, pasos: 10 },
  tlacuache: { entra: [8, 9], baja: 10, sale: [9, 8], fiesta: 26, aire: 36, fin: [0, 1, 16, 17], sigue: 18, pasos: 5 } };
const quien = () => animal() ? personaje : "tarrito", G = () => GESTOS[quien()];
const dibuja = (hoja, n, base) => { const h = quien() + hoja; saca(h, n, RX - (animal() ? 72 : 64), base - 96, R[h]); };
// si pierde en el aire, primero termina de caer
const altura = g => g.fin ? Math.max(0, g.y - perdido * perdido * .07) : g.y;
function derrotado(g) { const e = G(), u = Math.max(0, perdido - Math.max(0, Math.sqrt(g.y / .07) - 10)), n = Math.floor(u / 5), l = e.fin.length; return n < l ? e.fin[n] : e.sigue ? e.sigue + Math.floor((u - l * 5) / e.pasos) % 8 : e.fin[l - 1]; }
const tirando = g => { const c = g.jefe && g.jefe.cubo; return !!c && c.t < 12 && !g.agachado && !duele && !g.fin && g.poder !== "muerto"; };
const PALMA = { mapache: [[45, 68], [45, 67], [45, 67], [45, 68], [45, 70], [45, 70], [45, 68], [45, 67], [45, 67], [45, 68], [45, 70], [45, 70]], tlacuache: [[50, 64], [50, 65], [55, 65], [55, 65], [50, 70], [50, 70], [50, 70], [50, 71], [55, 69], [55, 69], [50, 72], [50, 72]] };      // donde queda la mano en cada cuadro
const zancada = g => { const n = enMarcha(g); return n < 12 ? n : n < 17 ? 4 : 0; };      // piernas mientras lanza: corre, o las deja abiertas si va por el aire
function robot(g) {
  if (g.invul && !g.escudo && g.t % 8 < 3 && !g.fin && !duele) return;
  const base = PISO + 3 - Math.round(altura(g) * K);
  if (g.poder === "muerto" && !g.fin) return muerto(g, base);
  if (g.etapa !== "corre" && !g.fin) return quieto(g, g.etapa === "entrega" && g.entregadas > 0);
  if (g.agachado && !g.fin) {                      // guarda brazos y piernas; Tarrito se cierra entero cuando algo le pasa encima
    const e = G(), n = Math.floor(Math.max(0, bajando - 1) / (animal() ? 4 : 3)), cerca = e.cierra && g.cosas.some(c => c.clase === "peligro" && c.x < Reglas.RX + 30 && c.x + c.w > Reglas.RX - 14);
    dibuja("_gesto", n < e.entra.length && !cerca ? e.entra[n] : (cerca ? e.cierra : e.baja) + Math.floor(g.t / 4) % 6, base);
    for (let i = 0; i < 3; i++) { const q = (g.t * 1.3 + i * 9) % 27; caja("#c47646", RX - 22 - q, base - 3 - (q * (i + 1)) % 7, 3 - q / 13 | 0 || 1, 1); }
    return;
  }
  if (g.fin) dibuja("_gesto", derrotado(g), base);
  else if (duele) dibuja("_gesto", Math.min(7, Math.floor((40 - duele) / 5)), base);
  else if (tirando(g)) { const c = g.jefe.cubo.t; dibuja("_tira", (animal() ? c < -2 ? 0 : 12 : c < -11 ? 0 : c < 0 ? 12 : c < 8 ? 24 : 36) + zancada(g), base); }
  else if (sale) { const l = G().sale; dibuja("_gesto", l[Math.min(l.length - 1, Math.floor((8 - sale) * l.length / 8))], base); }
  else dibuja("_mov", enMarcha(g), base);
  if (g.escudo) { x.strokeStyle = g.t % 20 < 10 ? "#de76ec" : "#fff"; x.lineWidth = 1; x.beginPath(); x.ellipse(RX + .5, base - 34.5, 33, 38, 0, 0, 7); x.stroke(); }
  if (g.poder === "iman") for (let i = 0; i < 3; i++) { const r = (g.t + i * 10) % 30; x.globalAlpha = 1 - r / 30; x.strokeStyle = "#ff6a60"; x.beginPath(); x.arc(RX + 12.5, base - 42.5, (34 - r) * K, -1, 1); x.stroke(); x.globalAlpha = 1; }
  if (g.gritoT) for (let i = 0; i < 3; i++) { x.strokeStyle = "#ffe67a"; x.beginPath(); x.arc(RX + 14.5, base - 45.5, ((45 - g.gritoT) * 3 + i * 9) * K, -.8, .8); x.stroke(); }
}
const tiro = (c, ciclo) => ({ avion: "avion" + ciclo(2, 6), papel: "papel" + (c.alza < 2.5 ? 2 : c.alza < 9 ? 3 : 1), panal: "panal" + (c.pose === "suelo" ? 2 : 1)})[c.tipo] || c.tipo;
// los que se mueven con hojas de cuadros: [hoja, cuadro]
function enTira(c) {
  const f = Math.floor(c.fase / .12), va = (n, v) => Math.floor(f / v) % n, a = c.aire || 0;
  if (c.tipo === "perro") return c.pose === "agazapa" ? ["acecho_mov", Math.min(5, Math.floor(c.agaz * 6 / 14))] : ["perro_mov", c.pose !== "salta" ? va(8, 3) : a < 9 ? 7 : a > 48 ? 2 : a < 28 ? 0 : 1];
  if (c.tipo === "resorte") return ["resorte_mov", c.pose === "salta" ? a < 4 ? 1 : a < 14 ? 4 : a < 42 ? 3 : 2 : c.pose === "cae" ? 1 : 0];
  return { rata: ["rata_mov", va(4, 3)], nube: ["nube_mov", va(8, 5)], bolsita: ["bolsita_mov", va(6, 4)], bolsa: ["bolsa_mov", va(12, 4)], paloma: ["paloma_mov", va(8, 3)] }[c.tipo];
}
// lo que lanza un villano se dibuja saliendo justo de la boca de su canon y en 24 pasos toma su recorrido; es solo dibujo, lejos del jugador
const nacidos = new WeakMap();
function cosa(c, g) {
  const f = Math.floor(c.fase / .12), ciclo = (n, v) => 1 + Math.floor(f / v) % n;
  const n = c.tipo === "neumatico" ? "neumatico" + Math.floor(c.fase / .12 / 5) % 8
    : TIROS[c.tipo] ? tiro(c, ciclo)
    : c.tipo === "gato" ? "calico" + ({ agazapa: 5, salta: c.aire > 50 ? 7 : 6 }[c.pose] || ciclo(4, c.huye ? 3 : 8)) : c.tipo, m = enTira(c), s = m ? { width: TIRAS[m[0]][0], height: TIRAS[m[0]][1] } : I[n], medio = m && TIRAS[m[0]][2] || s.width / 2;
  let a = Math.round(c.x * K), b;
  if (TIROS[c.tipo]) {                             // lo que lanzan los villanos: lo del suelo se apoya, lo que vuela va centrado en lo que golpea
    const t = TIROS[c.tipo], piso = ["rata", "resorte", "papel", "monton"].includes(c.tipo) || c.pose === "suelo" || (c.tipo === "gigante" && !c.carril);
    a = Math.round((c.x + c.w / 2) * K - medio); b = Math.round(piso ? PISO + 2 - s.height - c.alza * K : PISO - (c.alza + (t.lo + t.hi) / 2) * K - s.height / 2);
    if (c.pose === "agazapa" && f % 4 < 2) a++; if (c.tipo === "gigante" && f % 14 < 7) b--;
  } else if (c.clase === "peligro" && c.tipo !== "neumatico") {
    a = Math.round((c.x + c.w / 2) * K - s.width / 2);
    b = c.tipo === "bolsa" ? Math.round(PISO - c.alza * K - 36) : c.tipo === "paloma" ? Math.round(PISO - c.alza * K - 43) : PISO + 2 - s.height - Math.round((c.alza || 0) * K);
    if (c.pose === "agazapa" && f % 4 < 2) a++;               // tiembla antes de saltar: es el aviso
  } else if (c.tipo === "neumatico") b = PISO + 2 - s.height;
  else {
    const flota = c.carril > 0; a = Math.round((c.x + c.w / 2) * K - s.width / 2);
    b = Math.round(flota ? py(c.y + c.h / 2) - s.height / 2 + Math.sin(c.fase) * 3 : py(c.y + c.h) - s.height + 2);
    if (c.tipo === "dorada") for (const [q, u, d] of [[-4, 5, 0], [s.width + 2, 1, 14], [s.width, 24, 27]]) { const z = (f + d) % 40; if (z < 16) { const m = z < 4 || z > 11 ? 1 : 2; caja("#fff6b0", a + q - m, b + u, 2 * m + 1, 1); caja("#fff6b0", a + q, b + u - m, 1, 2 * m + 1); } }   // destellos
  }
  if (c.sale && !c.huye && nacidos.has(c)) { const u = 1 - Math.min(1, (g.t - nacidos.get(c)) / 24); b = Math.round(b + (PISO - ALTURA[c.carril] - b - s.height / 2) * u * u); }
  const pinta = (a, b) => m ? saca(...m, a, b) : x.drawImage(s, a, b);
  if (c.huye) { x.save(); x.translate(a + s.width, b); x.scale(-1, 1); pinta(0, 0); x.restore(); } else pinta(a, b);
}
// camion de los villanos: un canon por carril; la luz del que dispara pasa a rojo y la palanca acompana
const ALTURA = [14, 58, 98];
const CAMIONES = {                                  // baja: cuanto mas adelante del camino va, para que cada canon quede en su carril; ruedas; humo; luces
  raton: { baja: 21, ruedas: [64, 120, 175], humo: [[141, 0], [161, 0]], luces: [94, 52, 11] }, mosca: { baja: 16, ruedas: [62, 116, 170], humo: [[184, 14]], luces: [97, 55, 13] },
  bolsa: { baja: 19, ruedas: [67, 117, 165], humo: [], luces: [90, 50, 9] }, esmog: { baja: 21, ruedas: [65, 121, 176], humo: [[140, 1], [158, 1], [175, 1]], luces: [97, 54, 11] } };
// cubo de basura compactada, de 19x19: se arma una vez
let cubo_ = null;
function cubo(a, b, e = 1) {
  if (!cubo_) {
    cubo_ = Object.assign(document.createElement("canvas"), { width: 21, height: 21 }); const k = cubo_.getContext("2d"), p = (c, a, b, w, h) => caja(c, a, b, w, h, k); k.imageSmoothingEnabled = false;
    p("#160c1c", 1, 0, 19, 21); p("#160c1c", 0, 1, 21, 19); p("#6a4a3a", 1, 1, 19, 19); k.save(); k.beginPath(); k.rect(1, 1, 19, 19); k.clip();      // la misma basura del juego, apretada
    for (const [n, a, b, g] of [["pescado", 9, 3, .5], ["platano", 1, -3, .2], ["lata", 12, 6, -.5], ["platano", 8, 12, 2.6], ["lata", -3, 9, 1.2], ["pescado", -4, 15, -.2]]) { const q = I[n]; k.save(); k.translate(a + 5, b + 5); k.rotate(g); k.drawImage(q, Math.round(-q.width / 2), Math.round(-q.height / 2)); k.restore(); }
    k.restore(); k.globalAlpha = .45; p("#fff", 1, 1, 19, 2); p("#fff", 1, 1, 2, 19); p("#160c1c", 2, 18, 18, 2); p("#160c1c", 18, 2, 2, 18); k.globalAlpha = 1; p("#160c1c", 9, 0, 4, 21); p("#de76ec", 10, 1, 2, 19);
  } const l = Math.round(21 * e); x.drawImage(cubo_, Math.round(a - l / 2), Math.round(b - l / 2), l, l);
}
// globo con lo que dice un villano, letra por letra; p: donde apunta
function dice_(t, n, medio, y, p) {
  const w = t.length * 6 + 15, c = Math.round(Math.max(8, Math.min(W - w - 8 - (TV ? CORRE : 0), medio - w / 2)));
  caja("#160c1c", c, y, w, 21); caja("#fff4c4", c + 2, y + 2, w - 4, 17); for (let i = 0; i < 9; i++) { caja("#160c1c", p - 6 + i, y + 19 + i, 14 - i, 1); caja("#fff4c4", p - 4 + i, y + 18 + i, Math.max(1, 10 - i), 1); }
  [...t.slice(0, n)].forEach((ch, i) => GRANDES[ch]?.forEach((q, f) => { for (let k = 0; k < 5; k++) if (q & (16 >> k)) caja("#3a1030", c + 8 + i * 6 + k, y + 7 + f, 1, 1); }));
}
const humea = (a, b, t, n, c = "#8a8494") => { for (let i = 0; i < n; i++) { const u = (t + i * 11) % 44, r = Math.round(7 + u / 3); x.globalAlpha = Math.min(1, 1.5 * (1 - u / 44)); const p = Math.round(a + Math.sin(i * 5) * 14 + u * .3), q = Math.round(b - u * .9), h = Math.round(r / 4); caja("#4a4454", p + h - 1, q - 1, r - 2 * h + 2, r + 2); caja("#4a4454", p - 1, q + h - 1, r + 2, r - 2 * h + 2); caja(c, p + h, q, r - 2 * h, r); caja(c, p, q + h, r, r - 2 * h); caja("#d8d4e0", p + h, q + 1, Math.max(1, r - 3 * h), 2); } x.globalAlpha = 1; };
// la nave sale del camion, se queda flotando mientras el villano habla y se pierde arriba a la derecha
const PARADA = g => (Reglas.JX - g.corre) * K - 32;
const NAVES = { raton: [3, 5, 117], mosca: [0, 0, 132], bolsa: [18, 2, 112], esmog: [3, 4, 96] };      // margen dentro del cuadro y alto de la nave
const CUARTOS = { raton: [82, 67], mosca: [79, 54], bolsa: [114, 64], esmog: [79, 47] };      // trozo del camion que queda vacio cuando el villano se va en su nave
function nave(g) {
  const j = g.jefe; if (!j || !j.gana || j.fin < HUIDA.sube) return; const [ox, oy, h] = NAVES[g.villano], q = j.fin - HUIDA.sube, u = Math.min(1, q / 32), e = 1 - (1 - u) ** 3, v = Math.max(0, j.fin - HUIDA.vuela);
  const a = PARADA(g) + (1 - e) * 60 + v * v * .055 - Math.min(v, 14) * 1.2, alto = 172 - h, b = alto + (1 - e) * 80 + Math.sin(j.fin / 11) * 4 * e - v * v * .016; saca("huye_" + g.villano, Math.floor(j.fin / (g.villano === "bolsa" ? 10 : 5)) % 8, a - ox, b - oy);
  if (j.fin >= HUIDA.habla && j.fin < HUIDA.vuela + 12) { const t = DERROTAS[g.villano][j.derrota]; dice_(t, Math.floor((j.fin - HUIDA.habla) / 2), a + 4 - t.length * 3 - 7, 46, Math.round(a - 12)); }
}
// cuanto falta para el proximo cubo, sobre la cabeza de Tarrito; y el cubo en viaje
function cargando(g) {
  const j = g.jefe; if (!j || !j.tapados || j.fase || j.sale) return; const n = LLENA, a = RX - n * 4, piso = PISO + 3 - Math.round(g.y * K), b = piso - (g.agachado ? 55 : j.cubo && j.cubo.t < 0 ? 96 : 83);
  for (let i = 0; i < n; i++) { caja("#160c1c", a + i * 8, b, 7, 7); caja(i < j.carga ? "#ffd83c" : "#6a5478", a + i * 8 + 1, b + 1, 5, 5); }
  if (!j.cubo) return; const t = j.cubo.t, dispara = !animal(), bx = RX + (dispara ? 38 : 28), by = dispara ? 40 : 36;      // Tarrito dispara con la mano izquierda hecha canon; los demas lanzan
  if (dispara && tirando(g)) {
    if (t < -2) for (let i = 0; i < 5; i++) { const r = 16 - (t + 32 + i * 3) % 16, w = i * 1.26 + t * .1; caja(i % 2 ? "#ffd83c" : "#fff6b0", bx + 2 + Math.cos(w) * r, piso - 35 + Math.sin(w) * r, 2, 2); }      // junta fuerza
    else if (t < 5) { const r = 9 - Math.abs(t - 1); caja("#ff9a2c", bx - 3, piso - 42 - r, 7, 2 * r); caja("#ff9a2c", bx - 1, piso - 42 - 4, r + 7, 9); caja("#fff6b0", bx - 1, piso - 42 - r + 3, 4, 2 * r - 6); caja("#fff6b0", bx, piso - 42 - 2, r + 3, 5); }
  }
  if (t < 0) { if (dispara) return; const [p, q] = tirando(g) ? t < -2 ? PALMA[personaje][zancada(g)] : [98, 40] : [72, 58]; return cubo(RX - 72 + p, piso - q + (t < -12 ? (-12 - t) * 3 : 0)); }
  const u = t / VIAJE, x0 = bx, y0 = PISO - j.cubo.y * K - by, x1 = j.x * K + 2, y1 = PISO - ALTURA[j.cubo.k]; cubo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * (dispara ? 5 : 22), dispara ? Math.min(1, .4 + t * .12) : 1);
  if (dispara && t > 3) for (let i = 1; i < 4; i++) { const v = Math.max(0, u - i * .06); x.globalAlpha = .5 - i * .12; caja("#fff6b0", x0 + (x1 - x0) * v - 6, y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 5 - 3 + i, 9, 6 - i); x.globalAlpha = 1; }
}
// gestos de los villanos: 16 cuadros quietos, 12 al tirar la palanca y 12 al enojarse. Cada gesto dura 60 pasos y el enojo manda
let gesto = null, apunta = null;
function gestos(g) {
  const j = g.jefe, e = g.eventos; if (!j || j.fuera) { gesto = apunta = null; return; }
  if (gesto && ++gesto.t >= 60) { if (j.sale && gesto.k) gesto.t = 40; else gesto = null; }      // vencido sigue refunfuñando
  if (e.includes("tapa") || e.includes("averia") || j.sale && !(gesto && gesto.k)) gesto = { k: 1, t: 0 };
  else if (!(gesto && (gesto.k || gesto.t < 45)) && (j.tiro && !apunta || g.villano !== "mosca" && j.fase === "habla" && j.dice === 8)) gesto = { k: 0, t: 0 };
  apunta = j.tiro;
}
function camion(g) {
  const j = g.jefe; if (!j || j.fuera) return; const falla = j.gana ? (j.fin % 4 < 2 ? 1 : -1) : j.golpe && j.golpe % 4 < 2 ? 2 : 0;
  const v = g.villano, m = CAMIONES[v], s = I["camion_" + v], luz = I["cam_" + v + "_r"], a = Math.round(j.x * K) + falla, quieta = j.fase === "habla", b = PISO + m.baja - s.height - (j.t % (quieta ? 16 : 10) < (quieta ? 8 : 5) ? 1 : 0);
  x.globalAlpha = .55; x.fillStyle = "#160c1c"; x.beginPath(); x.ellipse(a + 124, PISO + m.baja - 1, 112, 6, 0, 0, 7); x.fill(); x.globalAlpha = 1;
  m.humo.forEach(([p, q], n) => { for (let i = 0; i < 3; i++) { const u = (j.t + i * 14 + n * 6) % 42; x.globalAlpha = .8 * (1 - u / 42); caja(v === "esmog" ? "#6a4a80" : "#6e6474", a + p + u * .5 - 4, b + q - 2 - u * .5, 7 + u / 5, 7 + u / 5); } }); x.globalAlpha = 1;
  x.drawImage(s, a, b); if (j.gana && j.fin >= HUIDA.sube) x.drawImage(I["cuarto_" + v], a + CUARTOS[v][0], b + CUARTOS[v][1]);
  const gira = j.t * (j.fase === "entra" ? .16 : -.16) * (quieta ? 0 : 1);
  for (const c of m.ruedas) { caja("#b8a4a0", a + c - 5, b + 124, 11, 11); caja("#3a3034", a + c, b + 129, 1, 1); for (let i = 0; i < 5; i++) caja("#3a3034", a + c + Math.round(Math.cos(gira + i * 1.2566) * 4), b + 129 + Math.round(Math.sin(gira + i * 1.2566) * 4), 1, 1); }
  const vivo = "vivo_" + v, [, , vx, vy, medio] = TIRAS[vivo], ex = a + medio;
  if (!j.gana || j.fin < HUIDA.sube) saca(vivo, gesto ? 16 + gesto.k * 12 + Math.floor(gesto.t / 5) : Math.floor(j.t / 5) % 16, a + vx, b + vy);
  const roja = k => x.drawImage(luz, 0, m.luces[k], 34, 9, a, b + m.luces[k], 34, 9);
  if (j.fase === "entra") { if (j.t % 34 < 17) for (const k of [0, 1, 2]) roja(k); }      // luces de reversa
  else if (j.va !== null && (!j.tiro || j.t % 8 < 5)) roja(j.va);
  if (j.tapados) j.tapados.forEach((t, k) => { if (!t) return; cubo(a + 2, PISO - ALTURA[k]); if (!j.gana) humea(a - 8, PISO - ALTURA[k] - 8, j.t + k * 9, 2); });
  if (j.golpe > 8) { const c = PISO - ALTURA[[2, 1, 0].filter(k => j.tapados[k]).pop()]; for (let i = 0; i < 6; i++) caja(i % 2 ? "#fff6b0" : "#ffd83c", a + Math.cos(i * 1.05) * (26 - j.golpe), c + Math.sin(i * 1.05) * (26 - j.golpe), 3, 3); }
  if (j.gana) { humea(a + 16, b + 44, j.fin, 6); humea(a + 60, b + 30, j.fin + 7, 7, "#a8a2b0"); humea(a + 110, b + 34, j.fin + 3, 7); }
  if (j.boca > 15) { const c = PISO - ALTURA[j.va ?? 0]; caja("#fff0b0", a - 7, c - 6, 9, 13); caja("#ff9a2c", a - 13, c - 3, 6, 7); }      // fogonazo
  if (j.tiro && j.t % 10 < 7) { const y = PISO - ALTURA[j.va]; flecha(a - 26, y - 5, "izq", "#ff5a5a"); caja("#ff5a5a", a - 20, y - 1, 9, 3); letrero("!", a - 5, y - 7, 2, "#ff5a5a"); }
  if (quieta) {                                     // lo que dice al llegar, letra por letra
    dice_(VILLANOS[v].frases[j.frase], Math.floor(j.dice / 2), ex, b - 25, ex - 4);
  }
}
const sombra = (a, w, alto) => { const m = Math.max(4, w - alto / 4) / 2; x.fillStyle = "#2e1628"; x.beginPath(); x.ellipse(Math.round(a), PISO + 3, m, 3, 0, 0, 7); x.fill(); };

const edificio = (s, a) => x.drawImage(s, Math.round(a), PISO - 4 - s.height);
function paisaje(h, m) {
  const lejos = W > 320; x.drawImage(I[(lejos ? "fondo_cielog_" : "fondo_cielo_") + h], -CORRE, 0); mover(I["fondo_ciudad_" + h], m * .1 * K, PISO - 92);
  mover(I["fondo_cerros_" + h], m * .3 * K, PISO - 7 - I["fondo_cerros_" + h].height); mover(I[(lejos ? "fondo_tierra_" : "fondo_suelo_") + h], m * K, PISO - 7);
}
// las 2 casillas de poderes, detras del robot; brillan cuando conviene usarlas y se apagan si hay otro poder andando
const CASILLA = i => tactil ? [352 + i * 63, 242, 57, 26] : [199 + i * 43, 241, 39, 26];      // en el celular, grandes y a la derecha
function casillas(g) {
  const animal = g.cosas.some(c => Reglas.ANIMALES.includes(c.tipo) && !c.huye);
  g.casillas.forEach((t, i) => {
    const [a, b, w, h] = CASILLA(i), espera = t && t !== "grito" && g.poder, late = t && !espera && (animal || !["grito", "muerto"].includes(t)) && Math.floor(g.t / 8) % 2;
    x.globalAlpha = t ? 1 : .4; caja("#160c1c", a, b, w, h); caja(!t ? "#6a5478" : late ? "#ffd83c" : TURQ, a + 1, b + 1, w - 2, h - 2); caja("#2a1836", a + 2, b + 2, w - 4, h - 4);
    if (t) { x.globalAlpha = espera ? .35 : 1; const s = I[tactil ? t : "mini_" + t], e = Math.min(1, (h - 4) / s.height); x.drawImage(s, Math.round(a + w / 2 - s.width * e / 2), Math.round(b + h / 2 - s.height * e / 2), Math.round(s.width * e), Math.round(s.height * e)); }
    x.globalAlpha = 1; if (t && !tactil && modo === "juega") letrero(i + 1, i ? a + w + 5 : a - 4, b + 9, 1, CREMA);
  });
}
// ambiente: hojas y papeles en la tarde; lluvia y luces de la ciudad en la noche. Va entre el fondo y los personajes, para no tapar peligros
let luces = null;
function buscaLuces() {                             // puntos sobre los edificios lejanos, siempre los mismos
  luces = []; try {
    const s = I.fondo_ciudad_noche, c = document.createElement("canvas"); c.width = s.width; c.height = s.height; const k = c.getContext("2d"); k.drawImage(s, 0, 0);
    const d = k.getImageData(0, 0, c.width, c.height).data, hay = (a, b) => d[(b * c.width + a) * 4 + 3] > 200; let z = 7; const dado = () => z = z * 16807 % 2147483647;
    for (let n = 0; n < 4000 && luces.length < 34; n++) { const a = 3 + dado() % (c.width - 6), b = 4 + dado() % Math.floor(c.height * .62); if (hay(a, b) && hay(a - 2, b) && hay(a + 2, b) && hay(a, b - 3) && hay(a, b + 3) && !luces.some(l => Math.abs(l[0] - a) < 9 && Math.abs(l[1] - b) < 7)) luces.push([a, b, z % 600, z % 3]); }
  } catch { }
}
function ambiente(h, m, t, f = 1) {                 // f: cuanto se ve, para el cambio de cielo del sin fin
  const L = W + CORRE, da = (n, l) => ((n % l) + l) % l;
  if (h === "tarde") {
    x.globalAlpha = f;
    for (let i = 0; i < 13; i++) {
      const v = .7 + (i * 37 % 10) / 12, a = W + 30 - da(t * v * 1.5 + m * K * .7 + i * 97, L + 60), b = 52 + i * 53 % 150 + Math.sin(t / 26 + i * 1.7) * 13, q = Math.floor(t / 9 + i) % 4, e = i % 4 ? 1.2 : 1.76;
      if (i % 3 === 2) { const w = [7, 6, 3, 6][q] * e, l = [5, 6, 7, 4][q] * e; caja("#7a5a6a", a, b + 1, w, l); caja("#fff0d8", a, b, w, l); caja("#c8a8a0", a + 1, b + 2, [4, 3, 1, 3][q] * e, 1); }
      else { const c = i % 3 ? "#ffb03a" : "#e0602a", o = i % 3 ? "#a8541c" : "#7a2418"; caja(o, a - 1, b, [12, 9, 5, 9][q], [5, 8, 10, 8][q]); caja(o, a + 1, b - 1, [8, 5, 1, 5][q], [7, 10, 12, 10][q]); caja(c, a + 1, b, [8, 5, 2, 5][q], [4, 6, 8, 6][q]); caja(o, a + [11, 8, 2, -3][q], b + [2, 8, 11, 8][q], 3, 2); }
    }
  } else if (h === "noche") {
    if (!luces) buscaLuces(); const w = I.fondo_ciudad_noche.width, d = Math.floor(m * .1 * K % w), y = PISO - 92;
    for (const [a, b, p, c] of luces) { if ((t + p) % 600 < 40) continue; for (let o = -d - (CORRE ? w : 0); o < W; o += w) { const q = a + o; if (q < -CORRE - 4 || q > W) continue; x.globalAlpha = .22 * f; caja("#ffc850", q - 2, y + b - 2, 6, 6); x.globalAlpha = f; caja(c ? "#ffd870" : "#ff9c4a", q, y + b, 2, 2); } }
    for (let i = 0; i < 70; i++) { const l = i % 3, b = (t * [4.2, 5.4, 6.8][l] + i * 71) % (PISO + 30) - 20, a = da(i * 83 - t * (1.1 + l * .4) - m * K * [.2, .4, .7][l], L + 40) - 10 - CORRE; x.globalAlpha = [.28, .38, .5][l] * f; for (let j = 0; j < [5, 8, 11][l]; j += 2) caja("#a8c0f0", a - j * .28, b + j, 1, 2); }
    x.globalAlpha = .55 * f;
    for (let i = 0; i < 16; i++) { const p = (t + i * 13) % 26, a = da(i * 67 + Math.floor((t + i * 13) / 26) * 41 - m * K, L) - CORRE, b = PISO + 3 + i % 4 * 6; if (p < 9) { caja("#c0d4ff", a - p / 2, b, 2, 1); caja("#c0d4ff", a + p / 2 + 1, b, 2, 1); if (p < 4) caja("#c0d4ff", a + 1, b - 2, 1, 2); } }
  }
  x.globalAlpha = 1;
}
function pintar(g) {
  const cielo = n => NIVELES[n].nombre.toLowerCase();
  if (g.cambio) { paisaje(cielo(g.cielo), g.mundo); ambiente(cielo(g.cielo), g.mundo, g.t, g.cambio / 120); x.globalAlpha = 1 - g.cambio / 120; }
  const ahora = g.nivel < 0 ? "tarde" : cielo(g.nivel); paisaje(ahora, g.mundo); x.globalAlpha = 1; ambiente(ahora, g.mundo, g.t, 1 - (g.cambio || 0) / 120);
  if (g.nivel >= 0) { const c = RX - 100 - g.mundo * K, m = metaX(g); if (c > -I.casa.width) edificio(I.casa, c); if (m < W) recicladora(m, g); }
  if (TV) texto(String(g.puntos).padStart(5, "0"), ALTO ? 114 : 129, ALTO ? 48 : 19, ALTO ? 3 : 4, "#fff4c4"); else texto(String(g.puntos).padStart(5, "0"), 14, 12, 3, "#fff4c4");
  if (!TV && g.nivel >= 0) {                      // multiplicador por juntar basura sin golpes
    const m = Reglas.multiplica(g), doble = g.poder === "doble" ? 2 : 1, R = Reglas.RACHAS, d = R[m - 2] || 0, h = R[m - 1], c = ["#d0b0d0", "#96ff8c", "#ffd83c", "#ff9c4a"][m - 1];
    letrero("X" + m * doble, 25, 33, 2, doble > 1 && g.t % 20 < 10 ? CREMA : c); caja("#160c1c", 41, 36, 38, 8); caja(c, 42, 37, h ? Math.round(36 * (g.racha - d) / (h - d)) : 36, 6);
  }
  if (modo === "juega" && !g.fin) { caja("#160c1c", 356, 9, 21, 21); caja("#fff4c4", 361, 13, 4, 13); caja("#fff4c4", 368, 13, 4, 13); }
  if (g.nivel >= 0 && !TV) {                       // recorrido: de la casa al punto de reciclaje
    const u = Math.max(0, Math.min(1, g.sinfin ? 1 - (g.proxJefe - g.mundo) / Reglas.METRO / Reglas.TRAMO : (g.mundo - g.pelea) / g.ruta)); caja("#160c1c", 178, 15, 124, 7); caja("#3fd9b8", 179, 16, Math.round(122 * u), 5); if (g.sinfin) { caja("#160c1c", 299, 11, 6, 15); caja(u < 1 || g.t % 20 < 10 ? "#ff5a5a" : "#fff4c4", 300, 12, 4, 13); } x.drawImage(I.vida14, Math.round(172 + 122 * u), 10);
    if (g.etapa === "corre" && !(!g.sinfin && g.jefe)) letrero(Reglas.metros(g) + " M", 240, 30, 2, "#fff4c4"); else if (g.jefe && g.jefe.tapados && !g.jefe.gana) letrero(VILLANOS[g.villano].nombre, 240, 30, 1, "#ff9c4a");
  }
  sombra(RX, 44, altura(g) * K); for (const c of g.cosas) { const alto = c.clase === "peligro" ? c.alza || 0 : Reglas.PISO - c.y - c.h; if (alto < 70) sombra((c.x + c.w / 2) * K, c.w * (c.clase === "peligro" ? 1.1 : 1.5), Math.max(0, alto * K)); }
  camion(g); if (modo !== "demo" && g.nivel >= 0 && g.etapa === "corre") casillas(g); nave(g); for (const c of g.cosas) if (c.clase !== "peligro") cosa(c, g);
  robot(g);
  for (const p of polvo) { const r = Math.max(2, Math.round(p.r * (1 - p.t / 40))), h = Math.max(1, r >> 2); x.globalAlpha = Math.min(1, 2 * (1 - p.t / 28)); caja("#7a4430", p.x - r / 2, p.y - r + h, r, r - 2 * h + 1); caja("#ecc094", p.x - r / 2 + h, p.y - r, r - 2 * h, r); caja("#ecc094", p.x - r / 2, p.y - r + h, r, r - 2 * h); caja("#fff0d0", p.x - r / 2 + h, p.y - r, Math.max(1, r - 2 * h - 1), h); } x.globalAlpha = 1;
  for (const c of g.cosas) if (c.clase === "peligro") cosa(c, g);
  volando(); cargando(g);
  for (const t of trozos) x.drawImage(t.s, Math.round(t.x), Math.round(t.y));
  if (chispa) x.drawImage(I.humo, RX + 8, py(Reglas.PISO - g.y) - 38);
  for (const a of g.avisos) if (TV) texto(a.txt, a.x * K, py(a.y), 4, "#96ff8c"); else letrero(a.txt, a.x * K + 34, py(a.y) - 10, 2, a.txt === "LLENO" ? "#ff8a7a" : +a.txt >= 100 ? "#ffd83c" : "#96ff8c");
  const [vx, vp, vw, vh] = ALTO ? [189, 20, 14, 16] : TV ? [262, 22, 14, 16] : g.ayuda === "vida" ? [394, 20, 14, 16] : [400, 22, 14, 16];      // en el televisor todo va mas grande y hacia el centro
  for (let i = 0; i < (!TV && g.ayuda === "vida" ? 4 : 3); i++) { x.globalAlpha = i < g.vidas ? 1 : .25; x.drawImage(I["vida" + vw], vx + i * vp, ALTO ? 46 : TV ? 18 : 11); x.globalAlpha = 1; }
  if (g.poder && MEJORAS[g.poder]) { const l = vp * 2 + vw, y = (ALTO ? 49 : TV ? 21 : 15) + vh; caja("#160c1c", vx, y, l, 5); caja(g.poder === "muerto" ? "#ff5a5a" : "#de76ec", vx + 1, y + 1, Math.round((l - 2) * g.poderT / MEJORAS[g.poder]), 3); }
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
  c.threshold.value = -24; c.ratio.value = 10; c.attack.value = .003; c.release.value = .15; v.gain.value = 1.18; c.connect(v).connect(audio.destination); return salida = c;
}
function pip(f0, f1, d, tipo = "square", v = .05) { if (TV || modo === "demo" || !conSonido || !audio) return; nota(f0, f1, audio.currentTime, d, tipo, v * 5, maestro()); }
const ESCALAS = { dia: [72, 74, 76, 79, 81], tarde: [74, 77, 79, 81, 84], noche: [76, 79, 81, 83, 86], jefe: [76, 79, 81, 83, 86] };      // notas que calzan con la cancion de cada nivel
const SONIDO = { cae: () => pip(170, 70, .07, "triangle", .14), salto: () => pip(220, 620, .16), traga: () => { const e = ESCALAS[cual()] || ESCALAS.dia, n = Math.max(0, g.racha - 1) % 8, f = herz(e[n % 5] + (n > 4 ? 12 : 0)); pip(f, f * 1.5, .1); }, mejora: () => { pip(440, 1320, .3); }, golpe: () => pip(300, 60, .3, "sawtooth", .08), entrega: () => pip(660, 1320, .06), llega: () => pip(330, 990, .35), nivel: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => pip(f, f, .14), i * 110)); }, agacha: () => pip(180, 90, .08, "triangle", .15), escudo: () => pip(900, 300, .2), fin: () => pip(400, 50, .8, "sawtooth", .08), usa: () => pip(330, 1320, .25), nada: () => pip(160, 120, .1), grito: () => { [0, 90, 180].forEach(t => setTimeout(() => pip(620, 980, .1, "sawtooth", .08), t)); }, racha: () => { [660, 880, 1320].forEach((f, i) => setTimeout(() => pip(f, f, .09), i * 60)); }, reversa: () => pip(988, 988, .16, "square", .035), habla: () => { [0, 90, 180, 270].forEach((t, i) => setTimeout(() => pip(150 + i % 2 * 50, 110, .08, "sawtooth", .06), t)); }, jefe: () => { [0, 260].forEach(t => setTimeout(() => pip(196, 185, .22, "sawtooth", .07), t)); }, abre: () => pip(120, 240, .2, "sawtooth", .05), lanza: () => pip(500, 140, .15, "square", .05), huye: () => pip(160, 700, .6, "sawtooth", .05), arma: () => { pip(330, 330, .05); setTimeout(() => pip(440, 440, .07), 70); }, cubo: () => pip(260, 900, .22, "square", .05), tapa: () => { pip(180, 60, .16, "triangle", .2); pip(1400, 900, .07, "square", .04); }, averia: () => { [420, 350, 280, 210, 120].forEach((f, i) => setTimeout(() => pip(f, f * .7, .12, "sawtooth", .07), i * 110)); }, nave: () => { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => pip(f, f, .11), i * 80)); }, guia: () => { [523, 784, 1047].forEach((f, i) => setTimeout(() => pip(f, f, .12), i * 90)); } };

// ---------- musica: melodias propias, una por nivel. Cada signo es una corchea; "." es silencio y "|" separa compases
const CANCIONES = {
  menu: [104, "Am F G Em C G Am Em F C G G", "A4 . C5 E5 . D5 C5 . | A4 . C5 F5 . E5 C5 . | B4 . D5 G5 . F5 D5 . | E5 . D5 B4 . G4 B4 . | E5 . G5 . C5 . E5 . | D5 . B4 . G4 . B4 . | C5 . E5 . A4 . C5 . | B4 . . G4 E4 . . . | F4 . A4 . C5 . F5 . | E5 . C5 . G4 . C5 . | D5 . G5 . F5 . D5 . | B4 . . . G4 . B4 ."],
  dia: [132, "C G Am F C G F G Am F C G Am F G G", "E5 . G5 E5 C5 . D5 E5 | D5 . B4 . G4 . B4 D5 | C5 . E5 C5 A4 . B4 C5 | A4 . C5 . F5 E5 D5 C5 | E5 . G5 A5 G5 . E5 . | D5 . G5 . B5 A5 G5 D5 | F5 E5 D5 C5 A4 . C5 . | B4 . D5 . G5 . . . | A4 . C5 . E5 . C5 A4 | F5 . A5 . G5 F5 E5 . | G5 . E5 . C5 . E5 G5 | D5 . . B4 D5 . G5 . | C5 . E5 . A5 . G5 E5 | A5 . F5 . C5 . F5 A5 | G5 . B5 . A5 G5 F5 D5 | G5 . D5 . B4 . . ."],
  tarde: [138, "Dm Bb C A Dm Gm A Dm F C Gm Dm Bb F Gm A", "D5 . F5 A5 . G5 F5 E5 | D5 . A#4 . D5 F5 . . | E5 . G5 C6 . A#5 A5 G5 | A5 . E5 . C#5 . E5 . | A5 . F5 D5 . F5 A5 . | A#5 A5 G5 . D5 . G5 . | A5 G5 E5 C#5 . E5 A4 . | D5 . . D5 . F5 D5 . | C5 . F5 . A5 . F5 . | G5 . E5 . C5 . E5 G5 | A#5 . A5 G5 . D5 G5 . | A5 . . F5 D5 . . . | D5 . F5 . A#5 . A5 G5 | A5 . F5 . C5 . F5 . | G5 A5 A#5 . D5 . G5 . | E5 . C#5 . A4 . C#5 E5"],
  noche: [146, "Em C D B Em Am B Em G D Am Em C G Am B", "E5 . . B4 E5 . G5 . | E5 . C5 . G4 . C5 . | F#5 . . D5 F#5 . A5 . | F#5 . D#5 . B4 . D#5 . | B5 . G5 E5 . G5 B5 . | C6 B5 A5 . E5 . A5 . | B5 A5 F#5 D#5 . F#5 B4 . | E5 . B4 . E5 . . . | B4 . D5 . G5 . B5 . | A5 . F#5 . D5 . F#5 . | C5 . E5 . A5 . G5 E5 | G5 . E5 . B4 . . . | E5 . G5 . C6 . B5 G5 | B5 . G5 . D5 . G5 . | A5 . C6 . B5 A5 E5 . | F#5 . D#5 . B4 . F#5 ."],
  jefe: [168, "Em F Em F Em G F B Am Em F Em Am G F B", "E5 E5 . E5 G5 . E5 . | F5 F5 . F5 A5 . F5 . | E5 E5 . E5 B5 . A5 G5 | F5 . A5 . C6 . A5 F5 | E5 G5 B5 G5 E5 G5 B5 G5 | D5 G5 B5 G5 D5 G5 B5 G5 | F5 A5 C6 A5 F5 A5 C6 A5 | B4 D#5 F#5 B5 . F#5 D#5 . | A5 A5 . E5 C5 . E5 . | B5 B5 . G5 E5 . G5 . | C6 . A5 . F5 . A5 C6 | B5 . G5 . E5 . . . | A5 E5 C5 E5 A5 E5 C5 E5 | B5 G5 D5 G5 B5 G5 D5 G5 | C6 A5 F5 A5 C6 A5 F5 A5 | B5 . F#5 . D#5 . B4 ."],
};
const TONO = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, Bb: 10, B: 11 }, herz = m => 440 * 2 ** ((m - 69) / 12);
let suena = null, banda = null, paso8 = 0, sigueNota = 0, ruido;
const cual = () => { if (TV || !conMusica || modo === "demo" || modo === "pausa" || modo === "fin" || modo === "continuar") return null; if (modo !== "juega") return "menu"; if (g.fin || g.listo || vuelve) return null; return g.jefe && !g.jefe.fuera && !g.jefe.gana ? "jefe" : NIVELES[g.nivel].nombre.toLowerCase(); };
function musica() {
  if (!audio || audio.state !== "running") return; const t = audio.currentTime, q = cual();
  if (q !== suena) { if (banda) { banda.gain.cancelScheduledValues(t); banda.gain.setTargetAtTime(0, t, .04); } suena = q; paso8 = 0; sigueNota = t + .06; if (q) { banda = audio.createGain(); banda.connect(maestro()); } }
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
// tras START se elige modo y personaje: filas 0 modo, 1 personaje, 2 botones. Parte en JUGAR y recuerda lo ultimo
let filaSel = 2, botonSel = 1, avisoSel = 0, tipo = lee("tarrito_modo", "RUTA"); if (!["RUTA", "SIN FIN", "RUTA DEL DIA"].includes(tipo)) tipo = "RUTA";
const TIPOS = ["RUTA", "RUTA DEL DIA", "SIN FIN"], ponModo = v => { tipo = v; guarda("tarrito_modo", v); reloj = 0; pip(440, 520, .05); }, juega = () => tipo === "RUTA" ? empezar("juega") : irIntentos();
function irSeleccion() { modo = "seleccion"; filaSel = 2; botonSel = 1; avisoSel = 0; reloj = 0; traer(); pip(440, 880, .1); }
function siluetaDe(p) {                             // los que faltan se ven como sombra
  const n = "sombra_" + p.id; if (hechos[n]) return hechos[n]; const s = I[p.id === "dorado" ? "robot" : p.id + "_quieto"], c = document.createElement("canvas"); c.width = s.width; c.height = s.height;
  const k = c.getContext("2d"); k.drawImage(s, 0, 0); k.globalCompositeOperation = "source-in"; k.fillStyle = "#4a3458"; k.fillRect(0, 0, c.width, c.height); return hechos[n] = c;
}
function pestañas() {                               // los tres modos, arriba en las dos pantallas antes de jugar
  const r = rutaDe(largo), cuadro = (a, b, w, h, si, foco) => { caja("#160c1c", a, b, w, h); caja(si ? (foco && !parpadea() ? CREMA : VERDE) : "#6a5478", a + 1, b + 1, w - 2, h - 2); caja(si ? "#5a2068" : "#22142c", a + 3, b + 3, w - 6, h - 6); };
  [["RUTA", "PARA PRACTICAR", "RUTA"], ["DEL DIA", "SOLO HOY " + fecha(), DIA], [SINFIN, "SIN META", SINFIN]].forEach(([n, d, v], i) => {
    const a = 12 + i * 100, si = v === tipo; cuadro(a, 24, 96, 33, si, modo === "seleccion" && filaSel === 0); letrero(n, a + 49, 29, 2, si ? CREMA : "#b894b8"); letrero(d, a + 48, 46, 1, si ? VERDE : "#8a6e94");
    zona(a, 22, 96, 37, () => { filaSel = 0; if (v !== tipo) modo = "seleccion"; ponModo(v); });
  }); return cuadro;
}
function seleccion() {
  paisaje("tarde", 200); velo(.72); letrero("ELIGE TU JUEGO", W / 2, 5, 2, TURQ); if (avisoSel) avisoSel--;
  const cuadro = pestañas();
  PERSONAJES.forEach((p, i) => {
    const a = 12 + i * 75, si = p.id === personaje, abierto = usables().includes(p), robot = !p.id.match(/mapache|tlacuache/); cuadro(a, 61, 71, 86, si, filaSel === 1);
    const s = !abierto ? siluetaDe(p) : robot ? (p.id === "dorado" ? dora("robot") : I.robot) : I[p.id + "_quieto"], salta = si && filaSel === 1 ? Math.floor(reloj / 16) % 2 : 0;
    x.save(); x.beginPath(); x.rect(a + 3, 64, 65, 80); x.clip(); x.drawImage(s, robot ? Math.round(a + 35.5 - s.width / 2) : a - 38, 133 - s.height - salta); x.restore();
    letrero(abierto ? p.nombre.replace("TARRITO DORADO", "DORADO") : "", a + 36, 135, 1, si ? CREMA : abierto ? "#b894b8" : "#6a5478"); if (!abierto) letrero("?", a + 36, 92, 3, "#b894b8");
    zona(a - 2, 60, 75, 88, () => { filaSel = 1; if (abierto) { elige(p.id); pip(520, 780, .08); } else { avisoSel = 150; pip(200, 120, .15); } });
  });
  [["VOLVER", irMenu], ["JUGAR", juega]].forEach(([n, f], i) => { const a = 12 + i * 150, si = filaSel === 2 && botonSel === i; marco(a, 151, 146, 26); if (si) caja("#8c2a9c", a + 4, 155, 138, 18); if (!si || parpadea()) letrero(n, a + 73, 157, 2, si ? CREMA : "#d0b0d0"); zona(a, 149, 146, 31, f); });
  if (avisoSel) { marco(40, 90, 240, 26); letrero("SE ABRE CON UN CODIGO SECRETO", W / 2, 100, 1, "#ffd83c"); }
}
function cambia(d) { const l = usables(); if (l.length < 2) { avisoSel = 150; return; } elige(l[(l.findIndex(p => p.id === personaje) + d + l.length) % l.length].id); reloj = 0; pip(520, 780, .08); }
function abre(p) { if (!abiertos.includes(p.id)) { abiertos.push(p.id); guarda("tarrito_personajes", abiertos); } if (p.listo) elige(p.id); }
let clave = "", aviso = null, premio = null;
function escribe(c) {
  if (clave.length >= 6) clave = ""; clave += c; aviso = null; reloj = 0; pip(520, 560, .04); if (clave.length < 6) return;
  const p = PERSONAJES.find(p => p.c && codigo(p) === clave); aviso = p || "malo"; if (p) { abre(p); SONIDO.nivel(); } else pip(200, 90, .3, "sawtooth");
}
let largo = lee("tarrito_ruta", RUTAS.NORMAL); if (!Array.isArray(largo) || largo.length !== 3 || largo.some(m => !(m >= MIN_M && m <= MAX_M))) largo = [...RUTAS.NORMAL];
const rutaDe = l => NOMBRE_RUTA.find(r => RUTAS[r].every((m, i) => m === l[i])) || "PROPIA";

// ---------- tabla de puntajes: la del PC si el juego se abrio por la red; si no, la de este equipo
let tabla = lee("tarrito_tabla11", {}), mira = "NORMAL", nuevoPuesto = -1, letras = [...lee("tarrito_letras", "AAA")], cursor = 0, enRed = location.protocol === "http:";
const SINFIN = "SIN FIN", DIA = "RUTA DEL DIA", SEMANA = "SIN FIN - SEMANA", TABLAS = [...NOMBRE_RUTA, DIA, SEMANA, SINFIN], rutaHoy = () => g && g.sinfin ? SINFIN : g && g.dia ? DIA : rutaDe(largo);
// la fecha del equipo, como numero: 20261227
const hoy = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }, fecha = (n = hoy()) => String(n % 100).padStart(2, "0") + "-" + String(Math.floor(n / 100) % 100).padStart(2, "0");
const filas = r => r === DIA ? (tabla[r] || []).filter(f => f.d === hoy()) : tabla[r] || [],      // la del dia parte de cero cada mañana
  puesto = (r, p) => { const i = filas(r).findIndex(f => p > f.p); return i < 0 ? filas(r).length : i; };
const entra = () => !(g && g.reto) && p0() > 0 && rutaHoy() !== "PROPIA" && (!g.dia || g.dia === hoy()) && (puesto(rutaHoy(), p0()) < LISTA || !!SERVIDOR && !!(g.dia || g.sinfin) && (rechazo || !conoce())), p0 = () => g ? g.puntos : 0;
async function traer() { MUNDIALES.forEach(r => traeMundo(r)); if (!enRed) return; try { const r = await fetch("puntajes", { cache: "no-store" }); if (r.ok) tabla = await r.json(); } catch { } }
async function anotar() {
  const ruta = rutaHoy(), f = { n: letras.join(""), p: g.puntos, ...(g.sinfin && { m: Reglas.metros(g) }), ...(g.dia && { d: g.dia }) }, i = puesto(ruta, f.p); mira = ruta; nuevoPuesto = i;
  tabla = { ...tabla, [ruta]: [...filas(ruta).slice(0, i), f, ...filas(ruta).slice(i)].slice(0, LISTA) }; guarda("tarrito_letras", f.n);
  if (enRed) try {
    const r = await fetch("puntajes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ruta, ...f }) });
    if (r.ok) { const d = await r.json(); tabla = d.tabla; nuevoPuesto = d.puesto; return; }
  } catch { }
  guarda("tarrito_tabla11", tabla);                   // sin red queda guardado solo en este equipo
}
// ---------- tablas mundiales: ruta del dia y sin fin (Ruta es para practicar). Cada una: { dia, hoy: [{n, p}], total, yo: {i, p}, ayer: {n, p} }; sin conexion no hay
const SERVIDOR = location.protocol === "http:" && /^\d{1,4}$/.test(Q.get("servidor")) ? +Q.get("servidor") ? "http://" + location.hostname + ":" + Q.get("servidor") : "" : "https://tarrito.clubdelbasurero.workers.dev";      // ?servidor=8093 : el de prueba en este PC; ?servidor=0 : sin tabla mundial (solo en la red de la casa)
const MUNDIALES = [DIA, SEMANA, SINFIN], PORSUBIR = { [DIA]: "tarrito_porsubir", [SINFIN]: "tarrito_porsubir_sf" }, numero = r => r === SINFIN ? 1 : r === SEMANA ? semana() : hoy();      // el servidor guarda el sin fin como dia 1, y otra vez como 1 + el lunes de esa semana
// la semana parte los lunes a las 00:00 de Chile (03:00 universal) para todo el mundo a la vez: 120261228
const semana = (t = Date.now()) => { const d = new Date(t - 108e5); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return 1e8 + d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const quedaSemana = (t = Date.now()) => { const h = 168 - (t - 108e5 - 3456e5) / 36e5 % 168, n = Math.ceil(h / 24); return h <= 24 ? h <= 1 ? "EN MENOS DE 1 HORA" : "EN " + Math.ceil(h) + " HORAS" : "EN " + n + " DIAS"; };
const mundos = {}, traidoA = {}; let buscando = 0, rechazo = false, subido = "";
const quienSoy = () => { let i = lee("tarrito_id", ""); if (!/^[0-9a-f]{32}$/.test(i)) guarda("tarrito_id", i = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("")); return i; };      // numero al azar, no dice quien es
const global = (r = rutaHoy()) => (SERVIDOR || FOTO) && mundos[r] && mundos[r].dia === numero(r) ? mundos[r] : null;
async function habla(ruta, cuerpo) { buscando++; try { return await fetch(SERVIDOR + ruta, { cache: "no-store", signal: AbortSignal.timeout(8000), ...(cuerpo && { method: "POST", body: JSON.stringify(cuerpo) }) }); } catch { return null; } finally { buscando--; } }
async function traeMundo(r, p = 0) {                 // p: puntaje aun sin mandar, para saber que puesto tendria
  if (!SERVIDOR || TV || !p && global(r) && Date.now() - traidoA[r] < 20000) return;
  const s = r === SEMANA ? SINFIN : r; if (!p && lee(PORSUBIR[s], null)) return subir(s);
  const q = await habla("/tabla?dia=" + numero(r) + "&id=" + quienSoy() + (p ? "&p=" + p : "")); mundos[r] = q && q.ok ? await q.json() : null; traidoA[r] = Date.now();
}
// manda el mejor puntaje con sus toques; si no hay internet queda guardado y se intenta la proxima vez (el de la ruta del dia, mientras dure el dia)
async function subir(r) {
  const c = PORSUBIR[r], f = lee(c, null); if (!SERVIDOR || TV || !f) return; if (r === DIA && f.dia !== hoy() && f.dia !== (g && g.dia) || r === SINFIN && f.v !== +EDICION) return guarda(c, null);
  const q = await habla("/puntaje", { ...f, id: quienSoy() }); traidoA[r] = Date.now(); if (!q || q.status >= 500 || q.status === 429) { mundos[r] = null; if (r === SINFIN) mundos[SEMANA] = null; return; }
  const ahora = lee(c, null); if (ahora && ahora.p === f.p && ahora.n === f.n) guarda(c, null);
  rechazo = q.status === 422; if (q.ok) { mundos[r] = await q.json(); if (mundos[r].semana) { mundos[SEMANA] = mundos[r].semana; traidoA[SEMANA] = Date.now(); } } else { const p = await habla("/tabla?dia=" + numero(r) + "&id=" + quienSoy() + (rechazo ? "&p=" + f.p : "")); mundos[r] = p && p.ok ? await p.json() : null; if (rechazo && modo === "tabla" && tras) { modo = "iniciales"; cursor = 0; reloj = 0; letras = [..."AAA"]; } }
}
function alMundo() {                                // al terminar una partida con ranking, y otra vez si cambia las letras
  const r = rutaHoy(); if (!SERVIDOR || g.reto || !MUNDIALES.includes(r) || !g.puntos || g.guiada) return; if (!conoce()) return traeMundo(r, g.puntos);
  const f = { dia: g.dia || 1, v: +EDICION, n: lee("tarrito_letras", ""), p: g.puntos, toques: grabado, ...(g.sinfin && { w: semana(), s: g.semilla, a: Reglas.AYUDAS.indexOf(g.ayuda) + (g.continuo ? 4 : 0) }) }, va = f.dia + f.n + f.p + "/" + f.toques.length; if (va === subido) return; subido = va; rechazo = false;
  const a = lee(PORSUBIR[r], null); if (a && a.dia === f.dia && a.p > f.p) { a.n = f.n; guarda(PORSUBIR[r], a); } else guarda(PORSUBIR[r], f); return subir(r);
}
// los toques de la partida: cuantos pasos pasaron y que estaba apretado (lo mismo que lee el revisor en rejuega.js)
let grabado = "", pasosG = 0, ultimoG = 0, codigoG = 0;
function graba(o) {
  let c = (o.salto ? 1 : 0) + (o.abajo ? 2 : 0) + o.usa * 4; const v = c; if (g.pausado) { g.pausado = false; c += 12; }
  if (c !== codigoG) { grabado += (pasosG - ultimoG).toString(36) + String.fromCharCode(65 + c); ultimoG = pasosG; codigoG = v; } pasosG++;
}
const FEAS = atob("QU5PLEFTUyxDTFQsQ05ULENPSyxDU00sQ1RNLENVTCxDVU0sQ1VOLERJQyxESUssRkFHLEZDSyxGVUMsRlVLLEhEUCxIT0UsSkFQLEpJWixLQ0ssS0tLLEtVTCxLWVMsTENULE1NRyxNUkQsTkFaLE5HQSxOR1IsTklHLFBBSixQSVMsUEpBLFBORSxQVEEsUFRNLFBUTyxQVVQsUUxBLFFMTyxRTFMsU0VYLFNMVCxURVQsVElULFZBRyxWUkcsV0VBLFhYWA==").split(","), fea = n => FEAS.includes(n) || FEAS.includes(n.replace(/\d/g, c => "OI2EASGTBG"[c]));

const PRUEBA = location.protocol !== "https:" && Object.keys(VILLANOS).find(v => v === Q.get("villano"));      // ?villano=mosca : ruta corta con ese villano, para probar
// ---------- retos: un enlace con la semilla y la marca. Quien lo recibe corre la misma pista con la misma ayuda; es gratis y no va a ninguna tabla
const PISTA = "12";                                 // version de las reglas: si cambian, un reto viejo ya no seria la misma pista
const limpiaN = n => /^[A-ZÑ0-9-]{3}$/.test(n) && !fea(n) ? n : "---";
const enlaceReto = () => (location.protocol === "http:" ? location.origin + location.pathname + "?servidor=" + (Q.get("servidor") || 0) + "&" : ENLACE + "?") + "reto=" + [PISTA, g.semilla.toString(36), Reglas.AYUDAS.indexOf(g.ayuda) + (g.continuo ? 4 : 0), g.puntos.toString(36), Reglas.metros(g).toString(36), Math.max(0, PERSONAJES.findIndex(p => p.id === personaje)), encodeURIComponent(lee("tarrito_letras", "---"))].join(".");
function leeReto(t) {
  const m = /^(\d{1,3})\.([0-9a-z]{1,7})\.([0-7])\.([0-9a-z]{1,5})\.([0-9a-z]{1,5})\.([0-3])\.(.{3})$/.exec(t || ""); if (!m) return null;
  const [s, p, l] = [m[2], m[4], m[5]].map(q => parseInt(q, 36)); if (s > 4294967295 || !p || p > 999995 || p % 5) return null; return { v: m[1], s, a: +m[3], p, m: l, q: +m[6], n: limpiaN(m[7]) };
}
let reto = null, retoViejo = false, copiado = 0;
function quitaReto() { const u = new URL(location.href); if (u.searchParams.has("reto")) { u.searchParams.delete("reto"); history.replaceState(null, "", u); } }
function irReto(r) { reto = r; modo = "reto"; elegido = 1; reloj = 0; }
function aceptaReto() { quitaReto(); pip(660, 1320, .15); empezar("juega", 0, undefined, SINFIN, Reglas.AYUDAS[reto.a & 3], reto); }
const dejaReto = () => { quitaReto(); reto = null; irMenu(); };
function reta() {
  const u = enlaceReto(); pip(520, 1040, .12); porMandar = { reto: true, url: u, texto: "Te reto en Tarrito, Ruta del Reciclaje: hice " + g.puntos + " puntos en Sin fin. Corre mi misma pista y gáname:" }; if (!tactil) manda();
}
async function mandaReto(p) {
  if (tactil && navigator.share) try { await navigator.share({ text: p.texto + " " + p.url }); return; } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(p.texto + " " + p.url); copiado = Date.now() + 5000; } catch { prompt("Copia este enlace y mándalo:", p.url); }
}
const puedeRetar = () => !!g && !!g.sinfin && !g.guiada && g.puntos > 0 && conoce() && lee("tarrito_letras", "").length === 3 && !rechazo;
function empezar(m, nivel = 0, previo, que = "RUTA", ayuda = "", rival = null) { modo = m; if (!previo) partida = { racha: 0, basura: 0 }; const sinfin = que === SINFIN, dia = previo ? previo.dia : que === DIA ? hoy() : 0, D = dia && Reglas.delDia(dia), guia = m === "juega" && nivel === 0 && !dia && !sinfin && (Q.has("guia") || !lee("tarrito_guia", false)); const semilla = rival ? rival.s : crypto.getRandomValues(new Uint32Array(1))[0]; g = sinfin ? Object.assign(Reglas.sinfin(semilla, false, ayuda), { semilla, guiada: !!PRUEBA }) : Reglas.nuevo(D ? D.semillas[nivel] : Date.now(), nivel, previo, D ? D.largo[nivel] : m === "juega" ? PRUEBA ? 200 : largo[nivel] : 0, guia); if (dia) g.dia = dia; if (rival) g.reto = rival; if (m === "juega") retoViejo = false; if (dia || sinfin) { if (!previo) { grabado = ""; pasosG = ultimoG = codigoG = 0; rechazo = false; } } g.soltado = false; g.corre = ALTO ? 0 : Math.round(CORRE / K); if (PRUEBA) g.villano = PRUEBA; piloto = Reglas.piloto(.09); espera = vuelve = duele = tiembla = paro = chispa = toque = sigueS = 0; trozos = []; polvo = []; pisaba = true; caida = desde = bajando = sale = perdido = 0; gesto = apunta = null; vuelos = []; cubos = []; }
function irMenu() { mandaPeleas(); modo = "menu"; tras = false; reloj = 0; elegido = 0; traer(); }
function irTabla(r, i = -1) { modo = "tabla"; tras = false; reloj = 0; mira = r; nuevoPuesto = i; }
function sigue() { if (g.nivel < NIVELES.length - 1) empezar(modo, g.nivel + 1, g); else if (modo === "juega") { premio = !g.dia && Reglas.perfecta(g) && PERSONAJES.find(p => p.ruta === rutaDe(largo)) || null; if (premio) { abre(premio); SONIDO.nivel(); } modo = premio ? "premio" : "final"; anotaMarca(); alMundo(); espera = 0; elegido = 0; reloj = 0; } else TV ? empezar("demo") : irTabla(rutaDe(largo) === "PROPIA" ? "NORMAL" : rutaDe(largo)); }
function terminar() { if (entra()) { modo = "iniciales"; cursor = 0; reloj = 0; } else irMenu(); }
const gira = (l, v, d) => l[(l.indexOf(v) + d + l.length) % l.length];
// pausa, fin y final comparten la forma de elegir: una lista de botones
let vuelve = 0, tras = false;
function pausa() { if (modo !== "juega" || g.fin || g.listo) return; modo = "pausa"; elegido = 0; reloj = 0; for (const k in tecla) tecla[k] = false; toque = sigueS = 0; dedos.clear(); pip(500, 250, .12); }
// al perder en el sin fin, una sola vez por partida: con un reintento ganado en las misiones o con una ficha
const puedeSeguir = () => modo === "juega" && !!g.sinfin && !g.continuo && (g.reto ? g.reto.a > 3 && g.puntos < g.reto.p : M().premios.reint > 0 || M().fichas > 0), aFin = () => { modo = "fin"; anotaMarca(); alMundo(); elegido = 0; reloj = 0; };
function sigueYa() { const m = M(); if (!Reglas.continua(g)) return aFin(); if (!g.reto) { if (m.premios.reint > 0) m.premios.reint--; else m.fichas--; guardaM(); } espera = 0; seguir(); vuelve = 90; [392, 523, 784].forEach((f, i) => setTimeout(() => pip(f, f, .1), i * 80)); }
const seguir = () => { modo = "juega"; vuelve = 90; g.soltado = false; g.pausado = true; }, otraVez = () => { if (g.reto) { reto = g.reto; return aceptaReto(); } if (!g.sinfin && !g.dia) return empezar("juega"); ponModo(g.sinfin ? SINFIN : DIA); irIntentos(); };
const conoce = () => lee("tarrito_letras", null) !== null;
function botones() {
  if (modo === "pausa") return [["SEGUIR", seguir], ["REINICIAR", otraVez], ["MUSICA " + (conMusica ? "SI" : "NO"), cambiaMusica], ["SONIDO " + (conSonido ? "SI" : "NO"), cambiaSonido], ["SALIR", irMenu]];
  const manda = ["COMPARTIR", comparte], retar = puedeRetar() ? [["RETAR", reta]] : [];
  if (g && g.reto) return [["OTRA VEZ", otraVez], ["MENU", irMenu], ...(g.puntos > g.reto.p ? retar.map(q => ["REVANCHA", q[1]]) : [])];
  if (modo === "tabla") return tras ? [["OTRA VEZ", otraVez], ["MENU", irMenu], ...retar, manda] : [["VOLVER", irMenu]];
  if (!entra()) return [["OTRA VEZ", otraVez], ["MENU", irMenu], ...retar, manda];
  if (!conoce()) return [["GUARDAR PUNTAJE", terminar], manda];
  return [["OTRA VEZ", () => { anotar(); otraVez(); }], ["MENU", () => { anotar(); irMenu(); }], ["LETRAS", terminar], ...retar, manda];
}
const cambiaMusica = () => { conMusica = !conMusica; guarda("tarrito_musica", conMusica); }, cambiaSonido = () => { conSonido = !conSonido; guarda("tarrito_sonido", conSonido); pip(440, 880, .1); };
let conSacude = lee("tarrito_sacude", true) !== false; const cambiaSacude = () => { conSacude = !conSacude; guarda("tarrito_sacude", conSacude); if (conSacude) try { navigator.vibrate?.(90); } catch { } };
// pantalla completa: el telefono solo la acepta al levantar el dedo; iPhone no la tiene
const HAYCOMPLETA = !!document.fullscreenEnabled, completa = () => !!document.fullscreenElement; let pideC = false;
function pideCompleta() { pideC = HAYCOMPLETA; if (!tactil) ponCompleta(); }
async function ponCompleta() { if (!pideC) return; pideC = false; try { if (completa()) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: "hide" }); await screen.orientation?.lock?.("landscape"); } } catch { } }
addEventListener("pointerup", ponCompleta);
const irOpciones = (n = 0) => { modo = "opciones"; elegido = n; reloj = 0; }, irCodigos = () => { modo = "codigos"; clave = ""; aviso = null; elegido = 0; reloj = 0; };
function ajusta(fila, d) {                          // fila 0 = ruta armada; 1 a 3 = metros de cada nivel; despues, los botones
  if (fila > 3) return [cambiaMusica, cambiaSonido, cambiaSacude, pideCompleta, irCodigos, irMenu][fila - 4]();
  if (fila === 0) { const r = rutaDe(largo); largo = [...RUTAS[r === "PROPIA" ? "NORMAL" : gira(NOMBRE_RUTA, r, d)]]; }
  else largo = largo.map((m, i) => i === fila - 1 ? Math.max(MIN_M, Math.min(MAX_M, m + d * PASO_M)) : m);
  guarda("tarrito_ruta", largo); pip(440, 520, .05);
}
const letra = d => { letras[cursor] = gira([...SIGNOS], letras[cursor], d); pip(520, 560, .04); };
const confirma = () => { if (cursor < 2) cursor++; else if (fea(letras.join(""))) { rechazo = true; cursor = 0; letras = [..."AAA"]; pip(300, 120, .2); } else { rechazo = false; modo = "tabla"; reloj = 0; elegido = 0; tras = true; anotar(); alMundo(); pip(523, 1046, .3); } };
const MENU = [["START", irSeleccion], ["PUNTAJES", () => { traer(); irTabla(rutaDe(largo) === "PROPIA" ? "NORMAL" : rutaDe(largo)); }], ["INSTRUCCIONES", () => { modo = "instrucciones"; pagina = 0; reloj = 0; }], ["MISIONES", irMisiones], ["OPCIONES", () => irOpciones()]];
let pagina = 0; const HOJAS = 6, pasaHoja = d => { pagina = (pagina + d + HOJAS) % HOJAS; reloj = 0; pip(440, 520, .05); };
function accion(a) {                                // arriba, abajo, izq, der, ok, volver
  const v = a === "arriba" ? -1 : a === "abajo" ? 1 : 0, h = a === "izq" ? -1 : a === "der" ? 1 : 0;
  if (modo === "menu") { reloj = 0; if (v) { elegido = (elegido + v + MENU.length) % MENU.length; pip(440, 520, .05); } else if (a === "ok") MENU[elegido][1](); }
  else if (modo === "seleccion") {
    if (v) { filaSel = Math.max(0, Math.min(2, filaSel + v)); reloj = 0; pip(440, 520, .05); } else if (h) { if (filaSel === 0) ponModo(gira(TIPOS, tipo, h)); else if (filaSel === 1) cambia(h); else { botonSel = 1 - botonSel; reloj = 0; pip(440, 520, .05); } }
    else if (a === "volver") irMenu(); else if (a === "ok") { if (filaSel < 2) { filaSel++; botonSel = 1; reloj = 0; pip(440, 520, .05); } else botonSel ? juega() : irMenu(); }
  }
  else if (modo === "codigos") { if (a === "volver") irOpciones(8); }
  else if (modo === "reto") { if (v || h) { elegido = 1 - elegido; reloj = 0; pip(440, 520, .05); } else if (a === "volver" || a === "ok" && !elegido) dejaReto(); else if (a === "ok") aceptaReto(); }
  else if (modo === "misiones") { reloj = 0; if (v || h) elegido = (elegido + (v || h) + 5) % 5; else if (a === "volver" || a === "ok" && elegido === 4) irMenu(); else if (a === "ok") elegido === 3 ? irAlbum() : cobra(elegido); }
  else if (modo === "album") teclaA(a, h, v);
  else if (modo === "intentos") { if (v) { if (tipo === SINFIN) filaSel = filaSel === 1 ? 2 : 1; reloj = 0; pip(440, 520, .05); } else if (h) { if (filaSel === 1) otroPremio(h); else { botonSel = 1 - botonSel; pip(440, 520, .05); } reloj = 0; } else if (a === "volver") irSeleccion(); else if (a === "ok") { if (filaSel === 1) { filaSel = 2; botonSel = 1; } else botonSel ? parte() : irSeleccion(); } }
  else if (modo === "continuar") { if (v || h) { elegido = 1 - elegido; pip(440, 520, .05); } else if (reloj > 30 && (a === "ok" || a === "volver")) a === "ok" && !elegido ? sigueYa() : aFin(); }
  else if (modo === "premio") { if (a === "ok" && reloj > 40) { modo = "final"; reloj = 0; } }
  else if (modo === "opciones") { reloj = 0; if (v) { const n = elegido < 4 ? elegido + v : elegido + 2 * v; elegido = n < 0 ? 9 : n > 9 ? 0 : elegido > 3 && elegido < 6 && v < 0 ? 3 : n; } else if (h) { if (elegido < 4) ajusta(elegido, h); else elegido ^= 1; } else if (a === "volver") irMenu(); else if (a === "ok") ajusta(elegido, 1); }
  else if (modo === "tabla") { if (h) { mira = gira(TABLAS, mira, h); if (MUNDIALES.includes(mira)) traeMundo(mira); nuevoPuesto = -1; reloj = 0; } else if (v) elegido = (elegido + v + botones().length) % botones().length; else if (a === "volver") irMenu(); else if (a === "ok" && reloj > 20) botones()[elegido % botones().length][1](); }
  else if (modo === "instrucciones") { if (h || v) pasaHoja(h || v); else if (a === "volver" || pagina === HOJAS - 1) irMenu(); else pasaHoja(1); }
  else if (modo === "iniciales") { reloj = 0; if (v) letra(v); else if (h) cursor = Math.max(0, Math.min(2, cursor + h)); else if (a === "ok") confirma(); else if (a === "volver" && cursor) cursor--; }
  else if (modo === "demo") irMenu();
  else if (["pausa", "fin", "final"].includes(modo)) { const l = botones(); if (v || h) { elegido = (elegido + (v || h) + l.length) % l.length; pip(440, 520, .05); } else if (a === "volver") modo === "pausa" ? seguir() : irMenu(); else if (a === "ok" && reloj > 20) l[elegido % l.length][1](); }
  else if (modo === "juega" && g.fin) { if (espera > 25) espera = 90; }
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
  if (modo === "juega" && MAPA[e.code]) { tecla[MAPA[e.code]] = true; if (MAPA[e.code] === "salto") tocaSalto(); } accion(a);
});
// un toque de salto se recuerda 9 pasos (0,15 s): si Tarrito va cayendo, salta apenas pisa, con el mismo largo del toque
let toque = 0, dura = 0, sigueS = 0;
const tocaSalto = () => { toque = 11; dura = 0; };
function salta() {
  if (vuelve || !tecla.salto && !toque && !sigueS) return false;
  if (tecla.salto) { dura++; if (toque) toque--; sigueS = 0; return true; }
  if (sigueS) { sigueS--; return true; }
  toque--; if (!g.suelo || g.agachado) return false;
  toque = 0; sigueS = Math.max(4, dura) - 1; return true;
}
addEventListener("keyup", e => { const k = MAPA[e.code]; if (k) tecla[k] = false; });
// tactil: jugando, mitad derecha salta y mitad izquierda se agacha; en las pantallas se toca cada boton
let tactil = matchMedia("(pointer: coarse)").matches; const dedos = new Map(), PANTALLAS = ["menu", "seleccion", "instrucciones", "opciones", "tabla", "iniciales", "pausa", "fin", "final", "codigos", "premio", "misiones", "intentos", "continuar", "reto", "album"];
const zona = (a, b, w, h, f) => zonas.push({ a, b, w, h, f });
addEventListener("pointerdown", e => {
  if (TV) return; tactil = e.pointerType !== "mouse";
  if (PANTALLAS.includes(modo)) {
    const r = lienzo.getBoundingClientRect(), a = (e.clientX - r.left) * W / r.width, b = (e.clientY - r.top) * H / r.height;
    const z = zonas.find(z => a >= z.a && b >= z.b && a < z.a + z.w && b < z.b + z.h); if (z) { if (modo !== "continuar") reloj = 0; z.f(); } return;
  }
  if (modo === "juega" && !g.fin) { const r = lienzo.getBoundingClientRect(), a = (e.clientX - r.left) * W / r.width, b = (e.clientY - r.top) * H / r.height; if (a > 340 && a < 392 && b < 48) return pausa(); const [q, t, u] = CASILLA(0), medio = CASILLA(1)[0] - 3; if (b > t - 10 && a > q - 5 && a < medio + u + 8) { const i = a < medio ? 0 : 1; if (g.casillas[i]) { const k = ["uno", "dos"][i]; dedos.set(e.pointerId, k); tecla[k] = true; return; } } }
  if (modo === "juega") { const k = tactil && e.clientX < innerWidth / 2 ? "abajo" : "salto"; dedos.set(e.pointerId, k); tecla[k] = true; if (k === "salto") tocaSalto(); } accion("ok");
});
for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, e => { const k = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (k && ![...dedos.values()].includes(k)) tecla[k] = false; });
addEventListener("contextmenu", e => e.preventDefault());
addEventListener("blur", () => { for (const k in tecla) tecla[k] = false; if (!TV) pausa(); });
addEventListener("visibilitychange", () => { if (document.hidden && !TV) { pausa(); audio?.suspend(); } else if (audio) audio.resume(); });
// golpe: la pantalla se sacude, el tiempo se frena un instante y vuela basura (en el televisor no)
let duele = 0, tiembla = 0, paro = 0, chispa = 0, trozos = [];
function golpea() {
  if (banda) { const t = audio.currentTime; banda.gain.setTargetAtTime(.3, t, .02); banda.gain.setTargetAtTime(1, t + .35, .15); }
  duele = 40; tiembla = 18; paro = 6; chispa = 14; if (modo === "juega" && conSacude) try { navigator.vibrate?.(g.fin ? [90, 50, 160] : 90); } catch { }
  trozos = ["lata", "platano", "pescado", "lata"].map((n, i) => ({ s: I[n], x: RX - 26 + i * 12, y: py(Reglas.PISO - g.y) - 92, vx: -2.4 + i * 1.3, vy: -2.6 - i % 2 }));
}
function avanzar() {
  medida();
  reloj++; if (g && g.fin) perdido++; else perdido = 0; if (modo !== "pausa") mueveCubos(); if (duele) duele--; if (tiembla) tiembla--; if (chispa) chispa--; if (paro) { paro--; return; }
  if (trozos.length) { for (const t of trozos) { t.x += t.vx; t.y += t.vy; t.vy += .25; } trozos = trozos.filter(t => t.y < H); }
  if (modo === "continuar") { if (reloj >= 600) aFin(); else if (reloj % 60 === 0) pip(440, 330, .1); return; }
  if (modo === "pausa") return; if (modo === "fin") { if (reloj > 3600) irMenu(); return; }
  if (modo === "juega" && vuelve) { vuelve--; toque = 0; return; }
  if (modo === "menu") { if (reloj > 1500) empezar("demo"); return; }
  if (modo === "tabla") { if (reloj > 900) irMenu(); return; }
  if (modo === "premio") return; if (modo === "seleccion" || modo === "opciones" || modo === "instrucciones" || modo === "codigos" || modo === "misiones" || modo === "intentos" || modo === "reto" || modo === "album") { if (reloj > 3600) irMenu(); return; }
  if (modo === "iniciales") { if (reloj > 3600) { cursor = 2; confirma(); } return; }
  if (modo === "final") { if (++espera > 1800) terminar(); return; }
  if (g.fin) { espera++; if (modo === "juega" && espera > 90) { if (puedeSeguir()) { modo = "continuar"; elegido = 0; reloj = 0; for (const k in tecla) tecla[k] = false; dedos.clear(); toque = sigueS = 0; } else aFin(); return; } if (espera > (modo === "juega" ? 900 : 200)) { if (TV) empezar("demo"); else if (modo === "juega") terminar(); else irTabla("NORMAL"); } return; }
  if (g.listo) { espera++; for (const v of vuelos) v.t++; vuelos = vuelos.filter(v => v.t < 30); if (modo === "demo" && espera > 150) sigue(); return; }
  const o = modo === "juega" ? { ...tecla, salto: salta(), usa: tecla.uno ? 1 : tecla.dos ? 2 : 0 } : piloto(g); if (g.dia || g.sinfin && modo === "juega") graba(o); Reglas.paso(g, o); efectos(g); if (g.reto && !g.paso1 && g.puntos > g.reto.p) { g.paso1 = g.t; SONIDO.nivel(); }
  for (const e of g.eventos) { SONIDO[e]?.(); if (e === "golpe" && !TV) golpea(); if (e === "tapa" && !TV) { tiembla = Math.max(tiembla, 9); paro = 4; } if (e === "averia" && !TV) { tiembla = 13; paro = 9; } if (e === "guia") guarda("tarrito_guia", true); if (modo === "juega") cuentaM(e); if (e === "averia" && modo === "juega") guarda("tarrito_cubos", true); if ((e === "grito" || e === "usa") && modo === "juega") guarda("tarrito_poderes", true); }
}
const cinta = (ls, y, c) => { const w = Math.max(...ls.map(l => l.length)) * 12 + 16, h = ls.length * 18 + 8; x.globalAlpha = .82; caja('#160c1c', (W - w) / 2, y, w, h); x.globalAlpha = 1; caja(c, (W - w) / 2, y, w, 1); caja(c, (W - w) / 2, y + h - 1, w, 1); ls.forEach((l, i) => letrero(l, W / 2, y + 6 + i * 18, 2, c)); };
const parpadea = () => Math.floor(reloj / 32) % 3 < 2, velo = (a = .55) => { x.globalAlpha = a; caja("#160c1c", -CORRE, 0, W, H); x.globalAlpha = 1; };
const cuantas = g => Object.values(g.bolsa).reduce((a, b) => a + b);
const CREMA = "#fff4c4", VERDE = "#96ff8c", TURQ = "#3fd9b8", LILA = "#de76ec";
const marco = (a, b, w, h) => { caja("#160c1c", a, b, w, h); caja(TURQ, a + 2, b + 2, w - 4, h - 4); caja("#160c1c", a + 4, b + 4, w - 8, h - 8); };
function flecha(a, b, d, c) { for (let i = 0; i < 6; i++) { if (d === "izq") caja(c, a + i, b + 5 - i, 1, 2 * i + 1); if (d === "der") caja(c, a + 5 - i, b + 5 - i, 1, 2 * i + 1); if (d === "arriba") caja(c, a + 5 - i, b + i, 2 * i + 1, 1); if (d === "abajo") caja(c, a + 5 - i, b + 5 - i, 2 * i + 1, 1); } }
const mejor = (r = rutaHoy()) => { const f = filas(r)[0]; return f ? "RECORD " + f.n + " " + f.p : r === "PROPIA" ? "RUTA PROPIA" : r === SINFIN ? "SIN RECORD TODAVIA" : r === DIA ? "RUTA DEL DIA " + fecha(g.dia) : "RUTA " + r; };
function menu() {
  const pend = porCobrar();
  paisaje("tarde", 60); edificio(I.casa, (W - I.casa.width) / 2 + 14);
  sombra(RX - 6, 44, 0); x.save(); x.translate(-6, 0); quieto(); x.restore();
  x.drawImage(I.titulo, Math.round((W - I.titulo.width) / 2), 8);
  if (tactil) {                                      // en el celular cada opcion es mas alta, para no tocar la de al lado
    marco(116, 68, 116, 98);
    MENU.forEach(([n, f], i) => { const si = i === elegido, b = i ? 76 + i * 17.5 : 73, h = i ? 17 : 19; caja(si ? "#8c2a9c" : "#33204d", 121, b, 106, h - 1); if (!si || parpadea()) letrero(n, 174, b + (i ? 4 : 2), i ? 1 : 2, si ? CREMA : "#e8d0e8"); if (n === "MISIONES" && pend) ficha(213, b + 7, 5); zona(110, i ? b - .5 : 66, 128, i ? 17.5 : 27, () => { elegido = i; f(); }); });
  } else {
  marco(119, 85, 110, 76);                          // START grande y el resto mas chico, para que se vea la casa
  MENU.forEach(([n, f], i) => { const b = i ? 97 + i * 12 : 91, h = i ? 12 : 17, si = i === elegido; if (si) caja("#8c2a9c", 124, b - 2, 100, h - 1); if (!si || parpadea()) letrero(n, 174, b, i ? 1 : 2, si ? CREMA : "#d0b0d0"); if (n === "MISIONES" && pend) ficha(212, b + 3, 5); zona(110, b - 3, 128, h, () => { elegido = i; f(); }); });
  }
  letrero(retoViejo ? "ESE RETO ES DE OTRA VERSION" : mejor(rutaDe(largo)), 174, 167, 1, retoViejo ? "#ffd83c" : VERDE);
  letrero("BETA", 30, 6, 2, VERDE); letrero("V0." + EDICION, 302, 169, 1, CREMA);
}
function opciones() {
  paisaje("tarde", 200); velo(.72); letrero("OPCIONES", W / 2, 6, 2, TURQ);
  const r = rutaDe(largo), F = [["RUTA", r], ...NIVELES.map((n, i) => [n.nombre, largo[i] + " M"])];
  F.forEach(([n, v], i) => {
    const b = 26 + i * 17, si = i === elegido; if (si) caja("#8c2a9c", 34, b - 2, 252, 17);
    letrero(n, 80, b, 2, si ? CREMA : "#b894b8"); letrero(v, 208, b, 2, si ? CREMA : "#b894b8");
    flecha(154, b + 1, "izq", VERDE); flecha(256, b + 1, "der", VERDE);
    zona(140, b - 2, 36, 17, () => { elegido = i; ajusta(i, -1); }); zona(240, b - 2, 40, 17, () => { elegido = i; ajusta(i, 1); });
  });
  const seg = largo.reduce((s, m, i) => s + m * 20 / [95, 110, 124][i] + 34, 0);
  letrero(largo.reduce((a, b) => a + b) + " M - UNOS " + Math.max(1, Math.round(seg / 60)) + " MIN" + (r === "PROPIA" ? " - NO ENTRA EN LA TABLA" : ""), W / 2, 95, 1, r === "PROPIA" ? "#ff8a7a" : VERDE);
  [["MUSICA", conMusica ? "SI" : "NO"], ["SONIDO", conSonido ? "SI" : "NO"], ["SACUDIDA", conSacude ? "SI" : "NO"], ["PANTALLA ENTERA", !HAYCOMPLETA ? "" : completa() ? "SI" : "NO"], ["CODIGOS", ""], ["VOLVER", ""]].forEach(([n, v], k) => {
    const i = k + 4, a = 34 + k % 2 * 128, b = 106 + (k >> 1) * 24, si = i === elegido, no = k === 3 && !HAYCOMPLETA; panel(a, b, 124, 21, si ? VERDE : "#6a5478", si ? "#8c2a9c" : "#22142c");
    const t = no ? "SIN PANTALLA ENTERA" : n + (v && " "), l = (t + v).length * 6; izq(t, a + 62 - l / 2, b + 7, 1, no ? "#6a5478" : si ? CREMA : "#d0b0d0"); izq(v, a + 62 - l / 2 + t.length * 6, b + 7, 1, v === "SI" ? VERDE : "#ff8a7a");
    zona(a - 2, b - 1, 128, 24, () => { elegido = i; ajusta(i, 1); });
  });
}
// fila de botones; el elegido va en morado
function fila(l, b, ancho) {
  // COMPARTIR va solo, en la fila de abajo; en la tabla no hay alto y van los tres juntos
  const listo = reloj > 20, junto = modo === "tabla", m = l.length - (!junto && l.at(-1)[0] === "COMPARTIR"); if (junto && l.length > 2) ancho = l.length > 3 ? 72 : 98; if (!junto && m === 1) ancho = 196;
  const chico = junto && l.length > 2, total = m * ancho + (m - 1) * 8, b0 = b;
  l.forEach(([n, f], i) => { const abajo = i >= m, a = abajo ? (W - ancho) / 2 : (W - total) / 2 + i * (ancho + 8), b = abajo ? b0 + 28 : b0, si = i === elegido % l.length; marco(a, b, ancho, 26); if (si) caja("#8c2a9c", a + 4, b + 4, ancho - 8, 18); const uno = chico || n.length * 12 > ancho - 8; letrero(n, a + ancho / 2, uno ? b + 10 : b + 6, uno ? 1 : 2, si ? CREMA : "#d0b0d0"); zona(a - 4, b - 4, ancho + 8, 34, () => { if (listo) f(); }); });
}
function enPausa() {
  escena(); velo(.72); letrero("PAUSA", W / 2, 10, 3, TURQ);
  botones().forEach(([n, f], i) => { const b = 42 + i * 26, si = i === elegido; marco(85, b, 150, 24); if (si) caja("#8c2a9c", 89, b + 4, 142, 16); letrero(n, W / 2, b + 5, 2, si ? CREMA : "#d0b0d0"); zona(80, b - 1, 160, 26, () => { elegido = i; f(); }); });
}
// ---------- compartir: una imagen cuadrada de 1080 con el puntaje, el personaje y los villanos vencidos
const ENLACE = "https://capiboro.github.io/tarrito/", queRuta = () => g.dia ? "RUTA DEL DIA " + fecha(g.dia) : g.sinfin ? SINFIN + " - " + Reglas.metros(g) + " M" : rutaDe(largo) === "PROPIA" ? "RUTA PROPIA" : "RUTA " + rutaDe(largo);
function postal() {
  const c = Object.assign(document.createElement("canvas"), { width: 270, height: 270 }), antes = [x, W, H, PISO, RX], gana = !g.fin; grande(true); PISO = 222; x = c.getContext("2d");
  try {
    paisaje(NIVELES[Math.max(0, g.nivel ?? 0)].nombre.toLowerCase(), 260); x.globalAlpha = .5; caja("#160c1c", 0, 0, 270, 142); x.globalAlpha = 1;
    x.drawImage(I.titulo, 40, 3); letrero(queRuta(), 135, 72, 2, "#ffd83c"); letrero(g.puntos, 135, 91, 6, CREMA, "#7a1420");
    letrero("PUNTOS" + (conoce() ? " DE " + letras.join("") : "") + (g.sinfin ? "" : gana ? " - RUTA COMPLETA" : " - NIVEL " + (g.nivel + 1)), 135, 137, 1, VERDE);
    const v = [...new Set([...(g.caidos || [])].reverse())].slice(0, 3).reverse(), eje = v.length ? 48 : 135, dib = animal() ? I[personaje + "_feliz"] : R.robot_feliz3;
    sombra(eje, 44, 0); x.drawImage(dib, Math.round(eje - (animal() ? 72 : 50)), PISO + 3 - dib.height);
    v.forEach((n, i) => { const s = I["villano_" + n + 3], a = 270 - v.length * 57 + i * 57 + 26; sombra(a, 40, 0); x.drawImage(s, Math.round(a - s.width / 2), PISO + 3 - s.height); });
    if (v.length) { const t = g.sinfin && g.caidos.length > 3 ? g.caidos.length + " VILLANOS VENCIDOS" : v.length > 1 ? "VILLANOS VENCIDOS" : "VENCISTE A " + VILLANOS[v[0]].nombre, l = t.length * 6 + 8, a = Math.min(268 - l / 2, 270 - v.length * 28.5 - 4); caja("#160c1c", Math.round(a - l / 2), 145, l, 13); letrero(t, Math.round(a), 148, 1, "#ff9c4a"); }
    caja("#160c1c", 0, 225, 270, 45); caja(TURQ, 0, 225, 270, 1); letrero("JUEGA GRATIS Y SUPERAME EN", 135, 228, 1, CREMA); letrero("CAPIBORO.GITHUB.IO", 135, 237, 2, VERDE); letrero("/TARRITO", 135, 252, 2, VERDE);
  } finally { [x, W, H, PISO, RX] = antes; }
  const f = Object.assign(document.createElement("canvas"), { width: 1080, height: 1080 }), k = f.getContext("2d"); k.imageSmoothingEnabled = false; k.drawImage(c, 0, 0, 1080, 1080); return f;
}
// en el celular abre el menu de compartir del telefono; en el computador, o si no se puede, la imagen queda en Descargas
let porMandar = null, avisoC = null;
function comparte() {
  const texto = "Hice " + g.puntos + " puntos en Tarrito, Ruta del Reciclaje" + (g.dia ? " (ruta del día " + fecha(g.dia) + ")" : g.sinfin ? " (sin fin)" : "") + ". ¿Me superas?", lienzo = postal(); pip(520, 1040, .12);
  porMandar = { texto, foto: new Promise(r => lienzo.toBlob(b => r(new File([b], "tarrito-" + g.puntos + ".png", { type: "image/png" })), "image/png")) }; if (!tactil) manda();
}
async function manda() {                            // el telefono exige que se abra al levantar el dedo
  const p = porMandar; porMandar = null; if (!p) return; if (p.reto) return mandaReto(p); const f = await p.foto, d = { files: [f], text: p.texto + " " + ENLACE };
  if (tactil && navigator.canShare && navigator.canShare(d)) try { await navigator.share(d); return; } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); avisoC = Date.now() + 4000;
}
addEventListener("pointerup", manda);
const guardado = () => copiado > Date.now() ? "ENLACE COPIADO - PEGALO DONDE QUIERAS" : avisoC > Date.now() ? "IMAGEN GUARDADA EN DESCARGAS" : rechazo ? "ESAS LETRAS NO SE PUEDEN USAR" : MUNDIALES.includes(rutaHoy()) && SERVIDOR && buscando ? "BUSCANDO TU PUESTO EN EL MUNDO" : g.sinfin && global()?.yo && global(SEMANA)?.yo ? "PUESTO " + global(SEMANA).yo.i + " DE LA SEMANA Y " + global().yo.i + " DE SIEMPRE" : global()?.yo ? global().yo.p > g.puntos ? "TU MEJOR " + (g.dia ? "HOY " : "") + "ES " + global().yo.p + " - PUESTO " + global().yo.i + " DE " + global().total : "PUESTO " + global().yo.i + " DE " + global().total + " EN EL MUNDO" + (conoce() ? " - SE ENVIA COMO " + lee("tarrito_letras", "") : "") : entra() ? (conoce() ? "PUESTO " + (puesto(rutaHoy(), g.puntos) + 1) + " - SE GUARDA COMO " + letras.join("") : "ENTRASTE A LA TABLA DE PUNTAJES") : mejor();
// ---------- resumen al terminar: cuanto falto para la marca propia, lo que se junto y una mision pendiente
let partida = { racha: 0, basura: 0 }, marca = { antes: 0, nueva: false };
const claveMarca = () => { const r = rutaHoy(); return r === DIA ? DIA + g.dia : r === "PROPIA" ? "PROPIA " + largo.join("-") : r; };
function anotaMarca() { if (g.reto) { marca = { antes: 0, nueva: false }; return; }                            // la marca es de esta persona en este equipo; la ruta del dia tiene una por fecha
  let l = lee("tarrito_marcas11", {}); if (!l || typeof l !== "object" || Array.isArray(l)) l = {}; const k = claveMarca(), antes = +l[k] || 0; marca = { antes, nueva: antes > 0 && g.puntos > antes };
  if (g.puntos > antes) { for (const q in l) if (q.startsWith(DIA) && q !== k) delete l[q]; l[k] = g.puntos; guarda("tarrito_marcas11", l); } if (marca.nueva) setTimeout(() => SONIDO.nivel(), 250);
}
function faltaMision() {
  const m = M(), c = porCobrar(); if (c) return c > 1 ? "TIENES " + c + " PREMIOS POR COBRAR EN MISIONES" : "TIENES UN PREMIO POR COBRAR EN MISIONES";
  const l = deHoy().map(([k, d, t], i) => [Math.min(d, m.n[k] || 0) / d, t + " " + Math.min(d, m.n[k] || 0) + "/" + d, m.c[i]]).filter(q => !q[2]).sort((a, b) => b[0] - a[0]); return l.length ? "MISION - " + l[0][1] : "3 DE 3 MISIONES DE HOY";
}
function resumen(titulo, color) {
  const p = g.puntos, { antes, nueva } = marca, u = antes ? Math.min(1, p / antes) : 1; letrero(nueva ? "NUEVO RECORD" : titulo, W / 2, nueva || titulo.length > 4 ? 9 : 6, nueva || titulo.length > 4 ? 3 : 4, nueva ? "#ffd83c" : color); letrero(p + " PUNTOS", W / 2, 40, 2, CREMA);
  letrero(nueva ? (g.fin ? "" : "RUTA COMPLETA - ") + "SUPERASTE TU MARCA POR " + (p - antes) : !antes ? "TU PRIMERA MARCA - AHORA SUPERALA" : p === antes ? "IGUALASTE TU RECORD" : "TE FALTARON " + (antes - p) + " PARA TU RECORD" + (g.dia ? " DE HOY" : ""), W / 2, 60, 1, nueva || !antes ? VERDE : "#ffd83c");
  const v = Math.round(198 * u * Math.min(1, reloj / 40)); caja("#160c1c", 60, 71, 200, 8); caja("#6a5478", 61, 72, 198, 6); caja(u === 1 ? "#ffd83c" : TURQ, 61, 72, v, 6); x.drawImage(I.vida14, 54 + v, 67);
  const c = g.caidos || []; [["lata", "BASURA", partida.basura], ["dorada", "RACHA", partida.racha], ["villano_" + (c.at(-1) || "raton") + 1, c.length === 1 ? "VILLANO" : "VILLANOS", c.length]].forEach(([n, t, q], i) => { const a = 14 + i * 99, s = I[n], e = Math.min(20 / s.height, 24 / s.width); panel(a, 84, 94, 29, "#6a5478"); x.drawImage(s, Math.round(a + 15 - s.width * e / 2), Math.round(98.5 - s.height * e / 2), Math.round(s.width * e), Math.round(s.height * e)); letrero(q, a + 61, 87, 2, CREMA); letrero(t, a + 61, 103, 1, "#b894b8"); });
  letrero(guardado(), W / 2, 117, 1, LILA); letrero(faltaMision(), W / 2, 168, 1, VERDE);
  const l = botones(), listo = reloj > 20, anchos = { 2: [196, 96], 3: [146, 70, 72], 4: [118, 44, 52, 70], 5: [64, 40, 50, 52, 74] }[l.length]; let a = 12;
  l.forEach(([n, f], i) => { const w = anchos[i], si = i === elegido % l.length, e = i || l.length > 4 ? 1 : 2; marco(a, 130, w, 34); if (si) caja("#8c2a9c", a + 4, 134, w - 8, 26); letrero(n, a + w / 2, e > 1 ? 140 : 143, e, si ? CREMA : n === "RETAR" ? "#ffd83c" : "#d0b0d0"); zona(a - 2, 126, w + 4, 40, () => { if (listo) f(); }); a += w + 4; });
}
function perdiste() {
  escena(); velo(.76); g.reto ? finReto() : resumen("FIN", "#ff5a5a");
}
function finReto() {
  const r = g.reto, d = g.puntos - r.p, gana = d > 0; letrero(gana ? "LE GANASTE A " + r.n : d ? r.n + " SIGUE GANANDO" : "EMPATE CON " + r.n, W / 2, 10, gana || !d ? 3 : 2, gana ? VERDE : "#ff8a7a", gana ? "#0f4a3a" : "#5a1420");
  [["TU", g.puntos, Reglas.metros(g), gana], [r.n, r.p, r.m, d < 0]].forEach(([n, p, m, ok], i) => { const a = 24 + i * 142; panel(a, 42, 130, 60, ok ? VERDE : "#6a5478", ok ? "#1c3a2c" : "#22142c"); letrero(n, a + 65, 49, 1, CREMA); letrero(p, a + 65, 62, 3, ok ? "#ffd83c" : "#d0b0d0"); letrero(m + " M", a + 65, 89, 1, ok ? VERDE : "#b894b8"); });
  letrero(copiado > Date.now() ? "ENLACE COPIADO - PEGALO DONDE QUIERAS" : d ? (gana ? "POR " : "TE FALTARON ") + Math.abs(d) + " PUNTOS" : "MISMOS PUNTOS", W / 2, 109, 1, "#ffd83c");
  const l = botones(), listo = reloj > 20; l.forEach(([n, f], i) => { const grande = i === 2, w = grande ? 150 : l.length > 2 ? 106 : 130, a = grande ? 85 : l.length > 2 ? 50 + i * 114 : 26 + i * 138, b = grande ? 119 : l.length > 2 ? 151 : 130, si = i === elegido % l.length; marco(a, b, w, 27); if (si) caja("#8c2a9c", a + 4, b + 4, w - 8, 19); letrero(n, a + w / 2, b + 7, 2, si ? CREMA : "#d0b0d0"); zona(a - 2, b - 2, w + 4, 31, () => { if (listo) f(); }); });
}
function pideReto() {
  const r = reto; paisaje("tarde", 60); velo(.62); letrero(r.n === "---" ? "TE RETAN" : r.n + " TE RETA", W / 2, 8, 4, "#ffd83c", "#7a1420"); const q = PERSONAJES[r.q].id, s = q === "tarrito" ? I.robot : q === "dorado" ? dora("robot") : I[q + "_quieto"]; sombra(62, 44, 0); x.drawImage(s, Math.round(62 - (s.width > 100 ? 72 : s.width / 2)), 140 - s.height);
  panel(118, 44, 192, 96, TURQ); letrero("SU MARCA EN SIN FIN", 214, 50, 1, CREMA); letrero(r.p, 214, 61, 4, "#ffd83c"); letrero(r.m + " METROS", 214, 94, 1, VERDE); const y = Reglas.AYUDAS[r.a & 3]; letrero(y ? "LOS DOS PARTEN CON " + { vida: "VIDA EXTRA", iman: "IMAN", doble: "X2" }[y] : "LA MISMA PISTA PARA LOS DOS", 214, 107, 1, "#d0b0d0"); letrero("GRATIS Y FUERA DEL RANKING", 214, 117, 1, "#d0b0d0"); letrero(tactil ? "DERECHA SALTA - IZQ. AGACHA" : "ESPACIO SALTA - ABAJO AGACHA", 214, 128, 1, TURQ);
  [["AHORA NO", 20, 110, dejaReto], ["ACEPTAR", 140, 170, aceptaReto]].forEach(([n, a, w, f], i) => { const si = i === elegido; marco(a, 146, w, 28); if (si) caja("#8c2a9c", a + 4, 150, w - 8, 20); if (!si || parpadea()) letrero(n, a + w / 2, 153, 2, si ? CREMA : "#d0b0d0"); zona(a - 2, 142, w + 4, 36, f); });
}
function vaReto() {                                 // en carrera: cuanto falta para alcanzar la marca
  const r = g.reto, u = Math.min(1, g.puntos / r.p), ya = u === 1 && g.puntos > r.p, c = ya ? VERDE : "#ffd83c", a = 172; caja("#160c1c", a, 48, 136, 26); caja(c, a, 48, 136, 1); caja(c, a, 73, 136, 1); const pone = !ya || g.t - g.paso1 > 180 || g.t % 20 < 13;
  letrero(ya ? "SUPERASTE A " + r.n : "RETO DE " + r.n, a + 68, 52, 1, pone ? c : CREMA); if (ya) letrero("+" + (g.puntos - r.p), a + 68, 61, 1, CREMA); else { letrero("FALTAN " + (r.p - g.puntos), a + 68, 61, 1, CREMA); } caja("#3a2448", a + 6, 70, 124, 2); caja(VERDE, a + 6, 70, Math.round(124 * u), 2);
}
// instrucciones: tres hojas, con los mismos dibujos del juego
const pon = (n, a, b) => { const s = I[n]; x.drawImage(s, Math.round(a - s.width / 2), Math.round(b - s.height)); };
function instrucciones() {
  paisaje("tarde", 200); velo(.78); letrero(["COMO SE JUEGA", "BASURA Y PELIGROS", "PODERES", "LOS VILLANOS", "MISIONES Y FICHAS", "RETOS Y ALBUM"][pagina], W / 2, 8, 2, TURQ);
  if (pagina === 0) {
    for (const p of ["cuerpo", "tapa"]) x.drawImage(I["corre3_" + p], 57, 29); pon("robot_cerrado", 236, 102);
    letrero("SALTAR", 84, 110, 2, CREMA); letrero(tactil ? "TOCA A LA DERECHA" : "ESPACIO", 84, 127, 1, VERDE);
    letrero("AGACHARSE", 236, 110, 2, CREMA); letrero(tactil ? "TOCA A LA IZQUIERDA" : "FLECHA ABAJO", 236, 127, 1, VERDE);
    letrero("JUNTA BASURA SIN GOLPES Y MULTIPLICA LOS PUNTOS", W / 2, 142, 1, CREMA);
  } else if (pagina === 1) {
    [["platano", 10], ["lata", 25], ["pescado", 50], ["dorada", 100]].forEach(([n, p], i) => { pon(n, 48 + i * 75, 58); letrero("+" + p, 48 + i * 75, 61, 2, VERDE); });
    ["neumatico0", "perro1", "calico1", "vuela1"].forEach((n, i) => pon(n, 40 + i * 78, i === 3 ? 139 : 128));
    letrero("ABAJO SALTA - AL MEDIO AGACHATE - ARRIBA SIGUE", W / 2, 133, 1, CREMA); letrero("AGACHADO NO JUNTAS BASURA", W / 2, 143, 1, "#ff8a7a");
  } else if (pagina === 4) {
    ficha(34, 40, 10); izq("CADA MISION DA 1 FICHA", 56, 32, 1, CREMA); izq("LAS 3 DEL DIA ABREN UN PREMIO", 56, 43, 1, VERDE);
    [["vida", "VIDA EXTRA"], ["iman", "IMAN"], ["doble", "PUNTOS X2"], ["reint", "REINTENTO"]].forEach(([q, t], i) => { const a = 46 + i * 76; panel(a - 34, 58, 68, 38, "#6a5478"); insignia(q, a, 72); letrero(t, a, 84, 1, LILA); });
    letrero("LOS PREMIOS SE USAN EN SIN FIN", W / 2, 102, 1, CREMA); letrero("DEL DIA Y SIN FIN - 3 INTENTOS GRATIS AL DIA", W / 2, 119, 1, "#ffd83c"); letrero("DESPUES, CADA INTENTO CUESTA 1 FICHA", W / 2, 130, 1, "#ffd83c"); letrero("RUTA ES PARA PRACTICAR - SIN LIMITE", W / 2, 145, 1, VERDE);
  } else if (pagina === 5) {
    [["RETAR A ALGUIEN", TURQ, "AL PERDER EN SIN FIN MANDA TU MARCA", "CORREN LA MISMA PISTA Y ES GRATIS"], ["LA SEMANA", "#ffd83c", "SIN FIN TIENE TABLA SEMANAL", "CADA LUNES PARTE DE CERO"], ["EL ALBUM", VERDE, "EN MISIONES - VILLANOS, HEROES Y MARCAS", "VILLANOS O MARCAS COMPLETAS: " + REGALO + " FICHAS"]].forEach(([t, c, d, e], i) => { const b = 29 + i * 42; panel(20, b, 280, 39, "#6a5478"); letrero(t, W / 2, b + 4, 2, c); letrero(d, W / 2, b + 20, 1, CREMA); letrero(e, W / 2, b + 29, 1, LILA); });
  } else if (pagina === 3) {
    pon("lata", 34, 70); pon("platano", 58, 70); flecha(80, 56, "der", VERDE); cubo(112, 61); flecha(134, 56, "der", VERDE); x.save(); x.beginPath(); x.rect(150, 26, 170, 92); x.clip(); x.drawImage(I.camion_raton, 160, 28); saca("vivo_raton", Math.floor(reloj / 5) % 16, 160 + TIRAS.vivo_raton[2], 28 + TIRAS.vivo_raton[3]); x.restore(); cubo(162, 45);
    letrero("CADA 4 BASURAS", 72, 82, 1, CREMA); letrero("SALE UN PAQUETE", 72, 92, 1, CREMA); letrero("CADA PAQUETE TAPA UN CAÑON DEL CAMION", W / 2, 124, 1, CREMA); letrero("TAPA LOS 3 Y EL VILLANO HUYE", W / 2, 136, 1, VERDE);
  } else [["iman", "IMAN", "ATRAE LA BASURA"], ["grito", "GRITO", "ESPANTA ANIMALES"], ["escudo", "ESCUDO", "AGUANTA UN GOLPE"], ["muerto", "MUERTO", "NO TE ATACAN"]].forEach(([n, t, d], i) => {
    const a = i % 2 * 158, b = 42 + (i >> 1) * 52; x.drawImage(I[n], Math.round(a + 30 - I[n].width / 2), Math.round(b + 18 - I[n].height / 2)); letrero(t, a + 107, b + 4, 2, i % 2 ? "#ff8a7a" : LILA); letrero(d, a + 107, b + 23, 1, CREMA);
  });
  if (pagina === 2) letrero(tactil ? "GUARDA 2 - TOCA SU CASILLA PARA USARLOS" : "GUARDA 2 - TECLAS 1 Y 2 PARA USARLOS", W / 2, 147, 1, VERDE);
  flecha(76, 160, "izq", VERDE); flecha(238, 160, "der", VERDE); letrero("VOLVER", W / 2, 159, 2, CREMA);
  for (let i = 0; i < HOJAS; i++) caja(i === pagina ? VERDE : "#6a5478", 144 + i * 9, 176, 4, 2);
  zona(56, 150, 50, 30, () => pasaHoja(-1)); zona(214, 150, 50, 30, () => pasaHoja(1)); zona(110, 150, 100, 30, irMenu);
}
const COLOR = ["#ffd83c", "#ff9c4a", "#ff6a60", LILA, "#b48cff", "#7ab0ff", TURQ, VERDE, CREMA, "#c8b8c8"];
function puntajes() {
  paisaje("noche", 200); velo(.72); letrero(copiado > Date.now() ? "ENLACE COPIADO" : avisoC > Date.now() ? "IMAGEN GUARDADA" : "MEJORES PUNTAJES", W / 2, MUNDIALES.includes(mira) ? 4 : 8, 2, "#ffd83c"); const M2 = MUNDIALES.includes(mira), alto = M2 ? 21 : 32, orilla = M2 ? mira === SEMANA ? 38 : 16 : 0, mundo = M2 && global(mira);
  letrero(mira === SINFIN ? (mundo ? "MUNDIAL " : "") + mira : mira === DIA ? (mundo ? "MUNDIAL " : "DEL DIA ") + fecha() : mira === SEMANA ? mira : "RUTA " + mira, W / 2, alto, 2, CREMA); flecha(72 - orilla, alto + 1, "izq", VERDE); flecha(242 + orilla, alto + 1, "der", VERDE);
  zona(50, alto - 6, 60, 26, () => accion("izq")); zona(210, alto - 6, 60, 26, () => accion("der"));
  const todos = !!mundo, yo = todos && !mundo.yo?.falta && mundo.yo;
  if (todos) { if (mira === SINFIN) letrero("LOS MEJORES DE SIEMPRE", W / 2, 39, 1, VERDE); if (mira === SEMANA) { letrero("PARTE DE CERO " + quedaSemana(), W / 2, 39, 1, VERDE); if (mundo.ayer) letrero("LA SEMANA PASADA GANO " + mundo.ayer.n + " CON " + mundo.ayer.p, W / 2, yo ? 144 : 138, 1, LILA); } else if (mundo.ayer) letrero("AYER GANO " + mundo.ayer.n + " CON " + mundo.ayer.p, W / 2, 39, 1, VERDE); if (yo) letrero("TU PUESTO " + yo.i + " DE " + mundo.total + " - " + yo.p + " PUNTOS", W / 2, mira === SEMANA && mundo.ayer ? 135 : 137, 1, CREMA); }
  else if (M2 && (SERVIDOR || Q.has("mundo"))) letrero(buscando ? "BUSCANDO LA TABLA MUNDIAL" : mira === SEMANA ? "LA TABLA DE LA SEMANA NECESITA INTERNET" : "SIN INTERNET - PUNTAJES DE ESTE EQUIPO", W / 2, 39, 1, LILA);
  for (let i = 0; i < LISTA; i++) { const f = (todos ? mundo.hoy : filas(mira))[i], a = i < 5 ? 84 : 238, b = M2 ? 50 + i % 5 * 17 : 58 + i % 5 * 18; if ((todos ? yo && i === yo.i - 1 : i === nuevoPuesto) && !parpadea()) continue;
    if (mira === SINFIN || mira === SEMANA) { const u = String(f ? f.p : "").length > 5; if (todos) letrero(String(i + 1).padStart(2, " ") + " " + (f ? f.n + " " + String(f.p).padStart(5, "0") : "--- -----"), a, b + (u ? 3 : 0), u ? 1 : 2, f ? COLOR[i] : "#6a5478"); else { letrero(String(i + 1).padStart(2, " ") + " " + (f ? f.n : "---"), a - 30, b, 2, f ? COLOR[i] : "#6a5478"); letrero(f ? String(f.p).padStart(5, "0") : "-----", a + 36, b - 1, 1, f ? CREMA : "#6a5478"); if (f && f.m) letrero(f.m + " M", a + 36, b + 8, 1, VERDE); } }
    else letrero(String(i + 1).padStart(2, " ") + " " + (f ? f.n + " " + String(f.p).padStart(5, "0") : "--- -----"), a, b, 2, f ? COLOR[i] : "#6a5478"); }
  fila(botones(), 151, 116);
}
function iniciales() {
  paisaje("noche", 200); velo(.72); const i = global()?.yo ? global().yo.i - 1 : puesto(rutaHoy(), g.puntos);
  letrero(rechazo ? "ELIGE OTRAS LETRAS" : i ? "PUESTO " + (i + 1) : "NUEVO RECORD", W / 2, 10, 3, "#ffd83c"); letrero(g.puntos + " PUNTOS", W / 2, 40, 2, CREMA);
  letras.forEach((c, k) => {
    const a = 100 + k * 60, si = k === cursor; if (si) { flecha(a - 5, 62, "arriba", VERDE); flecha(a - 5, 122, "abajo", VERDE); }
    if (!si || parpadea()) letrero(c, a, 78, 5, si ? CREMA : LILA); caja(si ? VERDE : "#6a5478", a - 14, 116, 28, 2);
    zona(a - 28, 54, 56, 28, () => { cursor = k; letra(-1); }); zona(a - 28, 82, 56, 24, () => { cursor = k; }); zona(a - 28, 106, 56, 32, () => { cursor = k; letra(1); });
  });
  marco(115, 143, 90, 27); letrero("OK", W / 2, 150, 2, CREMA); zona(110, 140, 100, 34, () => { cursor = 2; confirma(); });
}
function final() {
  paisaje("noche", 0); recicladora(META()); sombra(RX, 44, 0); quieto(); velo();
  velo(.6); resumen("BASURERO LIMPIO", TURQ);
}
function carteles() {
  if (g.fin) { if (modo !== "juega") velo(); const c = ALTO ? 171 : W / 2 - CORRE / 2; letrero("FIN", c, 60, 10, "#ff5a5a"); letrero(g.puntos, c, 150, 6, "#fff4c4"); if (modo === "juega") letrero(mejor(), W / 2, 208, 2, "#de76ec"); return; }
  if (g.nivel < 0) return;
  const n = NIVELES[g.nivel], otro = NIVELES[g.nivel + 1], sale = modo === "demo" && !TV && parpadea();
  if (TV) { const c = ALTO ? 162 : 219; if (g.t < 130) letrero(n.nombre, c, ALTO ? 90 : 63, 4, "#fff4c4"); return; }
  if (g.etapa !== "corre") {                       // en la meta los textos van sobre la tierra, sin tapar la maquina
    letrero(g.listo ? "NIVEL " + (g.nivel + 1) + " COMPLETO" : "RECICLANDO", 240, 238, 2, g.listo ? "#3fd9b8" : "#fff4c4");
    const extra = g.listo && otro && g.vidas < 3 ? " +1 VIDA" : "", va = g.listo && modo === "juega" ? "  START - " + (otro ? otro.nombre : "FINAL") : "";
    if (g.listo && !TV) {
      const b = g.bono; marco(150, 40, 180, 60); [["BASURA", b.pieza], ["VIDAS", b.vida], ["SIN GOLPES", b.limpio]].forEach(([n, p], i) => { if (espera > i * 14) { letrero(n, 198, 49 + i * 15, 1, "#fff4c4"); letrero("+" + p, 286, 49 + i * 15, 1, p ? "#96ff8c" : "#6a5478"); } });
    }
    letrero(g.entregadas + (g.entregadas === 1 ? " PIEZA" : " PIEZAS") + extra + (parpadea() ? va : va.replace(/./g, " ")), 240, 257, 1, "#fff4c4"); return;
  }
  if (vuelve) { letrero(Math.ceil(vuelve / 30), W / 2, 80, 10, "#fff4c4"); return; }
  if (g.pide) {                                    // practica: el juego espera la jugada correcta
    const alto = g.pide === "salto";
    if (tactil) { x.globalAlpha = .16 + .1 * Math.sin(reloj / 8); caja("#96ff8c", alto ? W / 2 : 0, 0, W / 2, H); x.globalAlpha = 1; }
    letrero(alto ? "SALTA" : "AGACHATE", W / 2 + 20, 62, 5, "#96ff8c"); letrero(tactil ? (alto ? "TOCA A LA DERECHA" : "MANTEN APRETADO A LA IZQUIERDA") : alto ? "APRIETA ESPACIO" : "MANTEN APRETADA LA FLECHA ABAJO", W / 2 + (tactil && alto ? 110 : 20), 106, 2, "#fff4c4"); return;
  }
  if (g.casillas.some(t => t) && modo === "juega" && g.t >= 130 && !(g.jefe && g.jefe.t < 110) && !lee("tarrito_poderes", false)) cinta([tactil ? "TOCA LA CASILLA PARA USARLO" : "USA EL PODER CON 1 O 2"], 54, "#ffd83c");
  else if (g.jefe && g.jefe.tapados && !g.jefe.fase && !g.jefe.sale && modo === "juega" && !lee("tarrito_cubos", false)) cinta(["JUNTA 4 BASURAS - SALE UN PAQUETE", "TAPA LOS 3 CAÑONES"], 48, "#ffd83c");
  if (g.guia >= 0 && g.t >= 130) letrero("PRACTICA", W / 2, 110, 2, "#96ff8c");
  if (g.jefe && !g.jefe.fuera && (g.jefe.fase === "entra" || g.jefe.fase === "habla" || g.jefe.sale)) {
    if (g.jefe.gana) { if (g.jefe.fin < HUIDA.sube + 20) letrero("VENCIDO!", W / 2 - 40, 62, 5, "#96ff8c"); else if (g.jefe.fin > HUIDA.vuela + 14) letrero("+" + g.premio.puntos + (g.premio.vida ? " Y +1 VIDA" : " PUNTOS"), W / 2 - 40, 70, 3, "#ffd83c"); }
    else letrero(VILLANOS[g.villano].nombre, W / 2, 50, 3, "#ffd83c", "#7a1420");
  }
  if (g.sinfin && g.t < 130) { letrero(SINFIN, W / 2 + 20, 64, 5, "#fff4c4"); letrero("AGUANTA LO QUE PUEDAS", W / 2 + 20, 108, 2, "#96ff8c"); }
  else if (g.t < 130) { letrero("NIVEL " + (g.nivel + 1), W / 2 + 20, 64, 5, "#fff4c4"); letrero(n.nombre + " - " + g.ruta / Reglas.METRO + " M", W / 2 + 20, 108, 2, "#96ff8c"); if (g.dia) letrero("RUTA DEL DIA " + fecha(g.dia), W / 2 + 20, 130, 1, "#ffd83c"); }
  if (sale) letrero("START", W / 2, 246, 2, "#fff4c4");
}
let hoja;                                          // detras de la pausa y del fin va la escena del juego, reducida
const escena = () => {
  hoja ??= Object.assign(document.createElement("canvas"), { width: 480, height: 270 }); grande(true); x = hoja.getContext("2d");
  try { pintar(g); } finally { x = pincel; grande(false); } x.imageSmoothingEnabled = true; x.drawImage(hoja, 0, 0, W, H);
};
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
// ---------- misiones: 3 por dia, iguales para todos. Cada una da 1 ficha; las 3 abren la casilla de la semana. Sirven los tres modos
// [que se cuenta, cuanto, texto, dibujo]; las que empiezan con ! valen el maximo alcanzado y no la suma
const MISIONES = [
  [["lata", 30, "JUNTA 30 LATAS", "lata"], ["platano", 30, "JUNTA 30 PLATANOS", "platano"], ["pescado", 14, "JUNTA 14 PESCADOS", "pescado"], ["pieza", 80, "JUNTA 80 BASURAS", "platano"], ["metro", 600, "CORRE 600 METROS", "robot"], ["poder", 4, "USA 4 PODERES", "iman"]],
  [["villano", 2, "VENCE A 2 VILLANOS", "villano_raton1"], ["dorada", 10, "JUNTA 10 LATAS DORADAS", "dorada"], ["nivel", 2, "COMPLETA 2 NIVELES", "robot"], ["!racha", 3, "LLEGA AL MULTIPLICADOR X3", "lata"], ["pieza", 160, "JUNTA 160 BASURAS", "pescado"], ["metro", 1200, "CORRE 1200 METROS", "robot"], ["tapa", 7, "TAPA 7 CAÑONES", "villano_mosca1"]],
  [["limpioV", 1, "VENCE A UN VILLANO SIN GOLPES", "villano_esmog1"], ["limpioN", 1, "COMPLETA UN NIVEL SIN GOLPES", "robot"], ["!racha", 4, "LLEGA AL MULTIPLICADOR X4", "dorada"], ["villano", 4, "VENCE A 4 VILLANOS", "villano_bolsa1"], ["!puntos", 12000, "HAZ 12000 PUNTOS DE UNA VEZ", "dorada"]]];
const CAMINO = [["iman"], ["ficha", 2], ["doble"], ["ficha", 2], ["reint"], ["vida"], ["ficha", 5]], PREMIOS = { vida: "VIDA EXTRA", iman: "IMAN AL PARTIR", doble: "PUNTOS X2", reint: "REINTENTO" };
function deHoy(d = hoy()) { const n = Math.floor(Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100) / 864e5), usadas = []; return MISIONES.map((l, i) => { let k = (n * [1, 3, 2][i] + i) % l.length; while (usadas.includes(l[k][0])) k = (k + 1) % l.length; usadas.push(l[k][0]); return l[k]; }); }
let mis = null, avisoM = 0, ganaste = null;
const guardaM = () => guarda("tarrito_misiones", mis), lista = i => (mis.n[deHoy(mis.d)[i][0]] || 0) >= deHoy(mis.d)[i][1];
function M() {                                      // lo guardado; al cambiar el dia cobra solo lo que quedo listo y parte de nuevo
  const ent = v => Number.isInteger(v) && v > 0 ? Math.min(v, 99) : 0;
  if (!mis) { const l = lee("tarrito_misiones", null) || {}; mis = { d: l.d || hoy(), n: l.n || {}, c: [0, 1, 2].map(i => !!(l.c && l.c[i])), camino: Math.min(7, ent(l.camino)), hecho: !!l.hecho, fichas: ent(l.fichas), premios: Object.fromEntries(Object.keys(PREMIOS).map(k => [k, ent(l.premios && l.premios[k])])), usados: l.usados || {} }; }
  if (mis.d !== hoy()) { [0, 1, 2].forEach(i => { if (!mis.c[i] && lista(i)) cobraYa(i); }); Object.assign(mis, { d: hoy(), n: {}, c: [false, false, false], hecho: false, usados: {}, camino: mis.camino % 7 }); guardaM(); }
  return mis;
}
function cobraYa(i) {
  mis.c[i] = true; mis.fichas = Math.min(99, mis.fichas + 1); if (mis.hecho || mis.c.includes(false)) return null;
  const [q, n] = CAMINO[mis.camino]; mis.camino++; mis.hecho = true; if (q === "ficha") mis.fichas = Math.min(99, mis.fichas + n); else mis.premios[q]++; return q === "ficha" ? "+" + n + " FICHAS" : PREMIOS[q];
}
function cobra(i) { const m = M(); if (m.c[i] || !lista(i)) return pip(200, 120, .12); const p = cobraYa(i); guardaM(); reloj = 0; if (p) { ganaste = { p, t: 240, q: CAMINO[m.camino - 1][0] }; SONIDO.nivel(); } else SONIDO.racha(); }
const porCobrar = () => { const m = M(); return [0, 1, 2].filter(i => !m.c[i] && lista(i)).length; };
function suma(k, v) { const m = M(), antes = [0, 1, 2].map(lista); m.n[k] = k[0] === "!" ? Math.max(m.n[k] || 0, v) : (m.n[k] || 0) + v; if ([0, 1, 2].some(i => !antes[i] && lista(i))) { avisoM = 150; [784, 988, 1319].forEach((f, i) => setTimeout(() => pip(f, f, .12), 150 + i * 90)); guardaM(); } }
function cuentaM(e) {
  if (g.guia >= 0) return; if (!PRUEBA) anotaA(e); const v = g.vistoM ??= { bolsa: { platano: 0, lata: 0, pescado: 0, dorada: 0 }, m: 0 };
  if (e === "traga" || e === "racha") { for (const k in g.bolsa) { const d = g.bolsa[k] - v.bolsa[k]; if (d) { v.bolsa[k] = g.bolsa[k]; suma(k, d); suma("pieza", d); partida.basura += d; } } partida.racha = Math.max(partida.racha, g.racha); suma("!racha", Reglas.multiplica(g)); suma("!puntos", g.puntos); }
  const m = Math.floor((g.mundo - g.pelea) / Reglas.METRO); if (m > v.m) { suma("metro", m - v.m); v.m = m; }
  if (e === "usa" || e === "grito") suma("poder", 1); if (e === "tapa") suma("tapa", 1);
  if (e === "jefe") v.limpio = true; if (e === "golpe") v.limpio = false; if (e === "averia") { suma("villano", 1); if (v.limpio) suma("limpioV", 1); }
  if (e === "nivel") { suma("nivel", 1); suma("!puntos", g.puntos); if (!g.golpeado) suma("limpioN", 1); }
  if (["fin", "nivel", "averia"].includes(e)) guardaM();
}
// ---------- album: peleas con cada villano y marcas personales. Va en su propia clave y sin numero de version: no se reinicia con las tablas
const QUIENES = [["raton", "RATON", 61, 79], ["mosca", "BARON", 61, 86], ["bolsa", "BOLSA", 73, 79], ["esmog", "SMOG", 61, 81]], REGALO = 5;
let alb = null, hojaA = 0, regaloA = 0;             // hojaA: 0 villanos, 1 heroes, 2 marcas
function A() {                                      // v: por villano [vencido, perdidas contra el, vencido sin golpes]; m: lo mejor de cada marca
  if (alb) return alb; const l = lee("tarrito_album", null) || {}, e = q => Number.isInteger(q) && q > 0 ? Math.min(q, 9999999) : 0, o = q => q && typeof q === "object" ? q : {};
  return alb = { v: Object.fromEntries(QUIENES.map(([k]) => [k, [0, 1, 2].map(i => e(o(o(l.v)[k])[i]))])), m: Object.fromEntries(["metros", "multi", "perfecto", "villanos", "nivel", "puntos"].map(k => [k, e(o(l.m)[k])])), dado: [0, 1].map(i => o(l.dado)[i] === true) };
}
const METAS = [["500 M", "EN SIN FIN", "metros", 500], ["1500 M", "EN SIN FIN", "metros", 1500], ["3000 M", "EN SIN FIN", "metros", 3000], ["X4", "MULTIPLICADOR", "multi", 4], ["NIVEL PERFECTO", "SIN GOLPES", "perfecto", 1], ["3 VILLANOS", "EN UNA CARRERA", "villanos", 3], ["RUTA COMPLETA", "LOS 3 NIVELES", "nivel", 3], ["50000", "PUNTOS", "puntos", 50000]];
function anotaA(e) {
  const a = A(), sube = (k, n) => { if (n > a.m[k]) a.m[k] = n; }, w = a.v[g.villano];
  if (e === "traga" || e === "racha") sube("multi", Reglas.multiplica(g));
  if (e === "jefe") g.limpioA = true; if (e === "golpe") g.limpioA = false;
  if (e === "averia" && w) { w[0]++; anotaP(g.villano, 0); if (g.limpioA) w[2]++; sube("villanos", (g.caidos || []).length); }
  if (e === "nivel") { sube("nivel", g.nivel + 1); if (!g.golpeado) sube("perfecto", 1); }
  if (e === "fin" && w && g.jefe && !g.jefe.fuera && !g.jefe.gana && ["entra", "habla"].indexOf(g.jefe.fase) < 0) { w[1]++; anotaP(g.villano, 1); }      // solo si cayo peleando
  if (["fin", "nivel", "averia"].includes(e)) { sube("puntos", g.puntos); if (g.sinfin) sube("metros", Reglas.metros(g)); guarda("tarrito_album", a); if (e !== "averia") mandaPeleas(); }
}
// las peleas tambien se suman, sin decir quien jugo, a un total de todos: sirve para ajustar la dificultad. Sin internet quedan para la proxima vez
function anotaP(k, i) { if (!SERVIDOR || TV) return; let c = lee("tarrito_peleas", null); if (!c || c.v !== +EDICION || !c.l || typeof c.l !== "object") c = { v: +EDICION, l: {} }; const q = Array.isArray(c.l[k]) ? c.l[k] : c.l[k] = [0, 0]; q[i] = Math.min(200, (q[i] || 0) + 1); guarda("tarrito_peleas", c); }
let mandando = false; async function mandaPeleas() {
  const c = lee("tarrito_peleas", null); if (!SERVIDOR || TV || mandando || !c) return; mandando = true;
  try {
    const r = await fetch(SERVIDOR + "/peleas", { method: "POST", body: JSON.stringify(c), signal: AbortSignal.timeout(8000) }); if (r.status >= 500 || r.status === 429) return;
    const n = lee("tarrito_peleas", null); if (!n || n.v !== c.v) return; const l = {}; for (const k in n.l) { const q = n.l[k].map((v, i) => Math.max(0, v - (c.l[k]?.[i] || 0))); if (q[0] + q[1]) l[k] = q; }      // lo que se jugo mientras se mandaba queda
    guarda("tarrito_peleas", Object.keys(l).length ? { v: n.v, l } : null);
  } catch { } finally { mandando = false; }
}
const cuentaA = i => i === 2 ? METAS.filter(([, , k, n]) => A().m[k] >= n).length : i ? [0, 1, 2].filter(abiertoH).length : QUIENES.filter(([k]) => A().v[k][0]).length;
function irAlbum() {                                // completar una hoja da 5 fichas, una sola vez
  const a = A(); modo = "album"; reloj = 0; regaloA = 0; carta = null; filaA = 1; colA = 0; [4, 8].forEach((n, i) => { if (!a.dado[i] && cuentaA(i * 2) === n) { a.dado[i] = true; M().fichas = Math.min(99, M().fichas + REGALO); regaloA += REGALO; hojaA = i * 2; } });
  if (regaloA) { guarda("tarrito_album", a); guardaM(); SONIDO.nivel(); } else pip(440, 880, .1);
}
const sombras = {}; function silueta(n) {
  if (sombras[n]) return sombras[n]; const s = I[n], c = document.createElement("canvas"); c.width = s.width; c.height = s.height; const k = c.getContext("2d"); k.drawImage(s, 0, 0); k.globalCompositeOperation = "source-in"; k.fillStyle = "#4a3858"; k.fillRect(0, 0, c.width, c.height); return sombras[n] = c;
}
// en el album cada villano reacciona a como te va con el: si te ha ganado mas, se burla; si lo has vencido mas, se enoja; empatados o sin pelear, espera
const animoA = ([v, d]) => d > v ? "burla" : v > d ? "enojo" : "";
function medalla(a, b, c) { const d = (q, k) => { for (let y = -q; y <= q; y++) { const w = Math.round(Math.sqrt(q * q + q - y * y)); caja(k, a - w, b + y, 2 * w + 1, 1); } }; d(7, "#160c1c"); d(6, c); if (c === "#ffd83c") caja("#fff6b0", a - 3, b - 3, 3, 3); }
// cartas del album: se tocan para verlas en grande y otra vez para darlas vuelta. La historia de un villano se gana venciendolo sin golpes; la de un heroe, abriendolo
const HISTORIAS = ["SE CORONO REY DE LA ALCANTARILLA Y GOBIERNA DESDE UNA LATA DE SARDINAS. PARA EL, RECICLAR ES ROBARLE EL TESORO. ACOMPAÑADO DE SUS RATONILES SEGUIDORES, BUSCA DOMINAR EL BASURERO.",
  "TOMA EL TE A LAS CINCO, AUNQUE ESTE PODRIDO. EL HEDOR Y LA INMUNDICIA DE UN PAÑAL ES EL MAS EXQUISITO Y REFINADO MANJAR. SU SERVIDUMBRE DE MOSQUITAS CUMPLE TODOS SUS CAPRICHOS.",
  "LA USARON CINCO MINUTOS Y LA BOTARON. DESDE ENTONCES GUARDA TODO LO QUE OTROS TIRAN. TANTA SUCIEDAD DIO VIDA A LAS BOLSITAS QUE LA ACOMPAÑAN.",
  "ES EL GAS QUE NADIE ADMITE HABER SOLTADO. USA CHALECO REFLECTANTE PARA QUE LO VEAN, AUNQUE TAPE TODA LA CALLE. FETIDOS OLORES LO SIGUEN COMO GUIA ESPIRITUAL."];
// heroes: personaje, nombre, nombre cientifico, dibujo, su columna del medio, escenas del dorso (40 cuadros cada una) e historia
const HEROES = [["tarrito", "TARRITO", "TARRITUS RECICLENSIS", "robot_feliz3", 50, ["tarrito_canon"], "UN ROBOT CONSTRUIDO POR BORO Y EDUCADO POR KARYU. MISION: APOYO LOGISTICO EN HIGIENE Y RECOLECCION DE RECURSOS RENOVABLES."],
  ["mapache", "BORO", "PROCYON LOTOR", "mapache_feliz", 76, ["boro_hurga", "boro_taller"], "MAPACHE INVENTOR Y CACHURERO. VIVE EN EL BASURERO JUNTO A KARYU. UN POCO TACITURNO Y CON OJERAS, SE QUEDA HASTA TARDE REVISANDO LA BASURA Y PENSANDO EN NUEVOS INVENTOS. CREADOR DE TARRITO."],
  ["tlacuache", "KARYU", "DIDELPHIS VIRGINIANA", "tlacuache_feliz", 79, ["karyu_sillon"], "TLACUACHE LECTORA Y ANSIOSA. VIVE EN EL BASURERO JUNTO A BORO. DISFRUTA DORMIR Y ESCAPA DE SUS RESPONSABILIDADES HACIENDOSE LA MUERTA. ENSEÑO A TARRITO LAS ARTES DEL MUERTEJUTSU."]];
const abiertoH = i => usables().some(p => p.id === HEROES[i][0]);
const mezcla = (p, q, t) => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), u = f(p), v = f(q); return "#" + u.map((n, i) => Math.round(n + (v[i] - n) * t).toString(16).padStart(2, "0")).join(""); };
const metal = c => [c, mezcla(c, "#ffffff", .55), mezcla(c, "#160c1c", .5)], ORO = ["#e89a20", "#ffe890", "#8a4a10"], GRIS = ["#5a4868", "#7a688a", "#33243c"], APAGADO = "#5a4868", BORDE = "#7a688a";
const COLORV = ["#b8743c", "#d83c78", "#70b428", "#8a5cd0"].map(metal), COLORH = ["#ecc41c", "#a040b8", "#d83a28"].map(metal), FONDOV = ["#3c9aa8", "#c84888", "#58a838", "#e08838"], FONDOH = ["#a848c8", "#28a898", "#4868e0"];
// lo que no cambia se dibuja una vez y se guarda: marcos, rayos y contornos
const hechosA = {}, unaVez = (k, w, h, pinta) => { if (hechosA[k]) return hechosA[k]; const c = document.createElement("canvas"); c.width = w; c.height = h; pinta(c.getContext("2d")); return hechosA[k] = c; };
function marcoC(a, b, w, h, m, brillo) {            // metal de 4 px con esquinas cortadas y destellos en diagonal, como las cartas de codigos
  const u = (Math.floor(brillo / 4) * 4 % 92 + 92) % 92;
  x.drawImage(unaVez(["marco", w, h, m[0], u].join(), w, h, k => {
    for (let j = 5; j < h - 5; j++) caja(j % 2 ? "#22142e" : "#261734", 5, j, w - 10, 1, k);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = Math.min(i, j, w - 1 - i, h - 1 - j), c = Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j); if (c < 4 || e > 5) continue; const d = (i + j - u + 92) % 92; caja(e === 0 || c < 6 ? "#160c1c" : e === 5 ? m[2] : d < 7 || d > 9 && d < 12 ? m[1] : e === 1 ? mezcla(m[0], m[1], .35) : m[0], i, j, 1, 1, k); }
  }), a, b);
}
const rayos = (w, h, c) => unaVez(["rayos", w, h, c].join(), w, h, z => {
  const P = [.72, .55, .36, .16].map(t => mezcla(c, "#120a1c", t)), B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i - w / 2 + .5, v = j - h * .55, t = (Math.atan2(v, u) + Math.PI) / (2 * Math.PI) * 24, l = 1 - Math.hypot(u, v) / (w * .62), n = Math.max(0, Math.min(2.99, l * 2.1 + (Math.floor(t) % 2 ? .75 : 0))), r = n % 1; caja(P[Math.floor(n) + (r > .6 && r > B[j % 4][i % 4] / 16 ? 1 : 0)], i, j, 1, 1, z); }
});
const ventana = (a, b, w, h, c, m) => { caja(m[1], a, b, w, h); x.drawImage(rayos(w - 2, h - 2, c), a + 1, b + 1); };
const estrella = (a, b, n) => { caja("#fff", a, b - n, 1, 2 * n + 1); caja("#fff", a - n, b, 2 * n + 1, 1); };
const placa = (s, m, b, c) => { const e = s.length > 13 ? 1 : 2, w = e > 1 ? s.length * 12 + 9 : s.length * 6 + 16, a = m - Math.ceil(w / 2); caja("#160c1c", a - 2, b - 1, w + 4, 20); caja(c[0], a - 1, b, w + 2, 18); caja(mezcla(c[0], "#160c1c", .72), a, b + 1, w, 16); letrero(s, m, b + (e > 1 ? 2 : 5), e, CREMA); };
function conLuz(n, sombra, i, a, b, e, c) {         // cuadro i de una hoja (o el dibujo entero) con un borde luminoso alrededor; e es cuantas veces mas grande
  const im = sombra ? silueta(n) : I[n], [w, h] = TIRAS[n] || [im.width, im.height], W2 = w * e + 2, H2 = h * e + 2;
  x.drawImage(unaVez(["luz", n, sombra, i, e, c].join(), W2, H2, k => {
    k.imageSmoothingEnabled = false; const p = (u, v) => k.drawImage(im, i % 8 * w, (i >> 3) * h, w, h, u, v, w * e, h * e);
    [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(q => p(...q)); k.globalCompositeOperation = "source-in"; k.fillStyle = c; k.fillRect(0, 0, W2, H2); k.globalCompositeOperation = "source-over"; p(1, 1);
  }), Math.round(a) - 1, Math.round(b) - 1);
}
const renglones = (t, n) => { const o = []; let l = ""; for (const w of t.split(" ")) if ((l + " " + w).trim().length > n) { o.push(l); l = w; } else l = (l + " " + w).trim(); o.push(l); return o; };
const metalV = i => { const [v, , s] = A().v[QUIENES[i][0]]; return !v ? GRIS : s ? ORO : COLORV[i]; }, metalH = i => abiertoH(i) ? COLORH[i] : GRIS, claro = m => m === GRIS ? BORDE : mezcla(m[1], "#ffffff", .3);
function cartaV(i, a) {                             // villano en chico, 108x164
  const [k, n, cx, pie] = QUIENES[i], q = A().v[k], [v, d, s] = q, m = a + 54, M = metalV(i), hoja = "vivo_" + k; marcoC(a, 70, 108, 164, M, s ? reloj : 20 * i); ventana(a + 8, 78, 92, 76, v ? FONDOV[i] : APAGADO, M);
  if (v) [[16, 88, 2], [91, 96, 2], [18, 126, 1]].forEach(([p, b, t]) => estrella(a + p, b, t));
  const h = animoA(q), t = (reloj + i * 35) % 140, va = h && t < 60, f = va ? (h === "burla" ? 16 : 28) + Math.floor(t / 5) : Math.floor((h ? t - 60 : t) / 5) % 16;      // 60 pasos de gesto y 80 de descanso, cada uno a su tiempo
  conLuz(hoja, !v, f, m - cx, 149 - pie, 1, claro(M)); if (va && t > 8 && t < 56) letrero(h === "burla" ? "JA JA" : "GRRR", a + 27 + (h === "burla" || t % 4 < 2 ? 0 : 1), 82 - (h === "burla" && t % 16 < 8 ? 1 : 0), 1, h === "burla" ? "#ffd83c" : "#ffb0a0");
  placa(v ? n : "???", m, 150, M); letrero("LO VENCISTE", m - 12, 173, 1, VERDE); letrero(v, m + 38, 173, 1, CREMA); letrero("TE GANO", m - 24, 184, 1, "#ff8a7a"); letrero(d, m + 38, 184, 1, CREMA); barra(m - 45, 195, 90, 7, v, d);
  if (s) { medalla(m - 36, 213, "#ffd83c"); letrero("SIN GOLPES", m + 9, 210, 1, "#ffd83c"); } else (v ? ["FALTA", "SIN GOLPES"] : [v + d ? "SIN VENCER" : "SIN PELEAR"]).forEach((t, j) => letrero(t, m, 207 + j * 10, 1, "#a88ab0"));
}
const barra = (a, b, w, h, v, d) => { caja("#160c1c", a, b, w, h); if (v + d) { const u = Math.round((w - 2) * v / (v + d)); caja(VERDE, a + 1, b + 1, u, h - 2); caja("#ff6a60", a + 1 + u, b + 1, w - 2 - u, h - 2); } };
function cartaH(i, a, w = 144) {                    // heroe en chico
  const [, n, ciencia, im, medio] = HEROES[i], ab = abiertoH(i), m = a + w / 2, M = metalH(i); marcoC(a, 70, w, 164, M, 30 * i); ventana(a + 8, 78, w - 16, 80, ab ? FONDOH[i] : APAGADO, M);
  if (ab) [[16, 92, 3], [w - 20, 88, 2], [w - 17, 128, 2]].forEach(([p, b, t]) => estrella(a + p, b, t)); conLuz(im, !ab, 0, m - medio, 154 - I[im].height, 1, claro(M)); placa(ab ? n : "???", m, 153, M);
  const l = ab ? renglones(ciencia, 16) : ["PERSONAJE", "SECRETO"]; l.forEach((q, j) => letrero(q, m, 200 - l.length * 6 + j * 12, 1, ab ? M[1] : "#a88ab0"));
}
// carta en grande: 188x254, con los dibujos al doble
const CA = 146, CB = 8, CW = 188, CH = 254, NOMBREV = i => VILLANOS[QUIENES[i][0]].nombre, recuadro = (b, h, M) => { caja(mezcla(M[0], "#160c1c", .35), CA + 10, b, CW - 20, h); caja("#160c1c", CA + 11, b + 1, CW - 22, h - 2); };
function frente(vil, i) {
  const M = vil ? metalV(i) : metalH(i), ab = M !== GRIS, alto = vil ? 138 : 190; marcoC(CA, CB, CW, CH, M, reloj); ventana(CA + 8, CB + 9, CW - 16, alto, ab ? (vil ? FONDOV : FONDOH)[i] : APAGADO, M);
  if (ab) [[22, 36, 3], [164, 30, 2], [168, 104, 3], [18, 120, 2], [30, 74, 1]].forEach(([p, b, t]) => estrella(CA + p, b, t)); x.save(); x.beginPath(); x.rect(CA + 6, CB + 6, CW - 12, alto + 12); x.clip();
  if (vil) { const [k, , cx, pie] = QUIENES[i]; conLuz("vivo_" + k, !ab, Math.floor(reloj / 5) % 16, 240 - cx * 2 - (k === "mosca" ? 10 : 0), 150 - pie * 2, 2, claro(M)); } else { const [, , , im, medio] = HEROES[i]; conLuz(im, !ab, 0, 240 - medio * 2, (i ? 192 : 184) - I[im].height * 2, 2, claro(M)); }
  x.restore(); placa(!ab ? "???" : vil ? NOMBREV(i) : HEROES[i][1], 240, vil ? 146 : 198, M);
  if (!vil) return ab ? letrero(HEROES[i][2], 240, 232, 1, M[1]) : ["TERMINA LA RUTA " + PERSONAJES.find(p => p.id === HEROES[i][0]).ruta, "SIN UN SOLO GOLPE"].forEach((t, j) => letrero(t, 240, 226 + j * 12, 1, CREMA));
  const [v, d, s] = A().v[QUIENES[i][0]]; if (ab) letrero("- " + VILLANOS[QUIENES[i][0]].frases[[0, 1, 2, 1][i]] + " -", 240, 171, 1, M[1]);
  recuadro(184, 46, M); letrero("LO VENCISTE", CA + 50, 191, 1, VERDE); letrero(v, CA + 50, 203, 2, CREMA); letrero("TE GANO", CA + 138, 191, 1, "#ff8a7a"); letrero(d, CA + 138, 203, 2, CREMA); barra(CA + 13, 220, 162, 7, v, d);
  if (s) { medalla(CA + 38, 244, "#ffd83c"); letrero("VENCIDO SIN GOLPES", 252, 241, 1, "#ffd83c"); } else letrero(ab ? "FALTA VENCERLO SIN GOLPES" : v + d ? "SIN VENCER" : "SIN PELEAR", 240, 241, 1, "#b894b8");
}
function dorso(vil, i) {
  const M = vil ? metalV(i) : metalH(i), lee_ = vil ? A().v[QUIENES[i][0]][2] > 0 : abiertoH(i), n = M === GRIS ? "???" : vil ? NOMBREV(i) : HEROES[i][1], chico = n.length > 13; marcoC(CA, CB, CW, CH, M, reloj); letrero(n, 240, chico ? 22 : 19, chico ? 1 : 2, M[1]); caja(M[1], CA + 34, 38, 120, 78); caja("#160c1c", CA + 35, 39, 118, 76);
  const a = CA + 37, b = 41; if (!lee_) { x.drawImage(rayos(114, 72, APAGADO), a, b); letrero("?", 240, 56, 6, "#a88ab0"); }
  else if (vil) { const k = QUIENES[i][0], [, , vx, vy] = TIRAS["vivo_" + k]; x.save(); x.beginPath(); x.rect(a, b, 114, 72); x.clip(); x.drawImage(I["camion_" + k], 38, 25, 114, 72, a, b, 114, 72); saca("vivo_" + k, Math.floor(reloj / 5) % 16, a + vx - 38, b + vy - 25); x.restore(); }
  else { const l = HEROES[i][5], f = Math.floor(reloj / 5), e = f % 40; x.drawImage(I[l[Math.floor(f / 40) % l.length]], e % 8 * 114, (e >> 3) * 72, 114, 72, a, b, 114, 72); }
  recuadro(122, 130, M); const l = lee_ ? renglones(vil ? HISTORIAS[i] : HEROES[i][6], 26) : renglones(vil ? "VENCELO SIN RECIBIR GOLPES PARA LEER SU HISTORIA" : "ABRE ESTE PERSONAJE PARA LEER SU HISTORIA", 24), y = Math.round(187 - (l.length * 13 - 6) / 2); x.drawImage(unaVez(["texto", l.join()].join(), 480, 270, k => { const antes = x; x = k; try { l.forEach((t, j) => letrero(t, lee_ ? CA + 16 + (t.length * 6 - 1) / 2 : 240, y + j * 13, 1, CREMA)); } finally { x = antes; } }), 0, 0);
}
let carta = null, filaA = 1, colA = 0;              // carta abierta { i, dorso, pasa: "abre" o "gira" }; con teclas: fila 0 pestañas, 1 cartas, 2 volver
const enHoja = () => hojaA ? 3 : 4, sitioA = i => hojaA ? [18 + i * 150, 144] : [18 + i * 112, 108], ABRE = 14, GIRA = 24;
function abreHoja(i) { hojaA = (i + 3) % 3; colA = 0; reloj = 0; pip(440, 520, .05); }
function abreCarta(i) { colA = i; filaA = 1; carta = { i, dorso: false, pasa: "abre" }; reloj = 0; pip(440, 880, .1); }
function pasaCarta(d) { colA = carta.i = (carta.i + d + enHoja()) % enHoja(); carta.dorso = false; carta.pasa = ""; reloj = 0; pip(440, 520, .05); }
function giraCarta() { if (carta.pasa === "gira" && reloj < GIRA) return; carta.dorso = !carta.dorso; carta.pasa = "gira"; reloj = 0; pip(520, 780, .08); }
function cierraCarta() { carta = null; reloj = 0; pip(520, 330, .08); }
function teclaA(a, h, v) {
  if (carta) return a === "volver" ? cierraCarta() : h ? pasaCarta(h) : a === "ok" || v ? giraCarta() : 0; if (a === "volver") return irMisiones(); regaloA = 0;
  if (v) { filaA = Math.max(0, Math.min(2, filaA + v)); if (filaA === 1 && hojaA === 2) filaA += v; reloj = 0; return pip(440, 520, .05); }
  if (h) { if (filaA !== 1 || hojaA === 2) return abreHoja(hojaA + h); colA = (colA + h + enHoja()) % enHoja(); reloj = 0; return pip(440, 520, .05); }
  if (a === "ok") filaA === 1 && hojaA < 2 ? abreCarta(colA) : filaA === 0 && hojaA < 2 ? (filaA = 1, reloj = 0, pip(440, 520, .05)) : irMisiones();
}
const chicaA = (i, a, w) => hojaA ? cartaH(i, a, w) : cartaV(i, a);
function cartaGrande() {
  const { i, pasa } = carta, n = enHoja(), vil = !hojaA; if (pasa === "abre" && reloj < ABRE) {
    const u = 1 - (1 - reloj / ABRE) ** 3, [a, w] = sitioA(i), p = (q, r) => Math.round(q + (r - q) * u); hojaCartas(); x.fillStyle = "rgba(18,8,28," + .6 * u + ")"; x.fillRect(0, 0, W, H); return estira(() => frente(vil, i), p(a, CA), p(70, CB), p(w, CW), p(164, CH));
  }
  [[(i + n - 1) % n, 6], [(i + 1) % n, 382]].forEach(([q, a]) => chicaA(q, a, 108)); x.fillStyle = "rgba(18,8,28,.62)"; x.fillRect(0, 0, W, H);
  const u = pasa === "gira" && reloj < GIRA ? Math.cos(Math.PI * reloj / GIRA) : -1, cara = u > 0 ? !carta.dorso : carta.dorso, w = Math.max(3, Math.round(CW * Math.abs(u)));
  const pinta = () => (cara ? dorso : frente)(vil, i); if (w < CW) estira(pinta, 240 - w / 2, CB, w, CH); else pinta();
  flecha(133, 130, "izq", VERDE); flecha(341, 130, "der", VERDE); letrero("TOCA LA CARTA", 66, 247, 1, "#ffd83c"); letrero("PARA DARLA VUELTA", 66, 258, 1, "#ffd83c"); marco(360, 242, 108, 24); caja("#8c2a9c", 364, 246, 100, 16); letrero("VOLVER", 414, 247, 2, CREMA);
  zona(CA, CB, CW, CH, giraCarta); zona(0, 60, CA - 4, 176, () => pasaCarta(-1)); zona(CA + CW + 4, 60, 142, 176, () => pasaCarta(1)); zona(350, 238, 130, 32, cierraCarta);
}
let papelA = null; function estira(pinta, a, b, w, h) {      // dibuja la carta aparte y la pone mas angosta o mas chica
  const v = x; papelA ||= Object.assign(document.createElement("canvas"), { width: 480, height: 270 }); x = papelA.getContext("2d"); x.clearRect(0, 0, 480, 270); try { pinta(); } finally { x = v; } x.drawImage(papelA, CA, CB, CW, CH, Math.round(a), b, w, h);
}
function album() {                                  // a 480x270 para que los dibujos vayan en su tamaño real
  paisaje("noche", 300); velo(.8); if (carta) return cartaGrande(); hojaCartas(true);
}
function hojaCartas(zonas_) {
  const z = A(), toca = (...q) => { if (zonas_) zona(...q); }; letrero("ALBUM DEL BASURAL", 240, 8, 3, TURQ);
  ["VILLANOS", "HEROES", "MARCAS"].forEach((q, i) => { const a = 18 + i * 150, si = i === hojaA; panel(a, 38, 144, 26, si ? !filaA && !tactil ? "#ffd83c" : CREMA : "#6a5478", si ? "#5a2068" : "#22142c"); letrero(q, a + 58, 44, 2, si ? CREMA : "#b894b8"); letrero(cuentaA(i) + "/" + [4, 3, 8][i], a + 127, 48, 1, "#ffd83c"); toca(a - 3, 32, 150, 36, () => { filaA = 1; abreHoja(i); }); });
  if (hojaA < 2) for (let i = 0; i < enHoja(); i++) { const [a, w] = sitioA(i); if (!tactil && filaA === 1 && colA === i && !carta) caja("#fff6b0", a - 2, 72, w + 4, 160), caja("#fff6b0", a + 2, 68, w - 4, 168); chicaA(i, a, w); toca(a - 2, 69, w + 4, 166, () => abreCarta(i)); }
  else METAS.forEach(([t, s, k, n], i) => {
    const a = 18 + i % 2 * 225, b = 70 + (i >> 1) * 42, h = z.m[k], ok = h >= n, va = ok ? "" : k === "perfecto" || !h ? "" : k === "nivel" ? " - LLEGASTE AL " + Math.min(3, h + 1) : " - VAS EN " + (k === "multi" ? "X" : "") + h; panel(a, b, 219, 38, ok ? "#ffd83c" : "#6a5478", ok ? "#4a3410" : "#22142c");
    medalla(a + 20, b + 19, ok ? "#ffd83c" : "#4a3858"); letrero(t, a + 124, b + 6, 2, ok ? CREMA : "#a88ab0"); letrero(s + va, a + 124, b + 25, 1, ok ? "#ffd83c" : "#a88ab0");
  });
  if (regaloA && reloj < 300) { caja("#160c1c", 122, 238, 236, 30); ficha(150, 253, 9); letrero("HOJA COMPLETA +" + regaloA + " FICHAS", 252, 250, 1, "#ffd83c"); toca(122, 236, 236, 34, irMisiones); return; }
  if (hojaA < 2) { letrero("TOCA UNA CARTA", 90, 244, 1, "#ffd83c"); letrero("PARA VERLA EN GRANDE", 90, 255, 1, "#ffd83c"); }
  marco(170, 240, 140, 26); caja(filaA === 2 && !tactil ? "#c040d0" : "#8c2a9c", 174, 244, 132, 18); letrero("VOLVER", 240, 246, 2, CREMA); toca(160, 236, 160, 34, irMisiones);
}
// ---------- intentos: 3 gratis al dia en Del dia y 3 en Sin fin; despues, 1 ficha cada uno. Ruta es para practicar y no tiene limite
const GRATIS = 3, quedan = (t = tipo) => Math.max(0, GRATIS - (M().usados[t] || 0)); let llevo = "";
function irIntentos() { modo = "intentos"; filaSel = 2; botonSel = 1; reloj = 0; if (llevo && !M().premios[llevo]) llevo = ""; }
function irMisiones() { modo = "misiones"; M(); elegido = Math.max(0, [0, 1, 2].findIndex(i => !mis.c[i] && lista(i))); if (!porCobrar()) elegido = 4; reloj = 0; ganaste = null; pip(440, 880, .1); }
function otroPremio(d) { const l = ["", "vida", "iman", "doble"].filter(k => !k || M().premios[k] > 0); if (l.length < 2) return pip(200, 120, .12); llevo = gira(l, l.includes(llevo) ? llevo : "", d); pip(520, 780, .08); }
function parte() {
  const m = M(), libre = quedan() > 0; if (!libre && !m.fichas) return irMisiones();
  if (libre) m.usados[tipo] = (m.usados[tipo] || 0) + 1; else m.fichas--; const ayuda = tipo === SINFIN && m.premios[llevo] > 0 ? llevo : ""; if (ayuda) m.premios[ayuda]--; llevo = ""; guardaM(); pip(660, 1320, .15); empezar("juega", 0, undefined, tipo, ayuda);
}
// ---------- dibujos de las misiones
const panel = (a, b, w, h, c = "#3a2448", f = "#22142c") => { caja("#160c1c", a, b, w, h); caja(c, a + 1, b + 1, w - 2, h - 2); caja(f, a + 2, b + 2, w - 4, h - 4); }, izq = (t, a, b, e, c) => letrero(t, a + (String(t).length * 6 - 1) * e / 2, b, e, c);
function ficha(a, b, r = 7) {
  const disco = (q, c) => { for (let y = -q; y <= q; y++) { const w = Math.round(Math.sqrt(q * q + q - y * y)); caja(c, a - w, b + y, 2 * w + 1, 1); } }; disco(r, "#160c1c"); disco(r - 1, "#c47a10"); disco(r - 2, "#ffd83c");
  const e = Math.max(1, Math.floor(r / 6)); caja("#c47a10", a - 2 * e, b - 3 * e, 5 * e, e); caja("#c47a10", a - 3 * e, b - 2 * e, 7 * e, e); caja("#c47a10", a - 2 * e, b, 5 * e, 3 * e); caja("#fff6b0", a - r + 4, b - 2, 1, 4);
}
function corazon(a, b) { const f = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"], p = (c, d, l) => f.forEach((s, j) => [...s].forEach((q, i) => { if (+q) caja(c, a + i * 2 - 7 - d, b + j * 2 - 6 - d, l, l); })); p("#160c1c", 1, 4); p("#ff5a5a", 0, 2); caja("#fff", a - 4, b - 3, 2, 2); }
function insignia(q, a, b) { if (q === "iman") x.drawImage(I.mini_iman, Math.round(a - I.mini_iman.width / 2), Math.round(b - I.mini_iman.height / 2)); if (q === "ficha") ficha(a, b, 8); if (q === "doble") letrero("X2", a, b - 7, 2, "#ff9c4a"); if (q === "reint") { x.drawImage(I.vida14, Math.round(a - 9), Math.round(b - 8)); flecha(a + 3, b - 2, "der", VERDE); } if (q === "vida") corazon(a, b); }
function saldo() { const t = "X" + M().fichas; caja("#160c1c", 266 - (t.length > 2 ? 10 : 0), 3, 50 + (t.length > 2 ? 10 : 0), 18); ficha(276 - (t.length > 2 ? 10 : 0), 12, 7); izq(t, 287 - (t.length > 2 ? 10 : 0), 5, 2, "#ffd83c"); }
function dibujaDoble() { for (const [n, w, h, e] of [["doble", 26, 18, 2], ["mini_doble", 24, 16, 2]]) { const c = document.createElement("canvas"), antes = x; c.width = w; c.height = h; x = c.getContext("2d"); letrero("X2", w / 2, (h - 14) / 2, e, "#ff9c4a"); x = antes; I[n] = c; } }
function misiones() {
  const m = M(), mira = m.hecho ? m.camino - 1 : m.camino; paisaje("tarde", 200); velo(.78); letrero("MISIONES", W / 2, 5, 2, TURQ); saldo();
  deHoy().forEach(([k, d, t, dib], i) => {
    const b = 25 + i * 27, n = Math.min(d, m.n[k] || 0), ok = n >= d, ya = m.c[i], si = elegido === i, s = I[dib], e = Math.min(19 / s.height, 26 / s.width); panel(10, b, 300, 25, si ? CREMA : ok ? VERDE : "#6a5478", ok ? "#1c3a2c" : "#22142c");
    x.drawImage(s, Math.round(28 - s.width * e / 2), Math.round(b + 12.5 - s.height * e / 2), Math.round(s.width * e), Math.round(s.height * e)); izq(t, 46, b + 5, 1, ok ? VERDE : CREMA); caja("#160c1c", 46, b + 15, 134, 6); caja(ok ? VERDE : "#ffd83c", 47, b + 16, Math.round(132 * n / d), 4); izq(n + "/" + d, 184, b + 14, 1, CREMA);
    if (ya) letrero("LISTA", 279, b + 9, 1, VERDE); else if (ok) { caja("#8c2a9c", 252, b + 4, 54, 17); if (parpadea()) letrero("COBRAR", 279, b + 9, 1, CREMA); } else { ficha(270, b + 12, 7); izq("+1", 281, b + 6, 2, "#ffd83c"); }
    zona(10, b - 1, 300, 27, () => { elegido = i; cobra(i); });
  });
  if (ganaste && ganaste.t-- > 0) letrero("GANASTE " + ganaste.p, W / 2, 109, 1, "#ffd83c"); else letrero(m.hecho ? (m.camino > 6 ? "SEMANA COMPLETA - MAÑANA PARTE OTRA" : "LISTO POR HOY - MAÑANA HAY 3 NUEVAS") : "LAS 3 DE HOY ABREN LA CASILLA DE LA SEMANA", W / 2, 109, 1, LILA);
  caja("#6a5478", 30, 133, 260, 2); caja(VERDE, 30, 133, Math.round(43.3 * Math.min(6, m.camino)), 2);
  CAMINO.forEach(([q, n], i) => {
    const a = Math.round(30 + i * 43.3), h = i < m.camino, y = i === mira, r = i === 6 ? 17 : 14, brilla = ganaste && ganaste.t > 0 && y && Math.floor(ganaste.t / 8) % 2; panel(a - r, 134 - r, 2 * r, 2 * r, brilla ? CREMA : h ? VERDE : y ? "#ffd83c" : "#6a5478", h ? "#1c3a2c" : y ? "#5a2068" : "#22142c");
    x.globalAlpha = h && !y ? .45 : 1; if (i === 6) { ficha(a - 6, 136, 7); ficha(a + 6, 136, 7); } insignia(q, a, i === 6 ? 130 : q === "ficha" ? 132 : 134); if (n) letrero("+" + n, a + (i === 6 ? 0 : 5), i === 6 ? 141 : 137, 1, CREMA); x.globalAlpha = 1; if (h && !y) letrero("OK", a, 131, 1, VERDE);
    letrero(y ? "HOY" : i + 1, a, i === 6 ? 153 : 150, 1, y ? "#ffd83c" : h ? VERDE : "#8a6e94");
  });
  [["ALBUM", irAlbum], ["VOLVER", irMenu]].forEach(([t, f], i) => { const a = 40 + i * 125; marco(a, 161, 115, 19); if (elegido === 3 + i) caja("#8c2a9c", a + 4, 165, 107, 11); letrero(t, a + 57, 167, 1, CREMA); zona(a - 3, 160, 121, 20, f); });
}
function intentos() {
  const m = M(), n = quedan(), sf = tipo === SINFIN; paisaje("tarde", 200); velo(.72); letrero("ELIGE TU JUEGO", W / 2 - 10, 5, 2, TURQ); pestañas(); saldo();
  panel(12, 61, 144, 86, TURQ); letrero("INTENTOS DE HOY", 84, 67, 1, CREMA); const s = I.robot; for (let i = 0; i < GRATIS; i++) { x.globalAlpha = i < n ? 1 : .22; x.drawImage(s, 34 + i * 36, 79, Math.round(s.width * .52), Math.round(s.height * .52)); x.globalAlpha = 1; }
  letrero(n ? n === 1 ? "TE QUEDA 1 GRATIS" : "TE QUEDAN " + n + " GRATIS" : "YA USASTE LOS " + GRATIS + " GRATIS", 84, 121, 1, n ? VERDE : "#ff8a7a"); letrero(n ? "DESPUES, 1 FICHA" : m.fichas ? "ESTE CUESTA 1 FICHA" : "GANALAS EN MISIONES", 84, 133, 1, "#ffd83c");
  panel(164, 61, 144, 86, sf && filaSel === 1 ? CREMA : "#6a5478");
  if (!sf) { letrero("SIN AYUDAS", 236, 67, 1, CREMA); letrero("TODOS CORREN IGUAL", 236, 86, 1, "#b894b8"); letrero("EN LA TABLA MUNDIAL", 236, 97, 1, "#b894b8"); letrero("LOS PREMIOS SE USAN", 236, 116, 1, VERDE); letrero("EN SIN FIN", 236, 127, 1, VERDE); }
  else {
    const hay = ["vida", "iman", "doble"].filter(k => m.premios[k] > 0); letrero("PARTIR CON UN PREMIO", 236, 67, 1, CREMA); if (hay.length) { flecha(174, 88, "izq", VERDE); flecha(287, 88, "der", VERDE); }
    if (llevo) { insignia(llevo, 236, 93); letrero(PREMIOS[llevo], 236, 108, 1, VERDE); letrero("TIENES " + m.premios[llevo], 236, 119, 1, "#b894b8"); } else { letrero(hay.length ? "NINGUNO" : "NO TIENES", 236, 88, 2, "#b894b8"); letrero(hay.length ? "TOCA LAS FLECHAS" : "SE GANAN EN MISIONES", 236, 112, 1, "#b894b8"); }
    letrero("REINTENTOS " + m.premios.reint, 236, 134, 1, m.premios.reint ? VERDE : "#8a6e94"); zona(164, 61, 72, 86, () => { filaSel = 1; otroPremio(-1); }); zona(236, 61, 72, 86, () => { filaSel = 1; otroPremio(1); });
  }
  [["VOLVER", irSeleccion], [n || m.fichas ? "JUGAR" : "MISIONES", parte]].forEach(([t, f], i) => { const a = 12 + i * 150, si = filaSel === 2 && botonSel === i, paga = i && !n && m.fichas; marco(a, 151, 146, 26); if (si) caja("#8c2a9c", a + 4, 155, 138, 18); if (paga) ficha(a + 26, 164, 7); if (!si || parpadea()) letrero(t, a + 73 + (paga ? 10 : 0), 157, 2, si ? CREMA : "#d0b0d0"); zona(a, 149, 146, 31, f); });
}
function continuar() {
  const m = M(), r = g.reto || m.premios.reint > 0, listo = reloj > 30; escena(); velo(.74); letrero("CONTINUAR?", W / 2, 14, 4, "#ffd83c", "#7a1420"); letrero(Math.max(0, 9 - Math.floor(reloj / 60)), W / 2, 50, 7, CREMA); letrero("SIGUES DONDE CAISTE, CON 1 VIDA", W / 2, 110, 1, VERDE);
  [[g.reto ? "SEGUIR" : r ? "USAR REINTENTO" : "USAR 1 FICHA", sigueYa], ["TERMINAR", aFin]].forEach(([t, f], i) => { const a = i ? 186 : 34, w = i ? 100 : 144, si = elegido === i; marco(a, 126, w, 28); if (si) caja("#8c2a9c", a + 4, 130, w - 8, 20); if (!i && !r) ficha(a + 24, 140, 7); else if (!i) insignia("reint", a + 20, 140); letrero(t, a + w / 2 + (i ? 0 : 12), 137, 1, si ? CREMA : "#d0b0d0"); zona(a - 4, 122, w + 8, 36, () => { if (listo) f(); }); });
  letrero(g.reto ? "GRATIS - " + g.reto.n + " TAMBIEN SIGUIO UNA VEZ" : r ? "TIENES " + m.premios.reint + (m.premios.reint > 1 ? " REINTENTOS" : " REINTENTO") : "TIENES " + m.fichas + (m.fichas > 1 ? " FICHAS" : " FICHA"), W / 2, 163, 1, "#ffd83c");
}
const VISTAS = { reto: pideReto, album, misiones, intentos, continuar, seleccion, codigos, premio: secreto, pausa: enPausa, fin: perdiste, menu, instrucciones, opciones, tabla: puntajes, iniciales, final };
const pantalla = () => { medida(); zonas = []; if (VISTAS[modo]) VISTAS[modo](); else {
  const m = tiembla && conSacude ? Math.ceil(tiembla / 5) : 0;
  x.save(); x.translate(CORRE + (m ? (tiembla % 4 < 2 ? m : -m) : 0), (ALTO ? -8 : 0) + (m && tiembla % 3 ? 1 : 0)); pintar(g); if (avisoM > 0 && modo === "juega") { avisoM--; const a = 14 + 9 * Math.min(0, avisoM - 14, 136 - avisoM); caja("#160c1c", a, 54, 112, 17); caja(VERDE, a, 54, 112, 1); caja(VERDE, a, 70, 112, 1); letrero("MISION COMPLETA", a + 56, 59, 1, VERDE); } x.restore(); if (tiembla > 13) { x.globalAlpha = .35; caja("#ff3a3a", 0, 0, W, H); x.globalAlpha = 1; }
  if (g.reto && modo === "juega" && !g.fin) vaReto(); x.save(); x.translate(CORRE, ALTO ? -8 : 0); carteles(); x.restore(); } };
let ultimo = 0, resto = 0;
function cuadro(t) { requestAnimationFrame(cuadro); resto = Math.min(100, resto + t - ultimo); ultimo = t; while (resto >= 1000 / 60) { avanzar(); resto -= 1000 / 60; } pantalla(); musica(); }      // el cuadro siguiente se pide al empezar: asi un error suelto no deja la pantalla pegada

// cada dibujo se reintenta hasta 5 veces: con mala señal no se cae el juego entero
let cargados = 0; const avance = () => { cargados++; caja("#0b070f", 0, 0, W, H); letrero("CARGANDO", W / 2, 76, 2, CREMA); caja("#3a1c4c", 100, 100, 120, 6); caja(TURQ, 100, 100, Math.round(120 * cargados / NOMBRES.length), 6); };
Promise.all(NOMBRES.map(n => new Promise((ok, mal) => { const i = I[n] = new Image(); let v = 0; i.onload = () => { avance(); ok(); }; i.onerror = () => ++v < 5 ? setTimeout(() => { i.src = "img/" + n + ".png?r=" + v; }, 300 * v) : mal(n); i.src = "img/" + n + ".png"; }))).then(() => {
  dibujaDoble(); TV ? empezar("demo") : irMenu(); if (!TV && Q.has("reto")) { const r = leeReto(Q.get("reto")); if (r && r.v === PISTA) irReto(r); else { quitaReto(); retoViejo = true; } }
  if (FOTO) {                    // ?foto=semilla&quiero=condicion : cuadro fijo para revisar
    const NV = +(Q.get("nivel") ?? -1); modo = "demo"; reloj = 1;
    if (VISTAS[Q.get("quiero")]) {
      g = Q.get("quiero") === "fin" ? Object.assign(Reglas.nuevo(1, 0), { puntos: 5670 }) : { puntos: 5670 }; modo = Q.get("quiero"); enRed = false; tras = Q.has("yo"); if (tras) guarda("tarrito_letras", "KAR"); if (Q.has("propia")) largo = [250, 400, 700]; elegido = +(Q.get("sel") || 0); pagina = elegido % 4; cursor = 1; letras = [..."KAR"]; clave = Q.get("clave") || ""; premio = PERSONAJES[+(Q.get("sel") || 1)]; if (Q.has("pj")) { abiertos = ["dorado"]; personaje = Q.get("pj"); } nuevoPuesto = 3;
      tabla = { NORMAL: [["BOR", 8450], ["KAR", 7925], ["MAP", 6610], ["TLA", 5400], ["BOR", 4120], ["KAR", 3055], ["LAT", 1870]].map(([n, p]) => ({ n, p })) }; if (Q.has("mundo")) { const q = Q.get("mundo"); mira = DIA; nuevoPuesto = -1; g.dia = hoy(); g.puntos = q === "3" ? 27450 : 19320; tabla[DIA] = [["KAR", 19320], ["BOR", 16205]].map(([n, p]) => ({ n, p, d: hoy() }));
        if (q !== "no") mundos[DIA] = { dia: hoy(), hoy: [["LUZ", 34120], ["MAX", 31875], ["KAR", 27450], ["TOM", 26990], ["SOL", 25300], ["BOR", 24115], ["ANA", 23870], ["PIA", 22040], ["LEO", 21765], ["GAB", 20910]].map(([n, p]) => ({ n, p })), total: 230, yo: { i: q === "3" ? 3 : 14, p: g.puntos }, ayer: { n: "SOL", p: 35205 } }; }
      pantalla(); return;
    }
    const RR = Reglas.RX, hay = (g, t, k, d) => g.vidas === 3 && g.cosas.some(c => c.tipo === t && c.carril === k && Math.abs(c.x + c.w / 2 - RR) < d);
    const c = { perro0: g => g.y > 36 && hay(g, "perro", 0, 8), perro1: g => g.agachado && hay(g, "perro", 1, 6), perro2: g => g.suelo && hay(g, "perro", 2, 6), gato0: g => g.y > 36 && hay(g, "gato", 0, 8), gato1: g => g.agachado && hay(g, "gato", 1, 6), gato2: g => g.suelo && hay(g, "gato", 2, 6), paloma0: g => g.y > 36 && hay(g, "paloma", 0, 8), paloma1: g => g.agachado && hay(g, "paloma", 1, 6), paloma2: g => g.suelo && hay(g, "paloma", 2, 6),
      aviso: g => g.cosas.some(c => c.pose === "agazapa" && c.tipo === (Q.get("cual") || "gato") && c.agaz >= +(Q.get("t") || 3)), traga: g => g.traga === 10 && g.suelo, mejora: g => g.cosas.some(c => c.tipo === Q.get("cual") && c.x < 130), dorada: g => g.cosas.some(c => c.tipo === "dorada" && c.x < 150) && g.cosas.some(c => c.tipo === "pescado"), rueda: g => g.y > 36 && g.cosas.some(c => c.tipo === "neumatico" && Math.abs(c.x + 10 - RR) < 8), muerto: g => g.poder === "muerto" && g.poderT < 230 && g.cosas.some(c => ["perro", "gato"].includes(c.tipo) && Math.abs(c.x + c.w / 2 - RR) < 34), tiro: g => g.jefe && g.jefe.t > 100 && g.cosas.some(c => c.tipo === Q.get("cual") && c.carril === +(Q.get("k") || 0) && c.x < +(Q.get("x") || 100)), avisa: g => g.jefe && g.jefe.tiro && g.jefe.lanza === 3, cambia: g => g.cambio === +(Q.get("t") || 60), escapa: g => g.jefe && g.jefe.sale && g.jefe.vx > .5, entrega: g => g.etapa === "entrega" && g.entregadas > 12, listo: g => g.listo, jefe: g => g.jefe && g.jefe.t === +(Q.get("t") || 142), huye: g => g.jefe && g.jefe.sale && g.jefe.vx > .9, cubo: g => g.jefe && g.jefe.cubo && g.jefe.cubo.t === +(Q.get("t") || 15) && g.jefe.tapados[2] && !g.jefe.tapados[1], gana: g => g.jefe && g.jefe.gana && g.jefe.fin === +(Q.get("t") || 150), bolsa: g => g.cosas.some(c => c.tipo === "bolsa" && c.x < 110), llegando: g => g.meta - g.mundo < 90, corre: g => g.t === +(Q.get("t") || 220) }[Q.get("quiero")];
    if (Q.has("pj")) personaje = Q.get("pj");
    if (Q.get("quiero") === "postal") { const q = Q.get("cual"); g = { puntos: +(Q.get("p") || 12480), nivel: +(Q.get("nivel") || 2), caidos: (Q.get("v") || "").split(",").filter(Boolean), sinfin: q === "sinfin", dia: q === "dia" ? hoy() : 0, mundo: 38000, pelea: 0, fin: Q.has("fin") }; if (Q.has("yo")) { guarda("tarrito_letras", "BOR"); letras = [..."BOR"]; } const f = postal(); f.style = "position:fixed;left:0;top:0;width:540px;height:540px;z-index:9"; document.body.append(f); return; }
    let n = 0; do { g = Q.has("sinfin") ? Reglas.sinfin(+FOTO + n) : Reglas.nuevo(+FOTO + n, NV); g.corre = ALTO ? 0 : Math.round(CORRE / K); if (Q.has("villano")) g.villano = Q.get("villano"); vuelos = []; caida = desde = bajando = sale = perdido = 0; gesto = apunta = null; piloto = Reglas.piloto(0); while (!g.fin && g.t < 20000 && !c(g)) { Reglas.paso(g, piloto(g)); efectos(g); } } while (!c(g) && ++n < 300); if (Q.has("modo")) { modo = Q.get("modo"); reloj = 30; enRed = false; tabla = { "SIN FIN": [["BOR", 156560, 8120], ["KAR", 40260, 2354], ["LAT", 9045, 782]].map(([n, p, m]) => ({ n, p, m })) }; mira = SINFIN; }
    pantalla(); return;
  }
  requestAnimationFrame(t => { ultimo = t; cuadro(t); });
}).catch(n => { document.body.textContent = "No se pudo cargar img/" + n + ".png"; document.body.style.color = "#fff"; });
