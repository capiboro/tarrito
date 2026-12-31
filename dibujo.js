// Dibujo, teclado y sonido del microjuego. index.html?tv=1 = juega solo, sin sonido ni instrucciones.
const { PELIGROS, BLOQUEOS, RUEDAS, SORPRESAS, VUELAN, SORPRESA, CARGA, TIROS_MAX, LUGARES, esDueno, llenaDe, MEJORAS, NIVELES, TIROS, VILLANOS, DERROTAS, HUIDA, VIAJE, LANZA, COLA } = Reglas, K = 1.4;
// dos medidas: el juego se ve en 480x270 (camara lejos) y los menus en 320x180 (letra grande); en pantalla ocupan lo mismo
let W = 320, H = 180, PISO = 158, RX = 62;
const py = v => v * K - (Reglas.PISO * K - PISO);     // de unidades de juego a pixeles (x: solo por K)
const Q = new URLSearchParams(location.search), TV = Q.has("tv") || !!window.MODO_TV, ALTO = Q.get("tv") === "alto", CORRE = !TV ? 0 : ALTO ? 12 : 51, FOTO = Q.get("foto");
const lienzo = document.getElementById("c"), pincel = lienzo.getContext("2d"); let x = pincel;
const grande = si => { [W, H, PISO, RX] = si ? [480, 270, 236, Math.round(Reglas.RX * K)] : [320, 180, 158, 62]; };
function medida() { grande(!VISTAS[modo] || modo === "album"); if (lienzo.width !== W) { lienzo.width = W; lienzo.height = H; } }
const NOMBRES = ["robot_espia", "robot_cerrado", "cara_tarrito", "cara_mapache", "cara_tlacuache", "flecha_carton", "flecha_lata", "ruta_casa", "ruta_reci", "chatarra_mov", "chatarra_rota", "chatarra_trozos", "tapon1", "tapon2", "platano", "lata", "pescado", "dorada", "iman", "escudo", "grito", "muerto", "flor", "robot", "robot_cuerpo", "robot_tapa", "tapa_escudo", "tarrito_pie", "tarrito_herr", "mapache_herr", "tlacuache_herr", "mapache_pie", "tlacuache_pie", "casa", "capiboro", ...["dia", "tarde", "noche"].flatMap(h => ["fondo_lomas_" + h, "fondo_pasto_" + h, ...["barrio", "calle", "playa", "arena", "mar", "industrial", "patio", "ventilador", "chimenea"].map(n => n + "_" + h)]), "horno_mov", "reflejo_barrio", "reflejo_playa", "reflejo_industrial", "polvo_tierra", "polvo_arena", "polvo_piedra", "titulo", ...["raton", "mosca", "bolsa", "esmog"].flatMap(v => ["villano_" + v + 1, "villano_" + v + 3, "vivo_" + v, "camion_" + v, "cam_" + v + "_r", "huye_" + v, "cuarto_" + v]), "rata_mov", "voladora_mov", "inflada_mov", "bolsa_rota", "bolsa_basura", "nube_mov", "bolsita_mov", "bolsa_mov", "perro_mov", "paloma_mov", ...["tarrito", "mapache", "tlacuache"].flatMap(p => [p + "_mov", p + "_gesto", p + "_tira"]), "cohete", "cepo_abierto", "cepo_cerrado", "taza", "taza_cae", "taza_rota", "charco", "mayordomo_mov", "mucama_mov", "anillo_mov", "toxico_mov", "obrera_mov", "humo", "humo_mov", "humo_chico", "doble", ...["iman", "grito", "escudo", "muerto", "doble"].map(n => "mini_" + n), ...["iman", "grito", "escudo", "muerto"].map(n => "micro_" + n), "robot_feliz3", ...["mapache", "tlacuache"].flatMap(p => ["quieto", "muerto", "feliz"].map(n => p + "_" + n)), "recicladora", "reci_rueda", "reci_fardos", "reci_basura", ...["dia", "tarde", "noche"].flatMap(h => ["cielo", "ciudad", "cerros", "suelo", "cielog", "tierra"].map(c => "fondo_" + c + "_" + h)), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => "neumatico" + i),
  "rotos_mov", "boro_hurga", "boro_taller", "karyu_sillon", "tarrito_canon", "gata_mov", "guardian_mov", "arbusto_mov", "pelota_mov", "tambor_mov", "lavadora", "refrigerador", "muebles", "cajas", "contenedor", "carro", "redes", "hielera", "quitasol", "tolva", "tamborpie", "pallets", "jaiba_mov", "colchon", "sabana", "pato", "gancho", "fierros", "gaviota_mov", "buho_mov", "murcielago_mov", "vidrio", "diarios", "pizza", "hamburguesa", "vaso", "plastica", "corre3_cuerpo", "corre3_tapa"];
/* imagenes ["robot_espia","robot_cerrado","cara_tarrito","cara_mapache","cara_tlacuache","flecha_carton","flecha_lata","ruta_casa","ruta_reci","chatarra_mov","chatarra_rota","chatarra_trozos","tapon1","tapon2","platano","lata","pescado","dorada","iman","escudo","grito","muerto","flor","robot","robot_cuerpo","robot_tapa","tapa_escudo","tarrito_pie","tarrito_herr","mapache_herr","tlacuache_herr","mapache_pie","tlacuache_pie","casa","capiboro","fondo_lomas_dia","fondo_pasto_dia","barrio_dia","calle_dia","playa_dia","arena_dia","mar_dia","industrial_dia","patio_dia","ventilador_dia","chimenea_dia","fondo_lomas_tarde","fondo_pasto_tarde","barrio_tarde","calle_tarde","playa_tarde","arena_tarde","mar_tarde","industrial_tarde","patio_tarde","ventilador_tarde","chimenea_tarde","fondo_lomas_noche","fondo_pasto_noche","barrio_noche","calle_noche","playa_noche","arena_noche","mar_noche","industrial_noche","patio_noche","ventilador_noche","chimenea_noche","horno_mov","reflejo_barrio","reflejo_playa","reflejo_industrial","polvo_tierra","polvo_arena","polvo_piedra","titulo","villano_raton1","villano_raton3","vivo_raton","camion_raton","cam_raton_r","huye_raton","cuarto_raton","villano_mosca1","villano_mosca3","vivo_mosca","camion_mosca","cam_mosca_r","huye_mosca","cuarto_mosca","villano_bolsa1","villano_bolsa3","vivo_bolsa","camion_bolsa","cam_bolsa_r","huye_bolsa","cuarto_bolsa","villano_esmog1","villano_esmog3","vivo_esmog","camion_esmog","cam_esmog_r","huye_esmog","cuarto_esmog","rata_mov","voladora_mov","inflada_mov","bolsa_rota","bolsa_basura","nube_mov","bolsita_mov","bolsa_mov","perro_mov","paloma_mov","tarrito_mov","tarrito_gesto","tarrito_tira","mapache_mov","mapache_gesto","mapache_tira","tlacuache_mov","tlacuache_gesto","tlacuache_tira","cohete","cepo_abierto","cepo_cerrado","taza","taza_cae","taza_rota","charco","mayordomo_mov","mucama_mov","anillo_mov","toxico_mov","obrera_mov","humo","humo_mov","humo_chico","doble","mini_iman","mini_grito","mini_escudo","mini_muerto","mini_doble","micro_iman","micro_grito","micro_escudo","micro_muerto","robot_feliz3","mapache_quieto","mapache_muerto","mapache_feliz","tlacuache_quieto","tlacuache_muerto","tlacuache_feliz","recicladora","reci_rueda","reci_fardos","reci_basura","fondo_cielo_dia","fondo_ciudad_dia","fondo_cerros_dia","fondo_suelo_dia","fondo_cielog_dia","fondo_tierra_dia","fondo_cielo_tarde","fondo_ciudad_tarde","fondo_cerros_tarde","fondo_suelo_tarde","fondo_cielog_tarde","fondo_tierra_tarde","fondo_cielo_noche","fondo_ciudad_noche","fondo_cerros_noche","fondo_suelo_noche","fondo_cielog_noche","fondo_tierra_noche","neumatico0","neumatico1","neumatico2","neumatico3","neumatico4","neumatico5","neumatico6","neumatico7","rotos_mov","boro_hurga","boro_taller","karyu_sillon","tarrito_canon","gata_mov","guardian_mov","arbusto_mov","pelota_mov","tambor_mov","lavadora","refrigerador","muebles","cajas","contenedor","carro","redes","hielera","quitasol","tolva","tamborpie","pallets","jaiba_mov","colchon","sabana","pato","gancho","fierros","gaviota_mov","buho_mov","murcielago_mov","vidrio","diarios","pizza","hamburguesa","vaso","plastica","corre3_cuerpo","corre3_tapa"] */
const EDICION = "13";                               // sube en cada publicacion, igual que version.txt y los ?v= de index.html
const I = {};
// hojas de cuadros, 8 por fila: [ancho, alto de cada cuadro, columna que va al centro o, en los villanos, donde se dibuja en el camion (x, y) y el medio del cuerpo]
const TIRAS = { rotos_mov: [28, 28], gaviota_mov: [84, 76, 37], buho_mov: [84, 76, 40], murcielago_mov: [84, 76, 44], jaiba_mov: [56, 44], chatarra_mov: [50, 50], chimenea_dia: [30, 30], chimenea_tarde: [30, 30], chimenea_noche: [30, 30], polvo_tierra: [18, 18], polvo_arena: [18, 18], polvo_piedra: [18, 18], humo_mov: [30, 30], humo_chico: [16, 16], perro_mov: [100, 74], paloma_mov: [84, 84, 40], rata_mov: [46, 38], voladora_mov: [76, 68, 30], inflada_mov: [68, 76, 26], anillo_mov: [44, 44], toxico_mov: [64, 40], obrera_mov: [60, 52, 26], nube_mov: [56, 35, 20], bolsita_mov: [28, 21, 14], bolsa_mov: [41, 41], vivo_bolsa: [117, 86, 22, 15, 89], vivo_esmog: [107, 86, 26, 13, 88], tarrito_mov: [130, 100], mapache_mov: [130, 100], tlacuache_mov: [130, 100], vivo_mosca: [120, 94, 18, 5, 87], vivo_raton: [109, 86, 22, 13, 85], gata_mov: [110, 64], guardian_mov: [100, 74], mayordomo_mov: [66, 65], mucama_mov: [77, 64], arbusto_mov: [40, 40], pelota_mov: [40, 40], tambor_mov: [40, 40], huye_raton: [100, 126], huye_mosca: [110, 132], huye_bolsa: [112, 116], huye_esmog: [96, 102] };
for (const p of ["tarrito", "mapache", "tlacuache"]) TIRAS[p + "_gesto"] = TIRAS[p + "_tira"] = TIRAS[p + "_herr"] = TIRAS[p + "_pie"] = [130, 100];
function saca(n, i, a, b, img = I[n]) { const [w, h] = TIRAS[n]; x.drawImage(img, i % 8 * w, (i >> 3) * h, w, h, Math.round(a), Math.round(b), w, h); if (luna && (img === I[n] || img === R[n]) && !SIN_LUNA.test(n)) conLuna(img, i % 8 * w, (i >> 3) * h, w, h, Math.round(a), Math.round(b), w, h); }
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
  if (enTinta && !sombra) return tinta(s, a, b, e, ENTINTA[c] || TINTA);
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
// la cara del personaje elegido, para las vidas y el camino; gris: la vida perdida
const cara = (id = TV ? "tarrito" : personaje) => id === "dorado" ? dora("cara_tarrito") : I["cara_" + id];
function caraGris(id = TV ? "tarrito" : personaje) {
  const n = "gris_" + id; if (hechos[n]) return hechos[n]; const s = cara(id), c = Object.assign(document.createElement("canvas"), { width: s.width, height: s.height }), k = c.getContext("2d");
  k.drawImage(s, 0, 0); k.globalCompositeOperation = "saturation"; k.fillStyle = "#808080"; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = "multiply"; k.fillStyle = "#8a7aa0"; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = "destination-in"; k.drawImage(s, 0, 0); return hechos[n] = c;
}
let tapa = null;                                   // la tapa chica del escudo. t: pasos desde que salio; a: angulo; va: cuando salta con el golpe
const tapaEn = (a, b, n) => x.drawImage(I.tapa_escudo, Math.floor(n) % 8 * 15, 0, 15, 15, Math.round(a - 7), Math.round(b - 7), 15, 15);
function anillo(g, y, a, b) {                      // escudo: la tapa gira por el borde y su estela dibuja la burbuja
  if (!tapa || tapa.g !== g) tapa = { g, en: g.t, t: 0, a: -Math.PI / 2, va: null, tuvo: false };
  const s = tapa, n = Math.min(3, Math.max(0, g.t - s.en)); s.en = g.t;
  for (let i = 0; i < n; i++) {
    if (g.escudo) { if (!s.tuvo) { s.t = 0; s.a = -Math.PI / 2; } s.t++; s.a += .13; s.va = null; } else if (s.tuvo) s.va = { x: RX + a, y, vx: 2.2, vy: -6, t: 0 };      // recibe el golpe por delante
    s.tuvo = g.escudo; if (s.va) { const v = s.va; v.x += v.vx; v.y += v.vy; v.vy += .3; if (++v.t > 60) s.va = null; }
  }
  if (s.va) tapaEn(s.va.x, s.va.y, s.va.t / 2); if (!g.escudo) return;
  for (let i = Math.min(150, (s.t - 12) * 5); i > 4; i--) {      // estela: gruesa junto a la tapa y cada vez mas fina
    const w = s.a - i * .038, f = 1 - i / 150, k = f > .7 ? 3 : f > .35 ? 2 : 1; caja(f > .82 ? "#ffffff" : f > .6 ? "#f6b4ff" : f > .3 ? "#d870ee" : "#9a48b4", Math.round(RX + Math.cos(w) * a - k / 2), Math.round(y + Math.sin(w) * b - k / 2), k, k);
  }
  const u = Math.min(1, s.t / 18), e = u * u * (3 - 2 * u); tapaEn(RX + Math.cos(s.a) * a * e, y + Math.sin(s.a) * b * e, g.t / 3);
}
// mapache y tlacuache: cuadros enteros de 130 de ancho, con la cabeza en la columna 74
const animal = () => !TV && ["mapache", "tlacuache"].includes(personaje);
function pose(n, base, corre = 0) { const s = I[personaje + "_" + n]; x.drawImage(s, RX - 72 + corre, Math.round(base - s.height)); conLuna(s, RX - 72 + corre, Math.round(base - s.height)); return s; }
let muriendo = 0;                                  // pasos desde que se hizo el muerto
// hacerse el muerto: tarro cerrado, y flor marchita saliendo por la tapa
function muerto(g, base) {
  if (animal()) { pose("muerto", base); return anillo(g, base - 24.5, 34, 34); }
  const e = GESTOS.tarrito, k = muriendo ? muriendo - 1 : 99, q = Math.floor((k - 6) / 3);      // guarda brazos y piernas, se cierra de golpe y la flor asoma, se estira y se dobla
  if (k < 9 && !g.agachado) { dibuja("_gesto", k < 6 ? e.entra[k >> 1] : e.muere, base); return anillo(g, base - 24.5, 30, 34); }
  const s = R.robot_cerrado, y = base - s.height - (g.suelo ? Math.floor(g.mundo / 5) % 2 : 0);
  if (!g.agachado) x.drawImage(I.flor, RX - 6, y - (q === 1 ? 9 : q === 2 ? 19 : 17));
  x.drawImage(s, RX - 18, y); conLuna(s, RX - 18, y);
  anillo(g, base - 24.5, 30, 34);
}
const respira = (s, a, b, c) => { const u = Math.floor(reloj / 28) % 2; a = Math.round(a); b = Math.round(b); if (!u) return x.drawImage(s, a, b); x.drawImage(s, 0, c, s.width, s.height - c, a, b + c, s.width, s.height - c); x.drawImage(s, 0, 0, s.width, c, a, b + 1, s.width, c); };
// de pie: 16 cuadros de respiracion, 16 iguales con los ojos cerrados y 16 a medio cerrar. Pestanea una vez y despues dos seguidas
const dePie = (t = reloj) => { const u = t % 420, k = [96, 262, 278].map(a => u - a).find(q => q >= 0 && q < 10); return Math.floor(t / 6) % 16 + (k === undefined ? 0 : k < 3 || k > 6 ? 32 : 16); };
// de pie: en el menu y al entregar la basura
function quieto(g, abre) {
  const gana = g ? g.listo : modo === "final", brinco = gana ? Math.round(Math.abs(Math.sin(reloj / 9)) * 9) : abre ? Math.floor(reloj / 7) % 2 * 2 : 0;
  const e = G();
  if ((gana || abre) && e.fiesta && !TV) {         // baila mientras recicla y salta al terminar
    const q = reloj % 34, h = gana && q < 28 ? Math.max(0, Math.round(52 * (q / 28) * (1 - q / 28))) : 0;
    dibuja("_gesto", !gana ? e.fiesta + Math.floor(reloj / 3.6) % 10 : q >= 28 || q < 2 ? e.fiesta : e.aire + (q < 9 ? 0 : q < 19 ? 1 : 2), PISO + 3 - h); if (g) anillo(g, PISO - 31 - h, 36, 40); return;
  }
  if (!TV) { dibuja("_pie", dePie(), PISO + 3); if (g) anillo(g, PISO - 31, animal() ? 36 : 33, animal() ? 40 : 38); return; }
  const X = RX - 27, Y = PISO + 3 - I.robot.height - brinco;
  if (brinco || TV) { x.drawImage(R.robot_cuerpo, X, Y); x.drawImage(R.robot_tapa, X, Y); } else { respira(R.robot_cuerpo, X, Y, 44); respira(R.robot_tapa, X, Y, 44); } if (g) anillo(g, PISO - 31 - brinco, 33, 38);
}
// recicladora: la hicieron Tarrito, Boro y Karyu con lo que rescataron. Traga por la tina, revuelve en la lavadora y bota fardos por la cinta, cada uno al tarro de su color
let cubos = [], tambor = [], entraron = 0;                      // tambor: lo que hay dentro de la lavadora; parte vacio, recibe lo que cae en la tina y se vacia al terminar
const COLOR_CUBO = { platano: 1, lata: 0, pescado: 2, dorada: 1, vidrio: 0, pizza: 2, diarios: 1, hamburguesa: 2, vaso: 2, plastica: 0 }, CHICAS = ["lata", "pescado", "platano", "dorada", "vidrio", "pizza", "diarios", "hamburguesa", "vaso", "plastica"], TARROS = [153, 183, 214], CINTA = 143, BASE = 4;
const arribaR = () => PISO + BASE - I.recicladora.height;
function ojo(a, b, que, mira) {                      // ojos de luz en el visor: abierto, feliz o cerrado
  const c = "#1b98a8", d = "#5ff0ff";
  if (que === "feliz") { for (let i = -6; i <= 6; i++) { const q = Math.round(i * i / 6); caja(c, a + i, b - 4 + q, 1, 5); caja(d, a + i, b - 3 + q, 1, 3); } return; }
  if (que === "cerrado") { caja(c, a - 6, b - 1, 13, 3); caja(d, a - 5, b, 11, 1); return; }
  for (let i = -7; i <= 7; i++) { const h = Math.round(Math.sqrt(56 - i * i)); caja(c, a + i, b - h, 1, 2 * h + 1); if (Math.abs(i) < 7) { const n = Math.max(0, h - 1); caja(d, a + i, b - n, 1, 2 * n + 1); } }
  caja("#0c2a38", a - 2 + mira, b - 3, 5, 7); caja("#fff", a - 2 + mira, b - 3, 2, 2);
}
function recicladora(a, g) {
  const s = I.recicladora, anda = g && g.etapa === "entrega" || cubos.length > 0 || tambor.length > 0, y = arribaR() - (anda && reloj % 6 < 3 ? 1 : 0), t = Math.floor(reloj / 8); a = Math.round(a); if (a > W) return;
  x.globalAlpha = .5; ovalo(a + 120, PISO + BASE, 118, 5, "#160c1c"); x.globalAlpha = 1;
  if (anda) humea(a + 147, y + 3, reloj, 4, { hoja: "humo_chico", dura: 52, corre: -8, sube: 28 });
  x.drawImage(s, a, y); conLuna(s, a, y); x.drawImage(I.reci_rueda, (anda ? reloj >> 1 : 0) % 4 * 27, 0, 27, 27, a + 46, y + 84, 27, 27);
  // lavadora: la basura da vueltas detras del vidrio
  x.save(); x.beginPath(); x.arc(a + 104, y + 101, 18.5, 0, 7); x.clip(); const w = anda ? reloj * .13 : .4;
  caja("#1e1624", a + 84, y + 81, 40, 40); for (let i = 0; i < 24; i++) { const r = w + (i % 12) * .5236 + (i > 11 ? .26 : 0), l = i > 11 ? 10 : 16; caja("#3d3044", Math.round(a + 103.5 + Math.cos(r) * l), Math.round(y + 100.5 + Math.sin(r) * l), 2, 2); }
  for (const { k, n } of tambor) { const r = w + n * 2.0944, l = 10; x.save(); x.translate(Math.round(a + 104 + Math.cos(r) * l), Math.round(y + 101 + Math.sin(r) * l)); x.rotate((Math.round(r / 1.571) + n) * Math.PI / 2); x.drawImage(I.reci_basura, k * 20, 0, 20, 20, -10, -10, 20, 20); x.restore(); }
  x.globalAlpha = .2; for (let i = 0; i < 26; i++) { caja("#cfeaff", a + 90 + i, y + 108 - i, 5, 1); caja("#cfeaff", a + 99 + i, y + 111 - i, 2, 1); } x.globalAlpha = 1; x.restore();
  // ojos: miran a quien llega, pestanean, y se ponen contentos cuando trabajan
  const que = g && g.listo ? espera > CIERRE && g.vidas > 1 ? "feliz" : "abierto" : anda ? "feliz" : reloj % 150 < 7 ? "cerrado" : "abierto", salta = anda && t % 2 ? 1 : 0; ojo(a + 93, y + 53 - salta, que, -2); ojo(a + 126, y + 53 - salta, que, -2);
  if (hablando > reloj) for (let i = 0; i < 5; i++) { const h = 1 + Math.round(2 * Math.abs(Math.sin(reloj / 4 + i * 1.7))); caja("#5ff0ff", a + 104 + i * 3, y + 58 - h, 2, h * 2); }      // la voz se ve en el visor
  const luz = (u, v, c, r) => { x.globalAlpha = .3; caja(c, a + u - r, y + v - r + 2, 2 * r + 1, 2 * r - 3); caja(c, a + u - r + 2, y + v - r, 2 * r - 3, 2 * r + 1); x.globalAlpha = 1; }, apaga = v => { x.globalAlpha = .62; caja("#160c1c", a + 161, y + v - 4, 9, 9); x.globalAlpha = 1; };
  if (anda) { apaga(60); apaga(69); if (t % 2) { luz(100, 6, "#ffd83c", 8); luz(165, 78, "#5ff0ff", 7); } luz(169, 40, "#fff4c4", 11); } else { apaga(69); apaga(78); }      // semaforo: rojo si espera, celeste si trabaja
  lucesReci(a, y);
  if (anda) for (let i = 0; i < 8; i++) caja("#4a3a46", a + 153 + (i * 9 + (reloj >> 1)) % 68, y + 88, 3, 1);
  x.save(); x.beginPath(); x.rect(a + 152, y + 40, 80, 77); x.clip();
  for (const c of cubos) { if (c.t < 0) continue; const f = Math.max(0, c.t - rodando(c.k)), X = CINTA + Math.min(c.t, rodando(c.k)), Y = 80 - 1.3 * f + .24 * f * f; x.drawImage(I.reci_fardos, c.k * 20, 0, 20, 16, a + X - 10, Math.round(y + Y - 8), 20, 16); }
  x.restore();
}
const rodando = k => TARROS[k] - CINTA;            // pasos que el fardo va sobre la cinta antes de caer
function mueveCubos() {
  for (const c of tambor) c.t++; tambor = tambor.filter(c => c.t < 18);          // de a tres: cada basura gira un rato y le deja el lugar a la que viene
  for (const v of vuelos) if (v.t === 29) tambor.push({ k: Math.max(0, CHICAS.findIndex(n => I[n] === v.s)), t: 0, n: entraron++ });
  for (const c of cubos) c.t++; cubos = cubos.filter(c => c.t < rodando(c.k) + 17); }
// lo que dice: es una maquina antigua y atenta, hecha para reciclar. Reconoce a cada unidad, avisa lo que hace y entrega el informe
const CIERRE = 62; let hablando = 0, dicho = "", partio = 0, sono = "";
const unidad = () => ({ tarrito: "UNIDAD TARRITO", dorado: "UNIDAD DORADA", mapache: "AGENTE BORO", tlacuache: "AGENTE KARYU" })[personaje];
const saludo = g => [["HOLA, " + unidad(), "RECICLADORA EN LINEA"], ["NUEVAMENTE TE VEO,", unidad()], ["TE ESPERABA,", unidad()]][g.nivel % 3];
function cierre(g) {
  const robot = personaje === "tarrito" || personaje === "dorado";
  if (g.vidas === 1) return robot ? ["DAÑO DETECTADO", "PASA A REPARACION"] : ["NECESITAS DESCANSO", "YO SIGO DESDE AQUI"];
  if (g.nivel === NIVELES.length - 1) return ["SECTOR LIMPIO", "PROPOSITO CUMPLIDO"];
  return g.bono.limpio ? ["CERO DAÑOS", "TRABAJO IMPECABLE"] : ["BUEN TRABAJO", "SIGUE LIMPIANDO"];
}
function globoReci(g) {
  const m = metaX(g); if (g.nivel < 0 || m > W - 150) return;
  const C = "#5ff0ff", O = "#160c1c", l = g.listo ? cierre(g) : g.etapa === "corre" || !g.entregadas ? saludo(g) : ["CLASIFICANDO CARGA", g.entregadas + (g.entregadas === 1 ? " PIEZA" : " PIEZAS")];
  const clave = g.listo ? "fin" : l[0]; if (clave !== dicho) { dicho = clave; partio = reloj; }
  const n = g.listo ? espera - CIERRE : reloj - partio, h = g.listo ? 88 : 34, a = 312, b = 36, w = 160, cola = Math.min(a + w - 24, Math.max(a + 10, Math.round(m) + 150));
  caja(O, a + 1, b - 1, w - 2, h + 2); caja(O, a - 1, b + 1, w + 2, h - 2); caja(O, a, b, w, h); caja(C, a + 2, b + 1, w - 4, h - 2); caja(C, a + 1, b + 2, w - 2, h - 4); caja("#0c2a38", a + 2, b + 2, w - 4, h - 4);
  for (let i = 0; i < 9; i++) { caja(O, cola - 1 - i, b + h - 1 + i, 13 - i, 1); if (i < 8) { caja(C, cola - i, b + h - 1 + i, 11 - i, 1); caja("#0c2a38", cola + 1 - i, b + h - 2 + i, Math.max(0, 9 - i), 1); } }      // punta hacia el visor
  const di = (s, y, k, c) => { const v = Math.floor(k / 1.5); if (k > 0) { if (v < s.length) { hablando = reloj + 3; if (sono !== s + v) { sono = s + v; voz(s[v], v); } } letrero(s.slice(0, v).padEnd(s.length, " "), a + w / 2, y, 1, c); } };
  if (g.listo) { const q = g.bono; [["BASURA", q.pieza], ["VIDAS", q.vida], ["SIN GOLPES", q.limpio]].forEach(([s, v], i) => { if (espera > 6 + i * 16) { if (sono !== s && espera < 10 + i * 16) { sono = s; pip(v ? 660 + i * 110 : 220, v ? 880 + i * 110 : 180, .09, "square", .05); } letrero(s, a + 46, b + 9 + i * 14, 1, CREMA); letrero("+" + v, a + 124, b + 9 + i * 14, 1, v ? "#96ff8c" : "#8fa9b5"); } }); caja(C, a + 12, b + 52, w - 24, 1); }
  const y = g.listo ? b + 59 : b + 7; di(l[0], y, n, CREMA); if (clave === "CLASIFICANDO CARGA") letrero(l[1], a + w / 2, y + 12, 1, C); else di(l[1], y + 12, n - l[0].length * 1.5 - 6, C);
}
let vuelos = [];                                   // basura en el aire, del robot al embudo
const META = () => RX + 42, EMBUDO = [43, 29];               // donde queda la recicladora al llegar; boca de la tina dentro del dibujo
const metaX = g => META() + (g.meta - g.mundo) * K;
let polvo = [], pisaba = true, caida = 0, desde = 0, bajando = 0, sale = 0, perdido = 0;     // bajando: pasos agachado; sale: lo que falta para pararse; perdido: pasos desde que se quedo sin vidas; caida: pasos que faltan para terminar de amortiguar; desde: donde retomo la carrera
function efectos(g) {
  if (g.suelo && !pisaba && g.etapa === "corre") levanta(g); pisadas(g);
  if (g.suelo && !pisaba && g.etapa === "corre") { SONIDO.cae(); caida = 7; } if (!g.suelo) caida = 0; else if (caida && !--caida) desde = g.mundo; gestos(g);
  if (g.agachado) { bajando++; sale = 0; } else { if (bajando) sale = 8; else if (sale) sale--; bajando = 0; } if (!g.suelo) sale = 0;
  if (g.poder === "muerto" && !g.fin) muriendo = muriendo ? muriendo + 1 : bajando > 1 ? 7 : 1; else { if (muriendo && g.suelo && !g.agachado && g.etapa === "corre") sale = 8; muriendo = 0; }      // al terminar se para
  for (const c of g.cosas) if (c.sale && !nacidos.has(c)) nacidos.set(c, g.t);
  tiroT = g.eventos.includes("tira") ? 0 : Math.min(99, tiroT + 1); pisaba = g.suelo; mueveEfectos(g);
  for (const e of g.eventos) if (e === "entrega") { vuelos.push({ s: I[g.vuelan], t: 0 }); if (!cubos.length || cubos.at(-1).t > -23) cubos.push({ k: COLOR_CUBO[g.vuelan], t: -44 }); }      // no todos hacen un fardo: se encimarian en la cinta
  for (const v of vuelos) v.t++; vuelos = vuelos.filter(v => v.t < 30); mueveMano(g);
}
function volando() {
  const x1 = META() + EMBUDO[0], y1 = arribaR() + EMBUDO[1];
  for (const { s, t } of vuelos) { const u = t / 30, a = RX + (x1 - RX) * u, b = PISO - 68 + (y1 - PISO + 68) * u - Math.sin(u * Math.PI) * 34; x.drawImage(s, Math.round(a - s.width / 2), Math.round(b - s.height / 2)); }
}
// lanzar el paquete: lo levanta sobre la cabeza y lo suelta con el brazo estirado
// 12 cuadros de carrera, 5 de salto segun la velocidad y 3 de caida
const enMarcha = g => g.suelo ? caida ? 17 + Math.min(2, (7 - caida) >> 1) : Math.floor((((g.mundo - desde) / 66 + .06) % 1 + 1) % 1 * 12) : 12 + (g.vy > 3 ? 0 : g.vy > 1.2 ? 1 : g.vy > -1.2 ? 2 : g.vy > -3 ? 3 : 4);
// gestos de cada uno, por cuadro de su hoja: 8 de golpe; entra: agacharse; baja: deslizarse; fin: sin vidas y, desde sigue, lo que repite; fiesta y aire: celebrar
const GESTOS = {
  tarrito: { entra: [8, 9, 10, 11, 12, 13, 14], baja: 15, cierra: 21, sale: [27, 28, 29, 30, 31], fiesta: 32, aire: 42, fin: [0, 1, 2, 45, 46, 47, 48, 49], muere: 50, pasos: 5 },
  mapache: { entra: [8, 9], baja: 10, sale: [9, 8], fiesta: 27, aire: 37, fin: [0, 1, 16, 17, 18], sigue: 19, pasos: 10 },
  tlacuache: { entra: [8, 9], baja: 10, sale: [9, 8], fiesta: 26, aire: 36, fin: [0, 1, 16, 17], sigue: 18, pasos: 5 } };
const quien = () => animal() ? personaje : "tarrito", G = () => GESTOS[quien()];
const dibuja = (hoja, n, base) => { const h = quien() + hoja; saca(h, n, RX - (animal() ? 72 : 64), base - 96, R[h]); };
// si pierde en el aire, primero termina de caer
const altura = g => g.fin ? Math.max(0, g.y - perdido * perdido * .07) : g.y;
function derrotado(g) { const e = G(), u = Math.max(0, perdido - Math.max(0, Math.sqrt(g.y / .07) - 10)), n = Math.floor(u / 5), l = e.fin.length; return n < l ? e.fin[n] : e.sigue ? e.sigue + Math.floor((u - l * 5) / e.pasos) % 8 : e.fin[l - 1]; }
let tiroT = 99;                                    // pasos desde el ultimo disparo a la basura
const lanzaT = g => g.jefe && g.jefe.cubo ? g.jefe.cubo.t : tiroT;
const tirando = g => { return lanzaT(g) < 12 && !g.agachado && !duele && !g.fin && g.poder !== "muerto"; };
// la mano: base (la muneca de Tarrito o la pistola de taller de los demas), chispas y la misma herramienta para todos; al soltarla, lo mismo al reves. t: pasos con ella; va: pasos desde que ya no hace falta
let mano = null;
const BOCA = () => ({ mapache: [39, 36], tlacuache: [45, 35] })[quien()] || [36, 38];      // la punta de la herramienta: a la derecha de RX y sobre el piso
const pideMano = g => g.agachado || duele || g.fin || g.poder === "muerto" || g.etapa !== "corre" ? "" : lanzaT(g) < 16 ? "canon" : g.gritoT ? "mega" : g.poder === "iman" ? "iman" : null;
function mueveMano(g) {
  const h = pideMano(g); if (h === "") return mano = null;
  if (h) { if (!mano || mano.h !== h) mano = { h, t: tiroT ? 0 : 4, va: 0 }; else { mano.t++; mano.va = 0; } }      // el disparo no espera: la pieza llega con las chispas
  else if (mano && ++mano.va > 6) mano = null;
}
// filas de 20 cuadros (los de enMarcha). _tira: base, chispas, cañon que llega, cañon, y 4 de retroceso. _herr: iman que llega y 2 de iman; lo mismo el megafono
function conMano(g, base) {
  const { h, t, va } = mano, c = lanzaT(g), n = va ? va < 3 ? 2 : va < 5 ? 1 : 0 : t < 2 ? 0 : t < 4 ? 1 : t < 6 ? 2 : 3, k = enMarcha(g);
  if (n < 2 || h === "canon") return dibuja("_tira", (n === 3 && c >= 0 && c < 8 ? 4 + (c >> 1) : n) * 20 + k, base);
  dibuja("_herr", ((h === "mega" ? 3 : 0) + (n === 2 ? 0 : 1 + (g.t >> 2) % 2)) * 20 + k, base);
}
function robot(g) {
  if (g.invul && !g.escudo && g.t % 8 < 3 && !g.fin && !duele) return anillo(g, PISO - 31 - Math.round(altura(g) * K), 33, 38);      // parpadea, pero la tapa que salto se sigue viendo
  const base = PISO + 3 - Math.round(altura(g) * K);
  if (g.poder === "muerto" && !g.fin) return muerto(g, base);
  if (g.etapa !== "corre" && !g.fin) return quieto(g, g.etapa === "entrega" && g.entregadas > 0);
  if (g.agachado && !g.fin) {                      // guarda brazos y piernas; Tarrito se cierra entero cuando algo le pasa encima
    const e = G(), n = Math.floor(Math.max(0, bajando - 1) / (animal() ? 4 : 2)), cerca = e.cierra && g.cosas.some(c => c.clase === "peligro" && c.x < Reglas.RX + 30 && c.x + c.w > Reglas.RX - 14);
    dibuja("_gesto", n < e.entra.length && !cerca ? e.entra[n] : (cerca ? e.cierra : e.baja) + Math.floor(g.t / 4) % 6, base);
    for (let i = 0; i < 3; i++) { const q = (g.t * 1.3 + i * 9) % 27; caja("#c47646", RX - 22 - q, base - 3 - (q * (i + 1)) % 7, 3 - q / 13 | 0 || 1, 1); }
    return anillo(g, base - 24.5, 34, 34);
  }
  if (g.fin) dibuja("_gesto", derrotado(g), base);
  else if (duele) dibuja("_gesto", Math.min(7, Math.floor((40 - duele) / 5)), base);
  else if (mano) conMano(g, base);
  else if (sale) { const l = G().sale; dibuja("_gesto", l[Math.min(l.length - 1, Math.floor((8 - sale) * l.length / 8))], base); }
  else dibuja("_mov", enMarcha(g), base);
  anillo(g, base - 34, 33, 38);
  ondas(g, base);
}
// pasos que dura cada cuadro: la gaviota planea, el murcielago aletea rapido
const ANIMALES = { gaviota: 4, buho: 3, paloma: 2, murcielago: 2, jaiba: 2 };
// los que se mueven con hojas de cuadros: [hoja, cuadro]
function enTira(c) {
  const f = Math.floor(c.fase / .12), va = (n, v) => Math.floor(f / v) % n;
  if (c.tipo === "perro" || c.tipo === "guardian") return [c.tipo + "_mov", va(12, c.huye ? 1 : 2)];      // galope
  if (ANIMALES[c.tipo]) return [c.tipo + "_mov", va(8, ANIMALES[c.tipo])];
  if (c.tipo === "gato") return ["gata_mov", va(8, 2)];
  if (RUEDAS.includes(c.tipo) && c.tipo !== "neumatico") return [c.tipo + "_mov", va(16, 5)];
  if (["mayordomo", "mucama", "voladora"].includes(c.tipo)) return [c.tipo + "_mov", va(8, 2)];
  if (c.tipo === "inflada" || c.tipo === "obrera") return [c.tipo + "_mov", (c.giro < Reglas.DESVIO.avisa + 4 ? 8 : 0) + va(8, 3)];      // se infla mas y abre los ojos antes de cambiar de carril
  return { rata: ["rata_mov", va(8, c.huye ? 1 : 2)], nube: ["nube_mov", va(12, 3)], bolsita: ["bolsita_mov", va(6, c.propia ? 2 : 4)], bolsa: ["bolsa_mov", va(12, 4)], revienta: ["bolsa_mov", va(12, 4)] }[c.tipo];
}
// el aviso de cambio de carril: una flecha gruesa hacia donde se va a mover, que parpadea
function flechaCarril(m, y, sube, t) {
  const c = t % 8 < 5 ? "#ffd83c" : "#ff5a5a";
  for (const [borde, col] of [[1, "#160c1c"], [0, c]]) for (let i = 0; i < 8; i++) { const w = i < 5 ? 2 * i + 1 : 5, q = sube ? y + i : y + 7 - i; caja(col, m - (w >> 1) - borde, q - borde, w + 2 * borde, 1 + 2 * borde); }
}
// lo que lanza un villano se dibuja saliendo justo de la boca de su canon y en 24 pasos toma su recorrido; es solo dibujo, lejos del jugador
const nacidos = new WeakMap();
// sorpresas: se aplastan, tiemblan o se inflan segun los pasos que van desde el aviso. El gancho y su cadena se dibujan antes, en gruas(), para que queden detras de los marcadores
const suave_ = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function sorpresa(c) {
  const t = c.sorp ?? -1, j = c.jug, f = c.fase / .12, avisa = t >= 0 && t < SORPRESA.avisa, s = t - SORPRESA.avisa, m = (c.x + c.w / 2) * K, base = PISO + 2 - c.alza * K; let a = 1, b = 1, giro = 0, dx = 0, n = c.tipo;
  if (n === "grua") { if (j === 1) return; n = "fierros"; if (t >= 0 && t < 22) dx = Math.floor(t / 3) % 2; }
  else if (n === "colchon") { if (t < 0) b = c.alza > 2 ? 1.06 : .85; else if (avisa) { a = 1.08; b = 1 - .45 * suave_(t / 10); dx = Math.floor(t / 2) % 2 * 2; } else if (!j) { a = 1.1; b = .8 + .12 * Math.sin(t / 3); } else { a = .94; b = c.alza > 1 ? 1.14 : .85; } }
  else if (n === "sabana") { const w = Math.sin(f / 7); if (t < 0) { a = 1 + .05 * w; b = 1 - .05 * w; } else if (avisa) { a = .94 + Math.floor(t / 2) % 2 * .05; b = 1.05; dx = Math.floor(t / 2) % 2 * 2 - 1; } else if (!j) { a = c.alza < 2 ? 1.15 : .9; b = c.alza < 2 ? .66 : 1.12; } else { a = 1.08 + .06 * w; b = .95 - .06 * w; } }
  else if (avisa) a = b = 1 + .22 * suave_(t / 28) + (Math.floor(t / 3) % 2 ? .04 : 0);
  else if (s >= 0) { b = Math.max(.72, 1.2 - s / 70); a = b * 1.05; giro = Math.sin(t / 3) * .16; }
  const i = I[n], w = Math.round(i.width * a), h = Math.round(i.height * b); x.save(); x.translate(Math.round(m + dx), Math.round(base - h / 2)); if (giro) x.rotate(giro); x.drawImage(i, -Math.round(w / 2), -Math.round(h / 2), w, h); conLuna(i, -Math.round(w / 2), -Math.round(h / 2), w, h); x.restore();
  if (n === "pato" && s >= 0 && t < 90) for (let k = 0; k < 4; k++) { const z = (t * 1.5 + k * 8) % 32, r = 2 + Math.round(z / 9), p = Math.round(m + w / 2 + z), q = Math.round(base - h * .6 + Math.sin(k * 2 + t) * 3); caja("#465a78", p - r, q - r, 2 * r, 2 * r); caja("#f5faff", p - r + 1, q - r + 1, 2 * r - 2, 2 * r - 2); }      // el aire que se le sale
}
function gruas(g) {
  for (const c of g.cosas) {
    if (c.tipo !== "grua") continue; const s = I.gancho, t = c.sorp ?? -1, a = Math.round((c.x + c.w / 2) * K - s.width / 2), b = Math.round(c.jug === 1 ? PISO - c.alza * K - s.height : c.jug ? PISO - c.alza * K - 73 : 118 - 170 * suave_((t - 22) / 36)) + (t >= 0 && t < 22 ? Math.floor(t / 3) % 2 * 2 : 0);
    for (let y = b - 14; y > -14; y -= 14) x.drawImage(s, 0, 0, s.width, 14, a, y, s.width, 14); x.drawImage(s, a, b); conLuna(s, a, b);
    if (t >= 0 && t < 22 && Math.floor(t / 4) % 2 === 0) { const m = a + s.width / 2; caja("#160c1c", m - 7, b - 7, 14, 12); caja("#160c1c", m - 6, b - 8, 12, 14); caja("#ff463c", m - 5, b - 5, 10, 8); caja("#ff463c", m - 4, b - 6, 8, 10); caja("#ffdcc8", m - 3, b - 4, 3, 3); }      // luz de aviso
  }
}
// disparo a la basura: el fardo que va volando y su boton con lo que falta para el proximo: arriba a la izquierda, y en el celular abajo a la izquierda, bajo el pulgar
function bala(g) { const b = g.bala; if (!b) return; const m = b.x * K, y = PISO - b.y * K; if (!b.rebota) for (let i = 1; i < 4; i++) { x.globalAlpha = .55 - i * .13; caja("#fff6b0", m - 8 - i * 8, y - 4 + i, 10, 8 - i * 2); } x.globalAlpha = 1; cubo(m, y, .44, b.t >> 1); }
const BOTON_T = () => tactil ? [8, 238, 80, 31] : [12, 50, 52, 24];
// solo si hay algo que disparar: en esa esquina descansa el pulgar que agacha, asi que sin disparos o en la pelea el toque agacha
const tocaTiro = (p, q) => { const [a, b, w, h] = BOTON_T(); return g.guia < 0 && g.tiros > 0 && !Reglas.enPelea(g) && p < a + w + 6 && q > b - 8 && q < b + h + 10; };
function botonTiro(g) {
  const [a, b, w, h] = BOTON_T(), n = g.tiros, no = Reglas.enPelea(g), late = n && !no && Math.floor(g.t / 8) % 2 && g.cosas.some(c => c.clase === "peligro" && Reglas.ROMPIBLES.includes(c.tipo) && c.x > Reglas.RX + 30 && c.x < Reglas.W);
  x.globalAlpha = no ? .45 : 1; caja("#160c1c", a, b + 1, w, h - 2); caja("#160c1c", a + 1, b, w - 2, h); caja(!n ? "#75667a" : late ? "#ffd83c" : TURQ, a + 1, b + 1, w - 2, h - 2); caja("#160c1c", a + 3, b + 3, w - 6, h - 6); caja("#2a1836", a + 3, b + 4, w - 6, h - 7);
  const e = tactil ? .5 : .34, y = b + Math.round(h / 2) - 3; for (let i = 0; i < TIROS_MAX; i++) { x.globalAlpha = (i < n ? 1 : .25) * (no ? .45 : 1); cubo(a + (tactil ? 26 : 15) + i * (tactil ? 28 : 18), y, e, 0); }
  x.globalAlpha = no ? .45 : 1; for (let i = 0; i < CARGA; i++) caja(n === TIROS_MAX || i < g.lleva ? "#ffd83c" : "#5a4668", a + 5 + Math.round(i * (w - 10) / CARGA), b + h - 6, Math.floor((w - 10) / CARGA) - 1, 2);
  x.globalAlpha = 1; if (!tactil) letrero("X", a + w + 6, b + 9, 1, CREMA);
}
// los poderes del camino: una tuerca que cada tanto da una vuelta, como moneda; de canto se ve el metal
function tuerca(s, a, b, f) {
  const u = Math.max(0, f % 96 - 72) / 24 * Math.PI, w = Math.round(s.width * Math.abs(Math.cos(u))), m = a + (s.width >> 1), h = s.height;
  if (w < 9) { caja("#fff3b0", m - 4, b, 9, h); caja("#160c1c", m - 3, b + 1, 7, h - 2); caja("#80757f", m - 2, b + 2, 5, h - 4); caja("#bab1bb", m - 2, b + 2, 3, h - 4); caja("#e6e2e8", m - 2, b + 2, 1, h - 4); return; }
  x.drawImage(s, m - (w >> 1), b, w, h); conLuna(s, m - (w >> 1), b, w, h);
}
// la taza del Baron: la que sigue derecho y la que cae se ven iguales hasta que se inclina y gotea; en el ataque especial se detiene, hierve y parte de golpe
function taza(c, g) {
  const f = Math.floor(c.fase / .12), m = Math.round((c.x + c.w / 2) * K), y = Math.round(PISO - c.alza * K), n = (c.tira ?? 0) - Reglas.DERRAME.avisa - Reglas.DERRAME.cae, pon = (s, a, b) => { x.drawImage(s, a, b); conLuna(s, a, b); };
  if (c.pose === "suelo") {
    if (n < 9) return pon(I.taza_rota, m - 20, PISO - 23 - (n < 4 ? 0 : 2)); pon(I.charco, m - 23, PISO + 7 - I.charco.height);
    for (let i = 0; i < 3; i++) { const u = (f + i * 14) % 42 / 42; caja(u < .6 ? "#c8dc14" : "#7a9010", m - 14 + i * 10 + Math.sin(u * 7 + i) * 2, PISO - 12 - u * 18, 2, 3); } return;      // vapor
  }
  const cae = c.pose === "inclina" || c.pose === "vuelca", s = cae ? I.taza_cae : I.taza, q = c.quieta, hierve = c.pose === "hierve", dx = hierve || c.pose === "inclina" ? Math.round(Math.sin(f * 2.1) * (hierve && q > 20 ? 2 : 1)) : 0;
  if (c.pose === "parte") for (let i = 0; i < 5; i++) caja(i % 2 ? "#fff6d8" : "#d8c0e4", m + 22 + i * 7 % 16, y - 24 + i * 5, 12 + c.parte * 2.8, 1);
  else if (!cae && !hierve) for (let i = 1; i < 5; i++) caja(i % 2 ? "#c8dc14" : "#8aa010", m + 14 + i * 7, y - 12 + (f + i) % 3, 3 - (i >> 1), 3 - (i >> 1));
  if (c.pose === "inclina") for (let i = 0; i < 4; i++) caja(i % 2 ? "#c8dc14" : "#8aa010", m - 17 - i % 2 * 3, y - 8 + (f * 1.5 + i * 6) % 24, 2, 3);
  pon(s, m - (s.width >> 1) + dx, y - s.height);
  if (hierve && q > 4) for (const k of [-1, 0, 1]) { const u = (q * .9 + k * 5 + 5) % 16; caja("#fffbe8", m - 4 + k * 8 + Math.sin(u * .7) * 2, y - 32 - u, 2, 5); }
  if (hierve && q > 22) for (const [u, v] of [[0, -1], [0, 1], [-1, 0], [1, 0], [0, 0]]) caja("#ffffff", m - 15 + u * 4, y - 24 + v * 4, 2, 2);
}
// el cohete de Don Raton: tapa de olla y tarro de pintura, con su llama y su humo
function cohete(c) {
  const f = Math.floor(c.fase / .12), s = I.cohete, a = Math.round((c.x + c.w / 2) * K) - (s.width >> 1), y = Math.round(PISO - (c.alza + 9.5) * K) + (f % 6 < 3 ? 0 : 1), l = a + s.width, L = [9, 13, 10, 15][f % 4];
  humea(l + 8, y + 6, f, 3, { hoja: "humo_chico", dura: 34, corre: 44, sube: 8 });
  for (const [col, k, z] of [["#160c1c", 0, 6], ["#ff5a1c", 1, 5], ["#ffb02c", 3, 3], ["#fff6b0", 5, 1]]) for (let i = 0; i < L - k; i++) { const e = Math.max(0, Math.round(z * (1 - i / (L - k)))); caja(col, l - 2 + i, y - e, 1, 2 * e + 1); }
  x.drawImage(s, a, y - (s.height >> 1)); conLuna(s, a, y - (s.height >> 1));
}
// el cepo: vuela cerrado, cae girando, se abre de golpe en el suelo y se cierra cuando Tarrito pasa
function chispazo(m, y, t) { for (const w of [-2.7, -2.1, -1.57, -1, -.45]) for (let k = 0; k < Math.max(1, 6 - t); k++) caja(k < 2 ? "#fff6b0" : "#ffb02c", m + Math.cos(w) * (6 + t * 3 + k), y + Math.sin(w) * (6 + t * 3 + k) * .8, 2, 2); }
const cierra = new WeakMap();
function cepo(c, g) {
  const f = Math.floor(c.fase / .12), m = Math.round((c.x + c.w / 2) * K), n = (c.tira ?? 0) - Reglas.DERRAME.avisa - Reglas.DERRAME.cae;
  if (c.pose === "suelo") {
    if (c.clac && !cierra.has(c)) cierra.set(c, g.t); const z = c.clac ? g.t - cierra.get(c) : -1, s = n < 6 || c.clac ? I.cepo_cerrado : I.cepo_abierto, a = m - (s.width >> 1) + (!c.clac && n > 8 && f % 16 < 3 ? f % 2 : 0), b = PISO + 5 - s.height - (n > 3 && n < 8 || z >= 0 && z < 3 ? 3 : 0);
    x.drawImage(s, a, b); conLuna(s, a, b); if (n < 6) chispazo(m, PISO - 2, n); else if (n < 12) chispazo(m, PISO - 16, n - 6); if (z >= 0 && z < 6) chispazo(m, PISO - 16, z);
    if (!c.clac && n > 14 && f % 30 < 8) { const k = [1, 2, 3, 3, 2, 2, 1, 1][f % 30]; caja("#ffffff", m - 14 - k, PISO - 13, 2 * k + 1, 1); caja("#ffffff", m - 14, PISO - 13 - k, 1, 2 * k + 1); } return;      // brillo de los dientes
  }
  const s = I.cepo_cerrado, giro = c.pose === "vuelca" ? -Math.PI * 2 * (1 + n / Reglas.DERRAME.cae) : c.pose === "inclina" ? Math.sin(f * 2) * .12 : Math.sin(f * .3) * .08;
  x.save(); x.translate(m, Math.round(PISO - c.alza * K - 12)); x.rotate(giro); x.drawImage(s, -(s.width >> 1), -(s.height >> 1)); conLuna(s, -(s.width >> 1), -(s.height >> 1)); x.restore();
}
// la bolsa kamikaze: vuela igual que la normal; antes de caer se hincha y se le encienden los ojos, y revienta contra el suelo
function kamikaze(c) {
  const f = Math.floor(c.fase / .12), m = Math.round((c.x + c.w / 2) * K), D = Reglas.DERRAME, n = c.tira - D.avisa - D.cae;
  if (c.pose === "suelo") {
    const s = n < 9 ? I.bolsa_rota : I.bolsa_basura, h = n < 3 ? s.height - 5 : s.height; x.drawImage(s, 0, s.height - h, s.width, h, m - (s.width >> 1), PISO + 6 - h, s.width, h); conLuna(s, 0, s.height - h, s.width, h, m - (s.width >> 1), PISO + 6 - h, s.width, h);
    if (n < 24) for (let i = 0; i < 9; i++) { const w = -2.9 + i * .34, X = m + Math.cos(w) * (2 + i % 3 * .6) * n, Y = PISO - 8 + Math.sin(w) * (3.2 + i % 4 * .7) * n + .32 * n * n, t = 2 + i % 2; if (Y < PISO + 3) { caja("#160c1c", X - 1, Y - 1, t + 2, t + 2); caja(["#e8e4f0", "#e8a85c", "#8a8494", "#f0a83c"][i % 4], X, Y, t, t); } }      // basura que salta
    return;
  }
  const cae = c.pose === "vuelca", q = Math.min(1, c.tira / 8), z = 1 + .14 * q, [w, h] = TIRAS.bolsa_mov; x.save(); x.imageSmoothingEnabled = false; x.translate(m, Math.round(PISO - (c.alza + 11) * K)); x.rotate(cae ? -Math.PI * 2 * (1 + n / D.cae) : Math.sin(f * 2) * .14); x.scale(z, z); saca("bolsa_mov", 0, -(w >> 1), -(h >> 1)); x.scale(1 / z, 1 / z);
  if (q > .3) OJOS.forEach((l, j) => [...l].forEach((o, i) => { if (o !== ".") caja(o === "K" ? "#160c1c" : f % 6 < 4 ? "#c8ff14" : "#f4ffb0", i - 11, j - 1, 1, 1); })); x.restore();
}
const OJOS = ["KKK.......KKK", "KVVKK...KKVVK", "KVVVVK.KVVVVK", ".KVVVK.KVVVK.", "..KKK...KKK.."];
// dibujos con aire de sobra: fila del cuadro donde esta el medio del cuerpo, y cuanto se acerca la flecha de aviso por arriba y por abajo
const CENTRO = { mayordomo: [38], mucama: [38], voladora: [38, 6, 15], inflada: [36, 18, 20], obrera: [26, 4, 6], gaviota: [38, 12, 14], buho: [38, 12, 14], murcielago: [38, 12, 14], paloma: [42, 5, 16] };
// el anillo de humo con dientes: respira y deja humo atras
function aroHumo(c) {
  const f = Math.floor(c.fase / .12), m = Math.round((c.x + c.w / 2) * K), y = Math.round(PISO - (c.alza + 9.5) * K) - 2;
  for (let i = 0; i < 4; i++) { const u = (f * .8 + i * 9) % 36 / 36, r = Math.round(5 * (1 - u)) + 1, X = m + 15 + u * 34, Y = y + Math.sin(i * 2.4 + f * .03) * 9; x.globalAlpha = .55 * (1 - u); caja("#7a3f78", X - r, Y - r + 1, 2 * r + 1, 2 * r - 1); caja("#a862a4", X - r + 1, Y - r + 1, r, r); } x.globalAlpha = 1;
  saca("anillo_mov", Math.floor(f / 3) % 8, m - 22, y - 22);
}
// el tambor toxico: vuela balanceandose, cae girando, se parte y se le escapa el humo
function toxico(c) {
  const f = Math.floor(c.fase / .12), m = Math.round((c.x + c.w / 2) * K), D = Reglas.DERRAME, n = (c.tira ?? 0) - D.avisa - D.cae;
  if (c.pose !== "suelo") { x.save(); x.imageSmoothingEnabled = false; x.translate(m, Math.round(PISO - c.alza * K - 12)); x.rotate(c.pose === "vuelca" ? -Math.PI * 2 * (1 + n / D.cae) : c.pose === "inclina" ? Math.sin(f * 2) * .14 : Math.sin(f * .25) * .1); saca("toxico_mov", 0, -32, -20); x.restore(); return; }
  saca("toxico_mov", 8 + Math.floor(f / 4) % 8, m - 32, PISO - 32 - (n > 1 && n < 6 ? 3 : 0));
  if (n < 24) for (let i = 0; i < 9; i++) { const w = -2.9 + i * .34, X = m + Math.cos(w) * (2 + i % 3 * .6) * n, Y = PISO - 8 + Math.sin(w) * (3.2 + i % 4 * .7) * n + .32 * n * n, t = 2 + i % 2; if (Y < PISO + 3) { caja("#160c1c", X - 1, Y - 1, t + 2, t + 2); caja(["#b45ab0", "#fcc800", "#7a3f78", "#c86428"][i % 4], X, Y, t, t); } }
  if (n > 8) for (let i = 0; i < 4; i++) { const u = (f + i * 13) % 52 / 52, r = 2 + Math.round(u * 2); x.globalAlpha = .6 * (1 - u); caja("#8a4a86", m - 20 + i * 13 + Math.sin(u * 6 + i) * 3 - r, PISO - 9 - u * 16 - r, 2 * r, 2 * r); } x.globalAlpha = 1;
}
// la nube obrera riega lluvia acida con su regadera; las gotas son solo dibujo
function riega(c, a, b) {
  const f = Math.floor(c.fase / .12), y0 = b + 40, fin = Math.min(PISO + 2, y0 + 22);
  [13, 16, 19, 22].forEach((d, i) => { const u = (f + i * 11) % 26, y = y0 + u * 1.1; if (y < fin - 3) { caja("#1e3a10", a + d - 1, y - 1, 3, 6); caja("#b6f010", a + d, y, 1, 4); caja("#f0ffb0", a + d, y + 3, 1, 1); } else if (u < 25) { caja("#b6f010", a + d - 2, fin - 1, 1, 1); caja("#b6f010", a + d + 2, fin - 1, 1, 1); caja("#7ca80c", a + d, fin, 1, 1); } });
}
// el te del mayordomo humea sin moverse; la mucama levanta polvo y, antes de cambiar de carril, sacude el plumero
function servicio(c, a, b, avisa) {
  const f = Math.floor(c.fase / .12);
  if (c.tipo === "mayordomo") for (let i = 0; i < 2; i++) { const u = (f + i * 11) % 22; caja("#fffbe8", a + 13 + i * 4 + u * .5 + Math.sin(u * .5), b + 15 - u * .7, 2, 3); }
  else for (let i = 0; i < (avisa ? 14 : 5); i++) { const u = (f * 1.4 + i * 7) % 42, t = 3 - (u > 26); if (avisa) caja(i % 2 ? "#e8d8c0" : "#b8a08c", a + 10 + Math.cos(i * 2.4) * u * .5, b + 33 + Math.sin(i * 2.4) * u * .5, t, t); else caja(i % 2 ? "#e8d8c0" : "#b8a08c", a + 5 + u * 1.5, b + 46 - u * (i + 2) % 13, t, t); }
}
function cosa(c, g) {
  if (c.jug !== undefined) return sorpresa(c); if (c.tipo === "taza" || c.tipo === "charco") return taza(c, g); if (c.tipo === "cohete") return cohete(c); if (c.tipo === "cepo") return cepo(c, g); if (c.tipo === "revienta" && c.tira !== undefined) return kamikaze(c); if (c.tipo === "anillo") return aroHumo(c); if (c.tipo === "toxico") return toxico(c);
  const f = Math.floor(c.fase / .12), ciclo = (n, v) => 1 + Math.floor(f / v) % n;
  const n = c.tipo === "neumatico" ? "neumatico" + Math.floor(c.fase / .12 / 5) % 8
    : c.tipo, m = enTira(c), s = m ? { width: TIRAS[m[0]][0], height: TIRAS[m[0]][1] } : I[n], medio = m && TIRAS[m[0]][2] || s.width / 2;
  let a = Math.round(c.x * K), b;
  if (TIROS[c.tipo]) {                             // lo que lanzan los villanos: lo del suelo se apoya, lo que vuela va centrado en lo que golpea
    const t = TIROS[c.tipo], piso = c.tipo === "rata";
    a = Math.round((c.x + c.w / 2) * K - medio); b = Math.round(piso ? PISO + 2 - s.height - c.alza * K : PISO - (c.alza + (t.lo + t.hi) / 2) * K - s.height / 2);
    if (c.tipo === "bolsita" && c.propia && !c.huye) for (let i = 0; i < 4; i++) { const l = 8 + (f * 5 + i * 9) % 16; caja(i % 2 ? "#c8ff14" : "#fffbe8", a + 27 + (f * 3 + i * 7) % 8, b + 4 + i * 4, l, 1); }      // estela del ataque especial
    if (CENTRO[c.tipo]) b += (s.height >> 1) - CENTRO[c.tipo][0];      // el cuadro trae aire arriba para las alas
  } else if (c.clase === "peligro" && c.tipo !== "neumatico") {
    a = Math.round((c.x + c.w / 2) * K - medio);
    b = VUELAN.includes(c.tipo) ? Math.round(PISO - (c.alza + 11) * K - s.height / 2 + Math.sin(c.fase * 1.3) * 3) : RUEDAS.includes(c.tipo) ? PISO + 5 - s.height : PISO + (c.tipo === "jaiba" ? 4 : 2) - s.height - Math.round((c.alza || 0) * K);
  } else if (c.tipo === "neumatico") b = PISO + 2 - s.height;
  else {
    const flota = c.carril > 0; a = Math.round((c.x + c.w / 2) * K - s.width / 2);
    b = Math.round(flota ? py(c.y + c.h / 2) - s.height / 2 + Math.sin(c.fase) * 3 : py(c.y + c.h) - s.height + 2);
    if (c.tipo === "dorada") for (const [q, u, d] of [[-4, 5, 0], [s.width + 2, 1, 14], [s.width, 24, 27]]) { const z = (f + d) % 40; if (z < 16) { const m = z < 4 || z > 11 ? 1 : 2; caja("#fff6b0", a + q - m, b + u, 2 * m + 1, 1); caja("#fff6b0", a + q, b + u - m, 1, 2 * m + 1); } }   // destellos
  }
  if (c.sale && !c.huye && nacidos.has(c)) { const u = 1 - Math.min(1, (g.t - nacidos.get(c)) / 24); b = Math.round(b + (PISO - ALTURA[c.carril] - b - s.height / 2) * u * u); }
  const avisa = c.giro !== undefined && !c.huye && c.giro < Reglas.DESVIO.avisa + Reglas.DESVIO.mueve;
  if (avisa && c.giro < Reglas.DESVIO.avisa && f % 4 < 2) a++;      // tiembla antes de cambiar de carril
  if (avisa) flechaCarril(a + Math.round(medio), c.va > c.de ? b - 13 + (CENTRO[c.tipo]?.[1] || 0) : b + s.height + 3 - (CENTRO[c.tipo]?.[2] || 0), c.va > c.de, c.giro);
  if (c.tipo === "obrera") riega(c, a, b); if (!c.huye && (c.tipo === "mayordomo" || c.tipo === "mucama")) servicio(c, a, b, avisa && c.giro < Reglas.DESVIO.avisa);
  const pinta = (a, b) => { if (m) return saca(...m, a, b); if (c.clase === "mejora") return tuerca(s, a, b, f); x.drawImage(s, a, b); conLuna(s, a, b); };
  if (c.huye) { x.save(); x.translate(a + s.width, b); x.scale(-1, 1); pinta(0, 0); x.restore(); } else pinta(a, b);
}
// camion de los villanos: un canon por carril; la luz del que dispara pasa a rojo y la palanca acompana
const ALTURA = [14, 58, 98];
const CAMIONES = {                                  // baja: cuanto mas adelante del camino va, para que cada canon quede en su carril; ruedas; humo; luces
  raton: { baja: 21, ruedas: [64, 120, 175], humo: [[141, 0], [161, 0]], luces: [94, 52, 11] }, mosca: { baja: 16, ruedas: [62, 116, 170], humo: [[184, 14]], luces: [97, 55, 13] },
  bolsa: { baja: 19, ruedas: [67, 117, 165], humo: [], luces: [90, 50, 9] }, esmog: { baja: 21, ruedas: [65, 121, 176], humo: [[140, 1], [158, 1], [175, 1]], luces: [97, 54, 11] } };
// fardo de basura compactada, con 8 giros; e: tamano, giro: cuadro
function cubo(a, b, e = 1, giro = 0) { const l = Math.round(50 * e); x.drawImage(I.chatarra_mov, (giro % 8 + 8) % 8 * 50, 0, 50, 50, Math.round(a - l / 2), Math.round(b - l / 2), l, l); }
// canon tapado: la basura metida en la boca y asomada hacia afuera, y el metal trizado. a: borde izquierdo del camion, b: centro de la boca
function tapon(a, b, k) {
  const s = I[k === 1 ? "tapon2" : "tapon1"]; x.drawImage(s, a - 9, b - 16);
  for (const [p, q, h] of [[17, -9, 3], [16, -6, 2], [17, -4, 2], [17, 6, 2], [16, 8, 3]]) caja("#160c1c", a + p, b + q, 1, h);
}
let pedazos_ = null;
function revienta(a, b) {
  pedazos_ ??= [0, 1, 2, 3].map(k => { const c = Object.assign(document.createElement("canvas"), { width: 14, height: 12 }); c.getContext("2d").drawImage(I.chatarra_trozos, -14 * k, 0); return c; });
  for (let i = 0; i < 7; i++) trozos.push({ s: pedazos_[i % 4], x: a - 8, y: b - 6 + (i - 3) * 3, vx: -.5 - i * 37 % 5 * .5, vy: -2.6 + i * 53 % 7 * .4 });
}
// globo con lo que dice un villano, letra por letra; p: donde apunta
function dice_(t, n, medio, y, p) {
  const w = t.length * 6 + 15, c = Math.round(Math.max(8, Math.min(W - w - 8 - (TV ? CORRE : 0), medio - w / 2)));
  caja("#160c1c", c, y, w, 21); caja("#fff4c4", c + 2, y + 2, w - 4, 17); for (let i = 0; i < 9; i++) { caja("#160c1c", p - 6 + i, y + 19 + i, 14 - i, 1); caja("#fff4c4", p - 4 + i, y + 18 + i, Math.max(1, 10 - i), 1); }
  [...t.slice(0, n)].forEach((ch, i) => GRANDES[ch]?.forEach((q, f) => { for (let k = 0; k < 5; k++) if (q & (16 >> k)) caja("#3a1030", c + 8 + i * 6 + k, y + 7 + f, 1, 1); }));
}
// humo: n bocanadas que nacen por turno, crecen y se deshacen. fila: 0 gris, 2 morado, 4 negro (cada color tiene dos formas); corre y sube: cuanto se va hacia atras y hacia arriba
function humea(a, b, t, n, { hoja = "humo_mov", fila = 0, dura = 64, corre = 74, sube = 34, ancho = 0 } = {}) {
  const f = x.globalAlpha, cada = dura / n, lado = TIRAS[hoja][0] / 2;
  for (let i = n - 1; i >= 0; i--) {
    const q = t + i * cada, vez = Math.floor(q / dura) * n - i, u = q % dura / dura, k = Math.floor(u * 8); if (vez < 0 && t < dura && q >= dura) continue;
    x.globalAlpha = f * (k > 6 ? .55 : k > 5 ? .8 : 1); saca(hoja, (fila + (vez & 1)) * 8 + k, a - lado - corre * u * (.4 + .6 * u) + Math.sin(vez * 2.4) * (ancho + 3 * u), b - lado - sube * u * (1.3 - .3 * u));
  } x.globalAlpha = f;
}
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
  const j = g.jefe; if (!j || !j.tapados || j.fase || j.sale) return; const n = llenaDe(g), a = RX - n * 4, piso = PISO + 3 - Math.round(g.y * K), b = piso - (g.agachado ? 55 : j.cubo && j.cubo.t < 0 ? 96 : 83);
  for (let i = 0; i < n; i++) { caja("#160c1c", a + i * 8, b, 7, 7); caja(i < j.carga ? "#ffd83c" : "#6a5478", a + i * 8 + 1, b + 1, 5, 5); }
  if (!j.cubo) return; const t = j.cubo.t, [p, q] = BOCA(), bx = RX + p + 2, by = q + 2;      // sale del canon
  if (tirando(g)) {
    if (t < -2) for (let i = 0; i < 5; i++) { const r = 16 - (t + 32 + i * 3) % 16, w = i * 1.26 + t * .1; caja(i % 2 ? "#ffd83c" : "#fff6b0", bx + 2 + Math.cos(w) * r, piso - q + Math.sin(w) * r, 2, 2); }      // junta fuerza
    else if (t < 5) { const r = 9 - Math.abs(t - 1); caja("#ff9a2c", bx - 3, piso - q - r, 7, 2 * r); caja("#ff9a2c", bx - 1, piso - q - 4, r + 7, 9); caja("#fff6b0", bx - 1, piso - q - r + 3, 4, 2 * r - 6); caja("#fff6b0", bx, piso - q - 2, r + 3, 5); }
  }
  if (t < 0) return;
  const u = t / VIAJE, x0 = bx, y0 = PISO - j.cubo.y * K - by, x1 = j.x * K + 2, y1 = PISO - ALTURA[j.cubo.k]; cubo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 5, Math.min(1, .4 + t * .12), t >> 2);
  if (t > 3) for (let i = 1; i < 4; i++) { const v = Math.max(0, u - i * .06); x.globalAlpha = .5 - i * .12; caja("#fff6b0", x0 + (x1 - x0) * v - 6, y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 5 - 3 + i, 9, 6 - i); x.globalAlpha = 1; }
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
// destello al tapar un canon: el villano y su camion en blanco, una sola vez y sin parpadeo
const blancas = {}, blanca = n => tenida(n, "#fff");
function tenida(n, color) {
  const q = n + color; if (!blancas[q]) { const s = I[n], c = blancas[q] = Object.assign(document.createElement("canvas"), { width: s.width, height: s.height }), k = c.getContext("2d"); k.drawImage(s, 0, 0); k.globalCompositeOperation = "source-atop"; k.fillStyle = color; k.fillRect(0, 0, c.width, c.height); }
  return blancas[q];
}
function camion(g) {
  const j = g.jefe; if (!j || j.fuera) return; const falla = j.gana ? (j.fin % 4 < 2 ? 1 : -1) : j.golpe && j.golpe % 4 < 2 ? 2 : 0;
  const v = g.villano, m = CAMIONES[v], s = I["camion_" + v], luz = I["cam_" + v + "_r"], a = Math.round(j.x * K) + falla, quieta = j.fase === "habla", b = PISO + m.baja - s.height - (j.t % (quieta ? 16 : 10) < (quieta ? 8 : 5) ? 1 : 0);
  x.globalAlpha = .55; ovalo(a + 124, PISO + m.baja - 1, 112, 6, "#160c1c"); x.globalAlpha = 1;
  if (!j.gana) m.humo.forEach(([p, q], n) => humea(a + p, b + q + 2, j.t + n * 5, 7, { fila: v === "esmog" ? 2 : 0 }));      // va detras del camion y se queda atras al avanzar
  x.drawImage(s, a, b); if (luna) { x.globalAlpha = luna; x.drawImage(tenida("camion_" + v, "rgba(26,18,96,.26)"), a, b); x.globalAlpha = 1; for (const q of m.luces) x.drawImage(s, 14, q, 13, 8, a + 14, b + q, 13, 8); conLuna(s, a, b); } if (j.gana && j.fin >= HUIDA.sube) x.drawImage(I["cuarto_" + v], a + CUARTOS[v][0], b + CUARTOS[v][1]);
  const gira = j.t * (j.fase === "entra" ? .16 : -.16) * (quieta ? 0 : 1);
  for (const c of m.ruedas) { caja("#b8a4a0", a + c - 5, b + 124, 11, 11); caja("#3a3034", a + c, b + 129, 1, 1); for (let i = 0; i < 5; i++) caja("#3a3034", a + c + Math.round(Math.cos(gira + i * 1.2566) * 4), b + 129 + Math.round(Math.sin(gira + i * 1.2566) * 4), 1, 1); }
  const vivo = "vivo_" + v, [, , vx, vy, medio] = TIRAS[vivo], ex = a + medio;
  const cuadro = gesto ? 16 + gesto.k * 12 + Math.floor(gesto.t / 5) : Math.floor(j.t / 5) % 16, brilla = j.gana ? j.fin < 5 ? (5 - j.fin) / 5 : 0 : j.golpe > 11 ? (j.golpe - 11) / 5 : 0;
  if (!j.gana || j.fin < HUIDA.sube) saca(vivo, cuadro, a + vx, b + vy);
  if (!j.gana && j.tapados && esDueno(g)) {         // el dueño enojado: se pone rojo por latidos y le sale vapor
    const n = j.tapados.filter(Boolean).length; if (n) { x.globalAlpha = (.13 + .1 * n) * (.6 + .4 * Math.sin(j.t / (n > 1 ? 5 : 9))); saca(vivo, cuadro, a + vx, b + vy, tenida(vivo, "#ff2a1a")); x.globalAlpha = 1; humea(ex, b + vy + 12, j.t, 2 + n, { hoja: "humo_chico", dura: 40, corre: 46, sube: 30, ancho: 14 }); }
  }
  if (brilla) { x.globalAlpha = .38 * brilla; x.drawImage(blanca("camion_" + v), a, b); x.globalAlpha = .95 * brilla; saca(vivo, cuadro, a + vx, b + vy, blanca(vivo)); x.globalAlpha = 1; }
  const roja = k => x.drawImage(luz, 0, m.luces[k], 34, 9, a, b + m.luces[k], 34, 9);
  if (j.fase === "entra") { if (j.t % 34 < 17) for (const k of [0, 1, 2]) roja(k); }      // luces de reversa
  else if (j.va !== null && (!j.tiro || j.t % 8 < 5)) roja(j.va);
  const nuevo = (j.gana ? j.fin < 6 : j.golpe > 11) ? [2, 1, 0].filter(k => j.tapados[k]).pop() : -1;      // el recien tapado: primero revienta y despues queda el tapon
  if (j.tapados) j.tapados.forEach((t, k) => { if (!t) return; const c = PISO - ALTURA[k]; if (k === nuevo) x.drawImage(I.chatarra_rota, a - 14, c - 19); else tapon(a, c, k); x.drawImage(tenida("cam_" + v + "_r", "rgba(34,24,40,.82)"), 0, m.luces[k], 34, 9, a, b + m.luces[k], 34, 9); if (!j.gana) humea(a - 3, PISO - ALTURA[k] - 9, j.t + k * 9, 3, { hoja: "humo_chico", dura: 48, corre: 12, sube: 22 }); });
  lucesCamion(g, a, b);
  if (j.golpe > 8) { const c = PISO - ALTURA[[2, 1, 0].filter(k => j.tapados[k]).pop()]; for (let i = 0; i < 6; i++) caja(i % 2 ? "#fff6b0" : "#ffd83c", a + Math.cos(i * 1.05) * (26 - j.golpe), c + Math.sin(i * 1.05) * (26 - j.golpe), 3, 3); }
  if (j.gana) [[20, 44], [64, 30], [112, 34]].forEach(([p, q], n) => humea(a + p, b + q, j.fin + n * 5, 7, { fila: n === 1 ? 0 : 4, dura: 56, corre: 26, sube: 52, ancho: 9 }));
  if (j.boca > 15) { const c = PISO - ALTURA[j.va ?? 0]; caja("#fff0b0", a - 7, c - 6, 9, 13); caja("#ff9a2c", a - 13, c - 3, 6, 7); }      // fogonazo
  if (j.tiro && j.t % 10 < 7) { const y = PISO - ALTURA[j.va]; flecha(a - 26, y - 5, "izq", "#ff5a5a"); caja("#ff5a5a", a - 20, y - 1, 9, 3); letrero("!", a - 5, y - 7, 2, "#ff5a5a"); }
  if (quieta) {                                     // lo que dice al llegar, letra por letra
    dice_(VILLANOS[v].frases[j.frase], Math.floor(j.dice / 2), ex, b - 25, ex - 4);
  }
}
// ---------- efectos: polvo, gotas, chispas, ondas, lluvia y lo que se mueve en la zona industrial. Solo dibujo: no cambian las reglas
const SUELOS = ["tierra", "piedra", "arena", "piedra"], mojado = g => g.nivel === 2;      // de noche llueve: en vez de polvo saltan gotas
let salpica = [], chispas = [], paso_ = 0;           // gotas que saltan del suelo; chispas de los golpes; paso_: ultima pisada
function levanta(g) {                              // al caer: polvo o agua hacia los dos lados
  if (mojado(g)) for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, n = i >> 1; salpica.push({ x: RX + d * (6 + n * 2), y: PISO + 2, vx: d * (.7 + n * .42), vy: -3.3 + n * .3, t: 0, g: n % 3 ? 2 : 3 }); }
  else for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1, n = i >> 1; polvo.push({ x: RX + d * (7 + n * 4), y: PISO + 3 - (n % 3) * 3, vx: d * (1.2 + n * .34), vy: -.25 - n * .1, f: n % 2, t: 6 - n, dura: 30 }); }
}
function pisadas(g) {                              // cada zancada deja una nubecita o un par de gotas
  if (!g.suelo || g.etapa !== "corre" || g.agachado || g.poder === "muerto") return; const n = Math.floor(((g.mundo - desde) / 66 + .3) * 2); if (n === paso_) return; paso_ = n;
  if (mojado(g)) for (let i = 0; i < 3; i++) salpica.push({ x: RX - 6 - i * 2, y: PISO + 2, vx: -.6 - i * .5, vy: -1.9 + i * .35, t: 0, g: 2 });
  else polvo.push({ x: RX - 12, y: PISO, vx: -.5, vy: -.25, f: n & 1, t: 14, dura: 30 });
}
function mueveEfectos(g) {
  for (const p of polvo) { p.t++; p.x += p.vx - g.vel * .35; p.y += p.vy; p.vx *= .91; p.vy *= .93; } polvo = polvo.filter(p => p.t < p.dura);
  for (const p of salpica) { p.t++; p.x += p.vx - g.vel * .5; p.y += p.vy; p.vy += .24; } salpica = salpica.filter(p => p.y < PISO + 5 && p.t < 40);
}
function polvareda(g) {
  const h = "polvo_" + SUELOS[g.lugar || 0]; for (const capa of [0, 16]) for (const p of polvo) saca(h, capa + p.f * 8 + Math.min(p.f ? 6 : 7, Math.floor(p.t / p.dura * 8)), p.x - 9, p.y - 13);
  for (const p of salpica) { caja("#2a2878", p.x - 1, p.y - 1, p.g + 2, p.g + 2); caja("#8fa4f4", p.x, p.y, p.g, p.g); caja("#eef2ff", p.x, p.y, p.g - 1, 1); }
}
// chispas: salen disparadas, caen y se apagan de blanco a rojo. mira: hacia donde salen
function suelta(a, b, n, mira = 0, fuerza = 3) { for (let i = 0; i < n; i++) { const w = mira ? mira + ((i * 37 % 11) / 10 - .5) * 2.2 : i / n * Math.PI * 2 + .3, v = fuerza * (.6 + i * 53 % 7 / 9); chispas.push({ x: a, y: b, vx: Math.cos(w) * v, vy: Math.sin(w) * v - .8, t: -(i % 3), dura: 16 + i * 29 % 11 }); } }
function mueveChispas() { for (const c of chispas) { if (++c.t < 0) continue; c.x += c.vx; c.y += c.vy; c.vy += .16; c.vx *= .96; } chispas = chispas.filter(c => c.t < c.dura); }
function chispea() {
  for (const c of chispas) {
    if (c.t < 0) continue; const u = c.t / c.dura, k = u < .3 ? "#fffbe0" : u < .55 ? "#ffd83c" : u < .8 ? "#ff8a2c" : "#c8382c", l = u < .55 ? 5 : u < .8 ? 3 : 1;
    for (const paso of [1, 0]) for (let i = 0; i < l; i++) { const z = 1.6 / Math.max(1, Math.hypot(c.vx, c.vy)), a = c.x - c.vx * i * z, b = c.y - c.vy * i * z; if (!paso || !i) caja(paso ? "#4a1428" : i ? u < .3 ? "#ffd83c" : "#ff8a2c" : k, a - paso, b - paso, 2 + paso * 2, 2 + paso * 2); }
  }
}
function fogonazo(a, b, r) {                       // estrella del golpe: contorno oscuro, naranja, amarillo y centro blanco
  for (const [e, c] of [[r + 2, "#4a1428"], [r, "#ff7a1c"], [r * .68, "#ffd83c"], [r * .4, "#fffbe0"]]) for (let j = -Math.ceil(e); j <= e; j++) for (let i = -Math.ceil(e); i <= e; i++) { const w = Math.atan2(j, i) + .3, q = Math.abs((w / Math.PI * 4 % 1 + 1) % 1 - .5) * 2; if (Math.hypot(i, j) < e * (.42 + .58 * q ** 1.6)) caja(c, a + i, b + j, 1, 1); }
}
// onda en forma de luna, gruesa al medio y afilada en las puntas, con el contorno de los personajes. abre: angulo hacia cada lado; g: grueso
function onda(a, b, r, abre, g, c, luz) {
  if (r < 3) return; a = Math.round(a); b = Math.round(b);
  for (const paso of [1, 0]) for (let j = -Math.ceil(r * Math.sin(Math.min(abre, 1.57))) - paso; j <= r * Math.sin(Math.min(abre, 1.57)) + paso; j++) {
    const w = Math.asin(Math.max(-1, Math.min(1, j / (r + paso)))), q = g * (1 - (w / abre) ** 2), f = Math.sqrt(Math.max(0, r * r - j * j)); if (q < .5) continue; const l = Math.max(1, Math.round(Math.max(0, q) / Math.max(.5, Math.cos(w))));
    if (paso) { for (const d of [-1, 0, 1]) caja("#3a1030", a + f - l - 1, b + j + d, l + 2, 1); } else { caja(c, a + f - l, b + j, l, 1); if (l > 1) caja(luz, a + f - 1 - (l > 3 ? 1 : 0), b + j, l > 3 ? 2 : 1, 1); }
  }
}
function ondas(g, base) {                          // salen de la punta de la herramienta; agachado, del pecho
  const m = !!mano, [p, q] = BOCA(), a = RX + (m ? p : 8), b = base - (m ? q : 42), c = RX + (m ? p - 2 : 14), d = base - (m ? q : 45);
  if (g.poder === "iman") for (let i = 0; i < 3; i++) { const u = (g.t + i * 12) % 36 / 36; onda(a, b, 52 - u * 40, .5 + u * .45, 2.6 + u * 2.4, i % 2 ? "#e8e0ec" : "#f0323c", i % 2 ? "#ffffff" : "#ff9a8a"); }      // se cierran hacia Tarrito, rojas y de metal como el iman
  if (g.gritoT) { const s = 45 - g.gritoT; for (let i = 0; i < 4; i++) { const r = 16 + s * 4.6 - i * 17; if (r > 14) onda(c, d, r, .52, 5.5, i % 2 ? "#ff9a1c" : "#ffd21c", i % 2 ? "#ffd21c" : "#fff8c0"); } }
}
// lluvia: tres distancias con color propio, sin transparencias; las gotas del suelo hacen corona y onda
function lluvia(m, t, f = 1) {
  const L = W + CORRE, da = (n, l) => ((n % l) + l) % l, C = ["#4a46b4", "#6c72d8", "#a9b8ff"]; x.globalAlpha = f;
  for (let i = 0; i < 74; i++) { const l = i % 6 < 3 ? 0 : i % 6 < 5 ? 1 : 2, b = Math.floor((t * [4.2, 5.8, 7.6][l] + i * 71) % (PISO + 40) - 26), a = Math.floor(da(i * 83 - t * [1.2, 1.7, 2.2][l] - m * K * [.2, .4, .8][l], L + 40)) - 10 - CORRE, n = l + 2; for (let j = 0; j < n; j++) caja(j === n - 1 && l === 2 ? "#e6ecff" : C[l], a - j, b + j * 3, 1, 3); }
  for (let i = 0; i < 18; i++) {
    const q = t + i * 13, p = q % 26, a = Math.floor(da(i * 67 + Math.floor(q / 26) * 41 - m * K, L)) - CORRE, b = PISO + 2 + i % 4 * 8; if (p > 14) continue;
    if (p < 3) { caja("#e6ecff", a, b - 2, 1, 3); } else if (p < 7) { caja("#a9b8ff", a - 2, b - 3, 1, 2); caja("#a9b8ff", a + 2, b - 3, 1, 2); caja("#e6ecff", a, b - 4, 1, 1); caja("#a9b8ff", a - 1, b, 3, 1); } else { const r = p < 11 ? 4 : 6; caja("#8c94ec", a - r, b, 2, 1); caja("#8c94ec", a + r - 1, b, 2, 1); caja("#6c72d8", a - r + 2, b + 1, r * 2 - 3, 1); if (p < 11) caja("#8c94ec", a - r + 2, b - 1, r * 2 - 3, 1); }
  }
  x.globalAlpha = 1;
}
// zona industrial: humo por detras de los edificios; ventilador y fuego por delante. a: donde parte la fila, b: su borde de arriba
const CHIMENEAS = [[133, 12, 0], [148, 29, 40], [707, 50, 90]];
const enFila = (m, w, hace) => { for (let o = -Math.floor(m * .3 * K % w) - (CORRE ? w : 0); o < W; o += w) hace(o); };
function humos(h, m, t, w, b) { enFila(m, w, o => { for (const [p, q, d] of CHIMENEAS) if (o + p > -90 - CORRE && o + p < W + 20) humea(o + p, b + q, t + d + 600, 7, { hoja: "chimenea_" + h, dura: 168, corre: 58, sube: 46, ancho: 1 }); }); }
function maquinas(h, m, t, w, b) { enFila(m, w, o => { x.drawImage(I["ventilador_" + h], Math.floor(t / 3) % 6 * 29, 0, 29, 29, o + 229, b + 52, 29, 29); x.drawImage(I.horno_mov, Math.floor(t / 5) % 12 * 27, 0, 27, 24, o + 672, b + 86, 27, 24); }); }
// ovalo de pixeles enteros, sin bordes borrosos
function ovalo(a, b, m, n, c) { a = Math.round(a); b = Math.round(b); for (let j = -n; j < n; j++) { const q = Math.round(m * Math.sqrt(1 - ((j + .5) / n) ** 2)); caja(c, a - q, b + j, q * 2, 1); } }
const sombra = (a, w, alto) => ovalo(a - 7 * luna, PISO + 3, Math.max(4, w - alto / 4) / 2 * (1 + .22 * luna), 3, "#2e1628");      // de noche se alarga hacia el lado contrario a la luna
// dibujos chicos escritos con letras: cada letra es un color
const chicos = {};
function chico(n, filas, pal) { if (chicos[n]) return chicos[n]; const s = chicos[n] = document.createElement("canvas"); s.width = filas[0].length; s.height = filas.length; const k = s.getContext("2d"); filas.forEach((f, j) => [...f].forEach((q, i) => { if (pal[q]) caja(pal[q], i, j, 1, 1, k); })); return s; }
const HOJA = [["...ooo....", ".oolllloo.", "ollmmmmllo", "ommvvvvvvs", ".oommmmoo.", "...oooo..."], [".....ooo", "...oollo", "..ollmvo", ".olmvmo.", ".omvmmo.", "omvmmo..", "ovoooo..", "s......."], [".......oo", "....oollo", ".oollmoo.", "ovmmoo...", "sooo....."], ["ooo.....", "olloo...", "ovmllo..", ".omvmlo.", ".ommvmo.", "..ommvmo", "..oooovo", ".......s"]];
const PAPEL = [["oooooooo.", "owwwwwwoo", "owggggwwo", "owwwwwwwo", "owgggggwo", "owwwwwwwo", "ooooooooo"], ["..ooooooo", ".owwwwwo.", ".owgggwo.", "owwwwwo..", "owggwwo..", "ooooooo.."], ["..ooooooo", "oowwwwwwo", "owwggooo.", "ooooo...."], ["ooooooo..", ".owwwwwo.", ".owgggwo.", "..owwwwwo", "..owwggwo", "..ooooooo"]];

const edificio = (s, a) => x.drawImage(s, Math.round(a), PISO - 4 - s.height);
// mar de la caleta: capa lejana, camino de luz bajo el sol o la luna (quieto, como ellos) y espuma que va y viene en la orilla
function mar(h, m, t = 0) {
  const y = PISO - 72, cx = [357, 352, 350][["dia", "tarde", "noche"].indexOf(h)] - CORRE, c = { dia: ["#d8f6fa", "#ffffff"], tarde: ["#ffb060", "#ffeeb0"], noche: ["#b8b8ff", "#fdf4e4"] }[h], f = x.globalAlpha; mover(I["mar_" + h], m * .1 * K, y);
  for (let j = 1; j < 42; j += j < 12 ? 1 : 2) {
    const u = j / 42, ancho = h === "dia" ? 14 + u * 60 : 40 - u * 14 + Math.sin(j * 1.9 + t / 34) * 5, n = h === "dia" ? 2 : 3;
    for (let k = 0; k < n; k++) { const s = Math.sin(j * 12.9 + k * 7.7) * 43758.5, r = s - Math.floor(s), q = Math.sin(t / (26 + r * 22) + r * 40 + k * 2), w = Math.round((3 + u * 9) * (.55 + q * .45) * (h === "dia" ? .7 : 1.6)); if (w < 2) continue; caja(c[q > .35 ? 1 : 0], Math.round(cx + (r - .5) * 2 * ancho * (h === "dia" ? 1 : .55) - w / 2), y + 14 + j, w, 1); }
  }
  const e = h === "dia" ? "#ffffff" : h === "tarde" ? "#ffc8a0" : "#a8a8f0", d = Math.floor(m * .3 * K);
  for (const [b, v, al] of [[PISO - 23, 38, .5], [PISO - 18, 30, .85]]) { x.globalAlpha = f * al; for (let a = -CORRE - 8; a < W; a += 4) { const z = a + d - (a + d) % 4 - d, k = z + d, o = Math.round(Math.sin(k / 23) * 1.6 + Math.sin(k / 9 + 1) * .8 + Math.sin(t / v) * 1.6); caja(e, z, b + o, 4, Math.sin(k / 13 + t / 60) > .2 ? 2 : 1); } }
  x.globalAlpha = f;
}
// cada lugar: su fila de edificios y su suelo. El basural usa los de siempre, con lomas y pasto
const CAPAS = [null, ["barrio_", "calle_"], ["playa_", "arena_"], ["industrial_", "patio_"]];
function paisaje(h, m, t, l = 0) {                   // t: hora del juego, para encender la ciudad; los menus no la mandan. l: lugar
  const lejos = W > 320, q = CAPAS[l]; x.drawImage(I[(lejos ? "fondo_cielog_" : "fondo_cielo_") + h], -CORRE, 0);
  if (l === 2) mar(h, m, t); else { mover(I["fondo_ciudad_" + h], m * .1 * K, PISO - 92); if (h === "noche" && t !== undefined) lucesCiudad(m, t); mover(I["fondo_lomas_" + h], m * .18 * K, PISO - 62); }      // las luces van antes de los cerros, que las tapan
  const s = I[(q ? q[0] : "fondo_cerros_") + h], b = PISO - 7 - s.height, tt = t ?? reloj; if (l === 3) humos(h, m, tt, s.width, b); if (l === 2 && h === "noche") faro(m, tt, b, s.width); mover(s, m * .3 * K, b); if (l === 3) maquinas(h, m, tt, s.width, b); mover(I[(q ? q[1] : lejos ? "fondo_tierra_" : "fondo_suelo_") + h], m * K, PISO - 7); if (!q) mover(I["fondo_pasto_" + h], m * K, PISO - 19); if (h === "noche") sueloNoche(m, tt, l);
}
// las 2 casillas de poderes, detras del robot; brillan cuando conviene usarlas y se apagan si hay otro poder andando
const CASILLA = i => tactil ? [352 + i * 63, 242, 57, 26] : [199 + i * 43, 241, 39, 26];      // en el celular, grandes y a la derecha
// tubo de metal que se va llenando: a, b: esquina; w: largo; u: de 0 a 1
function tubo(a, b, w, u, c = "#3fd9b8", d = "#a6f5e2") {
  caja("#160c1c", a, b, w, 9); caja("#8a7c84", a + 1, b + 1, w - 2, 7); caja("#c8bcc0", a + 1, b + 1, w - 2, 1); caja("#2a1a34", a + 3, b + 3, w - 6, 3);
  const l = Math.round((w - 6) * u); caja(c, a + 3, b + 3, l, 3); caja(d, a + 3, b + 3, l, 1);
  for (let i = 1; i < 4; i++) caja("#5a4a56", a + Math.round(w * i / 4), b + 1, 1, 7);
}
function casillas(g) {
  const animal = g.cosas.some(c => Reglas.ANIMALES.includes(c.tipo) && !c.huye);
  g.casillas.forEach((t, i) => {
    const [a, b, w, h] = CASILLA(i), espera = t && t !== "grito" && g.poder, late = t && !espera && (animal || !["grito", "muerto"].includes(t)) && Math.floor(g.t / 8) % 2;
    x.globalAlpha = t ? 1 : .55; caja("#160c1c", a, b + 1, w, h - 2); caja("#160c1c", a + 1, b, w - 2, h); caja(!t ? "#75667a" : late ? "#ffd83c" : TURQ, a + 1, b + 1, w - 2, h - 2); if (!late) caja(t ? "#a6f5e2" : "#a89aa6", a + 2, b + 1, w - 4, 1);      // marco de metal, hundido por dentro
    caja("#160c1c", a + 3, b + 3, w - 6, h - 6); caja("#2a1836", a + 3, b + 5, w - 6, h - 8); caja("#3c2650", a + 4, b + h - 5, w - 8, 1); if (!t) for (const [p, q] of [[1, 1], [w - 3, 1], [1, h - 3], [w - 3, h - 3]]) { caja("#160c1c", a + p, b + q, 2, 2); caja("#c8bcc0", a + p, b + q, 1, 1); }
    if (t) { x.globalAlpha = espera ? .35 : 1; const s = I["mini_" + t], e = Math.min(1, (h - 4) / s.height); x.drawImage(s, Math.round(a + w / 2 - s.width * e / 2), Math.round(b + h / 2 - s.height * e / 2), Math.round(s.width * e), Math.round(s.height * e)); }
    x.globalAlpha = 1; if (t && !tactil && modo === "juega") letrero(i + 1, i ? a + w + 5 : a - 4, b + 9, 1, CREMA);
  });
}
// ambiente: hojas y papeles en la tarde; lluvia en la noche. Va entre el fondo y los personajes, para no tapar peligros
let luces = null;
function buscaLuces() {                             // puntos sobre los edificios lejanos, siempre los mismos
  luces = []; try {
    const s = I.fondo_ciudad_noche, c = document.createElement("canvas"); c.width = s.width; c.height = s.height; const k = c.getContext("2d"); k.drawImage(s, 0, 0);
    const d = k.getImageData(0, 0, c.width, c.height).data, hay = (a, b) => d[(b * c.width + a) * 4 + 3] > 200; let z = 7; const dado = () => z = z * 16807 % 2147483647;
    for (let n = 0; n < 4000 && luces.length < 34; n++) { const a = 3 + dado() % (c.width - 6), b = 4 + dado() % Math.floor(c.height * .62); if (hay(a, b) && hay(a - 2, b) && hay(a + 2, b) && hay(a, b - 3) && hay(a, b + 3) && !luces.some(l => Math.abs(l[0] - a) < 9 && Math.abs(l[1] - b) < 7)) luces.push([a, b, z % 600, z % 3]); }
  } catch { }
}
function lucesCiudad(m, t) {
  if (!luces) buscaLuces(); const f = x.globalAlpha, w = I.fondo_ciudad_noche.width, d = Math.floor(m * .1 * K % w), y = PISO - 92;
  for (const [a, b, p, c] of luces) { if ((t + p) % 600 < 40) continue; for (let o = -d - (CORRE ? w : 0); o < W; o += w) { const q = a + o; if (q < -CORRE - 4 || q > W) continue; x.globalAlpha = .22 * f; caja("#ffc850", q - 2, y + b - 2, 6, 6); x.globalAlpha = f; caja(c ? "#ffd870" : "#ff9c4a", q, y + b, 2, 2); } }
  x.globalAlpha = f;
}
function ambiente(h, m, t, f = 1) {                 // f: cuanto se ve, para el cambio de cielo del sin fin
  const L = W + CORRE, da = (n, l) => ((n % l) + l) % l;
  if (h === "tarde") {
    x.globalAlpha = f;
    for (let i = 0; i < 13; i++) {
      const v = .7 + (i * 37 % 10) / 12, a = W + 30 - da(t * v * 1.5 + m * K * .7 + i * 97, L + 60), b = 52 + i * 53 % 150 + Math.sin(t / 26 + i * 1.7) * 13, q = Math.floor(t / 9 + i) % 4;
      if (i % 3 === 2) x.drawImage(chico("papel" + q, PAPEL[q], { o: "#7a5a6a", w: "#fff0d8", g: "#c8a8a0" }), Math.round(a), Math.round(b));
      else x.drawImage(chico("hoja" + i % 3 + q, HOJA[q], i % 3 ? { o: "#7a3418", l: "#ffd05a", m: "#f09a34", v: "#b8601e", s: "#7a3418" } : { o: "#5a1a20", l: "#f4844a", m: "#d2502a", v: "#8e2c1e", s: "#5a1a20" }), Math.round(a), Math.round(b));
    }
  } else if (h === "noche") {
    lluvia(m, t, f);
  }
  x.globalAlpha = 1;
}
function pintar(g) {
  const cielo = n => NIVELES[n].nombre.toLowerCase();
  if (g.cambio) { paisaje(cielo(g.cielo), g.mundo, g.t, g.deLugar); ambiente(cielo(g.cielo), g.mundo, g.t, g.cambio / 120); x.globalAlpha = 1 - g.cambio / 120; }
  const ahora = g.nivel < 0 ? "tarde" : cielo(g.nivel); paisaje(ahora, g.mundo, g.t, g.lugar); x.globalAlpha = 1; ambiente(ahora, g.mundo, g.t, 1 - (g.cambio || 0) / 120);
  luna = deNoche(g);
  if (g.nivel >= 0) { const c = RX - 100 - g.mundo * K, m = metaX(g); if (!g.lugar && c > -I.casa.width) { edificio(I.casa, c); conLuna(I.casa, Math.round(c), PISO - 4 - I.casa.height); } if (m < W) recicladora(m, g); }
  gruas(g);
  if (TV) texto(String(g.puntos).padStart(5, "0"), ALTO ? 114 : 129, ALTO ? 48 : 19, ALTO ? 3 : 4, "#fff4c4"); else texto(String(g.puntos).padStart(5, "0"), 14, 12, 3, "#fff4c4");
  if (!TV && g.nivel >= 0) {                      // multiplicador por juntar basura sin golpes
    const m = Reglas.multiplica(g), doble = g.poder === "doble" ? 2 : 1, R = Reglas.RACHAS, d = R[m - 2] || 0, h = R[m - 1], c = ["#d0b0d0", "#96ff8c", "#ffd83c", "#ff9c4a"][m - 1];
    letrero("X" + m * doble, 25, 33, 2, doble > 1 && g.t % 20 < 10 ? CREMA : c); caja("#160c1c", 41, 36, 38, 8); caja(c, 42, 37, h ? Math.round(36 * (g.racha - d) / (h - d)) : 36, 6);
  }
  if (modo === "juega" && !TV && !g.fin && g.guia < 0 && g.etapa === "corre") botonTiro(g);
  if (modo === "juega" && !g.fin) { caja("#160c1c", 356, 10, 21, 19); caja("#160c1c", 357, 9, 19, 21); caja("#6e5f6c", 357, 10, 19, 18); caja("#c8bcc0", 358, 10, 17, 1); caja("#3f3140", 357, 26, 19, 2); caja("#2a1a34", 360, 12, 13, 13); caja("#fff4c4", 362, 14, 3, 9); caja("#fff4c4", 368, 14, 3, 9); caja("#c89a5a", 362, 22, 3, 1); caja("#c89a5a", 368, 22, 3, 1); }
  if (g.nivel >= 0 && !TV) {                       // recorrido: de la casa al punto de reciclaje
    const u = Math.max(0, Math.min(1, g.sinfin ? 1 - (g.proxJefe - g.mundo) / Reglas.METRO / Reglas.TRAMO : (g.mundo - g.pelea) / g.ruta)); tubo(178, 14, 124, u); x.drawImage(I.ruta_casa, 157, 10); if (!g.sinfin) x.drawImage(I.ruta_reci, 305, 8); if (g.sinfin) { caja("#160c1c", 299, 11, 6, 15); caja(u < 1 || g.t % 20 < 10 ? "#ff5a5a" : "#fff4c4", 300, 12, 4, 13); } x.drawImage(cara(), Math.round(170 + 108 * u), 6);
    if (g.etapa === "corre" && !(!g.sinfin && g.jefe)) letrero(Reglas.metros(g) + " M", 240, 30, 2, "#fff4c4"); else if (g.jefe && g.jefe.tapados && !g.jefe.gana) letrero(VILLANOS[g.villano].nombre, 240, 30, 1, "#ff9c4a");
  }
  sombra(RX, 44, altura(g) * K); for (const c of g.cosas) { const alto = c.clase === "peligro" ? c.alza || 0 : Reglas.PISO - c.y - c.h; if (alto < 70) sombra((c.x + c.w / 2) * K, c.w * (c.clase === "peligro" ? 1.1 : 1.5), Math.max(0, alto * K)); }
  dibujaRotos(); camion(g); if (modo !== "demo" && g.nivel >= 0 && g.etapa === "corre") casillas(g); nave(g); for (const c of g.cosas) if (c.clase !== "peligro") cosa(c, g);
  robot(g);
  polvareda(g);
  for (const c of g.cosas) if (c.clase === "peligro") cosa(c, g);
  bala(g); volando(); cargando(g);
  for (const t of trozos) x.drawImage(t.s, Math.round(t.x), Math.round(t.y));
  if (chispa) { const b = py(Reglas.PISO - g.y); if (chispa > 6) fogonazo(RX + 27, b - 22, chispa > 11 ? 16 : 24 - (11 - chispa) * 2); else x.drawImage(I.humo, RX + 8, b - 38); } chispea();
  for (const a of g.avisos) if (TV) texto(a.txt, a.x * K, py(a.y), 4, "#96ff8c"); else letrero(a.txt, a.x * K + 34, py(a.y) - 10, 2, a.txt === "LLENO" ? "#ff8a7a" : +a.txt >= 100 ? "#ffd83c" : "#96ff8c");
  const [vx, vp, vw, vh] = ALTO ? [189, 29, 28, 22] : TV ? [262, 29, 28, 22] : g.ayuda === "vida" ? [381, 22, 28, 22] : [391, 28, 28, 22], vy = ALTO ? 44 : TV ? 16 : 8;      // en el televisor todo va mas grande y hacia el centro
  for (let i = 0; i < (!TV && g.ayuda === "vida" ? 4 : 3); i++) { const s = i < g.vidas ? cara() : caraGris(); x.globalAlpha = i < g.vidas ? 1 : .6; x.drawImage(s, vx + i * vp + (vw - s.width >> 1), vy); x.globalAlpha = 1; }
  if (g.poder && MEJORAS[g.poder]) { const l = vp * 2 + vw, y = vy + vh + 2; caja("#160c1c", vx, y, l, 5); caja(g.poder === "muerto" ? "#ff5a5a" : "#de76ec", vx + 1, y + 1, Math.round((l - 2) * g.poderT / MEJORAS[g.poder]), 3); }
  luna = 0;
}

// ---------- luz de la noche: luna en los bordes y en el suelo, ventanas en el suelo mojado, focos y balizas de los camiones, y el faro. Solo dibujo
let luna = 0;                                      // cuanto alumbra la luna: 0 de dia, 1 de noche, entremedio al cambiar el cielo
const deNoche = g => { const n = g.nivel === 2 ? 1 : 0, u = (g.cambio || 0) / 120; return g.cambio ? n * (1 - u) + (g.cielo === 2 ? u : 0) : n; };
// borde claro por dentro del contorno, del lado de la luna (arriba a la derecha). Se calcula una vez por hoja
const bordes = new Map(), SIN_LUNA = /humo|polvo|chimenea/;
function borde(s) {
  if (bordes.has(s)) return bordes.get(s); const c = Object.assign(document.createElement("canvas"), { width: s.width, height: s.height }), k = c.getContext("2d"); bordes.set(s, c);
  k.drawImage(s, 0, 0); k.globalCompositeOperation = "destination-in"; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) k.drawImage(s, a, b);
  k.globalCompositeOperation = "destination-out"; k.drawImage(s, -2, 2); k.globalCompositeOperation = "source-in"; k.fillStyle = "#cdd8ff"; k.fillRect(0, 0, c.width, c.height); return c;
}
function conLuna(s, ...r) { if (!luna) return; const f = x.globalAlpha; x.globalAlpha = f * luna * .95; x.drawImage(borde(s), ...r); x.globalAlpha = f; }
// resplandor en anillos planos, con trama donde se juntan. p: aplastado, para el suelo
const halos = {}, TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function mancha(clave, w, h, fuerza, c) {          // dibujo de luz guardado: fuerza(i, j) de 0 a 1
  if (halos[clave]) return halos[clave]; const s = halos[clave] = Object.assign(document.createElement("canvas"), { width: w, height: h }), k = s.getContext("2d"); k.fillStyle = c;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = Math.min(4, Math.floor(fuerza(i, j) * 4 + TRAMA[(j & 3) * 4 + (i & 3)] / 16 * .7)); if (n > 0) { k.globalAlpha = [0, .1, .2, .32, .46][n]; k.fillRect(i, j, 1, 1); } } return s;
}
function halo(a, b, r, c, f = 1, p = 1) {
  const h = Math.max(2, Math.round(r * p)), s = mancha(["h", r, c, p], r * 2, h * 2, (i, j) => 1 - Math.hypot((i + .5 - r) / r, (j + .5 - h) / h), c), g = x.globalAlpha; x.globalAlpha = g * f; x.drawImage(s, Math.round(a - r), Math.round(b - h)); x.globalAlpha = g;
}
const FOCOS = { raton: [219, 66, "#ffd850"], mosca: [221, 81, "#d4ff4a"], bolsa: [222, 83, "#ffd850"], esmog: [228, 81, "#fff07a"] };
function lucesCamion(g, a, b) {                    // focos hacia adelante y una baliza por canon: verde en reposo, roja en el que va a disparar
  if (!luna) return; const j = g.jefe, v = g.villano, [p, q, c] = FOCOS[v], f = x.globalAlpha, prende = !j.gana || j.fin < 70 && j.fin % 16 < 7;
  if (prende) { const s = mancha("foco" + v, 120, 76, (i, j) => { const m = 8 + i * .32, w = 5 + i * .24; return Math.max(0, 1 - Math.abs(j - m) / w) * (1 - i / 125) * 1.05; }, c); x.globalAlpha = f * luna; x.drawImage(s, a + p, b + q - 8); x.globalAlpha = f; halo(a + p, b + q, 17, c, luna); halo(a + p + 50, PISO + 14, 56, c, luna * .8, .22); }
  if (!j.gana) for (const k of [0, 1, 2]) { if (j.tapados && j.tapados[k]) continue; const y = b + CAMIONES[v].luces[k] + 4, roja = j.fase === "entra" ? j.t % 34 < 17 : k === j.va && (!j.tiro || j.t % 8 < 5); halo(a + 20, y, roja ? 21 : 10, roja ? "#ff3a2a" : "#b4ff3c", luna * (roja ? 1.5 : .8)); if (roja && !k) halo(a + 4, PISO + 10, 34, "#ff3a2a", luna, .22); }
}
function lucesReci(a, y) { if (!luna) return; halo(a + 110, y + 53, 34, "#5ff0ff", luna * .7, .62); halo(a + 112, PISO + 14, 74, "#5ff0ff", luna * .5, .16); }
// suelo de noche: reflejo de las ventanas, que tiembla por filas, y camino de la luna
const REFLEJOS = [null, "barrio", "playa", "industrial"];
function sueloNoche(m, t, l) {
  const f = x.globalAlpha, y = PISO - 6, n = REFLEJOS[l];
  if (n) { const s = I["reflejo_" + n], w = s.width; for (let o = -Math.floor(m * .3 * K % w) - (CORRE ? w : 0); o < W; o += w) for (let j = 0; j < 34; j += 2) x.drawImage(s, 0, j, w, 2, o + Math.round(Math.sin(t / 17 + j * .8) * (.4 + j / 26)), y + j, w, 2); }
  if (W <= 320) return; const cx = 350 - CORRE, d = m * K, fuerza = l === 1 || l === 3 ? .5 : .22;
  x.globalAlpha = f * (l === 2 ? .7 : .85); halo(cx, PISO + 9, 92, "#b4b0ff", 1, .2); halo(cx, PISO + 9, 48, "#e0dcff", 1, .22);
  for (let j = 4; j < 30; j += 3) for (let i = 0; i < 3; i++) { const r = Math.sin((j * 7.3 + i * 31.7) * 12.9) * 43758.5, u = r - Math.floor(r), q = Math.sin(d / (17 + u * 15) + u * 40 + t / 40), w = Math.round((6 + u * 16) * (.35 + q * .65)); if (w < 3) continue; x.globalAlpha = f * fuerza * (q > .6 ? 1.4 : .8); caja(q > .6 ? "#fdf4e4" : "#b8b8ff", cx + (u - .5) * 74 - w / 2, y + j + 1, w, 1); }
  x.globalAlpha = f;
}
// faro de la playa: dos haces opuestos que dan una vuelta cada 5 segundos; al apuntar hacia nosotros, destella
function faro(m, t, b, w) {
  const v = t / 48, u = Math.cos(v), z = Math.sin(v), f = x.globalAlpha;
  for (let o = -Math.floor(m * .3 * K % w) - (CORRE ? w : 0); o < W + 260; o += w) {
    const a = o + 233, y = b + 24; if (a < -300 - CORRE || a > W + 300) continue;
    for (const d of [1, -1]) { const largo = Math.abs(u) * 290, lado = u * d > 0 ? 1 : -1, cerca = z * d; if (largo < 14) continue;
      for (const [e, al] of [[1, .2], [.55, .22]]) { x.fillStyle = cerca > 0 ? "#fff0b0" : "#c8c4ff"; for (let i = 6; i < largo; i += 2) { const k = i / largo, n = Math.ceil((1 - k) * 7) / 7; if (n <= 0) continue; const h = Math.round((4 + i * (.1 + .07 * (1 - Math.abs(u)))) * e); x.globalAlpha = f * al * n * (cerca > 0 ? 1.25 : .8); x.fillRect(Math.round(a + lado * i - (lado < 0 ? 2 : 0)), y - h + Math.round(i * .02), 2, h * 2); } } }
    x.globalAlpha = f; const s = Math.max(0, Math.abs(z) - .8) * 5; halo(a, y, 24, "#ffe9a0", 1.3); if (s) halo(a, y, 44, "#fff6d0", s * 1.3);
  }
  x.globalAlpha = f;
}
// ---------- lo que rompe un disparo: destello, cuatro pedazos propios que saltan y rebotan, y polvillo de su material. Solo dibujo: van detras de los reciclables y se borran solos
const ROTOS = ["lavadora", "refrigerador", "muebles", "neumatico", "cajas", "carro", "arbusto", "redes", "hielera", "quitasol", "pelota", "tamborpie", "pallets", "tambor"];
const POLVILLO = { lavadora: "#e8e4ea #8fc4d8 #a84a20", refrigerador: "#9ccad8 #e8f4f8 #a84a20", muebles: "#fff0c8 #e8a010 #f4dca0", neumatico: "#3c3a40 #58565e #a85a20", cajas: "#d89858 #f0c890 #a86838", carro: "#b0aeb8 #e8e8f0 #c83020", arbusto: "#8a9a30 #b0b844 #7a4a24", redes: "#58b0e0 #a8e0f8 #205888", hielera: "#c8f0ff #ffffff #d83028", quitasol: "#e03028 #fff0dc #2860d0", pelota: "#f02030 #ffd618 #2068f8", tamborpie: "#5878b0 #8898c0 #a84a20", pallets: "#e8a048 #b8a89c #d8d0c8", tambor: "#f07010 #a04818 #a8a4b0" };
let rotos = [], polvillo = [], golpeado = null;
const limpiaRotos = () => { rotos = []; polvillo = []; golpeado = null; };
// a: centro en pantalla; va: avance del camino en pixeles por paso
function quiebra(tipo, a) {
  const i = ROTOS.indexOf(tipo); if (i < 0) return; const suave = tipo === "arbusto" || tipo === "pelota";
  golpeado = { tipo, a, t: 0 };
  [[-6, 28, .2, -5.1], [6, 30, 1.6, -6], [2, 14, 3, -5], [10, 14, 4.2, -3.2]].forEach(([p, q, vx, vy], k) => rotos.push({ n: (i * 4 + k) * 8, x: a + p, y: PISO - q, vx, vy, t: 0, r: k * 3, gira: (k % 2 ? 1 : -1) * (.34 - k * .04), suave }));
  const C = POLVILLO[tipo].split(" "); for (let k = 0; k < 16; k++) { const w = -Math.PI * (.08 + k * 7 % 16 / 19), v = 1.6 + k * 5 % 7 * .36; polvillo.push({ x: a + k * 11 % 21 - 10, y: PISO - 10 - k * 7 % 20, vx: Math.cos(w) * v + .5, vy: Math.sin(w) * v, c: C[k % 3], l: k % 4 ? 2 : 3, t: 0, suave }); }
}
function mueveRotos(va) {
  if (golpeado) { golpeado.a -= va; if (++golpeado.t > 1) golpeado = null; }
  for (const p of rotos) {
    p.t++; p.x += p.vx - va; p.y += p.vy; p.vy += p.suave ? .17 : .26; p.r += p.gira; if (p.suave) p.vx *= .97;
    if (p.y > PISO - 7 && p.vy > 0) { p.y = PISO - 7; p.vy = p.vy > 1.2 ? -p.vy * .42 : 0; p.vx *= .6; p.gira *= p.vy ? .5 : 0; }
  }
  for (const p of polvillo) { p.t++; p.x += p.vx - va; p.y += p.vy; p.vy += p.suave ? .06 : .16; p.vx *= .96; if (p.y > PISO - 1) { p.y = PISO - 1; p.vy = 0; p.vx = 0; } }
  rotos = rotos.filter(p => p.t < 58 && p.x > -30); polvillo = polvillo.filter(p => p.t < 34);
}
const claros_ = {};
function dibujaRotos() {
  for (const p of rotos) if (p.t < 40 || p.t % 4 < 2) saca("rotos_mov", p.n + (Math.floor(p.r) % 8 + 8) % 8, p.x - 14, p.y - 14);      // antes de irse parpadean
  for (const p of polvillo) if (p.t < 22 || p.t % 4 < 2) caja(p.c, p.x, p.y, p.t > 24 ? 1 : p.l, p.t > 24 ? 1 : p.l);
  if (golpeado) {                                  // el objeto en blanco mientras dura la pausa del golpe
    const n = golpeado.tipo, h = TIRAS[n + "_mov"], s = I[h ? n + "_mov" : n === "neumatico" ? "neumatico0" : n], w = h ? h[0] : s.width, l = h ? h[1] : s.height;
    claros_[n] ??= (() => { const c = Object.assign(document.createElement("canvas"), { width: w, height: l }), k = c.getContext("2d"); k.drawImage(s, 0, 0, w, l, 0, 0, w, l); k.globalCompositeOperation = "source-in"; k.fillStyle = "#fff8e0"; k.fillRect(0, 0, w, l); return c; })();
    x.drawImage(claros_[n], Math.round(golpeado.a - w / 2), PISO + (h ? 5 : 2) - l);
  }
}
// ---------- sonido, solo cuando juega una persona
let audio;
// el audio se abre dentro del toque o la tecla: iPhone lo exige
function abreAudio() { if (TV) return; try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume(); } catch { } }
for (const ev of ["pointerdown", "pointerup", "touchend", "keydown"]) addEventListener(ev, abreAudio, true);
function nota(f0, f1, t, d, tipo, v, sale) { const o = audio.createOscillator(), g = audio.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(sale); o.start(t); o.stop(t + d); }
// una salida para la musica y otra para los sonidos. El volumen va despues del compresor, que si no lo empareja y casi no se nota
const salidas = {}, fuerza = n => (n / 5) ** 1.6;      // 5 = todo el volumen
function maestro(q) {
  if (salidas[q]?.c.context === audio) return salidas[q].c; const c = audio.createDynamicsCompressor(), v = audio.createGain();
  c.threshold.value = -24; c.ratio.value = 10; c.attack.value = .003; c.release.value = .15; v.gain.value = 1.18 * fuerza(volumen[q]); c.connect(v).connect(audio.destination); salidas[q] = { c, v }; return c;
}
const ponFuerza = q => { if (salidas[q]?.c.context === audio) salidas[q].v.gain.setTargetAtTime(1.18 * fuerza(volumen[q]), audio.currentTime, .02); };
function pip(f0, f1, d, tipo = "square", v = .05) { if (TV || modo === "demo" || !conSonido || !audio) return; nota(f0, f1, audio.currentTime, d, tipo, v * 5, maestro("sonido")); }
const ESCALAS = { dia: [72, 74, 76, 79, 81], tarde: [74, 77, 79, 81, 84], noche: [76, 79, 81, 83, 86], jefe: [76, 79, 81, 83, 86] };      // notas que calzan con la cancion de cada nivel
// voz de la recicladora: suena una vez por letra que aparece en el globo
function voz(l, i) { if (l === " " || i % 2) return; const f = 104 + l.charCodeAt(0) % 7 * 11; pip(f, f * .94, .075, "sawtooth", .075); pip(f * 2, f * 1.9, .05, "square", .018); }
const SONIDO = { sorpresa: () => { [0, 110].forEach(d => setTimeout(() => pip(740, 988, .08, "square", .055), d)); }, tira: () => { pip(200, 900, .14, "square", .06); pip(120, 60, .12, "triangle", .2); }, rompe: () => { pip(260, 50, .22, "sawtooth", .09); [660, 880].forEach((f, i) => setTimeout(() => pip(f, f * 1.3, .08), 90 + i * 70)); }, rebota: () => { pip(1500, 900, .12, "square", .05); pip(420, 300, .15, "triangle", .2); }, cargado: () => { pip(523, 523, .06); setTimeout(() => pip(1046, 1046, .1), 70); }, enoja: () => { pip(120, 60, .5, "sawtooth", .07); setTimeout(() => pip(150, 70, .4, "sawtooth", .06), 180); }, especial: () => [0, 170, 340].forEach(d => setTimeout(() => pip(880, 620, .13, "square", .07), d)), cepo: () => { pip(180, 70, .12, "square", .08); setTimeout(() => pip(700, 1500, .09, "square", .05), 100); }, clac: () => { pip(1300, 300, .05, "square", .08); pip(150, 60, .12, "triangle", .2); }, quiebra: () => { pip(1900, 1200, .06, "square", .05); [2400, 1700, 2100].forEach((h, i) => setTimeout(() => pip(h, h * .7, .07, "triangle", .12), 30 + i * 45)); pip(200, 80, .14, "triangle", .14); }, toxico: () => { pip(240, 90, .1, "square", .1); pip(820, 500, .16, "triangle", .14); setTimeout(() => pip(2600, 1500, .4, "sawtooth", .018), 110); }, revienta: () => { pip(420, 40, .16, "sawtooth", .09); pip(90, 45, .22, "triangle", .2); [900, 620, 760].forEach((h, i) => setTimeout(() => pip(h, h * .5, .05, "square", .04), 90 + i * 60)); }, parte: () => { pip(300, 1300, .2, "sawtooth", .05); }, desvia: () => pip(520, 780, .12, "triangle", .24), cae: () => pip(170, 70, .07, "triangle", .14), salto: () => pip(220, 620, .16), traga: () => { const e = ESCALAS[cual()] || ESCALAS.dia, n = Math.max(0, g.racha - 1) % 8, f = herz(e[n % 5] + (n > 4 ? 12 : 0)); pip(f, f * 1.5, .1, "square", .075); }, mejora: () => { pip(440, 1320, .3); }, golpe: () => pip(300, 60, .3, "sawtooth", .08), entrega: () => pip(660, 1320, .06), llega: () => pip(330, 990, .35), nivel: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => pip(f, f, .14), i * 110)); }, agacha: () => pip(180, 90, .08, "triangle", .15), escudo: () => pip(900, 300, .2), fin: () => pip(400, 50, .8, "sawtooth", .08), usa: () => pip(330, 1320, .25), nada: () => pip(160, 120, .1), grito: () => { [0, 90, 180].forEach(t => setTimeout(() => pip(620, 980, .1, "sawtooth", .08), t)); }, racha: () => { [660, 880, 1320].forEach((f, i) => setTimeout(() => pip(f, f, .09), i * 60)); }, reversa: () => pip(988, 988, .16, "square", .035), habla: () => { [0, 90, 180, 270].forEach((t, i) => setTimeout(() => pip(150 + i % 2 * 50, 110, .08, "sawtooth", .06), t)); }, jefe: () => { [0, 260].forEach(t => setTimeout(() => pip(196, 185, .22, "sawtooth", .07), t)); }, abre: () => pip(240, 520, .22, "sawtooth", .16), lanza: () => pip(500, 140, .15, "square", .05), huye: () => pip(160, 700, .6, "sawtooth", .05), arma: () => { pip(330, 330, .05); setTimeout(() => pip(440, 440, .07), 70); }, cubo: () => pip(260, 900, .22, "square", .05), tapa: () => { pip(180, 60, .16, "triangle", .2); pip(1400, 900, .07, "square", .04); }, averia: () => { [420, 350, 280, 210, 120].forEach((f, i) => setTimeout(() => pip(f, f * .7, .12, "sawtooth", .07), i * 110)); }, nave: () => { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => pip(f, f, .11), i * 80)); }, guia: () => { [523, 784, 1047].forEach((f, i) => setTimeout(() => pip(f, f, .12), i * 90)); } };

// ---------- musica: melodias propias, una por nivel. Cada signo es una corchea; "." es silencio y "|" separa compases
const CANCIONES = {
  menu: [104, "Am F G Em C G Am Em F C G G", "A4 . C5 E5 . D5 C5 . | A4 . C5 F5 . E5 C5 . | B4 . D5 G5 . F5 D5 . | E5 . D5 B4 . G4 B4 . | E5 . G5 . C5 . E5 . | D5 . B4 . G4 . B4 . | C5 . E5 . A4 . C5 . | B4 . . G4 E4 . . . | F4 . A4 . C5 . F5 . | E5 . C5 . G4 . C5 . | D5 . G5 . F5 . D5 . | B4 . . . G4 . B4 ."],
  dia: [132, "C G Am F C G F G Am F C G Am F G G", "E5 . G5 E5 C5 . D5 E5 | D5 . B4 . G4 . B4 D5 | C5 . E5 C5 A4 . B4 C5 | A4 . C5 . F5 E5 D5 C5 | E5 . G5 A5 G5 . E5 . | D5 . G5 . B5 A5 G5 D5 | F5 E5 D5 C5 A4 . C5 . | B4 . D5 . G5 . . . | A4 . C5 . E5 . C5 A4 | F5 . A5 . G5 F5 E5 . | G5 . E5 . C5 . E5 G5 | D5 . . B4 D5 . G5 . | C5 . E5 . A5 . G5 E5 | A5 . F5 . C5 . F5 A5 | G5 . B5 . A5 G5 F5 D5 | G5 . D5 . B4 . . ."],
  tarde: [138, "Dm Bb C A Dm Gm A Dm F C Gm Dm Bb F Gm A", "D5 . F5 A5 . G5 F5 E5 | D5 . A#4 . D5 F5 . . | E5 . G5 C6 . A#5 A5 G5 | A5 . E5 . C#5 . E5 . | A5 . F5 D5 . F5 A5 . | A#5 A5 G5 . D5 . G5 . | A5 G5 E5 C#5 . E5 A4 . | D5 . . D5 . F5 D5 . | C5 . F5 . A5 . F5 . | G5 . E5 . C5 . E5 G5 | A#5 . A5 G5 . D5 G5 . | A5 . . F5 D5 . . . | D5 . F5 . A#5 . A5 G5 | A5 . F5 . C5 . F5 . | G5 A5 A#5 . D5 . G5 . | E5 . C#5 . A4 . C#5 E5"],
  noche: [146, "Em C D B Em Am B Em G D Am Em C G Am B", "E5 . . B4 E5 . G5 . | E5 . C5 . G4 . C5 . | F#5 . . D5 F#5 . A5 . | F#5 . D#5 . B4 . D#5 . | B5 . G5 E5 . G5 B5 . | C6 B5 A5 . E5 . A5 . | B5 A5 F#5 D#5 . F#5 B4 . | E5 . B4 . E5 . . . | B4 . D5 . G5 . B5 . | A5 . F#5 . D5 . F#5 . | C5 . E5 . A5 . G5 E5 | G5 . E5 . B4 . . . | E5 . G5 . C6 . B5 G5 | B5 . G5 . D5 . G5 . | A5 . C6 . B5 A5 E5 . | F#5 . D#5 . B4 . F#5 ."],
  // al vencer: tres compases de fanfarria y despues una vuelta alegre que se repite sin la fanfarria. Dos acordes por compas
  victoria: [160, "C C F G C C Am Am F F C C G G Am Am F F G G C C", "G4 C5 E5 G5 . E5 G5 . | A5 . F5 A5 B5 . G5 B5 | C6 . C6 C6 C6 . . . | E5 . A5 . G5 E5 C5 . | F5 . A5 . C6 . A5 . | G5 . E5 . C5 E5 G5 . | D5 . G5 . B5 . G5 . | A5 . C6 . B5 A5 E5 . | A5 . F5 . A5 C6 . . | B5 . G5 B5 D6 . B5 . | C6 . G5 . C6 . . ."],
  jefe: [168, "Em F Em F Em G F B Am Em F Em Am G F B", "E5 E5 . E5 G5 . E5 . | F5 F5 . F5 A5 . F5 . | E5 E5 . E5 B5 . A5 G5 | F5 . A5 . C6 . A5 F5 | E5 G5 B5 G5 E5 G5 B5 G5 | D5 G5 B5 G5 D5 G5 B5 G5 | F5 A5 C6 A5 F5 A5 C6 A5 | B4 D#5 F#5 B5 . F#5 D#5 . | A5 A5 . E5 C5 . E5 . | B5 B5 . G5 E5 . G5 . | C6 . A5 . F5 . A5 C6 | B5 . G5 . E5 . . . | A5 E5 C5 E5 A5 E5 C5 E5 | B5 G5 D5 G5 B5 G5 D5 G5 | C6 A5 F5 A5 C6 A5 F5 A5 | B5 . F#5 . D#5 . B4 ."],
};
const TONO = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, Bb: 10, B: 11 }, herz = m => 440 * 2 ** ((m - 69) / 12);
let quedo = null;      // donde iba la cancion al pausar, para seguir desde ahi
// en la pelea la cancion crece: un canon tapado suma bateria, dos suman una segunda voz
const crece = () => g?.jefe?.tapados && !g.jefe.gana ? g.jefe.tapados.filter(Boolean).length : 0;
const enPista = q => q && q !== "menu";
let largoR;
const hazRuido = s => { const b = audio.createBuffer(1, 44100 * s, 44100), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
const golpeR = (t, d, v) => { const h = audio.createBufferSource(), k = audio.createGain(); h.buffer = largoR ??= hazRuido(1.2); k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.0005, t + d); h.connect(k).connect(banda); h.start(t); h.stop(t + d); };
let gano = null;                      // la partida en que ya se vencio al villano: en la ruta la victoria suena hasta terminar de reciclar
let entraCon = false, sube_ = 0;      // entraCon: la cancion nueva parte con un platillo; sube_: capas que suenan en este compas
let suena = null, banda = null, paso8 = 0, sigueNota = 0, ruido;
const cual = () => { if (TV || !conMusica || modo === "demo" || modo === "pausa" || modo === "fin" || modo === "continuar") return null; if (modo !== "juega") return "menu"; if (g.fin || g.listo || vuelve) return null; if (g.jefe?.gana && !g.jefe.fuera) gano = g; if (gano === g && (!g.sinfin || g.jefe?.gana && !g.jefe.fuera)) return "victoria"; return g.jefe && !g.jefe.fuera && !g.jefe.gana ? "jefe" : NIVELES[g.nivel].nombre.toLowerCase(); };
function musica() {
  if (!audio || audio.state !== "running") return; const t = audio.currentTime; let q = cual();
  const espera = q !== suena && q !== "victoria" && enPista(q) && enPista(suena) && banda && sigueNota > t - .1;      // de una cancion a otra dentro de la partida: se termina el medio compas
  if (espera && paso8 % 4) q = suena; else if (espera) entraCon = true;
  const suena_ = suena; if (q !== suena) { if (banda) { banda.gain.cancelScheduledValues(t); banda.gain.setTargetAtTime(0, entraCon ? Math.max(t, sigueNota) : t, .04); } if (suena && modo === "pausa") quedo = { q: suena, p: paso8 }; suena = q; paso8 = q && quedo?.q === q ? quedo.p : 0; if (q) quedo = null; if (!entraCon) sigueNota = t + (q === "victoria" && suena_ === "jefe" ? .55 : .06);      /* al ganar: silencio corto mientras el camion falla, y entra la fanfarria */ if (q) { banda = audio.createGain(); banda.connect(maestro("musica")); } }
  if (!q) return; if (sigueNota < t - .1) sigueNota = t + .05;
  if (!ruido) { ruido = audio.createBuffer(1, 2205, 44100); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const [bpm, acordes, mel] = CANCIONES[q], A = acordes.split(" "), M = mel.split("|").map(c => c.trim().split(" ")), oct = 30 / bpm;
  while (sigueNota < t + .15) {
    const viene = cual() !== q && enPista(cual()) && cual() !== "victoria"; if (viene && paso8 % 4 === 0) break;
    if (paso8 % 4 === 0 || q !== "jefe") sube_ = q === "jefe" ? crece() : 0;
    if (entraCon) { golpeR(sigueNota, .9, .11); nota(110, 45, sigueNota, .4, "triangle", .12, banda); entraCon = false; }      // platillo y bombo de entrada
    if (viene) for (const m of [0, .5]) { const f = q === "jefe" ? 1 : 0; golpeR(sigueNota + oct * m, .07, .07 + (paso8 % 4) * .03); if (!f && !m) nota(150 + 40 * (paso8 % 4), 90, sigueNota, .1, "triangle", .12, banda); }      // redoble mientras espera
    if (sube_ > 0) { golpeR(sigueNota + oct / 2, .03, .06); if (paso8 % 4 === 2) { golpeR(sigueNota, .13, .12); nota(230, 120, sigueNota, .09, "triangle", .1, banda); } if (paso8 % 8 === 7) nota(420, 90, sigueNota, .1, "triangle", .24, banda); }
    const v0 = Math.floor(paso8 / 8), c = q === "victoria" && v0 > 2 ? 3 + (v0 - 3) % (M.length - 3) : v0 % M.length, k = paso8 % 8, n = M[c][k], ac = A[Math.floor((c + k / 8) * A.length / M.length)], menor = ac.endsWith("m"), base = TONO[ac.replace("m", "")];
    if (n !== ".") { const [, l, o] = /^(.+)(\d)$/.exec(n); const f = herz(12 * (+o + 1) + TONO[l]); nota(f, f, sigueNota, oct * 1.7, "square", .11, banda);
      if (q === "victoria") { let m = 12 * (+o + 1) + TONO[l] - 3; while (![0, menor ? 3 : 4, 7].includes((m - base + 120) % 12)) m--; const larga = oct * (c < 3 ? 2.2 : 1.7); nota(herz(m), herz(m), sigueNota, larga, "square", .07, banda); nota(f / 2, f / 2, sigueNota, larga, "sawtooth", .06, banda); if (c < 3) golpeR(sigueNota, .08, .1); } }      // segunda voz y bronces
    if (q === "victoria" && k === 0 && (c === 2 || c === 3)) golpeR(sigueNota, .9, .11);
    if (sube_ > 1) { const f = herz(72 + base - (base > 7 ? 12 : 0) + [0, menor ? 3 : 4, 7, 12][k % 4]); nota(f, f, sigueNota, oct * .45, "square", .045, banda); nota(f * 1.5, f * 1.5, sigueNota + oct / 2, oct * .4, "square", .03, banda); }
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
const volumen = { musica: 5, sonido: 5, ...lee("tarrito_volumen", {}) }; for (const q in volumen) if (![1, 2, 3, 4, 5].includes(volumen[q])) volumen[q] = 5;      // se conserva aunque este apagado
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
  const cuadro = (tipo_, a, b, w, h, si, foco) => { material(si ? "morado" : tipo_, a, b, w, h); if (si && foco) { const c = parpadea() ? "#ffd83c" : CREMA; caja(c, a + 1, b + 1, w - 2, 1); caja(c, a + 1, b + h - 4, w - 2, 1); caja(c, a + 1, b + 1, 1, h - 4); caja(c, a + w - 2, b + 1, 1, h - 4); } };
  [["RUTA", "PARA PRACTICAR", "RUTA"], ["DEL DIA", "SOLO HOY " + fecha(), DIA], [SINFIN, "SIN META", SINFIN]].forEach(([n, d, v], i) => {
    const a = 12 + i * 100, si = v === tipo; cuadro("lata", a, 24, 96, 34, si, modo === "seleccion" && filaSel === 0); entinta(() => { letrero(n, a + 49, 28, 2, CREMA); letrero(d, a + 48, 45, 1, si ? VERDE : "#8a6e94"); }, !si);
    zona(a, 22, 96, 37, () => { filaSel = 0; if (v !== tipo) modo = "seleccion"; ponModo(v); });
  }); return cuadro;
}
function seleccion() {
  paisaje("tarde", 200); velo(.25); rotulo("ELIGE TU JUEGO"); if (avisoSel) avisoSel--;
  const cuadro = pestañas();
  PERSONAJES.forEach((p, i) => {
    const a = 12 + i * 75, si = p.id === personaje, abierto = usables().includes(p), robot = !p.id.match(/mapache|tlacuache/); cuadro("carton", a, 61, 71, 87, si, filaSel === 1);
    const s = !abierto ? siluetaDe(p) : robot ? (p.id === "dorado" ? dora("robot") : I.robot) : I[p.id + "_quieto"], vivo = si && abierto && (robot ? "tarrito_pie" : p.id + "_pie"), n = dePie();
    x.save(); x.beginPath(); x.rect(a + 3, 64, 65, 80); x.clip(); if (vivo) x.drawImage(p.id === "dorado" ? dora(vivo) : I[vivo], n % 8 * 130, (n >> 3) * 100, 130, 100, a - (robot ? 28 : 38), 37, 130, 100); else x.drawImage(s, robot ? Math.round(a + 35.5 - s.width / 2) : a - 38, 133 - s.height); x.restore();
    entinta(() => letrero(abierto ? p.nombre.replace("TARRITO DORADO", "DORADO") : "", a + 36, 135, 1, CREMA), !si); if (!abierto) letrero("?", a + 36, 92, 3, CREMA);
    zona(a - 2, 60, 75, 88, () => { filaSel = 1; if (abierto) { elige(p.id); pip(520, 780, .08); } else { avisoSel = 150; pip(200, 120, .15); } });
  });
  [["VOLVER", irMenu], ["JUGAR", juega]].forEach(([n, f], i) => { const a = 12 + i * 150, si = filaSel === 2 && botonSel === i; botonM(n, a, 150, 146, 28, si); zona(a, 149, 146, 31, f); });
  if (avisoSel) { material("papel", 50, 92, 220, 24); tinta("SE ABRE CON UN CODIGO SECRETO", W / 2, 101, 1, T_ROJA); }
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
let tabla = lee("tarrito_tabla13", {}), mira = "NORMAL", nuevoPuesto = -1, letras = [...lee("tarrito_letras", "AAA")], cursor = 0, enRed = location.protocol === "http:";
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
  guarda("tarrito_tabla13", tabla);                   // sin red queda guardado solo en este equipo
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
  let c = (o.salto ? 1 : 0) + (o.abajo ? 2 : 0) + o.usa * 4 + (o.tira ? 24 : 0); const v = c; if (g.pausado) { g.pausado = false; c += 12; }
  if (c !== codigoG) { grabado += (pasosG - ultimoG).toString(36) + (c > 23 ? "!" : "") + String.fromCharCode(65 + c % 24); ultimoG = pasosG; codigoG = v; } pasosG++;
}
const FEAS = atob("QU5PLEFTUyxDTFQsQ05ULENPSyxDU00sQ1RNLENVTCxDVU0sQ1VOLERJQyxESUssRkFHLEZDSyxGVUMsRlVLLEhEUCxIT0UsSkFQLEpJWixLQ0ssS0tLLEtVTCxLWVMsTENULE1NRyxNUkQsTkFaLE5HQSxOR1IsTklHLFBBSixQSVMsUEpBLFBORSxQVEEsUFRNLFBUTyxQVVQsUUxBLFFMTyxRTFMsU0VYLFNMVCxURVQsVElULFZBRyxWUkcsV0VBLFhYWA==").split(","), fea = n => FEAS.includes(n) || FEAS.includes(n.replace(/\d/g, c => "OI2EASGTBG"[c]));

const PRUEBA = location.protocol !== "https:" && Object.keys(VILLANOS).find(v => v === Q.get("villano"));      // ?villano=mosca : ruta corta con ese villano, para probar
// ---------- retos: un enlace con la semilla y la marca. Quien lo recibe corre la misma pista con la misma ayuda; es gratis y no va a ninguna tabla
const PISTA = "13";                                 // version de las reglas: si cambian, un reto viejo ya no seria la misma pista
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
function empezar(m, nivel = 0, previo, que = "RUTA", ayuda = "", rival = null) { modo = m; quedo = null; limpiaRotos(); polvo = []; salpica = []; chispas = []; if (!previo) partida = { racha: 0, basura: 0 }; const sinfin = que === SINFIN, dia = previo ? previo.dia : que === DIA ? hoy() : 0, D = dia && Reglas.delDia(dia), guia = m === "juega" && nivel === 0 && !previo && !dia && !sinfin && (Q.has("guia") || !lee("tarrito_guia", false)); const semilla = rival ? rival.s : crypto.getRandomValues(new Uint32Array(1))[0]; g = sinfin ? Object.assign(Reglas.sinfin(semilla, false, ayuda), { semilla, guiada: !!PRUEBA }) : Reglas.nuevo(D ? D.semillas[nivel] : Date.now(), nivel, previo, D ? D.largo[nivel] : m === "juega" ? PRUEBA ? 200 : largo[nivel] : 0, guia, ...lugarDe(m, nivel, previo, D)); if (dia) g.dia = dia; if (rival) g.reto = rival; if (m === "juega") retoViejo = false; if (dia || sinfin) { if (!previo) { grabado = ""; pasosG = ultimoG = codigoG = 0; rechazo = false; } } g.soltado = false; g.corre = ALTO ? 0 : Math.round(CORRE / K); if (PRUEBA) g.villano = PRUEBA; piloto = Reglas.piloto(.09); tiroT = 99; mano = null; muriendo = 0; pideT = false; espera = vuelve = duele = tiembla = paro = chispa = toque = sigueS = 0; trozos = []; polvo = []; pisaba = true; caida = desde = bajando = sale = perdido = 0; gesto = apunta = null; vuelos = []; cubos = []; }
// en que lugar se corre: la ruta avanza un mundo cada tres niveles, el diario los trae sorteados y la muestra parte en cualquiera
const lugarDe = (m, nivel, previo, D) => D ? [D.lugar[nivel], D.lugar[2]] : [previo ? (previo.lugar + (nivel ? 0 : 1)) % LUGARES.length : m === "demo" ? Math.floor(Math.random() * LUGARES.length) : 0];
const queda = g => !g.dia && !g.sinfin && g.vuelta < LUGARES.length - 1;      // si despues de este mundo viene otro
function irMenu() { mandaPeleas(); modo = "menu"; tras = false; reloj = 0; elegido = 0; traer(); }
let solaT = false;      // la tabla que sale sola despues de la muestra se cierra antes
function irTabla(r, i = -1) { solaT = modo === "demo"; modo = "tabla"; tras = false; reloj = 0; mira = r; nuevoPuesto = i; }
function sigue() { if (g.nivel < NIVELES.length - 1) empezar(modo, g.nivel + 1, g); else if (modo === "juega") { premio = !g.dia && !g.vuelta && Reglas.perfecta(g) && PERSONAJES.find(p => p.ruta === rutaDe(largo)) || null; if (premio) { abre(premio); SONIDO.nivel(); } if (premio) { modo = "premio"; elegido = 0; reloj = 0; } else trasMundo(); } else TV ? empezar("demo") : irTabla(rutaDe(largo) === "PROPIA" ? "NORMAL" : rutaDe(largo)); }
// al terminar un mundo se pregunta si se sigue al proximo; si no hay mas, o no se quiere, se cierra la carrera y se guarda el puntaje
function trasMundo() { if (queda(g)) { modo = "mundo"; elegido = 0; reloj = 0; for (const k in tecla) tecla[k] = false; dedos.clear(); } else cierraRuta(); }
function cierraRuta() { modo = "final"; anotaMarca(); alMundo(); espera = 0; elegido = 0; reloj = 0; }
const otroMundo = () => empezar("juega", 0, g);
function terminar() { if (entra()) { modo = "iniciales"; cursor = 0; reloj = 0; } else irMenu(); }
const gira = (l, v, d) => l[(l.indexOf(v) + d + l.length) % l.length];
// pausa, fin y final comparten la forma de elegir: una lista de botones
let vuelve = 0, tras = false, seguro = "";      // seguro: lo que se va a hacer desde la pausa si se confirma, porque bota la partida
const pregunta = q => { elegido = q ? 0 : seguro === "SALIR" ? 4 : 1; seguro = q; reloj = 0; pip(440, 520, .05); };
function pausa() { if (modo !== "juega" || g.fin || g.listo) return; modo = "pausa"; seguro = ""; elegido = 0; reloj = 0; for (const k in tecla) tecla[k] = false; toque = sigueS = 0; pideT = false; dedos.clear(); pip(500, 250, .12); }
// al perder en el sin fin, una sola vez por partida: con un reintento ganado en las misiones o con una ficha
const puedeSeguir = () => modo === "juega" && !!g.sinfin && !g.continuo && (g.reto ? g.reto.a > 3 && g.puntos < g.reto.p : M().premios.reint > 0 || M().fichas > 0), aFin = () => { modo = "fin"; anotaMarca(); alMundo(); elegido = 0; reloj = 0; };
function sigueYa() { const m = M(); if (!Reglas.continua(g)) return aFin(); if (!g.reto) { if (m.premios.reint > 0) m.premios.reint--; else m.fichas--; guardaM(); } espera = 0; seguir(); vuelve = 90; [392, 523, 784].forEach((f, i) => setTimeout(() => pip(f, f, .1), i * 80)); }
const seguir = () => { modo = "juega"; vuelve = 90; g.soltado = false; g.pausado = true; }, otraVez = () => { if (g.reto) { reto = g.reto; return aceptaReto(); } if (!g.sinfin && !g.dia) return empezar("juega"); ponModo(g.sinfin ? SINFIN : DIA); irIntentos(); };
const conoce = () => lee("tarrito_letras", null) !== null;
function botones() {
  if (modo === "pausa" && seguro) return [["NO, SEGUIR", () => pregunta("")], ["SI, " + seguro, seguro === "SALIR" ? irMenu : otraVez]];
  if (modo === "pausa") return [["SEGUIR", seguir], ["REINICIAR", () => pregunta("REINICIAR")], ["MUSICA " + (conMusica ? "SI" : "NO"), cambiaMusica], ["SONIDO " + (conSonido ? "SI" : "NO"), cambiaSonido], ["SALIR", () => pregunta("SALIR")]];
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
// sube o baja un nivel; bajar del 1 apaga, y subir desde apagado parte en 1
function ajustaVolumen(q, d) {
  const si = q === "musica" ? conMusica : conSonido, n = Math.max(0, Math.min(5, (si ? volumen[q] : 0) + d));
  if (n) { volumen[q] = n; guarda("tarrito_volumen", volumen); ponFuerza(q); }
  if (si !== n > 0) (q === "musica" ? cambiaMusica : cambiaSonido)(); else if (q === "sonido") pip(440, 880, .1);
}
function ajusta(fila, d) {                          // fila 0 = ruta armada; 1 a 3 = metros de cada nivel; 4 y 5 = volumen (sin d, apaga o prende); despues, los botones
  if (fila > 5) return [cambiaSacude, pideCompleta, irCodigos, irMenu][fila - 6]();
  if (fila > 3) return d ? ajustaVolumen(["musica", "sonido"][fila - 4], d) : fila === 4 ? cambiaMusica() : cambiaSonido();
  if (fila === 0) { const r = rutaDe(largo); largo = [...RUTAS[r === "PROPIA" ? "NORMAL" : gira(NOMBRE_RUTA, r, d)]]; }
  else largo = largo.map((m, i) => i === fila - 1 ? Math.max(MIN_M, Math.min(MAX_M, m + d * PASO_M)) : m);
  guarda("tarrito_ruta", largo); pip(440, 520, .05);
}
const letra = d => { letras[cursor] = gira([...SIGNOS], letras[cursor], d); pip(520, 560, .04); };
const confirma = () => { if (cursor < 2) cursor++; else if (fea(letras.join(""))) { rechazo = true; cursor = 0; letras = [..."AAA"]; pip(300, 120, .2); } else { rechazo = false; modo = "tabla"; reloj = 0; elegido = 0; tras = true; anotar(); alMundo(); pip(523, 1046, .3); } };
const MENU = [["START", irSeleccion], ["PUNTAJES", () => { traer(); irTabla(rutaDe(largo) === "PROPIA" ? "NORMAL" : rutaDe(largo)); }], ["INSTRUCCIONES", () => { modo = "instrucciones"; pagina = 0; reloj = 0; }], ["MISIONES", irMisiones], ["OPCIONES", () => irOpciones()]];
let pagina = 0; const HOJAS = 7, pasaHoja = d => { pagina = (pagina + d + HOJAS) % HOJAS; gM = null; reloj = 0; pip(440, 520, .05); };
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
  else if (modo === "premio") { if (a === "ok" && reloj > 40) trasMundo(); }
  else if (modo === "mundo") { if (v || h) { elegido = 1 - elegido; pip(440, 520, .05); } else if (reloj > 30 && a === "ok") elegido ? cierraRuta() : otroMundo(); else if (reloj > 30 && a === "volver") elegido = 1; }
  else if (modo === "opciones") { reloj = 0; if (v) { const n = elegido < 6 ? elegido + v : elegido + 2 * v; elegido = n < 0 ? 9 : n > 9 ? 0 : elegido > 5 && elegido < 8 && v < 0 ? 5 : n; } else if (h) { if (elegido < 6) ajusta(elegido, h); else elegido ^= 1; } else if (a === "volver") irMenu(); else if (a === "ok") ajusta(elegido, elegido === 4 || elegido === 5 ? 0 : 1); }
  else if (modo === "tabla") { if (h) { mira = gira(TABLAS, mira, h); if (MUNDIALES.includes(mira)) traeMundo(mira); nuevoPuesto = -1; reloj = 0; } else if (v) elegido = (elegido + v + botones().length) % botones().length; else if (a === "volver") irMenu(); else if (a === "ok" && reloj > 20) botones()[elegido % botones().length][1](); }
  else if (modo === "instrucciones") { if (v && pagina === 3) eligeM(poderM + v); else if (h || v) pasaHoja(h || v); else if (a === "volver" || pagina === HOJAS - 1) irMenu(); else pasaHoja(1); }
  else if (modo === "iniciales") { reloj = 0; if (v) letra(v); else if (h) cursor = Math.max(0, Math.min(2, cursor + h)); else if (a === "ok") confirma(); else if (a === "volver" && cursor) cursor--; }
  else if (modo === "demo") irMenu();
  else if (["pausa", "fin", "final"].includes(modo)) { const l = botones(); if (v || h) { elegido = (elegido + (v || h) + l.length) % l.length; pip(440, 520, .05); } else if (a === "volver") modo === "pausa" ? seguro ? pregunta("") : seguir() : irMenu(); else if (a === "ok" && reloj > 20) l[elegido % l.length][1](); }
  else if (modo === "juega" && g.fin) { if (espera > 25) espera = 90; }
  else if (a === "volver") pausa();
  else if (g.listo && espera > 25) sigue();
}
const MAPA = { Space: "salto", Enter: "salto", ArrowUp: "salto", KeyW: "salto", ArrowDown: "abajo", KeyS: "abajo", Digit1: "uno", Numpad1: "uno", Digit2: "dos", Numpad2: "dos", KeyX: "tira", KeyK: "tira" };
const ACCION = { Space: "ok", Enter: "ok", ArrowUp: "arriba", KeyW: "arriba", ArrowDown: "abajo", KeyS: "abajo", ArrowLeft: "izq", KeyA: "izq", ArrowRight: "der", KeyD: "der", Escape: "volver", Backspace: "volver" };
addEventListener("keydown", e => {
  if (TV || e.ctrlKey || e.altKey || e.metaKey) return;
  if (modo === "iniciales" && e.key.length === 1 && e.key !== " ") { const c = e.key.toUpperCase(); if (SIGNOS.includes(c) && !e.repeat) { letras[cursor] = c; if (cursor < 2) cursor++; reloj = 0; pip(520, 560, .04); } return; }
  if (modo === "codigos" && !e.repeat) { if (e.code === "Backspace") { e.preventDefault(); clave = clave.slice(0, -1); aviso = null; reloj = 0; return; } const c = e.key.length === 1 ? e.key.toUpperCase() : ""; if (c && SIGNOS.includes(c)) return escribe(c); }
  if (e.code === "KeyM") { const v = !(conMusica || conSonido); if (conMusica !== v) cambiaMusica(); if (conSonido !== v) cambiaSonido(); }
  if (e.code === "KeyP" && !e.repeat) return modo === "pausa" ? seguro ? pregunta("") : seguir() : pausa();
  if (modo === "juega" && ["uno", "dos", "tira"].includes(MAPA[e.code])) { e.preventDefault(); tecla[MAPA[e.code]] = true; if (MAPA[e.code] === "tira" && !e.repeat) pideT = true; return; }
  const a = ACCION[e.code]; if (!a) return; e.preventDefault(); if (e.repeat && !(a !== "ok" && ["opciones", "iniciales"].includes(modo))) return;
  if (modo === "juega" && MAPA[e.code]) { tecla[MAPA[e.code]] = true; if (MAPA[e.code] === "salto") tocaSalto(); } accion(a);
});
// un toque de salto se recuerda 9 pasos (0,15 s): si Tarrito va cayendo, salta apenas pisa, con el mismo largo del toque
let toque = 0, dura = 0, sigueS = 0, pideT = false;      // pideT: un toque de disparo tan corto que se solto antes del paso siguiente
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
let tactil = matchMedia("(pointer: coarse)").matches; const dedos = new Map(), PANTALLAS = ["menu", "seleccion", "instrucciones", "opciones", "tabla", "iniciales", "pausa", "fin", "final", "codigos", "premio", "misiones", "intentos", "continuar", "reto", "album", "mundo"];
const zona = (a, b, w, h, f) => zonas.push({ a, b, w, h, f });
addEventListener("pointerdown", e => {
  if (TV) return; tactil = e.pointerType !== "mouse";
  if (PANTALLAS.includes(modo)) {
    const r = lienzo.getBoundingClientRect(), a = (e.clientX - r.left) * W / r.width, b = (e.clientY - r.top) * H / r.height;
    const z = zonas.find(z => a >= z.a && b >= z.b && a < z.a + z.w && b < z.b + z.h); if (z) { if (modo !== "continuar" && modo !== "mundo") reloj = 0; z.f(); } return;
  }
  if (modo === "juega" && !g.fin) { const r = lienzo.getBoundingClientRect(), a = (e.clientX - r.left) * W / r.width, b = (e.clientY - r.top) * H / r.height; if (a > 340 && a < 392 && b < 48) return pausa(); if (tocaTiro(a, b)) { dedos.set(e.pointerId, "tira"); tecla.tira = pideT = true; return; } const [q, t, u] = CASILLA(0), medio = CASILLA(1)[0] - 3; if (b > t - 10 && a > q - 5 && a < medio + u + 8) { const i = a < medio ? 0 : 1; if (g.casillas[i]) { const k = ["uno", "dos"][i]; dedos.set(e.pointerId, k); tecla[k] = true; return; } } }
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
  duele = 40; tiembla = 18; paro = 6; chispa = 14; suelta(RX + 27, py(Reglas.PISO - g.y) - 22, 11, 0, 5); if (modo === "juega" && conSacude) try { navigator.vibrate?.(g.fin ? [90, 50, 160] : 90); } catch { }
  trozos = ["lata", "platano", "pescado", "lata"].map((n, i) => ({ s: I[n], x: RX - 26 + i * 12, y: py(Reglas.PISO - g.y) - 92, vx: -2.4 + i * 1.3, vy: -2.6 - i % 2 }));
}
function avanzar() {
  medida(); if (modo === "instrucciones" && pagina === 3) { if (++reloj > 3600) irMenu(); else mueveM(); return; }      // la muestra de los poderes lleva sus propios efectos
  reloj++; if (g && g.fin) perdido++; else perdido = 0; if (modo !== "pausa") mueveCubos(); if (duele) duele--; if (tiembla) tiembla--; if (chispa) chispa--; if (chispas.length && modo !== "pausa") mueveChispas(); if (paro) { paro--; return; }
  if (trozos.length) { for (const t of trozos) { t.x += t.vx; t.y += t.vy; t.vy += .25; } trozos = trozos.filter(t => t.y < H); }
  if (g && (g.fin || g.listo) && modo !== "pausa") mueveRotos(0);      // con la carrera detenida los pedazos igual terminan de caer
  if (modo === "continuar") { if (reloj >= 600) aFin(); else if (reloj % 60 === 0) pip(440, 330, .1); return; }
  if (modo === "pausa") return; if (modo === "fin") { if (reloj > 3600) irMenu(); return; }
  if (modo === "juega" && vuelve) { vuelve--; toque = 0; return; }
  if (modo === "menu") { if (reloj > 1500) empezar("demo"); return; }
  if (modo === "tabla") { if (reloj > (solaT ? 900 : 3600)) irMenu(); return; }
  if (modo === "premio") return; if (modo === "mundo") { if (reloj > 7200) cierraRuta(); return; } if (modo === "seleccion" || modo === "opciones" || modo === "instrucciones" || modo === "codigos" || modo === "misiones" || modo === "intentos" || modo === "reto" || modo === "album") { if (reloj > 3600) irMenu(); return; }
  if (modo === "iniciales") { if (reloj > 3600) { cursor = 2; confirma(); } return; }
  if (modo === "final") { if (++espera > 1800) terminar(); return; }
  if (g.fin) { espera++; if (modo === "juega" && espera > 90) { if (puedeSeguir()) { modo = "continuar"; elegido = 0; reloj = 0; for (const k in tecla) tecla[k] = false; dedos.clear(); toque = sigueS = 0; } else aFin(); return; } if (espera > (modo === "juega" ? 900 : 200)) { if (TV) empezar("demo"); else if (modo === "juega") terminar(); else irTabla("NORMAL"); } return; }
  if (g.listo) { espera++; for (const v of vuelos) v.t++; vuelos = vuelos.filter(v => v.t < 30); if (modo === "demo" && espera > 150) sigue(); return; }
  const o = modo === "juega" ? { ...tecla, salto: salta(), usa: tecla.uno ? 1 : tecla.dos ? 2 : 0, tira: !!tecla.tira || pideT } : piloto(g); pideT = false; if (g.dia || g.sinfin && modo === "juega") graba(o); Reglas.paso(g, o); efectos(g); mueveRotos(g.vel * K); if (g.reto && !g.paso1 && g.puntos > g.reto.p) { g.paso1 = g.t; SONIDO.nivel(); }
  for (const e of g.eventos) { SONIDO[e]?.(); if (e === "golpe" && !TV) golpea(); if (e === "tapa" && !TV) { tiembla = Math.max(tiembla, 9); paro = 4; const b = PISO - ALTURA[[2, 1, 0].filter(k => g.jefe.tapados[k]).pop()]; revienta(g.jefe.x * K, b); suelta(g.jefe.x * K - 4, b, 11, Math.PI, 5); } if (e === "averia" && !TV) { tiembla = 13; paro = 9; } if (e === "rompe" && !TV) { tiembla = Math.max(tiembla, 6); paro = 3; quiebra(g.roto.tipo, g.roto.x * K); suelta(g.roto.x * K, PISO - 20, 9, 0, 4); } if (e === "rebota" && !TV) suelta(g.bala.x * K, PISO - g.bala.y * K, 8, Math.PI, 4); if (e === "guia") guarda("tarrito_guia", true); if (modo === "juega") cuentaM(e); if (e === "averia" && modo === "juega") guarda("tarrito_cubos", true); if ((e === "grito" || e === "usa") && modo === "juega") guarda("tarrito_poderes", true); }
}
// ---------- materiales de los menus: placas de metal remachadas como el titulo, carton con cinta y papel. Cada pieza se dibuja una vez por medida y queda guardada
const METAL = { morado: ["#541547", "#8c1c8a", "#b026ae", "#c832c4", "#ef6cd5"], rojo: ["#5a0f0c", "#a8120f", "#d81c18", "#ee3428", "#ff9a7a"], amarillo: ["#8a4206", "#d88e02", "#f4b004", "#ffc824", "#fff0b0"], verde: ["#0c3a28", "#17694a", "#1f8a5e", "#2ba672", "#a6f5c8"], lata: ["#3c444e", "#84929a", "#a3b0b6", "#bac6cb", "#eef2f3"] };
const TINTA = "#2a1018", T_ROJA = "#8c1018", T_VERDE = "#0f4a26", T_MORADA = "#561068", piezas = {};
// sobre carton, lata o papel las letras van con tinta: cada color claro tiene su tinta
let enTinta = false; const ENTINTA = { "#fff4c4": TINTA, "#96ff8c": T_VERDE, "#3fd9b8": T_MORADA, "#de76ec": T_MORADA, "#ffd83c": "#7a3600", "#ff8a7a": T_ROJA, "#ff5a5a": T_ROJA, "#d0b0d0": "#4a2a22", "#b894b8": "#4a2a22", "#a88ab0": "#4a2a22", "#6a5478": "#94623a", "#8a6e94": "#6a4028", "#ff9c4a": "#8c3400", "#ff6a60": "#961420", "#b48cff": "#43207e", "#7ab0ff": "#1a3a7c", "#c8b8c8": "#4a2a22" };
const entinta = (f, si = true) => { const antes = enTinta; enTinta = si; try { f(); } finally { enTinta = antes; } };
function pieza(tipo, w, h) {
  w = Math.round(w); h = Math.round(h); const q = tipo + w + "x" + h; if (piezas[q]) return piezas[q];
  const s = piezas[q] = Object.assign(document.createElement("canvas"), { width: w, height: h }), k = s.getContext("2d"), c = (col, a, b, l, m) => caja(col, a, b, l, m, k); let z = w * 131 + h * 17 + tipo.length * 7; const dado = n => (z = (z * 16807 + 11) % 2147483647) % n;
  if (METAL[tipo]) {
    const [o, d, m, l, b] = METAL[tipo], canto = h > 14 ? 3 : 2, H = h - canto;      // canto: el grueso de la placa, abajo
    c("#120610", 1, 0, w - 2, h); c("#120610", 0, 1, w, h - 2); c(o, 1, 2, w - 2, h - 3); c(m, 1, 1, w - 2, H - 1); c(l, 1, 1, w - 2, Math.max(2, Math.round(H * .3))); c(d, 1, H - 2, w - 2, 1);
    for (let i = 1; i < w - 1; i++) { const y = Math.round(H * .3 + 1 + Math.sin(i / 7 + h) * 1.2 + Math.sin(i / 2.7) * .7); c(m, i, y, 1, 1); if (i % 5 < 2) c(m, i, y - 1, 1, 1); if ((i + (i >> 3)) % 7 < 3) c(d, i, H - 3, 1, 1); }      // luz pareja arriba y sombra abajo, con el borde irregular
    for (let i = 0; i < w * h / 190; i++) { const a = 5 + dado(Math.max(1, w - 14)), y = 3 + dado(Math.max(1, H - 6)); c(dado(2) ? l : d, a, y, 2 + dado(4), 1); }      // raspones
    c(b, 2, 1, w - 4, 1); c(b, 1, 2, 1, H - 4); if (h > 14) for (const [a, y, n] of [[w - 2, H - 1, 1], [1, H - 1, 0]]) { const r = 3 + dado(4); for (let i = 0; i < r; i++) { const t = r - i; c("#b4521a", n ? a - t + 1 : a, y - i, t, 1); if (t > 2) c("#e8842c", n ? a - t + 1 : a + t - 1, y - i, 1, 1); } }      // oxido en las esquinas de abajo
    if (h > 14 && (w > 96 || h > 40)) for (const a of [3, w - 6]) for (const y of h > 22 ? [3, H - 5] : [(H >> 1) - 1]) { c("#120610", a, y, 3, 3); c("#f4eef0", a, y, 2, 2); c("#9e8490", a + 1, y + 1, 1, 1); c("#6a5260", a + 2, y, 1, 2); c("#6a5260", a, y + 2, 2, 1); }      // remaches
  } else if (tipo === "carton") {
    const abajo = i => h - 1 - (Math.sin(i / 5.3) + Math.sin(i / 2.1 + 2) > 1.1 ? 1 : 0) - (i > w * .68 && i < w * .68 + 9 ? 2 - Math.abs(i - w * .68 - 4) / 3 | 0 : 0);
    for (let i = 0; i < w; i++) { const y0 = i < 2 || i > w - 3 ? 2 - Math.min(i, w - 1 - i) : 0, y1 = abajo(i); c("#1c0a14", i, y0, 1, y1 - y0 + 1); if (!i || i === w - 1) continue; c("#dc9c58", i, y0 + 1, 1, y1 - y0 - 1); c(i % 4 < 2 ? "#8d4a22" : "#f2c080", i, y0 + 1, 1, 2); c("#f6cc90", i, y0 + 3, 1, 1); if (i % 8 === 4) c("#d2914e", i, y0 + 5, 1, y1 - y0 - 8); c("#b87238", i, y1 - 2, 1, 2); c("#8d4a22", i, y1 - 1, 1, i % 3 ? 1 : 0); }      // canto ondulado arriba, ondas marcadas y borde roto abajo
    for (let i = 0; i < w * h / 900; i++) { const a = 8 + dado(w - 20), y = 8 + dado(h - 16), l = 3 + dado(7); c("#cc8646", a, y, l, 1); c("#cc8646", a + 1, y + 1, Math.max(1, l - 3), 1); }
    c("#f6cc90", 1, 4, 1, h - 8);
  } else {                                         // papel y cinta
    const cinta = tipo === "cinta", f = cinta ? "#f0dca0" : "#fbeed0", d = cinta ? "#d4b870" : "#e2cba0"; for (let j = 0; j < h; j++) { const i0 = cinta ? [0, 2, 1, 3, 0, 1][j % 6] : j % 7 === 3 ? 1 : 0, i1 = cinta ? [2, 0, 3, 1, 2, 0][j % 6] : j % 9 === 5 ? 1 : 0; c("#1c0a14", i0, j, w - i0 - i1, 1); if (j && j < h - 1) { c(f, i0 + 1, j, w - i0 - i1 - 2, 1); if (j === h - 2) c(d, i0 + 1, j, w - i0 - i1 - 2, 1); } }
    if (cinta) for (let i = 6; i < w - 6; i += 9 + dado(8)) c("#e4cc8a", i, 1, 1, h - 2); else for (let i = 0; i < 5; i++) c(d, 4 + dado(w - 12), 4 + dado(h - 8), 3 + dado(4), 1);
  }
  return s;
}
const material = (tipo, a, b, w, h) => { x.globalAlpha *= .4; caja("#0c0410", a + 2, b + 3, w, h - 1); x.globalAlpha /= .4; x.drawImage(pieza(tipo, w, h), Math.round(a), Math.round(b)); };      // con su sombra
function tinta(s, a, b, e, c = TINTA) { s = String(s); a = Math.round(a - (s.length * 6 - 1) * e / 2); [...s].forEach((ch, i) => GRANDES[ch]?.forEach((g, f) => { for (let k = 0; k < 5; k++) if (g & (16 >> k)) caja(c, a + (i * 6 + k) * e, b + f * e, e, e); })); }
function cadena(a, b0, b1) { for (let b = b0, i = 0; b < b1; b += 4, i++) { if (i % 2) { caja("#120610", a - 1, b - 1, 3, 6); caja("#c8bcc0", a, b, 1, 4); } else { caja("#120610", a - 2, b - 1, 5, 6); caja("#9a8c94", a - 1, b, 3, 4); caja("#e8dfe0", a - 1, b, 1, 3); caja("#2a1a26", a, b + 1, 1, 2); } } }
// letrero de metal colgado de dos cadenas, para los titulos
function rotulo(t, b = 1) { const w = t.length * 12 + 20; cadena((W - w) / 2 + 10, -3, b + 2); cadena((W + w) / 2 - 11, -3, b + 2); material("amarillo", (W - w) / 2, b, w, 20); tinta(t, W / 2, b + 2, 2); }      // titulo de las pantallas con mucho contenido
function colgante(t, b, e, tipo = "amarillo") { const w = t.length * 6 * e + 22, h = 7 * e + 12, a = Math.round((W - w) / 2); cadena(a + 14, -2, b + 3); cadena(a + w - 15, -2, b + 3); material(tipo, a, b, w, h); if (tipo === "amarillo") tinta(t, W / 2, b + 5, e); else letrero(t, W / 2, b + 5, e, CREMA); return b + h; }
// boton: placa morada si esta elegido, con dos puntas que laten; de lata si no
function botonM(t, a, b, w, h, si, e = 2, otro = "lata", dx = 0) { entinta(() => botonM_(t, a, b, w, h, si, e, otro, dx), false); }
function botonM_(t, a, b, w, h, si, e, otro, dx) {
  material(si ? "morado" : otro, a, b, w, h); const y = b + Math.round((h - (h > 14 ? 3 : 2) - 7 * e) / 2) , m = a + w / 2 + dx; if (si || otro !== "lata") letrero(t, m, y, e, CREMA); else tinta(t, m, y, e);
  if (si && !dx) { const l = t.length * 3 * e + 5 + (Math.floor(reloj / 16) % 2), c = y + (7 * e >> 1); if (l + 4 * e < w / 2 - 6) for (const s of [-1, 1]) for (let i = 0; i < 2 + e; i++) { const n = 2 * i + 1; caja("#120610", m + s * (l + 1 + i) - (s < 0 ? 1 : 0), c - i - 1, 1, n + 2); caja("#ffd83c", m + s * (l + 1 + i) - (s < 0 ? 1 : 0), c - i, 1, n); } }
}
const aviso_ = (t, b, c = TINTA, m = W / 2) => { const w = t.length * 6 + 16; material("cinta", m - w / 2, b, w, 12); tinta(t, m, b + 3, 1, ENTINTA[c] || c); };      // tira de cinta con un aviso
const cinta = (ls, y) => { const w = Math.max(...ls.map(l => l.length)) * 12 + 20, h = ls.length * 18 + 8; material("papel", (W - w) / 2, y, w, h); for (const a of [(W - w) / 2 - 8, (W + w) / 2 - 12]) material("cinta", a, y - 3, 20, 7); ls.forEach((l, i) => tinta(l, W / 2, y + 6 + i * 18, 2)); };
const parpadea = () => Math.floor(reloj / 32) % 3 < 2, velo = (a = .55) => { x.globalAlpha = a; caja("#160c1c", -CORRE, 0, W, H); x.globalAlpha = 1; };
const cuantas = g => Object.values(g.bolsa).reduce((a, b) => a + b);
const CREMA = "#fff4c4", VERDE = "#96ff8c", TURQ = "#3fd9b8", LILA = "#de76ec";
function flecha(a, b, d, c) { for (let i = 0; i < 6; i++) { if (d === "izq") caja(c, a + i, b + 5 - i, 1, 2 * i + 1); if (d === "der") caja(c, a + 5 - i, b + 5 - i, 1, 2 * i + 1); if (d === "arriba") caja(c, a + 5 - i, b + i, 2 * i + 1, 1); if (d === "abajo") caja(c, a + 5 - i, b + 5 - i, 2 * i + 1, 1); } }
// flechas hechas con lo que habia: izquierda y arriba de carton con cinta, derecha y abajo de lata. Centradas en a, b
function letrerito(a, b, d) { const s = I[d === "izq" || d === "arriba" ? "flecha_carton" : "flecha_lata"]; x.save(); x.translate(a, b); if (d === "arriba" || d === "abajo") x.rotate(Math.PI / 2); x.drawImage(s, -s.width >> 1, -s.height >> 1); x.restore(); }
const mejor = (r = rutaHoy()) => { const f = filas(r)[0]; return f ? "RECORD " + f.n + " " + f.p : r === "PROPIA" ? "RUTA PROPIA" : r === SINFIN ? "SIN RECORD TODAVIA" : r === DIA ? "RUTA DEL DIA " + fecha(g.dia) : "RUTA " + r; };
function menu() {
  const pend = porCobrar();
  paisaje("tarde", 60); edificio(I.casa, (W - I.casa.width) / 2 + 14);
  sombra(RX - 6, 44, 0); x.save(); x.translate(-6, 0); quieto(); x.restore();
  x.drawImage(I.titulo, Math.round((W - I.titulo.width) / 2), 8);
  if (tactil) {                                      // en el celular cada opcion es mas alta, para no tocar la de al lado
    material("carton", 78, 68, 198, 92);              // START arriba y las otras de a dos, de 24 de alto
    MENU.forEach(([n, f], i) => { const si = i === elegido, a = i ? 84 + (i - 1) % 2 * 95 : 84, b = i ? 102 + (i - 1 >> 1) * 26 : 75, w = i ? 91 : 186; botonM(n, a, b, w, i ? 24 : 26, si, i ? 1 : 2, i ? "lata" : "rojo"); if (n === "MISIONES" && pend) ficha(a + 80, b + 12, 5); zona(i ? a - 1 : 84, i ? b - .5 : 71, i ? 94 : 186, i ? 25.5 : 30, () => { elegido = i; f(); }); });
  } else {
    material("carton", 116, 80, 116, 82);             // START grande y el resto mas chico, para que se vea la casa
    MENU.forEach(([n, f], i) => { const b = i ? 97 + i * 12 : 91, h = i ? 12 : 17, si = i === elegido; if (!i) botonM(n, 121, 86, 106, 21, si, 2, "rojo"); else if (si) botonM(n, 121, b - 2, 106, 12, true, 1); else tinta(n, 174, b, 1); if (n === "MISIONES" && pend) ficha(219, b + 3, 5); zona(110, b - 3, 128, h, () => { elegido = i; f(); }); });
  }
  letrero(retoViejo ? "ESE RETO ES DE OTRA VERSION" : mejor(rutaDe(largo)), 174, 167, 1, retoViejo ? "#ffd83c" : VERDE);
  material("amarillo", 6, 5, 34, 14); tinta("BETA", 23, 8, 1); letrero("V0." + EDICION, 302, 169, 1, CREMA); x.drawImage(I.capiboro, 5, 157);      // la firma de Capiboro
}
// casillas de 24 de alto y flechas de 24x24, para apretarlas bien con el dedo
function opciones() {
  paisaje("tarde", 200); velo(.25); rotulo("OPCIONES");
  const r = rutaDe(largo), propia = r === "PROPIA";
  const boton = (a, b, d, i, f) => {
    letrerito(a + 12 - 2 * d + (i === elegido && parpadea() ? d : 0), b + 12, d < 0 ? "izq" : "der");
    zona(a - 1, b - 1, 26, 26, () => { elegido = i; f(d); });
  };
  const casilla = (i, a, b, w, f, dentro) => {
    const si = i === elegido; material(si ? "morado" : "lata", a, b, w, 25); entinta(() => dentro(a + w / 2, si ? CREMA : "#d0b0d0"), !si);
    if (f) { boton(a, b, -1, i, f); boton(a + w - 24, b, 1, i, f); }
  };
  casilla(0, 8, 24, 304, h => ajusta(0, h), (m, c) => letrero("RUTA " + r, m, 29, 2, c));
  NIVELES.forEach((n, i) => casilla(i + 1, 8 + i * 103, 51, 98, h => ajusta(i + 1, h), (m, c) => { letrero(n.nombre, m, 54, 1, c); letrero(largo[i] + " M", m, 64, 1, VERDE); }));
  const seg = largo.reduce((s, m, i) => s + m * 20 / [95, 110, 124][i] + 34, 0);
  aviso_(largo.reduce((a, b) => a + b) + " M - UNOS " + Math.max(1, Math.round(seg / 60)) + " MIN" + (propia ? " - NO ENTRA EN LA TABLA" : ""), 78, propia ? T_ROJA : T_VERDE);
  [["MUSICA", conMusica && volumen.musica], ["SONIDO", conSonido && volumen.sonido]].forEach(([n, v], k) => casilla(4 + k, 8 + k * 154, 92, 150, h => ajusta(4 + k, h), (m, c) => {
    zona(34 + k * 154, 91, 98, 26, () => { elegido = 4 + k; ajusta(4 + k, 0); });
    letrero(v ? n : n + " NO", m, 95, 1, v ? c : "#ff8a7a");
    for (let q = 0; q < 5; q++) { const h = 3 + Math.floor(q * 1.5); caja(q < v ? enTinta ? "#17694a" : VERDE : enTinta ? "#6a767e" : "#541547", m - 32 + q * 13, 113 - h, 11, h); }
  }));
  [["SACUDIDA", conSacude ? "SI" : "NO"], ["PANTALLA ENTERA", !HAYCOMPLETA ? "" : completa() ? "SI" : "NO"], ["CODIGOS", ""], ["VOLVER", ""]].forEach(([n, v], k) => {
    const i = k + 6, a = 8 + k % 2 * 154, b = 120 + (k >> 1) * 28, no = k === 1 && !HAYCOMPLETA;
    casilla(i, a, b, 150, null, (m, c) => {
      const t = no ? "SIN PANTALLA ENTERA" : n + (v && " "), l = (t + v).length * 6;
      izq(t, m - l / 2, b + 9, 1, no ? "#6a5478" : c); izq(v, m - l / 2 + t.length * 6, b + 9, 1, v === "SI" ? VERDE : "#ff8a7a");
    });
    zona(a, b, 150, 26, () => { elegido = i; ajusta(i, 1); });
  });
}
// fila de botones; el elegido va en morado
function fila(l, b, ancho) {
  // COMPARTIR va solo, en la fila de abajo; en la tabla no hay alto y van los tres juntos
  const listo = reloj > 20, junto = modo === "tabla", m = l.length - (!junto && l.at(-1)[0] === "COMPARTIR"); if (junto && l.length > 2) ancho = l.length > 3 ? 72 : 98; if (!junto && m === 1) ancho = 196;
  const chico = junto && l.length > 2, total = m * ancho + (m - 1) * 8, b0 = b;
  l.forEach(([n, f], i) => { const abajo = i >= m, a = abajo ? (W - ancho) / 2 : (W - total) / 2 + i * (ancho + 8), b = abajo ? b0 + 28 : b0, si = i === elegido % l.length; const uno = chico || n.length * 12 > ancho - 8; botonM(n, a, b, ancho, 27, si, uno ? 1 : 2); zona(a - 4, b - 4, ancho + 8, 34, () => { if (listo) f(); }); });
}
function enPausa() {
  escena(); velo(.4);
  if (seguro) {
    colgante("SEGURO?", 18, 3, "rojo"); aviso_((g.sinfin || g.dia) && !g.reto ? "PIERDES LOS PUNTOS Y ESTE INTENTO" : "PIERDES ESTA PARTIDA", 62, T_ROJA); const listo = reloj > 20;
    botones().forEach(([n, f], i) => { const b = 84 + i * 36, si = i === elegido; botonM(n, 65, b, 190, 31, si); zona(70, b - 3, 180, 36, () => { if (listo) f(); }); }); return;
  }
  colgante("PAUSA", 4, 3);
  botones().forEach(([n, f], i) => { const b = 42 + i * 26, si = i === elegido; botonM(n, 75, b, 170, 25, si); zona(80, b - 1, 160, 26, () => { elegido = i; f(); }); });
}
// ---------- compartir: una imagen cuadrada de 1080 con el puntaje, el personaje y los villanos vencidos
const ENLACE = "https://capiboro.github.io/tarrito/", queRuta = () => g.dia ? "RUTA DEL DIA " + fecha(g.dia) : g.sinfin ? SINFIN + " - " + Reglas.metros(g) + " M" : rutaDe(largo) === "PROPIA" ? "RUTA PROPIA" : "RUTA " + rutaDe(largo);
const numNivel = g => (g.vuelta || 0) * NIVELES.length + g.nivel + 1;      // de 1 a 12 en la ruta
function postal() {
  const c = Object.assign(document.createElement("canvas"), { width: 270, height: 270 }), antes = [x, W, H, PISO, RX], gana = !g.fin; grande(true); PISO = 222; x = c.getContext("2d");
  try {
    paisaje(NIVELES[Math.max(0, g.nivel ?? 0)].nombre.toLowerCase(), 260, undefined, g.lugar); x.globalAlpha = .5; caja("#160c1c", 0, 0, 270, 142); x.globalAlpha = 1;
    x.drawImage(I.titulo, 40, 3); letrero(queRuta(), 135, 72, 2, "#ffd83c"); letrero(g.puntos, 135, 91, 6, CREMA, "#7a1420");
    letrero("PUNTOS" + (conoce() ? " DE " + letras.join("") : "") + (g.sinfin ? "" : gana ? g.vuelta ? " - " + (g.vuelta + 1) + " MUNDOS LIMPIOS" : " - RUTA COMPLETA" : " - NIVEL " + numNivel(g)), 135, 137, 1, VERDE);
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
const guardado = () => copiado > Date.now() ? "ENLACE COPIADO - PEGALO DONDE QUIERAS" : avisoC > Date.now() ? "IMAGEN GUARDADA EN DESCARGAS" : rechazo ? "ESAS LETRAS NO SE PUEDEN USAR" : MUNDIALES.includes(rutaHoy()) && SERVIDOR && buscando ? "BUSCANDO TU PUESTO EN EL MUNDO" : g.sinfin && global()?.yo && global(SEMANA)?.yo ? "PUESTO " + global(SEMANA).yo.i + " DE LA SEMANA Y " + global().yo.i + " DE SIEMPRE" + (global(SEMANA).yo.espera ? " - EN REVISION" : "") : global()?.yo ? global().yo.p > g.puntos ? "TU MEJOR " + (g.dia ? "HOY " : "") + "ES " + global().yo.p + " - PUESTO " + global().yo.i + " DE " + global().total : "PUESTO " + global().yo.i + " DE " + global().total + " EN EL MUNDO" + (global().yo.espera ? " - EN REVISION" : conoce() ? " - SE ENVIA COMO " + lee("tarrito_letras", "") : "") : entra() ? (conoce() ? "PUESTO " + (puesto(rutaHoy(), g.puntos) + 1) + " - SE GUARDA COMO " + letras.join("") : "ENTRASTE A LA TABLA DE PUNTAJES") : mejor();
// ---------- resumen al terminar: cuanto falto para la marca propia, lo que se junto y una mision pendiente
let partida = { racha: 0, basura: 0 }, marca = { antes: 0, nueva: false };
const claveMarca = () => { const r = rutaHoy(); return r === DIA ? DIA + g.dia : r === "PROPIA" ? "PROPIA " + largo.join("-") : r; };
function anotaMarca() { if (g.reto) { marca = { antes: 0, nueva: false }; return; }                            // la marca es de esta persona en este equipo; la ruta del dia tiene una por fecha
  let l = lee("tarrito_marcas13", {}); if (!l || typeof l !== "object" || Array.isArray(l)) l = {}; const k = claveMarca(), antes = +l[k] || 0; marca = { antes, nueva: antes > 0 && g.puntos > antes };
  if (g.puntos > antes) { for (const q in l) if (q.startsWith(DIA) && q !== k) delete l[q]; l[k] = g.puntos; guarda("tarrito_marcas13", l); } if (marca.nueva) setTimeout(() => SONIDO.nivel(), 250);
}
function faltaMision() {
  const m = M(), c = porCobrar(); if (c) return c > 1 ? "TIENES " + c + " PREMIOS POR COBRAR EN MISIONES" : "TIENES UN PREMIO POR COBRAR EN MISIONES";
  const l = deHoy().map(([k, d, t], i) => [Math.min(d, m.n[k] || 0) / d, t + " " + Math.min(d, m.n[k] || 0) + "/" + d, m.c[i]]).filter(q => !q[2]).sort((a, b) => b[0] - a[0]); return l.length ? "MISION - " + l[0][1] : "3 DE 3 MISIONES DE HOY";
}
function resumen(titulo, color) {
  const p = g.puntos, { antes, nueva } = marca, u = antes ? Math.min(1, p / antes) : 1; colgante(nueva ? "NUEVO RECORD" : titulo, 3, 3, nueva ? "morado" : titulo === "FIN" ? "rojo" : "amarillo");
  material("carton", 3, 37, 314, 92); tinta(p + " PUNTOS", W / 2, 44, 2);
  tinta(nueva ? (g.fin ? "" : "RUTA COMPLETA - ") + "SUPERASTE TU MARCA POR " + (p - antes) : !antes ? "TU PRIMERA MARCA - AHORA SUPERALA" : p === antes ? "IGUALASTE TU RECORD" : "TE FALTARON " + (antes - p) + " PARA TU RECORD" + (g.dia ? " DE HOY" : ""), W / 2, 59, 1, nueva || !antes ? T_VERDE : T_ROJA);
  const v = Math.round(198 * u * Math.min(1, reloj / 40)); tubo(60, 75, 200, v / 198, u === 1 ? "#ffd83c" : TURQ, u === 1 ? "#fff4c4" : "#a6f5e2"); x.drawImage(cara(), 48 + v, 67);
  const c = g.caidos || []; [["lata", "BASURA", partida.basura], ["dorada", "RACHA", partida.racha], ["villano_" + (c.at(-1) || "raton") + 1, c.length === 1 ? "VILLANO" : "VILLANOS", c.length]].forEach(([n, t, q], i) => { const a = 14 + i * 99, s = I[n], e = Math.min(20 / s.height, 24 / s.width); material("lata", a, 86, 94, 30); x.drawImage(s, Math.round(a + 21 - s.width * e / 2), Math.round(99.5 - s.height * e / 2), Math.round(s.width * e), Math.round(s.height * e)); tinta(q, a + 60, 89, 2); tinta(t, a + 60, 104, 1); });
  tinta(guardado(), W / 2, 118, 1, T_MORADA); aviso_(faltaMision(), 167);
  const l = botones(), listo = reloj > 20, anchos = { 2: [196, 96], 3: [146, 70, 72], 4: [118, 44, 52, 70], 5: [64, 40, 50, 52, 74] }[l.length]; let a = 12;
  l.forEach(([n, f], i) => { const w = anchos[i], si = i === elegido % l.length; botonM(n, a, 131, w, 33, si, i || l.length > 4 ? 1 : 2, n === "RETAR" ? "rojo" : "lata"); zona(a - 2, 127, w + 4, 39, () => { if (listo) f(); }); a += w + 4; });
}
function perdiste() {
  escena(); velo(.45); g.reto ? finReto() : resumen("FIN", "#ff5a5a");
}
function finReto() {
  const r = g.reto, d = g.puntos - r.p, gana = d > 0; const t_ = gana ? "LE GANASTE A " + r.n : d ? r.n + " SIGUE GANANDO" : "EMPATE CON " + r.n; colgante(t_, 3, t_.length < 17 ? 3 : 2, gana ? "verde" : d ? "rojo" : "amarillo");
  [["TU", g.puntos, Reglas.metros(g), gana], [r.n, r.p, r.m, d < 0]].forEach(([n, p, m, ok], i) => { const a = 24 + i * 142; material(ok ? "verde" : "lata", a, 42, 130, 62); entinta(() => { letrero(n, a + 65, 49, 1, CREMA); letrero(p, a + 65, 61, 3, ok ? "#ffd83c" : CREMA); letrero(m + " M", a + 65, 88, 1, CREMA); }, !ok); });
  aviso_(copiado > Date.now() ? "ENLACE COPIADO - PEGALO DONDE QUIERAS" : d ? (gana ? "POR " : "TE FALTARON ") + Math.abs(d) + " PUNTOS" : "MISMOS PUNTOS", 107);
  const l = botones(), listo = reloj > 20; l.forEach(([n, f], i) => { const grande = i === 2, w = grande ? 150 : l.length > 2 ? 106 : 130, a = grande ? 85 : l.length > 2 ? 50 + i * 114 : 26 + i * 138, b = grande ? 119 : l.length > 2 ? 151 : 130, si = i === elegido % l.length; botonM(n, a, b, w, 28, si); zona(a - 2, b - 2, w + 4, 31, () => { if (listo) f(); }); });
}
function pideReto() {
  const r = reto; paisaje("tarde", 60); velo(.2); colgante(r.n === "---" ? "TE RETAN" : r.n + " TE RETA", 4, 3, "rojo"); const q = PERSONAJES[r.q].id, s = q === "tarrito" ? I.robot : q === "dorado" ? dora("robot") : I[q + "_quieto"]; sombra(62, 44, 0); x.drawImage(s, Math.round(62 - (s.width > 100 ? 72 : s.width / 2)), 140 - s.height);
  material("carton", 114, 42, 200, 100); enTinta = true; letrero("SU MARCA EN SIN FIN", 214, 50, 1, CREMA); letrero(r.p, 214, 61, 4, "#ffd83c"); letrero(r.m + " METROS", 214, 94, 1, VERDE); const y = Reglas.AYUDAS[r.a & 3]; letrero(y ? "LOS DOS PARTEN CON " + { vida: "VIDA EXTRA", iman: "IMAN", doble: "X2" }[y] : "LA MISMA PISTA PARA LOS DOS", 214, 107, 1, "#d0b0d0"); letrero("GRATIS Y FUERA DEL RANKING", 214, 117, 1, "#d0b0d0"); letrero(tactil ? "DERECHA SALTA - IZQ. AGACHA" : "ESPACIO SALTA - ABAJO AGACHA", 214, 128, 1, TURQ); enTinta = false;
  [["AHORA NO", 20, 110, dejaReto], ["ACEPTAR", 140, 170, aceptaReto]].forEach(([n, a, w, f], i) => { const si = i === elegido; botonM(n, a, 146, w, 29, si); zona(a - 2, 142, w + 4, 36, f); });
}
function vaReto() {                                 // en carrera: cuanto falta para alcanzar la marca
  const r = g.reto, u = Math.min(1, g.puntos / r.p), ya = u === 1 && g.puntos > r.p, c = ya ? VERDE : "#ffd83c", a = 172; material(ya ? "verde" : "lata", a, 47, 136, 31); const pone = !ya || g.t - g.paso1 > 180 || g.t % 20 < 13;
  enTinta = !ya; letrero(ya ? "SUPERASTE A " + r.n : "RETO DE " + r.n, a + 68, 52, 1, pone ? c : CREMA); if (ya) letrero("+" + (g.puntos - r.p), a + 68, 61, 1, CREMA); else { letrero("FALTAN " + (r.p - g.puntos), a + 68, 61, 1, CREMA); } caja("#3a2448", a + 6, 70, 124, 2); caja(VERDE, a + 6, 70, Math.round(124 * u), 2); enTinta = false;
}
// instrucciones: siete hojas, con los mismos dibujos del juego
const pon = (n, a, b) => { const s = I[n]; x.drawImage(s, Math.round(a - s.width / 2), Math.round(b - s.height)); };
// PODERES: a la izquierda la lista y a la derecha una pantallita donde Tarrito usa el poder elegido, con las reglas de verdad
const MUESTRA = [["iman", "IMAN", "ATRAE LA BASURA QUE PASA CERCA", 170], ["grito", "GRITO", "ESPANTA A LOS ANIMALES", 130], ["escudo", "ESCUDO", "AGUANTA UN GOLPE POR TI", 130], ["muerto", "MUERTO", "LOS ANIMALES NO TE HACEN NADA", 190], ["tiro", "DISPARO", "ROMPE OBSTACULOS Y DEJA RECICLABLES", 130]];
let poderM = 0, gM = null, pasoM = 0; const lienzoM = document.createElement("canvas"); lienzoM.width = 480; lienzoM.height = 270;
const eligeM = i => { poderM = (i + MUESTRA.length) % MUESTRA.length; gM = null; reloj = 0; pip(440, 520, .05); };
const soloM = () => { gM.prox = gM.proxBasura = gM.proxMejora = 999; };      // que no aparezca nada mas que lo de la muestra
function parteM() {
  const q = MUESTRA[poderM][0]; gM = Reglas.nuevo(5, 0, undefined, 0, false, 0); gM.corre = 0; for (let i = 0; i < 60; i++) { soloM(); Reglas.paso(gM, {}); } gM.mundo = 700; gM.cosas = []; const pone = (t, a) => { Reglas.crear(gM, t, 0).x = a; };
  if (q === "iman") ["platano", "vidrio", "lata", "vidrio", "platano", "dorada", "lata"].forEach((t, i) => { const [p, w, h] = Reglas.BASURA[t], c = t === "platano" ? 0 : t === "lata" ? 1 : 2, a = 150 + i * 26; gM.cosas.push({ tipo: t, carril: c, clase: "basura", p, w, h, x: a, y: Reglas.PISO - h - [0, 27, 60][c], vx: 0, fase: a }); });
  if (q === "grito") pone("perro", 178); if (q === "muerto") { pone("perro", 215); pone("perro", 330); } if (q === "escudo") { gM.escudo = true; pone("neumatico", 200); }
  if (q === "tiro") { gM.tiros = 1; pone("lavadora", 175); } else if (q !== "escudo") gM.casillas[0] = q;
  pasoM = 0; trozos = []; limpiaRotos(); chispas = []; polvo = []; salpica = []; tiroT = 99; mano = null; muriendo = 0; pisaba = true; duele = tiembla = chispa = caida = bajando = sale = 0;
}
function mueveM() {                                // un paso de la muestra; al terminar vuelve a partir
  if (!gM || ++pasoM > MUESTRA[poderM][3]) parteM(); const tiro = MUESTRA[poderM][0] === "tiro", ya = pasoM > 22 && pasoM < 30; soloM();
  grande(true); try {
    Reglas.paso(gM, { usa: !tiro && ya ? 1 : 0, tira: tiro && ya }); efectos(gM); mueveRotos(gM.vel * K); mueveChispas(); for (const t of trozos) { t.x += t.vx; t.y += t.vy; t.vy += .25; } trozos = trozos.filter(t => t.y < H);
    if (gM.eventos.includes("rompe")) { quiebra(gM.roto.tipo, gM.roto.x * K); suelta(gM.roto.x * K, PISO - 20, 9, 0, 4); } if (gM.eventos.includes("escudo")) suelta(RX + 26, PISO - 36, 9, 0, 4);
  } finally { grande(false); }
}
function muestra(a, b, w, h) {                     // la pantallita: un pedazo del juego, con marco de metal. Sin el parpadeo de despues de un golpe, para que Tarrito no desaparezca
  if (!gM) parteM(); const antes = x, tinta_ = enTinta, inv = gM.invul; x = lienzoM.getContext("2d"); x.imageSmoothingEnabled = false; enTinta = false; gM.invul = 0; grande(true);
  try { pintar(gM); } finally { grande(false); x = antes; enTinta = tinta_; gM.invul = inv; }
  caja("#160c1c", a - 3, b - 2, w + 6, h + 4); caja("#160c1c", a - 2, b - 3, w + 4, h + 6); caja("#8a7c84", a - 2, b - 2, w + 4, h + 4); caja("#c8bcc0", a - 2, b - 2, w + 4, 1); caja("#160c1c", a - 1, b - 1, w + 2, h + 2); x.drawImage(lienzoM, 34, 240 - h, w, h, a, b, w, h);
}
function poderes() {
  MUESTRA.forEach(([n, t], i) => { const b = 28 + i * 19, si = i === poderM; material(si ? "morado" : "papel", 11, b, 92, 18); const s = I["micro_" + n]; if (s) x.drawImage(s, 25 - (s.width >> 1), b + 8 - (s.height >> 1)); else cubo(25, b + 8, .3, 0); entinta(() => izq(t, 41, b + 5, 1, CREMA), !si); zona(8, b, 98, 19, () => eligeM(i)); });
  muestra(114, 31, 190, 90); const [q, , d] = MUESTRA[poderM]; material("papel", 11, 126, 297, 25); letrero(d, W / 2, 130, 1, CREMA);
  letrero(q === "tiro" ? "JUNTA 8 BASURAS - " + (tactil ? "BOTON IZQUIERDO" : "TECLA X") : q === "escudo" ? "SE ACTIVA SOLO AL RECOGERLO" : tactil ? "GUARDA 2 - TOCA SU CASILLA" : "GUARDA 2 - TECLAS 1 Y 2", W / 2, 140, 1, VERDE);
}
function instrucciones() {
  paisaje("tarde", 200); velo(.25); rotulo(["COMO SE JUEGA", "RECICLABLES", "AMENAZAS", "PODERES", "LOS VILLANOS", "MISIONES Y FICHAS", "RETOS Y ALBUM"][pagina]); material("carton", 6, 23, 308, 132); enTinta = true;
  if (pagina === 0) {
    for (const p of ["cuerpo", "tapa"]) x.drawImage(I["corre3_" + p], 57, 29); pon("robot_cerrado", 236, 102);
    letrero("SALTAR", 84, 110, 2, CREMA); letrero(tactil ? "TOCA A LA DERECHA" : "ESPACIO", 84, 127, 1, VERDE);
    letrero("AGACHARSE", 236, 110, 2, CREMA); letrero(tactil ? "TOCA A LA IZQUIERDA" : "FLECHA ABAJO", 236, 127, 1, VERDE);
    letrero("JUNTA BASURA SIN GOLPES Y MULTIPLICA LOS PUNTOS", W / 2, 142, 1, CREMA);
  } else if (pagina === 1) {                        // una tarjeta por altura, solo con lo del primer mundo: lo de los otros se descubre jugando
    const b0 = PELIGROS[0].basura; [["EN EL SUELO", 10, b0[0]], ["A MEDIA ALTURA", 25, b0[1]], ["ARRIBA, SALTANDO", 50, b0[2]], ["LATA DORADA", 100, "dorada"]].forEach(([n, p, s], i) => {
      const a = i % 2 ? 162 : 12, b = 27 + (i >> 1) * 53, v = "+" + p; material("papel", a, b, 146, 51); izq(n, a + 6, b + 6, 1, CREMA); letrero(v, a + 142 - (v.length * 12 - 2) / 2, b + 2, 2, VERDE); pon(s, a + 73, b + 48);
    });
    letrero("AGACHADO NO JUNTAS BASURA", W / 2, 135, 1, "#ff8a7a"); letrero(tactil ? "CADA 8 BASURAS HAY UN DISPARO - BOTON IZQUIERDO" : "CADA 8 BASURAS HAY UN DISPARO - TECLA X", W / 2, 145, 1, VERDE);
  } else if (pagina === 2) {                        // una tarjeta por tipo de amenaza y que hacer con ella; tambien solo del primer mundo
    [["NO SE MUEVEN", "SALTA O DISPARA", 12, 27, 97, 69, "lavadora"], ["RUEDAN", "SALTA O DISPARA", 112, 27, 97, 69, "neumatico0"], ["CORREN", "SALTA", 212, 27, 96, 69, "perro"], ["VUELAN", "SALTA, AGACHATE O SIGUE", 12, 98, 146, 54, "paloma"], ["SORPRESAS", "AVISAN: MIRA QUE HACEN", 162, 98, 146, 54, "colchon"]].forEach(([n, que, a, b, w, h, s]) => {
      const m = a + w / 2; material("papel", a, b, w, h); izq(n, a + 6, b + 4, 1, "#ff8a7a"); letrero(que, s === "perro" ? m - 18 : m, b + h - 10, 1, VERDE);
      if (s === "paloma") saca("paloma_mov", 3, m - 40, b - 11); else if (s === "perro") saca("perro_mov", 3, m - 45, b + h - 83); else pon(s, m, b + h - 12 - (h > 60 ? 5 : 3));
    });
  } else if (pagina === 5) {
    [["3 MISIONES", "CADA DIA"], ["1 FICHA", "POR CADA UNA"], ["1 PREMIO", "POR LAS TRES"]].forEach(([t, d], i) => { const a = 14 + i * 102; material("papel", a, 30, 88, 62); const m = a + 44; letrero(t, m, 71, 1, i === 1 ? "#ffd83c" : CREMA); letrero(d, m, 81, 1, LILA);
      if (!i) for (let j = 0; j < 3; j++) { caja("#160c1c", m - 26, 36 + j * 11, 9, 9); caja("#fff4c4", m - 25, 37 + j * 11, 7, 7); if (reloj % 240 > 40 + j * 40) letrero("X", m - 21, 37 + j * 11, 1, VERDE); caja("#b89a78", m - 12, 39 + j * 11, 38, 3); } else if (i === 1) ficha(m, 51, 12); else { material("rojo", m - 17, 43, 34, 22); caja("#ffd83c", m - 3, 43, 6, 20); material("rojo", m - 19, 37, 38, 9); caja("#ffd83c", m - 3, 37, 6, 7); caja("#ffd83c", m - 8, 33, 6, 4); caja("#ffd83c", m + 2, 33, 6, 4); }
      if (i < 2) flecha(a + 91, 56, "der", VERDE); });
    material("papel", 14, 99, 142, 50); material("papel", 164, 99, 142, 50); letrero("RUTA", 85, 103, 2, VERDE); letrero("PARA PRACTICAR", 85, 122, 1, CREMA); letrero("SIN LIMITE", 85, 133, 1, CREMA); letrero("DEL DIA Y SIN FIN", 235, 106, 1, "#ff8a7a"); letrero("3 GRATIS CADA DIA", 235, 121, 1, CREMA); letrero("DESPUES, 1 FICHA C/U", 235, 133, 1, CREMA);
  } else if (pagina === 6) {
    [["RETAR A ALGUIEN", TURQ, "AL PERDER EN SIN FIN MANDA TU MARCA", "CORREN LA MISMA PISTA Y ES GRATIS"], ["LA SEMANA", "#ffd83c", "SIN FIN TIENE TABLA SEMANAL", "CADA LUNES PARTE DE CERO"], ["EL ALBUM", VERDE, "EN MISIONES - VILLANOS, HEROES Y MARCAS", "VILLANOS O MARCAS COMPLETAS: " + REGALO + " FICHAS"]].forEach(([t, c, d, e], i) => { const b = 29 + i * 42; material("papel", 20, b, 280, 39); letrero(t, W / 2, b + 4, 2, c); letrero(d, W / 2, b + 20, 1, CREMA); letrero(e, W / 2, b + 29, 1, LILA); });
  } else if (pagina === 4) {
    pon("lata", 34, 70); pon("platano", 58, 70); flecha(80, 56, "der", VERDE); cubo(112, 61); flecha(134, 56, "der", VERDE); x.save(); x.beginPath(); x.rect(150, 28, 162, 92); x.clip(); x.drawImage(I.camion_raton, 160, 28); saca("vivo_raton", Math.floor(reloj / 5) % 16, 160 + TIRAS.vivo_raton[2], 28 + TIRAS.vivo_raton[3]); x.restore(); tapon(162, 57, 2);
    letrero("CADA 4 BASURAS", 72, 82, 1, CREMA); letrero("SALE UN PAQUETE", 72, 92, 1, CREMA); letrero("CADA PAQUETE TAPA UN CAÑON DEL CAMION", W / 2, 124, 1, CREMA); letrero("TAPA LOS 3 Y EL VILLANO HUYE", W / 2, 136, 1, VERDE);
  } else poderes();
  enTinta = false;
  letrerito(88, 165, "izq"); letrerito(232, 165, "der"); botonM("VOLVER", 106, 155, 108, 20, true);
  for (let i = 0; i < HOJAS; i++) caja(i === pagina ? VERDE : "#c8a0b0", 134 + i * 9, 177, 5, 2);
  zona(56, 150, 50, 30, () => pasaHoja(-1)); zona(214, 150, 50, 30, () => pasaHoja(1)); zona(110, 150, 100, 30, irMenu);
}
const COLOR = ["#ffd83c", "#ff9c4a", "#ff6a60", LILA, "#b48cff", "#7ab0ff", TURQ, VERDE, CREMA, "#c8b8c8"];
function puntajes() {
  paisaje("noche", 200); velo(.3); rotulo(copiado > Date.now() ? "ENLACE COPIADO" : avisoC > Date.now() ? "IMAGEN GUARDADA" : "MEJORES PUNTAJES", 0); material("carton", 4, 20, 312, 130); enTinta = true; const M2 = MUNDIALES.includes(mira), alto = M2 ? 24 : 33, orilla = M2 ? mira === SEMANA ? 38 : 16 : 0, mundo = M2 && global(mira);
  letrero(mira === SINFIN ? (mundo ? "MUNDIAL " : "") + mira : mira === DIA ? (mundo ? "MUNDIAL " : "DEL DIA ") + fecha() : mira === SEMANA ? mira : "RUTA " + mira, W / 2, alto, 2, CREMA); letrerito(75 - orilla, alto + 6, "izq"); letrerito(245 + orilla, alto + 6, "der");
  zona(50, alto - 6, 60, 26, () => accion("izq")); zona(210, alto - 6, 60, 26, () => accion("der"));
  const todos = !!mundo, yo = todos && !mundo.yo?.falta && mundo.yo;
  if (todos) { if (mira === SINFIN) letrero("LOS MEJORES DE SIEMPRE", W / 2, 40, 1, VERDE); if (mira === SEMANA) { letrero("PARTE DE CERO " + quedaSemana(), W / 2, 40, 1, VERDE); if (mundo.ayer) letrero("LA SEMANA PASADA GANO " + mundo.ayer.n + " CON " + mundo.ayer.p, W / 2, yo ? 141 : 137, 1, LILA); } else if (mundo.ayer) letrero("AYER GANO " + mundo.ayer.n + " CON " + mundo.ayer.p, W / 2, 40, 1, VERDE); if (yo) letrero((yo.espera ? "EN REVISION - " : "") + "TU PUESTO " + yo.i + " DE " + mundo.total + " - " + yo.p + " PUNTOS", W / 2, mira === SEMANA && mundo.ayer ? 132 : 137, 1, yo.espera ? "#ffd83c" : CREMA); }
  else if (M2 && (SERVIDOR || Q.has("mundo"))) letrero(buscando ? "BUSCANDO LA TABLA MUNDIAL" : mira === SEMANA ? "LA TABLA DE LA SEMANA NECESITA INTERNET" : "SIN INTERNET - PUNTAJES DE ESTE EQUIPO", W / 2, 40, 1, LILA);
  for (let i = 0; i < LISTA; i++) { const f = (todos ? mundo.hoy : filas(mira))[i], a = i < 5 ? 84 : 238, b = M2 ? 50 + i % 5 * 17 : 58 + i % 5 * 18; if ((todos ? yo && i === yo.i - 1 : i === nuevoPuesto) && !parpadea()) continue;
    if (mira === SINFIN || mira === SEMANA) { const u = String(f ? f.p : "").length > 5; if (todos) letrero(String(i + 1).padStart(2, " ") + " " + (f ? f.n + " " + String(f.p).padStart(5, "0") : "--- -----"), a, b + (u ? 3 : 0), u ? 1 : 2, f ? COLOR[i] : "#6a5478"); else { letrero(String(i + 1).padStart(2, " ") + " " + (f ? f.n : "---"), a - 30, b, 2, f ? COLOR[i] : "#6a5478"); letrero(f ? String(f.p).padStart(5, "0") : "-----", a + 36, b - 1, 1, f ? CREMA : "#6a5478"); if (f && f.m) letrero(f.m + " M", a + 36, b + 8, 1, VERDE); } }
    else letrero(String(i + 1).padStart(2, " ") + " " + (f ? f.n + " " + String(f.p).padStart(5, "0") : "--- -----"), a, b, 2, f ? COLOR[i] : "#6a5478"); }
  enTinta = false; fila(botones(), 151, 116);
}
function iniciales() {
  paisaje("noche", 200); velo(.3); const i = global()?.yo ? global().yo.i - 1 : puesto(rutaHoy(), g.puntos);
  const t_ = rechazo ? "ELIGE OTRAS LETRAS" : i ? "PUESTO " + (i + 1) : "NUEVO RECORD"; colgante(t_, 2, t_.length > 15 ? 2 : 3); material("carton", 56, 37, 208, 104); enTinta = true; letrero(g.puntos + " PUNTOS", W / 2, 42, 2, CREMA);
  letras.forEach((c, k) => {
    const a = 100 + k * 60, si = k === cursor; if (si) { letrerito(a, 68, "arriba"); letrerito(a, 129, "abajo"); }
    if (!si || parpadea()) letrero(c, a, 78, 5, si ? CREMA : LILA); caja(si ? T_MORADA : "#94623a", a - 14, 115, 28, 2);
    zona(a - 28, 54, 56, 28, () => { cursor = k; letra(-1); }); zona(a - 28, 82, 56, 24, () => { cursor = k; }); zona(a - 28, 106, 56, 32, () => { cursor = k; letra(1); });
  });
  enTinta = false; botonM("OK", 105, 145, 110, 29, true); zona(110, 140, 100, 34, () => { cursor = 2; confirma(); });
}
function final() {
  paisaje("noche", 0, undefined, g.lugar); recicladora(META()); sombra(RX, 44, 0); quieto(); velo(.4);
  velo(.1); resumen(g.dia ? "RUTA COMPLETA" : g.vuelta === LUGARES.length - 1 ? "CIUDAD LIMPIA" : ["BASURAL LIMPIO", "BARRIO LIMPIO", "PLAYA LIMPIA"][g.lugar || 0], TURQ);
}
// entre un mundo y otro: que viene, quien manda ahi y si se quiere seguir
function otroLugar() {
  const l = LUGARES[g.lugar], n = LUGARES[(g.lugar + 1) % LUGARES.length], listo = reloj > 30, s = I["villano_" + n.dueno + 1], e = Math.min(1, 80 / s.height); paisaje("dia", 120 + reloj * .5, undefined, (g.lugar + 1) % LUGARES.length); velo(.2);
  colgante(l.nombre + (g.lugar === 2 ? " LIMPIA" : " LIMPIO"), 4, l.nombre.length < 9 ? 3 : 2);
  material("carton", 14, 50, 292, 74); material("papel", 21, 56, 84, 62); for (const [a, b] of [[17, 53], [89, 53]]) material("cinta", a, b, 20, 7);      // el dueño que viene, en una foto pegada
  x.drawImage(s, Math.round(63 - s.width * e / 2), Math.round(115 - s.height * e), Math.round(s.width * e), Math.round(s.height * e));
  tinta("SIGUE", 204, 58, 1); tinta(n.nombre, 204, 69, 2, T_MORADA); tinta("AHI MANDA " + VILLANOS[n.dueno].nombre, 204, 90, 1, T_ROJA); tinta("CONSERVAS PUNTOS Y PODERES", 204, 102, 1, T_VERDE); if (g.vidas < 3) tinta("Y GANAS +1 VIDA", 204, 111, 1, T_VERDE);
  aviso_("LLEVAS " + g.puntos + " PUNTOS - DESEAS CONTINUAR?", 126);
  [["SEGUIR", 20, 150, otroMundo], ["TERMINAR", 180, 120, cierraRuta]].forEach(([t, a, w, f], i) => { botonM(t, a, 141, w, 30, i === elegido); zona(a - 2, 136, w + 4, 38, () => { if (listo) f(); }); });
}
function carteles() {
  if (g.fin) { if (modo !== "juega") velo(); const c = ALTO ? 171 : W / 2 - CORRE / 2; letrero("FIN", c, 60, 10, "#ff5a5a"); letrero(g.puntos, c, 150, 6, "#fff4c4"); if (modo === "juega") letrero(mejor(), W / 2, 208, 2, "#de76ec"); return; }
  if (g.nivel < 0) return;
  const n = NIVELES[g.nivel], otro = NIVELES[g.nivel + 1] || queda(g) && { nombre: "CONTINUAR" }, lugar = LUGARES[g.lugar], sale = modo === "demo" && !TV && parpadea();
  if (TV) { const c = ALTO ? 162 : 219; if (g.t < 130) letrero(n.nombre, c, ALTO ? 90 : 63, 4, "#fff4c4"); return; }
  globoReci(g);
  if (g.etapa === "entrega") return;                // mientras recicla, la cuenta la lleva ella
  if (g.etapa !== "corre") {                       // en la meta los textos van sobre la tierra, sin tapar la maquina
    letrero("NIVEL " + numNivel(g) + " COMPLETO", 240, 238, 2, "#3fd9b8");
    const extra = g.listo && otro && g.vidas < 3 ? " +1 VIDA" : "", va = g.listo && modo === "juega" ? "  START - " + (otro ? otro.nombre : "FINAL") : "";
    letrero(g.entregadas + (g.entregadas === 1 ? " PIEZA" : " PIEZAS") + extra + (parpadea() ? va : va.replace(/./g, " ")), 240, 257, 1, "#fff4c4"); return;
  }
  if (vuelve) { letrero(Math.ceil(vuelve / 30), W / 2, 80, 10, "#fff4c4"); return; }
  if (g.pide) {                                    // practica: el juego espera la jugada correcta
    const alto = g.pide === "salto";
    if (tactil) { x.globalAlpha = .16 + .1 * Math.sin(reloj / 8); caja("#96ff8c", alto ? W / 2 : 0, 0, W / 2, H); x.globalAlpha = 1; }
    letrero(alto ? "SALTA" : "AGACHATE", W / 2 + 20, 62, 5, "#96ff8c"); letrero(tactil ? (alto ? "TOCA A LA DERECHA" : "MANTEN APRETADO A LA IZQUIERDA") : alto ? "APRIETA ESPACIO" : "MANTEN APRETADA LA FLECHA ABAJO", W / 2 + (tactil && alto ? 110 : 20), 106, 2, "#fff4c4"); return;
  }
  if (g.casillas.some(t => t) && modo === "juega" && g.t >= 130 && !(g.jefe && g.jefe.t < 110) && !lee("tarrito_poderes", false)) cinta([tactil ? "TOCA LA CASILLA PARA USARLO" : "USA EL PODER CON 1 O 2"], 54, "#ffd83c");
  else if (g.jefe && g.jefe.tapados && !g.jefe.fase && !g.jefe.sale && modo === "juega" && !lee("tarrito_cubos", false)) cinta(["SALTA Y JUNTA 4 BASURAS", "SALE UN PAQUETE", "TAPA LOS 3 CAÑONES"], 48, "#ffd83c");
  if (g.guia >= 0 && g.t >= 130) letrero("PRACTICA", W / 2, 110, 2, "#96ff8c");
  if (g.jefe && !g.jefe.fuera && (g.jefe.fase === "entra" || g.jefe.fase === "habla" || g.jefe.sale)) {
    if (g.jefe.gana) { if (g.jefe.fin < HUIDA.sube + 20) letrero("VENCIDO!", W / 2 - 40, 62, 5, "#96ff8c"); else if (g.jefe.fin > HUIDA.vuela + 14) letrero("+" + g.premio.puntos + (g.premio.vida ? " Y +1 VIDA" : " PUNTOS"), W / 2 - 40, 70, 3, "#ffd83c"); }
    else { const d = esDueno(g); letrero(VILLANOS[g.villano].nombre, W / 2, d ? 39 : 50, 3, "#ffd83c", "#7a1420"); if (d) letrero("DUEÑO " + lugar.de, W / 2, 63, 2, "#ff8a7a", "#5a1420"); }
  }
  if (g.jefe && g.jefe.tiro && g.jefe.tiro.especial && g.t % 14 < 9) letrero("CUIDADO!", W / 2 - 20, 66, 4, "#ff5a5a", "#5a1420");
  if (g.sinfin && g.llego && g.t - g.llego < 120) letrero(lugar.nombre, W / 2 + 20, 64, 4, "#fff4c4");
  if (g.sinfin && g.t < 130) { letrero(SINFIN, W / 2 + 20, 64, 5, "#fff4c4"); letrero("AGUANTA LO QUE PUEDAS", W / 2 + 20, 108, 2, "#96ff8c"); }
  else if (g.t < 130) { letrero("NIVEL " + numNivel(g), W / 2 + 20, 64, 5, "#fff4c4"); letrero(lugar.nombre + " - " + n.nombre + " - " + g.ruta / Reglas.METRO + " M", W / 2 + 20, 108, 2, "#96ff8c"); if (g.dia) letrero("RUTA DEL DIA " + fecha(g.dia), W / 2 + 20, 130, 1, "#ffd83c"); }
  if (sale) letrero("START", W / 2, 246, 2, "#fff4c4");
}
let hoja;                                          // detras de la pausa y del fin va la escena del juego, reducida
const escena = () => {
  hoja ??= Object.assign(document.createElement("canvas"), { width: 480, height: 270 }); grande(true); x = hoja.getContext("2d");
  try { pintar(g); } finally { x = pincel; grande(false); } x.imageSmoothingEnabled = true; x.drawImage(hoja, 0, 0, W, H);
};
// codigos: como en las consolas sin memoria; se escribe con el teclado o tocando las letras
function codigos() {
  paisaje("noche", 200); velo(.3); rotulo("CODIGOS", 0); material("carton", 4, 21, 312, 120); enTinta = true;
  for (let i = 0; i < 6; i++) { const a = 85 + i * 30, c = clave[i]; if (c) letrero(c, a, 28, 3, aviso === "malo" ? "#ff5a5a" : aviso ? VERDE : CREMA); caja(i === clave.length ? (parpadea() ? T_MORADA : "#dc9c58") : "#94623a", a - 10, 52, 20, 2); }
  if (aviso === "malo") letrero("CODIGO INCORRECTO", W / 2, 60, 1, "#ff8a7a"); else if (aviso) letrero("DESBLOQUEASTE A " + aviso.nombre + (aviso.listo ? "" : " - LLEGA PRONTO"), W / 2, 60, 1, VERDE);
  else letrero("DICEN QUE HAY QUE TERMINAR UNA RUTA SIN UN GOLPE", W / 2, 60, 1, "#b894b8");
  [...SIGNOS].forEach((c, i) => { const a = 16 + i % 13 * 24, b = 72 + Math.floor(i / 13) * 22; material("lata", a - 10, b, 21, 20); tinta(c, a + 1, b + 2, 2); zona(a - 12, b - 1, 24, 22, () => escribe(c)); });
  enTinta = false; botonM("BORRAR", 38, 144, 110, 29, false); zona(34, 141, 118, 36, () => { clave = clave.slice(0, -1); aviso = null; });
  botonM("VOLVER", 172, 144, 110, 29, true); zona(168, 141, 118, 36, irMenu);
}
function secreto() {
  paisaje("noche", 0); velo(.35); colgante("RUTA PERFECTA", 2, 3); material("carton", 20, 38, 280, 96); enTinta = true; letrero("TERMINASTE SIN UN SOLO GOLPE", W / 2, 45, 1, CREMA);
  material("papel", 70, 56, 180, 42); [...codigo(premio)].forEach((c, i) => letrero(c, 90 + i * 28, 63, 4, VERDE));
  letrero("DESBLOQUEASTE A " + premio.nombre, W / 2, 106, 1, LILA); letrero(premio.listo ? "ANOTA EL CODIGO - SIRVE EN CUALQUIER EQUIPO" : "ANOTA EL CODIGO - EL PERSONAJE LLEGA PRONTO", W / 2, 120, 1, CREMA);
  enTinta = false; botonM("SEGUIR", 90, 139, 140, 31, true); const listo = reloj > 40; zona(90, 132, 140, 40, () => { if (listo) trasMundo(); });
}
// ---------- misiones: 3 por dia, iguales para todos. Cada una da 1 ficha; las 3 abren la casilla de la semana. Sirven los tres modos
// [que se cuenta, cuanto, texto, dibujo]; las que empiezan con ! valen el maximo alcanzado y no la suma
const MISIONES = [
  [["lata", 10, "JUNTA 10 LATAS", "lata"], ["platano", 15, "JUNTA 15 PLATANOS", "platano"], ["alta", 30, "JUNTA 30 BASURAS EN EL AIRE", "vidrio"], ["pieza", 80, "JUNTA 80 BASURAS", "platano"], ["metro", 600, "CORRE 600 METROS", "robot"], ["poder", 4, "USA 4 PODERES", "iman"]],
  [["villano", 2, "VENCE A 2 VILLANOS", "villano_raton1"], ["dorada", 17, "JUNTA 17 LATAS DORADAS", "dorada"], ["nivel", 2, "COMPLETA 2 NIVELES", "robot"], ["!racha", 3, "LLEGA AL MULTIPLICADOR X3", "lata"], ["pieza", 160, "JUNTA 160 BASURAS", "pescado"], ["metro", 1200, "CORRE 1200 METROS", "robot"], ["tapa", 7, "TAPA 7 CAÑONES", "villano_mosca1"]],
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
  if (g.guia >= 0) return; if (!PRUEBA) anotaA(e); const v = g.vistoM ??= { bolsa: Object.fromEntries(Object.keys(g.bolsa).map(k => [k, 0])), m: 0 };
  if (e === "traga" || e === "racha") { for (const k in g.bolsa) { const d = g.bolsa[k] - v.bolsa[k]; if (d) { v.bolsa[k] = g.bolsa[k]; suma(k, d); if (PELIGROS.some(p => p.basura[2] === k)) suma("alta", d); suma("pieza", d); partida.basura += d; } } partida.racha = Math.max(partida.racha, g.racha); suma("!racha", Reglas.multiplica(g)); suma("!puntos", g.puntos); }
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
  if (s) { medalla(m - 36, 213, "#ffd83c"); letrero("SIN GOLPES", m + 9, 210, 1, "#ffd83c"); } else (v ? ["FALTA", "SIN GOLPES"] : [v + d ? "SIN VENCER" : "BLOQUEADO"]).forEach((t, j) => letrero(t, m, 207 + j * 10, 1, "#a88ab0"));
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
  if (s) { medalla(CA + 38, 244, "#ffd83c"); letrero("VENCIDO SIN GOLPES", 252, 241, 1, "#ffd83c"); } else letrero(ab ? "FALTA VENCERLO SIN GOLPES" : v + d ? "SIN VENCER" : "BLOQUEADO", 240, 241, 1, "#b894b8");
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
  letrerito(136, 136, "izq"); letrerito(344, 136, "der"); aviso_("TOCA LA CARTA", 242, TINTA, 68); aviso_("PARA DARLA VUELTA", 255, TINTA, 68); botonM("VOLVER", 354, 241, 118, 26, true);
  zona(CA, CB, CW, CH, giraCarta); zona(0, 60, CA - 4, 176, () => pasaCarta(-1)); zona(CA + CW + 4, 60, 142, 176, () => pasaCarta(1)); zona(350, 238, 130, 32, cierraCarta);
}
let papelA = null; function estira(pinta, a, b, w, h) {      // dibuja la carta aparte y la pone mas angosta o mas chica
  const v = x; papelA ||= Object.assign(document.createElement("canvas"), { width: 480, height: 270 }); x = papelA.getContext("2d"); x.clearRect(0, 0, 480, 270); try { pinta(); } finally { x = v; } x.drawImage(papelA, CA, CB, CW, CH, Math.round(a), b, w, h);
}
function album() {                                  // a 480x270 para que los dibujos vayan en su tamaño real
  paisaje("noche", 300); velo(.35); if (carta) return cartaGrande(); hojaCartas(true);
}
function hojaCartas(zonas_) {
  const z = A(), toca = (...q) => { if (zonas_) zona(...q); }; colgante("ALBUM DEL BASURAL", 1, 3); if (hojaA < 2) material("carton", 6, 65, 468, 174);
  ["VILLANOS", "HEROES", "MARCAS"].forEach((q, i) => { const a = 18 + i * 150, si = i === hojaA; material(si ? "morado" : "lata", a, 38, 144, 26); if (si && !filaA && !tactil) caja("#ffd83c", a + 8, 58, 104, 2); entinta(() => { letrero(q, a + 61, 42, 2, CREMA); letrero(cuentaA(i) + "/" + [4, 3, 8][i], a + 125, 46, 1, si ? "#ffd83c" : CREMA); }, !si); toca(a - 3, 32, 150, 36, () => { filaA = 1; abreHoja(i); }); });
  if (hojaA < 2) for (let i = 0; i < enHoja(); i++) { const [a, w] = sitioA(i); if (!tactil && filaA === 1 && colA === i && !carta) caja("#fff6b0", a - 2, 72, w + 4, 160), caja("#fff6b0", a + 2, 68, w - 4, 168); chicaA(i, a, w); toca(a - 2, 69, w + 4, 166, () => abreCarta(i)); }
  else METAS.forEach(([t, s, k, n], i) => {
    const a = 18 + i % 2 * 225, b = 70 + (i >> 1) * 42, h = z.m[k], ok = h >= n, va = ok ? "" : k === "perfecto" || !h ? "" : k === "nivel" ? " - LLEGASTE AL " + Math.min(3, h + 1) : " - VAS EN " + (k === "multi" ? "X" : "") + h; material(ok ? "amarillo" : "carton", a, b, 219, 38); enTinta = true;
    medalla(a + 20, b + 19, ok ? "#ffd83c" : "#94623a"); letrero(t, a + 124, b + 7, 2, ok ? CREMA : "#a88ab0"); letrero(s + va, a + 124, b + 25, 1, ok ? CREMA : "#a88ab0"); enTinta = false;
  });
  if (regaloA && reloj < 300) { material("amarillo", 122, 239, 236, 28); ficha(150, 251, 9); tinta("HOJA COMPLETA +" + regaloA + " FICHAS", 252, 248, 1); toca(122, 236, 236, 34, irMisiones); return; }
  if (hojaA < 2) { aviso_("TOCA UNA CARTA", 242, TINTA, 88); aviso_("PARA VERLA EN GRANDE", 255, TINTA, 88); }
  botonM("VOLVER", 170, 241, 140, 27, filaA === 2 || tactil || hojaA === 2 && filaA !== 0); toca(160, 236, 160, 34, irMisiones);
}
// ---------- intentos: 3 gratis al dia en Del dia y 3 en Sin fin; despues, 1 ficha cada uno. Ruta es para practicar y no tiene limite
const GRATIS = 3, quedan = (t = tipo) => Math.max(0, GRATIS - (M().usados[t] || 0)); let llevo = "";
const izq = (t, a, b, e, c) => letrero(t, a + (String(t).length * 6 - 1) * e / 2, b, e, c);      // texto que parte en a
function irIntentos() { modo = "intentos"; filaSel = 2; botonSel = 1; reloj = 0; if (llevo && !M().premios[llevo]) llevo = ""; }
function irMisiones() { modo = "misiones"; M(); elegido = Math.max(0, [0, 1, 2].findIndex(i => !mis.c[i] && lista(i))); if (!porCobrar()) elegido = 4; reloj = 0; ganaste = null; pip(440, 880, .1); }
function otroPremio(d) { const l = ["", "vida", "iman", "doble"].filter(k => !k || M().premios[k] > 0); if (l.length < 2) return pip(200, 120, .12); llevo = gira(l, l.includes(llevo) ? llevo : "", d); pip(520, 780, .08); }
function parte() {
  const m = M(), libre = quedan() > 0; if (!libre && !m.fichas) return irMisiones();
  if (libre) m.usados[tipo] = (m.usados[tipo] || 0) + 1; else m.fichas--; const ayuda = tipo === SINFIN && m.premios[llevo] > 0 ? llevo : ""; if (ayuda) m.premios[ayuda]--; llevo = ""; guardaM(); pip(660, 1320, .15); empezar("juega", 0, undefined, tipo, ayuda);
}
// ---------- dibujos de las misiones
function ficha(a, b, r = 7) {
  const disco = (q, c) => { for (let y = -q; y <= q; y++) { const w = Math.round(Math.sqrt(q * q + q - y * y)); caja(c, a - w, b + y, 2 * w + 1, 1); } }; disco(r, "#160c1c"); disco(r - 1, "#c47a10"); disco(r - 2, "#ffd83c");
  const e = Math.max(1, Math.floor(r / 6)); caja("#c47a10", a - 2 * e, b - 3 * e, 5 * e, e); caja("#c47a10", a - 3 * e, b - 2 * e, 7 * e, e); caja("#c47a10", a - 2 * e, b, 5 * e, 3 * e); caja("#fff6b0", a - r + 4, b - 2, 1, 4);
}
function corazon(a, b) { const f = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"], p = (c, d, l) => f.forEach((s, j) => [...s].forEach((q, i) => { if (+q) caja(c, a + i * 2 - 7 - d, b + j * 2 - 6 - d, l, l); })); p("#160c1c", 1, 4); p("#ff5a5a", 0, 2); caja("#fff", a - 4, b - 3, 2, 2); }
function insignia(q, a, b) { const s = I["mini_" + q]; if (s) x.drawImage(s, Math.round(a - s.width / 2), Math.round(b - s.height / 2)); if (q === "ficha") ficha(a, b, 8); if (q === "reint") { x.drawImage(cara(), Math.round(a - 14), Math.round(b - 12)); caja("#160c1c", a + 4, b, 8, 13); flecha(a + 5, b + 1, "der", VERDE); } if (q === "vida") corazon(a, b); }
function saldo() { const t = "X" + M().fichas; material("lata", 264 - (t.length > 2 ? 10 : 0), 1, 54 + (t.length > 2 ? 10 : 0), 20); ficha(276 - (t.length > 2 ? 10 : 0), 11, 7); enTinta = true; izq(t, 287 - (t.length > 2 ? 10 : 0), 3, 2, "#ffd83c"); enTinta = false; }
function misiones() {
  const m = M(), mira = m.hecho ? m.camino - 1 : m.camino; paisaje("tarde", 200); velo(.25); rotulo("MISIONES"); saldo();
  deHoy().forEach(([k, d, t, dib], i) => {
    const b = 23 + i * 26, n = Math.min(d, m.n[k] || 0), ok = n >= d, ya = m.c[i], si = elegido === i, s = I[dib], e = Math.min(19 / s.height, 26 / s.width); material(si ? "morado" : ok ? "verde" : "lata", 8, b, 304, 25); enTinta = !si && !ok;
    x.drawImage(s, Math.round(28 - s.width * e / 2), Math.round(b + 12.5 - s.height * e / 2), Math.round(s.width * e), Math.round(s.height * e)); izq(t, 46, b + 4, 1, CREMA); caja("#160c1c", 46, b + 14, 134, 6); caja(ok ? VERDE : "#ffd83c", 47, b + 15, Math.round(132 * n / d), 4); izq(n + "/" + d, 184, b + 13, 1, CREMA);
    if (ya) letrero("LISTA", 279, b + 9, 1, VERDE); else if (ok) { material("amarillo", 250, b + 3, 56, 17); tinta("COBRAR", 278, b + 7, 1); } else { ficha(270, b + 12, 7); izq("+1", 281, b + 6, 2, "#ffd83c"); }
    enTinta = false; zona(10, b - .5, 300, 26, () => { elegido = i; cobra(i); });
  });
  material("carton", 4, 102, 312, 54); enTinta = true; if (ganaste && ganaste.t-- > 0) letrero("GANASTE " + ganaste.p, W / 2, 106, 1, "#ff8a7a"); else letrero(m.hecho ? (m.camino > 6 ? "SEMANA COMPLETA - MAÑANA PARTE OTRA" : "LISTO POR HOY - MAÑANA HAY 3 NUEVAS") : "LAS 3 DE HOY ABREN LA CASILLA DE LA SEMANA", W / 2, 106, 1, LILA);
  caja("#8d4a22", 30, 128, 260, 2); caja("#17694a", 30, 128, Math.round(43.3 * Math.min(6, m.camino)), 2);
  CAMINO.forEach(([q, n], i) => {
    const a = Math.round(30 + i * 43.3), h = i < m.camino, y = i === mira, r = i === 6 ? 15 : 14, brilla = ganaste && ganaste.t > 0 && y && Math.floor(ganaste.t / 8) % 2; material(brilla ? "amarillo" : h ? "verde" : y ? "morado" : "papel", a - r, (i === 6 ? 129 : 130) - r, 2 * r, 2 * r); enTinta = false;
    x.globalAlpha = h && !y ? .45 : 1; if (i === 6) { ficha(a - 6, 131, 7); ficha(a + 6, 131, 7); } insignia(q, a, i === 6 ? 124 : q === "ficha" ? 127 : 129); if (n) letrero("+" + n, a + (i === 6 ? 0 : 5), i === 6 ? 136 : 132, 1, CREMA); x.globalAlpha = 1; if (h && !y) letrero("OK", a, 126, 1, VERDE); enTinta = true;
    letrero(y ? "HOY" : i + 1, a, i === 6 ? 147 : 145, 1, y ? "#ffd83c" : h ? VERDE : "#8a6e94");
  });
  enTinta = false; [["ALBUM", irAlbum], ["VOLVER", irMenu]].forEach(([t, f], i) => { const a = 40 + i * 125; botonM(t, a, 157, 115, 21, elegido === 3 + i); zona(a - 3, 155, 121, 25, f); });
}
function intentos() {
  const m = M(), n = quedan(), sf = tipo === SINFIN; paisaje("tarde", 200); velo(.25); rotulo("ELIGE TU JUEGO"); pestañas(); saldo();
  material("carton", 12, 60, 144, 88); material(sf && filaSel === 1 ? "papel" : "carton", 164, 60, 144, 88); enTinta = true; letrero("INTENTOS DE HOY", 84, 67, 1, CREMA); const s = I.robot; for (let i = 0; i < GRATIS; i++) { x.globalAlpha = i < n ? 1 : .22; x.drawImage(s, 34 + i * 36, 79, Math.round(s.width * .52), Math.round(s.height * .52)); x.globalAlpha = 1; }
  letrero(n ? n === 1 ? "TE QUEDA 1 GRATIS" : "TE QUEDAN " + n + " GRATIS" : "YA USASTE LOS " + GRATIS + " GRATIS", 84, 121, 1, n ? VERDE : "#ff8a7a"); letrero(n ? "DESPUES, 1 FICHA" : m.fichas ? "ESTE CUESTA 1 FICHA" : "GANALAS EN MISIONES", 84, 133, 1, "#ffd83c");
  if (!sf) { letrero("SIN AYUDAS", 236, 67, 1, CREMA); letrero("TODOS CORREN IGUAL", 236, 86, 1, "#b894b8"); letrero("EN LA TABLA MUNDIAL", 236, 97, 1, "#b894b8"); letrero("LOS PREMIOS SE USAN", 236, 116, 1, VERDE); letrero("EN SIN FIN", 236, 127, 1, VERDE); }
  else {
    const hay = ["vida", "iman", "doble"].filter(k => m.premios[k] > 0); letrero("PARTIR CON UN PREMIO", 236, 67, 1, CREMA); if (hay.length) { letrerito(179, 94, "izq"); letrerito(293, 94, "der"); }
    if (llevo) { insignia(llevo, 236, 93); letrero(PREMIOS[llevo], 236, 108, 1, VERDE); letrero("TIENES " + m.premios[llevo], 236, 119, 1, "#b894b8"); } else { letrero(hay.length ? "NINGUNO" : "NO TIENES", 236, 88, 2, "#b894b8"); letrero(hay.length ? "TOCA LAS FLECHAS" : "SE GANAN EN MISIONES", 236, 112, 1, "#b894b8"); }
    letrero("REINTENTOS " + m.premios.reint, 236, 134, 1, m.premios.reint ? VERDE : "#8a6e94"); zona(164, 61, 72, 86, () => { filaSel = 1; otroPremio(-1); }); zona(236, 61, 72, 86, () => { filaSel = 1; otroPremio(1); });
  }
  enTinta = false; [["VOLVER", irSeleccion], [n || m.fichas ? "JUGAR" : "MISIONES", parte]].forEach(([t, f], i) => { const a = 12 + i * 150, si = filaSel === 2 && botonSel === i, paga = i && !n && m.fichas; botonM(t, a, 150, 146, 28, si, 2, "lata", paga ? 10 : 0); if (paga) ficha(a + 26, 162, 7); zona(a, 149, 146, 31, f); });
}
function continuar() {
  const m = M(), r = g.reto || m.premios.reint > 0, listo = reloj > 30; escena(); velo(.4); colgante("CONTINUAR?", 3, 3, "rojo"); material("carton", 124, 42, 72, 62); tinta(Math.max(0, 9 - Math.floor(reloj / 60)), W / 2, 50, 7); aviso_("SIGUES DONDE CAISTE, CON 1 VIDA", 108, T_VERDE);
  [[g.reto ? "SEGUIR" : r ? "USAR REINTENTO" : "USAR 1 FICHA", sigueYa], ["TERMINAR", aFin]].forEach(([t, f], i) => { const a = i ? 186 : 34, w = i ? 100 : 144, si = elegido === i; botonM(t, a, 126, w, 29, si, 1, "lata", i ? 0 : 12); if (!i && !r) ficha(a + 24, 140, 7); else if (!i) insignia("reint", a + 20, 140); zona(a - 4, 122, w + 8, 36, () => { if (listo) f(); }); });
  aviso_(g.reto ? "GRATIS - " + g.reto.n + " TAMBIEN SIGUIO UNA VEZ" : r ? "TIENES " + m.premios.reint + (m.premios.reint > 1 ? " REINTENTOS" : " REINTENTO") : "TIENES " + m.fichas + (m.fichas > 1 ? " FICHAS" : " FICHA"), 161);
}
const VISTAS = { reto: pideReto, album, misiones, intentos, continuar, seleccion, codigos, premio: secreto, pausa: enPausa, fin: perdiste, menu, instrucciones, opciones, tabla: puntajes, iniciales, final, mundo: otroLugar };
const pantalla = () => { medida(); zonas = []; enTinta = false; if (VISTAS[modo]) VISTAS[modo](); else {
  const m = tiembla && conSacude ? Math.ceil(tiembla / 5) : 0;
  x.save(); x.translate(CORRE + (m ? (tiembla % 4 < 2 ? m : -m) : 0), (ALTO ? -8 : 0) + (m && tiembla % 3 ? 1 : 0)); pintar(g); if (avisoM > 0 && modo === "juega") { avisoM--; const a = 14 + 9 * Math.min(0, avisoM - 14, 136 - avisoM); material("verde", a, 52, 116, 21); letrero("MISION COMPLETA", a + 58, 58, 1, CREMA); } x.restore(); if (tiembla > 13) { x.globalAlpha = .35; caja("#ff3a3a", 0, 0, W, H); x.globalAlpha = 1; }
  if (g.reto && modo === "juega" && !g.fin) vaReto(); x.save(); x.translate(CORRE, ALTO ? -8 : 0); carteles(); x.restore(); } };
let ultimo = 0, resto = 0;
function cuadro(t) { requestAnimationFrame(cuadro); resto = Math.min(100, resto + t - ultimo); ultimo = t; while (resto >= 1000 / 60) { avanzar(); resto -= 1000 / 60; } pantalla(); musica(); }      // el cuadro siguiente se pide al empezar: asi un error suelto no deja la pantalla pegada

// cada dibujo se reintenta hasta 5 veces: con mala señal no se cae el juego entero
let cargados = 0; const avance = () => { cargados++; caja("#0b070f", 0, 0, W, H); letrero("CARGANDO", W / 2, 76, 2, CREMA); caja("#3a1c4c", 100, 100, 120, 6); caja(TURQ, 100, 100, Math.round(120 * cargados / NOMBRES.length), 6); };
Promise.all(NOMBRES.map(n => new Promise((ok, mal) => { const i = I[n] = new Image(); let v = 0; i.onload = () => { avance(); ok(); }; i.onerror = () => ++v < 5 ? setTimeout(() => { i.src = "img/" + n + ".png?r=" + v; }, 300 * v) : mal(n); i.src = "img/" + n + ".png"; }))).then(() => {
  TV ? empezar("demo") : irMenu(); if (!TV && Q.has("reto")) { const r = leeReto(Q.get("reto")); if (r && r.v === PISTA) irReto(r); else { quitaReto(); retoViejo = true; } }
  if (FOTO) {                    // ?foto=semilla&quiero=condicion : cuadro fijo para revisar
    const NV = +(Q.get("nivel") ?? -1); modo = "demo"; reloj = 1;
    if (VISTAS[Q.get("quiero")]) {
      g = Q.get("quiero") === "fin" ? Object.assign(Reglas.nuevo(1, 0), { puntos: 5670 }) : { puntos: 5670, lugar: +(Q.get("lugar") || 0), vuelta: +(Q.get("lugar") || 0), nivel: 2, vidas: 2 }; modo = Q.get("quiero"); enRed = false; tras = Q.has("yo"); if (tras) guarda("tarrito_letras", "KAR"); if (Q.has("propia")) largo = [250, 400, 700]; elegido = +(Q.get("sel") || 0); pagina = elegido % 4; cursor = 1; letras = [..."KAR"]; clave = Q.get("clave") || ""; premio = PERSONAJES[+(Q.get("sel") || 1)]; if (Q.has("pj")) { abiertos = ["dorado"]; personaje = Q.get("pj"); } nuevoPuesto = 3;
      tabla = { NORMAL: [["BOR", 8450], ["KAR", 7925], ["MAP", 6610], ["TLA", 5400], ["BOR", 4120], ["KAR", 3055], ["LAT", 1870]].map(([n, p]) => ({ n, p })) }; if (Q.has("mundo")) { const q = Q.get("mundo"); mira = DIA; nuevoPuesto = -1; g.dia = hoy(); g.puntos = q === "3" ? 27450 : 19320; tabla[DIA] = [["KAR", 19320], ["BOR", 16205]].map(([n, p]) => ({ n, p, d: hoy() }));
        if (q !== "no") mundos[DIA] = { dia: hoy(), hoy: [["LUZ", 34120], ["MAX", 31875], ["KAR", 27450], ["TOM", 26990], ["SOL", 25300], ["BOR", 24115], ["ANA", 23870], ["PIA", 22040], ["LEO", 21765], ["GAB", 20910]].map(([n, p]) => ({ n, p })), total: 230, yo: { i: q === "3" ? 3 : 14, p: g.puntos }, ayer: { n: "SOL", p: 35205 } }; }
      pantalla(); return;
    }
    const RR = Reglas.RX, hay = (g, t, k, d) => g.vidas === 3 && g.cosas.some(c => c.tipo === t && c.carril === k && Math.abs(c.x + c.w / 2 - RR) < d);
    const c = { perro0: g => g.y > 36 && hay(g, "perro", 0, 8), gato0: g => g.y > 36 && hay(g, "gato", 0, 8), paloma0: g => g.y > 36 && hay(g, "paloma", 0, 8), paloma1: g => g.agachado && hay(g, "paloma", 1, 6), paloma2: g => g.suelo && hay(g, "paloma", 2, 6),
      aviso: g => g.cosas.some(c => c.sorp === +(Q.get("t") || 3) && c.jug === +(Q.get("k") || 0)), traga: g => g.traga === 10 && g.suelo, mejora: g => g.cosas.some(c => c.tipo === Q.get("cual") && c.x < 130), dorada: g => g.cosas.some(c => c.tipo === "dorada" && c.x < 150) && g.cosas.some(c => c.tipo === "pescado"), rueda: g => g.y > 36 && g.cosas.some(c => c.tipo === "neumatico" && Math.abs(c.x + 10 - RR) < 8), muerto: g => g.poder === "muerto" && g.poderT < 230 && g.cosas.some(c => ["perro", "gato"].includes(c.tipo) && Math.abs(c.x + c.w / 2 - RR) < 34), tiro: g => g.jefe && g.jefe.t > 100 && g.cosas.some(c => c.tipo === Q.get("cual") && c.carril === +(Q.get("k") || 0) && c.x < +(Q.get("x") || 100)), avisa: g => g.jefe && g.jefe.tiro && g.jefe.lanza === 3, cambia: g => g.cambio === +(Q.get("t") || 60), escapa: g => g.jefe && g.jefe.sale && g.jefe.vx > .5, entrega: g => g.etapa === "entrega" && g.entregadas > 12, listo: g => g.listo, jefe: g => g.jefe && g.jefe.t === +(Q.get("t") || 142), huye: g => g.jefe && g.jefe.sale && g.jefe.vx > .9, cubo: g => g.jefe && g.jefe.cubo && g.jefe.cubo.t === +(Q.get("t") || 15) && g.jefe.tapados[2] && !g.jefe.tapados[1], gana: g => g.jefe && g.jefe.gana && g.jefe.fin === +(Q.get("t") || 150), bolsa: g => g.cosas.some(c => c.tipo === "bolsa" && c.x < 110), llegando: g => g.meta - g.mundo < 90, corre: g => g.t === +(Q.get("t") || 220) }[Q.get("quiero")];
    if (Q.has("pj")) personaje = Q.get("pj");
    if (Q.get("quiero") === "postal") { const q = Q.get("cual"); g = { puntos: +(Q.get("p") || 12480), nivel: +(Q.get("nivel") || 2), caidos: (Q.get("v") || "").split(",").filter(Boolean), sinfin: q === "sinfin", dia: q === "dia" ? hoy() : 0, mundo: 38000, pelea: 0, fin: Q.has("fin") }; if (Q.has("yo")) { guarda("tarrito_letras", "BOR"); letras = [..."BOR"]; } const f = postal(); f.style = "position:fixed;left:0;top:0;width:540px;height:540px;z-index:9"; document.body.append(f); return; }
    let n = 0; do { g = Q.has("sinfin") ? Reglas.sinfin(+FOTO + n) : Reglas.nuevo(+FOTO + n, NV, undefined, 0, false, +(Q.get("lugar") || 0)); g.corre = ALTO ? 0 : Math.round(CORRE / K); if (Q.has("villano")) g.villano = Q.get("villano"); vuelos = []; caida = desde = bajando = sale = perdido = 0; gesto = apunta = null; piloto = Reglas.piloto(0); while (!g.fin && g.t < 20000 && !c(g)) { Reglas.paso(g, piloto(g)); efectos(g); } } while (!c(g) && ++n < 300); if (Q.has("modo")) { modo = Q.get("modo"); reloj = 30; enRed = false; tabla = { "SIN FIN": [["BOR", 156560, 8120], ["KAR", 40260, 2354], ["LAT", 9045, 782]].map(([n, p, m]) => ({ n, p, m })) }; mira = SINFIN; }
    pantalla(); return;
  }
  requestAnimationFrame(t => { ultimo = t; cuadro(t); });
}).catch(n => { document.body.textContent = "No se pudo cargar img/" + n + ".png"; document.body.style.color = "#fff"; });
