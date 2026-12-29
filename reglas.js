// Reglas del microjuego, sin dibujo. 60 pasos por segundo.
// Tres carriles: 0 bajo (se salta), 1 medio (hay que agacharse), 2 alto (no hay que saltar).
(function (raiz) {
  const W = 343, H = 193, PISO = 116, RX = 53;   // unidades de juego; en pantalla (480x270) se multiplican por 1,4
  const BASURA = { platano: [10, 18, 15], lata: [25, 12, 18], pescado: [50, 25, 14], dorada: [100, 12, 18] };
  const MEJORAS = { iman: 420, escudo: 0, grito: 45, muerto: 240, doble: 600 }, SUELTAS = ["iman", "escudo", "grito", "muerto"];      // doble (puntos X2) solo se gana en las misiones; las SUELTAS aparecen en el camino
  // ataques de los villanos: w dibujo, a ancho que golpea, lo/hi alto que golpea sobre su base, v velocidad propia
  const TIROS = {
    rata: { w: 20, a: 13, lo: 1, hi: 15, v: 1.2 }, resorte: { w: 21, a: 13, lo: 2, hi: 18, v: 1.1 }, avion: { w: 26, a: 16, lo: 4, hi: 18, v: 1.1 },          // Don Raton
    papel: { w: 20, a: 13, lo: 1, hi: 15, v: .9 }, panal: { w: 26, a: 17, lo: 0, hi: 10, v: 1 }, monton: { w: 19, a: 13, lo: 0, hi: 21, v: 0 },              // Baron Moscardon
    bolsita: { w: 19, a: 12, lo: 4, hi: 14, v: 2.1 }, gigante: { w: 30, a: 21, lo: 2, hi: 24, v: .4 },                                                     // La Bolsa (tambien tira bolsas normales)
    nube: { w: 21, a: 14, lo: 4, hi: 18, v: .5 }, columna: { w: 18, a: 12, lo: 3, hi: 26, v: .6 } };                                                       // Smog
  const PROPIA = { neumatico: 0.8, perro: 1.3, gato: 0.35, paloma: 1.0, bolsa: 1.0, ...Object.fromEntries(Object.entries(TIROS).map(([k, t]) => [k, t.v])) };          // velocidad propia de cada uno
  const ANIMALES = ["perro", "gato", "paloma", "rata", "resorte", "avion"];        // los que se asustan con el grito y no tocan a un muerto
  const BRINCO = { 1: { alto: 34, t: 30 }, 2: { alto: 62, t: 34 } };               // salto de perro y gato segun carril
  const AVISO = 14, EMPUJE = { perro: 1.5, gato: 1.6, resorte: 1.5 };                            // pasos agazapado antes de brincar
  const VUELO = [5, 30, 58];                                                       // altura de la paloma por carril

  // niveles: metros hasta el punto de reciclaje y tramo de dificultad (antes era una sola partida sin fin)
  const BONO = { pieza: 10, vida: 250, limpio: 500 }, RACHAS = [15, 40, 80];        // premios de la entrega; basura seguida sin golpes para X2, X3 y X4
  const JE = 170, JX = 239;                                                        // el camion entra entero hasta JE y para pelear avanza hasta JX: solo se ven dos ruedas
  const METRO = 20, FRENO = 70, LIBRE = 440;                                       // unidades por metro; frenada; tramo final sin peligros. COLA: del villano vencido al punto de reciclaje; no cuenta como recorrido
  const NIVELES = [{ nombre: "DIA", metros: 300, desde: 0, hasta: 1900 }, { nombre: "TARDE", metros: 400, desde: 1500, hasta: 3800 }, { nombre: "NOCHE", metros: 500, desde: 3400, hasta: 5400 }];

  // villanos: uno al azar por nivel, sin repetir en la partida. Cada ataque: [tipo, carriles posibles, peso]; canon 0 bajo, 1 medio, 2 alto
  const VILLANOS = {
    raton: { nombre: "DON RATON", frases: ["ESTE BASURAL ES MIO!", "A EL, MIS MUCHACHOS!", "MIS RATONES TIENEN HAMBRE!"], ritmo: 1, tiros: [["rata", [0], 4], ["resorte", [1, 2], 3], ["avion", [1, 2], 3]] },
    mosca: { nombre: "BARON MOSCARDON", frases: ["ES LA HORA DEL TE, DE PAÑAL!", "QUE AROMA TAN EXQUISITO!", "SIRVETE, ESTA TIBIECITO!"], ritmo: 1.05, tiros: [["papel", [0, 1, 2], 5], ["panal", [0], 3], ["monton", [0], 2]] },
    bolsa: { nombre: "LA BOLSA", frases: ["RECICLAR? JAMAS!", "SIEMPRE CABE UNA BOLSA MAS!", "YO DURO CUATROCIENTOS AÑOS!"], ritmo: .72, tiros: [["bolsita", [0, 1, 2], 5], ["bolsa", [0, 1, 2], 3], ["gigante", [0, 1], 2]] },
    esmog: { nombre: "SMOG", frases: ["RESPIRA HONDO!", "HOY NO SALE EL SOL!", "COF, COF! QUE RICO AIRE!"], ritmo: 1, tiros: [["nube", [0, 1, 2], 7], ["columna", [1], 3]] } };
  // lo que dice cada uno al perder, ya en su nave de huida
  const DERROTAS = { raton: ["RETIRADA, MUCHACHOS!", "MI QUESO! MI IMPERIO!", "ESTO NO SE QUEDA ASI, TARRO!"], mosca: ["ME RINDO, PERO CON ESTILO!", "SE ME ENFRIO EL TE!", "SIRVIENTES, SAQUENME DE AQUI!"],
    bolsa: ["ME DESINFLOOOO!", "VOLVERE EN 400 AÑOS!", "RECICLADA NO! ESO NUNCA!"], esmog: ["PUAJ! AIRE LIMPIO!", "NO SE RIAN DE MI AUTO!", "COF! ME QUEDE SIN HUMO!"] };
  // pelea sin golpes: la basura atrapada llena a Tarrito, que devuelve un cubo compactado y tapa un canon; con los tres tapados el camion falla
  const LLENA = 4, LANZA = 16, VIAJE = 30, COLA = 900, ORDEN = [2, 1, 0], HUIDA = { sube: 55, habla: 85, vuela: 215, fin: 290 };
  const CANON = [10, 31, 58], HABLA = 130, AVISA = 40;                             // alto de salida de cada canon, uno por carril; pasos que dura la frase; pasos con la luz roja antes de disparar

  // cuentas hechas a mano: Math.sin, Math.cos y Math.pow pueden variar en el ultimo decimal entre navegadores, y la partida debe poder repetirse igual en todos
  function seno(a) { const v = a / (2 * Math.PI), q = (v - Math.floor(v)) * 4, k = Math.floor(q), f = (q - k) * Math.PI / 2, z = k % 2 ? Math.PI / 2 - f : f, w = z * z, s = z * (1 - w / 6 * (1 - w / 20 * (1 - w / 42 * (1 - w / 72 * (1 - w / 110 * (1 - w / 156)))))); return k > 1 ? -s : s; }
  const coseno = a => seno(a + Math.PI / 2), decae = n => { let v = 1; while (n-- > 0) v *= .84; return v; };
  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // nivel sin indicar = carrera sin meta (la usan las pruebas); previo = estado con que termino el nivel anterior
  function nuevo(semilla, nivel = -1, previo, metros = 0, guia = false) {
    const n = NIVELES[nivel], b = base(semilla), usados = previo ? previo.usados : [], libres = Object.keys(VILLANOS).filter(v => !usados.includes(v)), villano = libres[Math.floor(b.r() * libres.length)];
    return { ...b, nivel, villano, usados: [...usados, villano], caidos: previo ? [...previo.caidos] : [], ruta: n ? (metros || n.metros) * METRO : Infinity, meta: n ? (metros || n.metros) * METRO + COLA : Infinity, pelea: 0, etapa: "corre", bolsa: { platano: 0, lata: 0, pescado: 0, dorada: 0 }, entregadas: 0, porEntregar: [], espera: 0, listo: false, guia: guia ? 0 : -1, limpio: previo ? previo.limpio && !previo.golpeado : nivel === 0,
      ...(previo && { puntos: previo.puntos, vidas: Math.min(3, previo.vidas + 1), escudo: previo.escudo, racha: previo.racha, casillas: [...previo.casillas] }) };
  }
  // modo sin fin: no hay meta; cada TRAMO metros sale un villano y al vencerlo cambia el cielo y todo se pone un poco mas dificil
  const TRAMO = 400, PREMIO = 500;
  // se puede partir con un premio de las misiones (uno por partida) y seguir una sola vez despues de perder: asi el ranking no depende de cuantas fichas se tengan
  const AYUDAS = ["", "vida", "iman", "doble"];
  function sinfin(semilla, guia = false, ayuda = "") {
    const g = Object.assign(nuevo(semilla, 0, null, 0, guia), { sinfin: true, semilla, ruta: Infinity, meta: Infinity, vencidos: 0, dif: 0, proxJefe: TRAMO * METRO, premio: null, cielo: 0, cambio: 0, ayuda, continuo: false });
    if (ayuda === "vida") g.vidas = 4; else if (ayuda) g.casillas[0] = ayuda; return g;
  }
  function continua(g) { if (!g.fin || !g.sinfin || g.continuo) return false; Object.assign(g, { fin: false, continuo: true, vidas: 1, invul: 150, racha: 0, soltado: false }); return true; }
  // ruta del dia: la fecha (20261227) decide metros, villanos y todo lo que aparece; es la misma para todos
  function delDia(fecha) { const r = azar(Math.imul(fecha, 2654435761)); return { largo: [0, 1, 2].map(k => 200 + k * 50 + Math.floor(r() * 4) * 50), semillas: [0, 1, 2].map(() => Math.floor(r() * 4294967296)) }; }
  const jefeDe = g => g.sinfin ? { cada: Math.max(92, 130 - g.vencidos * 6), alto: g.vencidos ? .85 : 1 } : JEFES[g.nivel];
  function premia(g) { g.caidos.push(g.villano); g.derrotas = (g.derrotas || 0) + 1; const vida = !!g.sinfin && g.derrotas % 2 === 0 && g.vidas < 3; if (vida) g.vidas++; g.puntos += PREMIO; g.premio = { puntos: PREMIO, vida }; }
  function vence(g) {
    g.vencidos++; g.proxJefe += TRAMO * METRO; g.prox = 150;
    g.cielo = g.nivel; g.nivel = g.vencidos % 3; g.cambio = 120;
  }
  const nivelDe = g => { if (g.sinfin) return g.dif; const n = NIVELES[g.nivel]; return n ? Math.min(n.hasta, n.desde + g.t * (g.nivel ? 1 : .5)) : g.t; };      // el primer nivel presenta cada peligro con mas calma
  const metros = g => g.sinfin ? Math.floor((g.mundo - g.pelea) / METRO) : Math.max(0, Math.ceil((g.meta - COLA - g.mundo) / METRO));
  function base(semilla) {
    return { r: azar(semilla), corre: 0, t: 0, mundo: 0, puntos: 0, vidas: 3, fin: false, vel: 0,
      y: 0, vy: 0, suelo: true, agachado: false, invul: 0, traga: 0,
      cosas: [], avisos: [], eventos: [], prox: 130, proxBasura: 40, proxMejora: 900,
      poder: null, poderT: 0, escudo: false, soltado: true, golpes: {},
      casillas: [null, null], gritoT: 0, usaAntes: 0, racha: 0, golpeado: false, bono: null, guia: -1, guiaC: null, pide: null, jefe: null, topes: 0, plan: [] };
  }
  const multiplica = g => 1 + RACHAS.filter(n => g.racha >= n).length;
  // el camion cierra los tres niveles, cada vez lanzando mas seguido; de dia no lanza por arriba. La pelea dura hasta vencerlo
  const JEFES = [{ cada: 190, alto: 1 }, { cada: 115, alto: .85 }, { cada: 100, alto: .8 }];
  const jefeEn = g => g.guia < 0 && (g.sinfin || JEFES[g.nivel]) ? COLA : -1;      // el villano sale cuando se acaba el recorrido
  const ritmo = g => 1.5 + Math.min(1, nivelDe(g) / 5400) * 0.8 + (g.sinfin ? Math.min(.2, Math.max(0, g.vencidos - 5) * .04) : 0);      // llega al maximo a los 90 s
  const cajaRobot = g => g.agachado ? [RX - 11, PISO - 25, 22, 25] : [RX - 10, PISO - g.y - 43, 20, 42];
  function cajaCosa(c) {
    const base = PISO - (c.alza || 0);
    if (c.tipo === "neumatico") return [c.x + 4, PISO - 17, 13, 16];
    const t = TIROS[c.tipo]; if (t) return [c.x + (t.w - t.a) / 2, base - t.hi, t.a, t.hi - t.lo];
    if (c.tipo === "perro") return [c.x + 7, base - 22, 32, 20];
    if (c.tipo === "gato") return [c.x + 9, base - 16, 22, 14];
    if (c.tipo === "paloma" || c.tipo === "bolsa") return [c.x + 4, base - 19, 20, 16];
    return [c.x, c.y, c.w, c.h];
  }
  const choca = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

  function crear(g, tipo, carril) {
    const c = { tipo, carril, clase: "peligro", x: W + 6, vx: -PROPIA[tipo], fase: 0, fase0: g.r(), alza: 0, pose: "corre", w: { neumatico: 21, perro: 46, gato: 46, paloma: 30, bolsa: 26 }[tipo] || TIROS[tipo].w };
    if (tipo === "avion" || tipo === "bolsita") c.alza = VUELO[carril]; if (carril && ["gigante", "columna"].includes(tipo)) c.alza = 27;
    if (tipo === "paloma") { c.alza = VUELO[carril]; c.pose = "vuela"; }
    g.cosas.push(c); return c;
  }
  // la dificultad entra de a poco: primero lo bajo, a los 10 s el medio, a los 18 s el alto, a los 25 s el gato
  function peligro(g) {
    const d = nivelDe(g), k = g.r(), q = g.r(), tipo = d < 400 || k < .22 ? "neumatico" : d < 1500 ? (k < .62 ? "perro" : "paloma") : k < .47 ? "perro" : k < .74 ? "gato" : "paloma";
    const carril = tipo === "neumatico" || d < 600 ? 0 : d < 1080 ? (q < .5 ? 0 : 1) : q < .36 ? 0 : q < .74 ? 1 : 2;
    return crear(g, tipo, carril);
  }
  // basura y peligros del mismo carril no deben llegar juntos: se confunden
  const llegada = (g, c) => (c.x + c.w / 2 - RX) / (Math.max(1.2, g.vel) + (c.clase === "peligro" ? c.carril && EMPUJE[c.tipo] ? 1.3 : c.tipo === "panal" ? .4 : PROPIA[c.tipo] : 0));
  // sin villano se compara contra lo planeado y no contra lo que queda en pantalla: asi lo que haga cada jugador no cambia la ruta
  const cruza = (o, c, a, b) => o.carril === c.carril && (o.clase === "peligro") !== (c.clase === "peligro") && Math.abs(a - b) < 24;
  function junto(g, c) {
    const l = llegada(g, c); if (g.jefe && !g.jefe.fuera) return g.cosas.some(o => o !== c && cruza(o, c, llegada(g, o), l));
    g.plan = g.plan.filter(o => o.t > g.t - 24); if (g.plan.some(o => cruza(o, c, o.t - g.t, l))) return true;
    g.plan.push({ carril: c.carril, clase: c.clase, t: g.t + l }); return false;
  }
  // que lanza ahora: por peso, y de dia nunca por el canon de arriba
  function elige(g) {
    const v = VILLANOS[g.villano], total = v.tiros.reduce((n, t) => n + t[2], 0); let k = g.r() * total; const [tipo, cs] = v.tiros.find(t => (k -= t[2]) < 0) || v.tiros[0];
    const alto = jefeDe(g).alto, ps = cs.filter(c => (c < 2 || alto < 1) && !g.jefe.tapados[c]), q = g.r(); if (!ps.length) { const l = v.tiros.map(([n, c]) => [n, c.filter(k => (k < 2 || alto < 1) && !g.jefe.tapados[k])]).filter(t => t[1].length); const t = l[Math.floor(q * l.length)]; return t && { tipo: t[0], carril: t[1][0] }; }
    return { tipo, carril: ps.length < 3 ? ps[Math.floor(q * ps.length)] : q < .4 ? 0 : q < alto ? 1 : 2 };
  }
  function seFue(g) { g.jefe = { fuera: true }; if (g.sinfin) { g.jefe = null; const otros = Object.keys(VILLANOS).filter(v => v !== g.villano); 
    // cuanto dura cada pelea depende de quien juega; despues la pista se sortea de nuevo desde la semilla, para que en un reto sea la misma para los dos
    g.r = azar(Math.imul(g.semilla ^ g.vencidos * 40503, 2654435761)); g.villano = otros[Math.floor(g.r() * otros.length)];
    g.plan = []; g.sigue = null; g.topes = 0; g.prox = 70 + g.r() * 30; g.proxBasura = 20; g.proxMejora = 300 + g.r() * 500; } }
  const doradas = (g, x) => { for (let i = 0; i < 5; i++) g.cosas.push({ tipo: "dorada", carril: 1, clase: "basura", p: 100, w: 12, h: 18, x: x + 8 + i * 24, y: PISO - 45, vx: 0, fase: i }); };
  function cubos(g, j) {
    if (!j.cubo && j.carga >= LLENA && !g.agachado) { j.carga -= LLENA; j.cubo = { k: ORDEN.find(k => !j.tapados[k]), t: -LANZA, y: g.y }; g.eventos.push("arma"); }      // t negativo: toma vuelo con el paquete en la mano
    if (j.cubo && j.cubo.t < 0) { j.cubo.y = g.y; if (j.cubo.t === -1) g.eventos.push("cubo"); }
    if (!j.cubo || ++j.cubo.t < VIAJE) return false;
    const k = j.cubo.k; j.cubo = null; j.tapados[k] = true; j.golpe = 16; g.eventos.push("tapa"); if (j.tiro && j.tiro.carril === k) { j.tiro = null; j.va = null; j.lanza = AVISA + 30; }
    if (j.tapados.includes(false)) return false;
    j.gana = j.sale = true; j.fin = 0; j.boca = 0; j.va = null; j.tiro = null; j.derrota = Math.floor(g.r() * 3); g.eventos.push("averia"); premia(g);
    if (g.sinfin) { vence(g); g.prox = HUIDA.vuela; } else g.meta = g.mundo + COLA;      // lo que queda del camino alcanza justo para la huida
    return true;
  }
  // camion de los villanos: se enciende la luz roja de un canon, el villano tira la palanca y dispara
  function camion(g) {
    const j = g.jefe, JE_ = JE - g.corre, JX_ = JX - g.corre; j.t++;      // corre: en el televisor la escena va corrida y el camion para antes
    if (j.gana) {                                   // vencido: el camion se sacude y se va fallando; el villano sube en su nave, dice su frase y escapa
      j.fin++; if (j.fin === HUIDA.sube) { g.eventos.push("nave"); doradas(g, j.x); } if (j.fin === HUIDA.habla) g.eventos.push("habla"); if (j.fin === HUIDA.vuela) g.eventos.push("huye");
      if (j.fin > HUIDA.sube + 25) { j.vx += .04; j.x += j.vx; } if (j.fin >= HUIDA.fin) seFue(g); return;
    }
    // entrada: retrocede hasta verse entero, dice su frase y avanza hasta dejar libre la pantalla; mientras tanto no ataca
    if (j.fase === "entra") { if (j.t % 34 === 1) g.eventos.push("reversa"); j.x += Math.min(-.25, (JE_ - j.x) * .045); if (j.x <= JE_) { j.fase = "habla"; j.dice = 0; g.eventos.push("habla"); } return; }
    if (j.fase === "habla") { if (++j.dice > HABLA) j.fase = "avanza"; return; }
    if (j.fase === "avanza") { j.x += Math.max(.3, (JX_ - j.x) * .06); if (j.x >= JX_) { j.x = JX_; j.fase = null; j.lanza = AVISA + 20; } return; }
    if (j.golpe) j.golpe--; if (cubos(g, j)) return;
    if (j.boca) j.boca--; if (!j.boca && !j.tiro) j.va = null;
    j.lanza--;
    if (j.lanza === AVISA) {
      const tiro = elige(g), llega = AVISA + llegada(g, { x: j.x - 10, w: TIROS[tiro.tipo] ? TIROS[tiro.tipo].w : 26, clase: "peligro", ...tiro });
      // dos ataques nunca llegan juntos: si uno rapido alcanzaria al anterior, espera
      if (g.cosas.some(c => c.clase === "peligro" && !c.huye && c.x > RX - 20 && Math.abs(llegada(g, c) - llega) < 46)) j.lanza += 8;
      else { j.tiro = tiro; j.va = tiro.carril; g.eventos.push("abre"); }
    }
    if (j.lanza <= 0) {
      const c = crear(g, j.tiro.tipo, j.tiro.carril); c.x = j.x - c.w + 8; c.sale = CANON[c.carril]; c.edad = 0; g.eventos.push("lanza");
      j.tiro = null; j.boca = 22; j.lanza = Math.round(jefeDe(g).cada * VILLANOS[g.villano].ritmo + g.r() * 35);
    }
  }
  // recorrido de cada ataque segun lo que le falta para llegar: siempre llega a la altura del canon por donde salio
  function vuelo(g, c) {
    const d = c.x + c.w / 2 - RX, k = c.carril, sale = c.sale ? (c.sale - 4) * decae(c.edad++) : 0;
    const cose = (L, m) => (1 - coseno(2 * Math.PI * d / L)) / 2 * m;
    let y = 0;
    if (c.tipo === "papel") y = k ? (k === 1 ? 37 : 63) * Math.abs(coseno(Math.PI * d / (k === 1 ? 96 : 120))) : 15 * Math.abs(seno(Math.PI * d / 56));
    else if (c.tipo === "nube") y = [4, 31, 58][k] + cose(130, [26, k && Math.floor(c.fase0 * 2) ? 27 : -26, -27][k]);
    else if (c.tipo === "columna") y = 28 + cose(110, 8);
    else if (c.tipo === "gigante") y = k ? 28 : 0;
    else if (c.tipo === "bolsita") y = [1, 31, 58][k];
    else if (c.tipo === "avion") y = VUELO[k] + 2 + seno(c.fase) * 1.5;
    if (c.tipo === "panal") { c.cae = (c.cae || 0) + .11; c.alza = Math.max(0, (c.alza || 0) - c.cae); if (c.edad === 1) c.alza = 22; if (!c.alza && c.vx) { c.vx = 0; c.pose = "suelo"; } return; }
    c.alza = k ? y + (sale ? (c.sale - y) * decae(c.edad) : 0) : y + sale;
  }
  // practica: el tiempo se detiene justo antes del peligro hasta que se aprieta lo correcto; aqui no se pierden vidas
  function practica(g, o) {
    g.pide = null; const c = g.guiaC; if (!c) return false;
    const b = cajaCosa(c), v = g.vel - c.vx, llega = (b[0] - (RX + 11)) / v, sale = (b[0] + b[2] - (RX - 11)) / v;
    if (sale < -4) { g.guiaC = null; g.prox = 70; if (++g.guia > 1) { g.guia = -1; g.eventos.push("guia"); } return false; }
    if (g.guia === 0) { o.abajo = false; if (g.suelo && llega < 9 && llega > -3) g.pide = "salto"; }
    else if (llega < 10 && sale > 0) g.pide = "abajo";
    if (!g.pide) return false;
    if (g.pide === "salto") { if (!o.salto) g.soltado = true; return !(o.salto && g.soltado); }
    return !o.abajo;
  }
  function mover(g, c) {
    if (TIROS[c.tipo] && !(c.tipo === "resorte" && c.carril)) return c.huye ? undefined : vuelo(g, c);
    if (c.tipo === "bolsa") { c.alza += (VUELO[c.carril] - c.alza) * .12; return; }
    if (c.huye || c.tipo === "neumatico" || c.tipo === "paloma" || !c.carril) return;
    const b = BRINCO[c.carril];
    if (c.pose === "corre" || c.pose === "agazapa") {
      const falta = c.x + c.w / 2 - RX, v = g.vel + EMPUJE[c.tipo];
      if (c.pose === "corre" && falta <= v * b.t + (g.vel + .2) * AVISO) { c.pose = "agazapa"; c.agaz = 0; c.vx = -.2; }
      if (c.pose === "agazapa") c.agaz++; if (c.pose === "agazapa" && falta <= v * b.t) { c.pose = "salta"; c.vx = -EMPUJE[c.tipo]; c.aire = 0; }
    } else if (c.pose === "salta") {
      c.aire++; const d = (c.aire - b.t) / b.t; c.alza = Math.max(0, b.alto * (1 - d * d));
      if (c.aire >= 2 * b.t) { c.pose = "cae"; c.alza = 0; c.vx = -PROPIA[c.tipo]; }
    }
  }
  // aire de sobra al partir: mas separacion entre peligros, que se va achicando a lo largo del primer nivel (y del primer tramo sin fin)
  const holgura = g => (g.sinfin ? g.vencidos : g.nivel) ? 0 : Math.max(90, 170 - g.t / 50);
  // jugadas encadenadas desde el segundo nivel: el siguiente llega un rato fijo despues del anterior, nunca antes de alcanzar a responder
  const COMBOS = [["neumatico0", "paloma1"], ["paloma1", "neumatico0"], ["neumatico0", "neumatico0"], ["paloma1", "perro0"], ["perro0", "paloma1"], ["neumatico0", "paloma1", "neumatico0"], ["paloma1", "neumatico0", "paloma1"]];
  const comboDe = g => { const n = g.sinfin ? Math.min(2, g.vencidos) : g.nivel; return n < 1 ? null : { chance: [0, .14, .2][n], cuantos: n === 1 ? 5 : 7, pausa: [0, 66, 58][n] }; };
  function encadena(g, falta) {
    const s = g.sigue; if (!s) return; if (g.jefe && !g.jefe.fuera && !g.jefe.sale || falta < LIBRE) { g.sigue = null; return; }
    const tipo = s.l[0].slice(0, -1), carril = +s.l[0].at(-1), w = tipo === "neumatico" ? 21 : tipo === "perro" ? 46 : 30, tarda = llegada(g, { x: W + 6, w, clase: "peligro", tipo, carril });
    if (g.t + tarda < s.llega) return; const c = crear(g, tipo, carril); if (junto(g, c) && s.topes++ < 8) { g.cosas.pop(); return; }
    s.l.shift(); s.llega = g.t + tarda + s.pausa; s.topes = 0; if (!s.l.length) { g.sigue = null; g.prox = 120 + g.r() * 50; } else g.prox = 999;
  }
  function basura(g) {
    const k = g.r(), q = g.r(), tipo = k < .4 ? "platano" : k < .75 ? "lata" : k < .94 ? "pescado" : "dorada";
    const [p, w, h] = BASURA[tipo], carril = tipo === "platano" ? 0 : tipo === "lata" ? (q < .5 ? 0 : 1) : tipo === "pescado" ? (q < .3 ? 1 : 2) : 2;
    g.cosas.push({ tipo, carril, clase: "basura", p, w, h, x: W + 6, y: PISO - h - [0, 27, 60][carril], vx: 0, fase: g.r() * 6 });
  }
  function mejora(g) {
    const tipo = SUELTAS[Math.floor(g.r() * SUELTAS.length)];
    g.cosas.push({ tipo, carril: 1, clase: "mejora", w: 18, h: 18, x: W + 6, y: PISO - 46, vx: 0, fase: 0 });
  }
  function avisar(g, x, y, txt) { g.avisos.push({ x, y, txt, t: 50 }); }

  // los poderes se guardan en 2 casillas y se gastan cuando el jugador quiere; con otro poder andando no se gasta (el grito si se puede)
  function usar(g, i) {
    const t = g.casillas[i]; if (!t || g.etapa !== "corre" || (t === "grito" ? g.gritoT : g.poder || g.meta - g.mundo < FRENO + 120)) { g.eventos.push("nada"); return; }
    g.casillas[i] = null; g.eventos.push(t === "grito" ? "grito" : "usa");
    if (t === "grito") { g.gritoT = MEJORAS.grito; return; }
    g.poder = t; g.poderT = MEJORAS[t]; if (t !== "iman" && t !== "doble") g.invul = Math.max(g.invul, 35);
  }
  // ordenes: {salto, abajo, usa} ; usa = casilla 1 o 2 = teclas apretadas en este paso
  function paso(g, o) {
    g.eventos.length = 0; if (g.fin) return g;
    o = { salto: !!o.salto, abajo: !!o.abajo, usa: o.usa || 0 }; if (g.guia >= 0 && practica(g, o)) return g;
    g.t++;
    if (g.gritoT) g.gritoT--;
    if (o.usa && o.usa !== g.usaAntes) usar(g, o.usa - 1); g.usaAntes = o.usa;
    const antes = g.agachado;
    if (!o.salto) g.soltado = true;
    g.agachado = !!o.abajo && g.suelo;
    if (g.agachado && !antes) g.eventos.push("agacha");
    if (o.salto && g.soltado && g.suelo && !g.agachado) { g.vy = 4.3; g.suelo = false; g.soltado = false; g.eventos.push("salto"); }
    if (!g.suelo) {
      if (!o.salto && g.vy > 2 && g.guia !== 0) g.vy = 2;                      // salto corto si suelta
      g.vy -= o.abajo ? .5 : .2; g.y += g.vy;                  // abajo en el aire: cae rapido
      if (g.y <= 0) { g.y = 0; g.vy = 0; g.suelo = true; }
    }
    let falta = g.meta - g.mundo;
    if (g.etapa !== "corre") g.vel = 0;
    else if (falta < FRENO) g.vel = Math.max(.35, Math.min(g.vel, ritmo(g) * falta / FRENO));
    else g.vel += (ritmo(g) - g.vel) * .14;
    g.mundo = Math.min(g.meta, g.mundo + g.vel); if (g.jefe && !g.jefe.fuera && !g.jefe.sale) { g.pelea += g.vel; if (g.sinfin) g.proxJefe += g.vel; else g.meta += g.vel; }      // la pelea no gasta recorrido
    if (falta < FRENO + 60 && g.poder) { g.poder = null; g.poderT = 0; }     // sin poderes al llegar
    if (g.etapa === "corre" && g.mundo >= g.meta && g.suelo) {
      g.etapa = "entrega"; g.espera = 40; g.eventos.push("llega");
      for (const k of Object.keys(g.bolsa)) for (let i = 0; i < g.bolsa[k]; i++) g.porEntregar.push(k);
    } else if (g.etapa === "entrega" && --g.espera <= 0) {
      if (g.porEntregar.length) { const n = Math.ceil(g.porEntregar.length / 30); g.vuelan = g.porEntregar.splice(0, n)[0]; g.entregadas += n; g.puntos += n * BONO.pieza; g.espera = 6; g.eventos.push("entrega"); }
      else { g.etapa = "listo"; g.listo = true; g.bono = { pieza: g.entregadas * BONO.pieza, vida: g.vidas * BONO.vida, limpio: g.golpeado ? 0 : BONO.limpio }; g.puntos += g.bono.vida + g.bono.limpio; g.eventos.push("nivel"); }
    }
    if (g.invul) g.invul--; if (g.traga) g.traga--;
    if (g.poderT && --g.poderT === 0) { if (g.poder === "muerto") g.invul = Math.max(g.invul, 50); g.poder = null; }
    g.prox--; g.proxBasura--; g.proxMejora--;
    if (g.sinfin) { g.dif += Math.min(1, Math.min(5400, 1900 + 700 * g.vencidos) - g.dif); if (g.cambio) g.cambio--; }
    const zonaJefe = jefeEn(g), hayJefe = g.jefe && !g.jefe.fuera; if (g.sinfin && g.guia < 0) falta = zonaJefe + g.proxJefe - g.mundo;      // lo que falta para que el villano huya
    if (g.etapa === "corre" && !g.jefe && falta <= zonaJefe) { g.jefe = { t: 0, x: W + 12, vx: 0, boca: 0, va: null, tiro: null, lanza: 999, fase: "entra", dice: 0, frase: Math.floor(g.r() * 3), carga: 0, tapados: [false, false, false], cubo: null, golpe: 0 }; g.eventos.push("jefe"); }
    else if (hayJefe) camion(g);
    if (g.guia >= 0) { if (g.prox <= 0 && !g.guiaC) g.guiaC = crear(g, g.guia ? "paloma" : "neumatico", g.guia ? 1 : 0); }
    else if (g.sigue) encadena(g, falta);
    else if (g.prox <= 0 && (!hayJefe || g.jefe && g.jefe.sale) && falta > Math.max(LIBRE, zonaJefe + 310) + 420 && comboDe(g) && g.r() < comboDe(g).chance) { const k = comboDe(g); g.sigue = { l: [...COMBOS[Math.floor(g.r() * k.cuantos)]], llega: 0, pausa: k.pausa, topes: 0 }; g.combos = (g.combos || 0) + 1; }
    else if (g.prox <= 0 && (!hayJefe || g.jefe && g.jefe.sale) && falta > Math.max(LIBRE, zonaJefe + 310)) { const c = peligro(g); if (junto(g, c) && g.topes++ < 8) { g.cosas.pop(); g.prox = 6; } else { g.topes = 0; g.prox = (c.tipo === "gato" ? 135 : 112) + g.r() * 70 - Math.min(18, nivelDe(g) / 300) + (holgura(g) || 20); } }
    if (g.proxBasura <= 0 && falta > LIBRE - 90 && !(g.jefe && g.jefe.fase) && !(!g.jefe && zonaJefe > 0 && falta < zonaJefe + 310)) {      // antes de que entre el villano se despeja la pantalla
      basura(g); g.proxBasura = 38 + g.r() * 45;
      const c = g.cosas[g.cosas.length - 1]; if (hayJefe && g.jefe && !g.jefe.sale) c.x = g.jefe.x; if (junto(g, c)) { g.cosas.pop(); g.proxBasura = 12; } }
    if (g.proxMejora <= 0 && falta > Math.max(LIBRE, zonaJefe) + 400) { mejora(g); if (junto(g, g.cosas[g.cosas.length - 1])) { g.cosas.pop(); g.proxMejora = 12; } else g.proxMejora = 900 + g.r() * 500; }
    for (const c of g.cosas) {
      c.x += c.vx - g.vel; c.fase += .12; if (c.clase === "peligro") mover(g, c);
      if (c.clase === "basura" && g.poder === "iman" && c.x < RX + 126 && !g.agachado) { c.x += (RX - 6 - c.x) * .09; c.y += (PISO - g.y - 36 - c.y) * .09; }
      if (g.gritoT && c.clase === "peligro" && ANIMALES.includes(c.tipo) && !c.huye) { c.huye = true; c.vx = 3.4; c.pose = c.tipo === "paloma" ? "vuela" : "corre"; }
      if (c.huye && c.tipo !== "paloma" && c.tipo !== "avion") c.alza = Math.max(0, c.alza - 3);
      const yo = cajaRobot(g);
      if (c.clase !== "peligro") {
        const lleno = c.clase === "mejora" && c.tipo !== "escudo" && !g.casillas.includes(null);
        if (lleno && !c.visto && c.x < RX + 14) { c.visto = true; avisar(g, c.x, c.y - 4, "LLENO"); }
        if (!lleno && !g.agachado && choca([yo[0] - 4, yo[1] - 3, yo[2] + 8, yo[3] + 3], [c.x, c.y, c.w, c.h])) {
          c.muerta = true; g.traga = 14;
          if (c.clase === "basura") { const antes = multiplica(g); g.racha++; const nivel = multiplica(g), m = nivel * (g.poder === "doble" ? 2 : 1); g.puntos += c.p * m; g.bolsa[c.tipo]++; if (g.jefe && g.jefe.tapados && !g.jefe.fase && !g.jefe.sale) g.jefe.carga++; avisar(g, c.x, c.y - 4, "+" + c.p * m); g.eventos.push(nivel > antes ? "racha" : "traga"); }
          else { g.eventos.push("mejora"); if (c.tipo === "escudo") g.escudo = true; else g.casillas[g.casillas.indexOf(null)] = c.tipo; }
        }
      } else if (!c.huye && !g.invul && !(g.poder === "muerto" && ANIMALES.includes(c.tipo)) && g.guia < 0 && choca(yo, cajaCosa(c))) {
        const k = c.tipo + " " + ["bajo", "medio", "alto"][c.carril]; g.golpes[k] = (g.golpes[k] || 0) + 1; g.invul = 100;
        if (g.escudo) { g.escudo = false; g.eventos.push("escudo"); }
        else { g.vidas--; g.racha = 0; g.golpeado = true; g.eventos.push("golpe"); if (g.vidas <= 0) { g.fin = true; g.eventos.push("fin"); break; } }
      }
    }
    g.cosas = g.cosas.filter(c => !c.muerta && c.x > -50 && c.x < W + 60);
    for (const a of g.avisos) { a.t--; a.y -= .4; } g.avisos = g.avisos.filter(a => a.t > 0);
    return g;
  }

  // cuando gasta cada poder el jugador automatico
  function decide(g) {
    const cerca = (l, d) => g.cosas.some(c => c.clase === "peligro" && l.includes(c.tipo) && !c.huye && c.x > RX + 20 && c.x < RX + d), animales = ANIMALES;
    for (const i of [0, 1]) {
      const t = g.casillas[i]; if (!t || g.usaAntes || (t !== "grito" && (g.poder || !g.suelo || g.meta - g.mundo < FRENO + 400))) continue;
      if (t === "grito" ? !g.gritoT && g.poder !== "muerto" && cerca(animales, 110) : t === "muerto" ? !g.gritoT && cerca(animales, 90) : t === "doble" ? g.cosas.some(c => c.clase === "basura" && c.x < RX + 120) : t === "iman" ? g.cosas.some(c => c.clase === "basura" && c.x > RX + 40) : cerca([...animales, "neumatico", "bolsa", ...Object.keys(TIROS)], 100)) return i + 1;
    }
    return 0;
  }
  // Jugador automatico para el televisor. torpeza = probabilidad de reaccionar mal a un peligro.
  function piloto(torpeza) {
    const m = { mantiene: 0 };
    return function (g) {
      const o = { salto: false, abajo: false, usa: decide(g) };
      const ps = g.cosas.filter(c => c.clase === "peligro" && !c.huye).map(c => {
        const b = cajaCosa(c), v = Math.max(.1, g.vel - (c.pose === "agazapa" ? -EMPUJE[c.tipo] : c.vx)); return { c, llega: (b[0] - (RX + 11)) / v, sale: (b[0] + b[2] - (RX - 11)) / v };
      }).filter(p => p.sale > 0 && !(g.poder === "muerto" && ANIMALES.includes(p.c.tipo))).sort((a, b) => a.llega - b.llega);
      for (const { c } of ps) if (c.falla === undefined) c.falla = !!torpeza && g.r() < torpeza;
      for (const p of ps) {
        if (p.c.falla) continue;
        if (p.c.carril === 1 && p.llega < 12) o.abajo = true;
        if (p.c.carril === 0 && g.suelo && p.llega < 9 && p.llega > -4 && !o.abajo) m.mantiene = 24;
      }
      if (g.suelo && !m.mantiene && !o.abajo) {
        const b = g.cosas.find(c => c.clase === "basura" && c.carril === 2 && c.x > RX && (c.x - RX) / Math.max(.5, g.vel) < 20);
        if (b && !ps.some(p => p.llega < 75) && !(g.jefe && g.jefe.lanza < 58 && !g.jefe.sale)) m.mantiene = 24;
      }
      if (m.mantiene) { m.mantiene--; o.salto = true; o.abajo = false; }
      return o;
    };
  }
  const perfecta = g => g.limpio && !g.golpeado;                                    // toda la ruta desde el primer nivel sin un golpe
  raiz.Reglas = { AYUDAS, continua, delDia, DERROTAS, HUIDA, VIAJE, LANZA, LLENA, COLA, JX, CANON, HABLA, sinfin, TRAMO, perfecta, VILLANOS, TIROS, ANIMALES, AVISA, BONO, RACHAS, multiplica, NIVELES, METRO, metros, W, H, PISO, RX, MEJORAS, nuevo, paso, piloto, crear, cajaRobot, cajaCosa };
})(typeof module !== "undefined" ? module.exports : window);
