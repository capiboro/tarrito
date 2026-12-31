// Reglas del microjuego, sin dibujo. 60 pasos por segundo.
// Tres carriles: 0 bajo (se salta), 1 medio (hay que agacharse), 2 alto (no hay que saltar).
(function (raiz) {
  const W = 343, H = 193, PISO = 116, RX = 53;   // unidades de juego; en pantalla (480x270) se multiplican por 1,4
  const BASURA = { platano: [10, 18, 15], pizza: [10, 22, 15], hamburguesa: [10, 18, 15], lata: [25, 17, 18], vaso: [25, 12, 20], vidrio: [50, 16, 20], diarios: [50, 20, 15], pescado: [50, 25, 14], plastica: [50, 16, 20], dorada: [100, 13, 20] };
  // peligros de cada mundo: tres bloqueos (el primero sale la mitad de las veces), lo que rueda, el animal que corre, la sorpresa, el que vuela de dia y el de noche; y su basura del suelo, del medio y de arriba
  const PELIGROS = [
    { bloqueo: ["lavadora", "refrigerador", "muebles"], rueda: "neumatico", corre: "perro", sorpresa: "colchon", vuela: ["paloma", "murcielago"], basura: ["platano", "lata", "vidrio"] },
    { bloqueo: ["cajas", "contenedor", "carro"], rueda: "arbusto", corre: "gato", sorpresa: "sabana", vuela: ["paloma", "buho"], basura: ["pizza", "lata", "diarios"] },
    { bloqueo: ["redes", "hielera", "quitasol"], rueda: "pelota", corre: "jaiba", sorpresa: "pato", vuela: ["gaviota", "buho"], basura: ["platano", "lata", "pescado"] },
    { bloqueo: ["tolva", "tamborpie", "pallets"], rueda: "tambor", corre: "guardian", sorpresa: "grua", vuela: ["paloma", "murcielago"], basura: ["hamburguesa", "vaso", "plastica"] }];
  const lista = k => [...new Set(PELIGROS.flatMap(p => p[k]))], BLOQUEOS = lista("bloqueo"), RUEDAS = lista("rueda"), SORPRESAS = lista("sorpresa"), VUELAN = lista("vuela"), CORREN = lista("corre");
  const DUROS = ["contenedor", "tolva"], ROMPIBLES = [...BLOQUEOS, ...RUEDAS].filter(n => !DUROS.includes(n));      // un disparo rompe bloqueos y ruedas, menos los duros; nunca animales ni sorpresas
  const PARTES = { bloqueo: 18, rueda: 13, corre: 19, sorpresa: 25, vuela: 25 }, DESDE = { bloqueo: 0, rueda: 0, corre: 400, vuela: 700, sorpresa: 1200 };      // cuanto sale de cada uno, y desde que dificultad
  // w: dibujo; a: ancho que golpea; lo y hi: alto que golpea sobre su base; v: velocidad propia
  const COSAS = {
    lavadora: { w: 22, a: 13, lo: 0, hi: 20, v: 0 }, refrigerador: { w: 36, a: 20, lo: 0, hi: 15, v: 0 }, muebles: { w: 31, a: 16, lo: 0, hi: 19, v: 0 }, cajas: { w: 29, a: 16, lo: 0, hi: 19, v: 0 }, contenedor: { w: 38, a: 20, lo: 0, hi: 15, v: 0 }, carro: { w: 36, a: 18, lo: 0, hi: 17, v: 0 },
    redes: { w: 32, a: 18, lo: 0, hi: 16, v: 0 }, hielera: { w: 29, a: 17, lo: 0, hi: 18, v: 0 }, quitasol: { w: 41, a: 19, lo: 0, hi: 16, v: 0 }, tolva: { w: 36, a: 19, lo: 0, hi: 16, v: 0 }, tamborpie: { w: 17, a: 13, lo: 0, hi: 20, v: 0 }, pallets: { w: 34, a: 18, lo: 0, hi: 17, v: 0 },
    neumatico: { w: 21, a: 13, lo: 1, hi: 17, v: .8 }, arbusto: { w: 26, a: 15, lo: 1, hi: 17, v: .8 }, pelota: { w: 23, a: 14, lo: 1, hi: 17, v: .8 }, tambor: { w: 23, a: 14, lo: 1, hi: 17, v: .8 },
    perro: { w: 46, a: 32, lo: 2, hi: 22, v: 1.3 }, gato: { w: 46, a: 26, lo: 2, hi: 17, v: 1.2 }, jaiba: { w: 31, a: 21, lo: 0, hi: 15, v: .9 }, guardian: { w: 46, a: 32, lo: 2, hi: 22, v: 1.5 },
    colchon: { w: 36, a: 24, lo: 0, hi: 15, v: .45 }, sabana: { w: 31, a: 20, lo: 0, hi: 16, v: .45 }, pato: { w: 37, a: 22, lo: 0, hi: 16, v: .45 }, grua: { w: 39, a: 22, lo: 0, hi: 15, v: 0 },
    paloma: { w: 30, a: 20, lo: 3, hi: 19, v: 1 }, gaviota: { w: 40, a: 20, lo: 3, hi: 19, v: 1 }, buho: { w: 36, a: 20, lo: 3, hi: 19, v: 1 }, murcielago: { w: 39, a: 20, lo: 3, hi: 19, v: 1 } };
  // sorpresa: todas avisan igual y despues hacen una de tres jugadas, segun el carril: rasante (saltar), a la cara (agacharse) o por alto, que engana (basta caminar). falta: pasos para llegar cuando parte el aviso
  const SORPRESA = { falta: 66, avisa: 30, alto: [0, 29, 68] };
  const CARGA = 8, TIROS_MAX = 2;                                                   // basuras que pide cada disparo y cuantos se guardan
  const MEJORAS = { iman: 420, escudo: 0, grito: 45, muerto: 240, doble: 600 }, SUELTAS = ["iman", "escudo", "grito", "muerto"];      // doble (puntos X2) solo se gana en las misiones; las SUELTAS aparecen en el camino
  // ataques de los villanos: w dibujo, a ancho que golpea, lo/hi alto que golpea sobre su base, v velocidad propia
  const TIROS = {
    rata: { w: 20, a: 13, lo: 1, hi: 15, v: 1.2 }, voladora: { w: 28, a: 18, lo: 3, hi: 18, v: .8 }, cohete: { w: 26, a: 17, lo: 2, hi: 17, v: 1.3 }, cepo: { w: 28, a: 19, lo: 0, hi: 10, v: 1.1 },          // Don Raton
    taza: { w: 26, a: 16, lo: 2, hi: 17, v: 1.1 }, charco: { w: 26, a: 18, lo: 0, hi: 9, v: 1.1 }, mayordomo: { w: 28, a: 18, lo: 0, hi: 20, v: 1.1 }, mucama: { w: 28, a: 18, lo: 3, hi: 18, v: .8 },              // Baron Moscardon; charco es la misma taza, pero cae
    bolsa: { w: 26, a: 20, lo: 3, hi: 19, v: 1 }, revienta: { w: 26, a: 20, lo: 0, hi: 9, v: 1 }, bolsita: { w: 19, a: 12, lo: 4, hi: 14, v: 2.1 }, inflada: { w: 28, a: 18, lo: 3, hi: 18, v: .8 },      // La Bolsa; revienta es la misma bolsa, pero cae
    anillo: { w: 26, a: 17, lo: 2, hi: 17, v: 1.1 }, toxico: { w: 28, a: 19, lo: 0, hi: 10, v: 1.1 }, nube: { w: 21, a: 14, lo: 4, hi: 18, v: .5 }, obrera: { w: 28, a: 18, lo: 3, hi: 18, v: .8 } };      // Smog
  const PROPIA = { ...Object.fromEntries(Object.entries({ ...COSAS, ...TIROS }).map(([k, t]) => [k, t.v])) };          // velocidad propia de cada uno
  const ANIMALES = [...CORREN, ...VUELAN, "rata", "voladora", "mayordomo", "mucama"], CAEN = ["charco", "cepo", "revienta", "toxico"], ALADOS = [...VUELAN, "voladora", "mayordomo", "mucama"];        // los que se asustan con el grito y no tocan a un muerto
  const VUELO = [5, 30, 58];                                                       // altura de los que vuelan por carril

  // cambio de carril: segun lo que falta para llegar a Tarrito parte el aviso, y despues de avisar se mueve al carril vecino.
  // termina mas de medio segundo antes de llegar. Los que lanza un villano van mas lento cuando cambian
  const DESVIO = { falta: 68, avisa: 14, mueve: 14, lento: .3 }, DESVIAN = { voladora: [0, 1, 2], mucama: [0, 1, 2], inflada: [0, 1, 2], obrera: [0, 1, 2], ...Object.fromEntries(VUELAN.map(n => [n, [0, 1, 2]])) };
  const etapaDe = g => g.sinfin ? Math.min(2, g.vencidos) : Math.max(0, Math.min(2, g.nivel + (g.vuelta ? 1 : 0)));      // 0 a 2: cuanto pide el juego
  // la taza del Baron sale siempre igual. Si va a caer, cuando le faltan DERRAME.falta pasos para llegar se inclina (avisa), cae y deja un charco. En su ataque especial se detiene en el aire y parte de golpe
  const DERRAME = { falta: 37, avisa: 12, cae: 14, lento: .2 }, RETRASO = { lejos: 140, espera: 34, sube: .36, tope: 5.6 }, LIBRES = { voladora: [.4, .6, .7], mucama: [.4, .6, .7], inflada: [.4, .6, .7], obrera: [.4, .6, .7] }, RAPIDO = { bolsita: 4.2 }, DOBLE = { falta: 98, total: 104, van: [[1, 2], [2, 1], [1, 0], [2, 0]] };      // LIBRES: los que pueden ir a cualquier carril y cuanto lo hacen; RAPIDO y DOBLE: ataques especiales; en el doble la nube avisa y cambia dos veces, y demora total pasos en llegar
  const CAMBIAN = [0, .35, .5], ALTAS = { carrera: [.6, .75, .85], pelea: [.6, 1, 1] };      // parte de los ataques que cambia de carril; parte de la basura que va arriba
  // la trampa siempre termina en el suelo; los que vuelan salen por cualquier cañon y siguen derecho o se van a cualquier otro carril (de dia, nunca al alto)
  // a que carril se va, o undefined si sigue derecho. Siempre saca dos numeros, para que la ruta sea igual para todos
  function vecino(g, tipo, carril) {
    const libre = LIBRES[tipo], si = g.r() < (libre || CAMBIAN)[etapaDe(g)], q = g.r(), l = DESVIAN[tipo]; if (CAEN.includes(tipo)) return 0; if (!si || !l) return undefined;
    const v = l.filter(k => libre ? k !== carril && (k < 2 || etapaDe(g)) : Math.abs(k - carril) === 1); return v[Math.floor(q * v.length)];
  }

  // niveles: metros hasta el punto de reciclaje y tramo de dificultad (antes era una sola partida sin fin)
  const BONO = { pieza: 10, vida: 250, limpio: 500 }, RACHAS = [15, 40, 80];        // premios de la entrega; basura seguida sin golpes para X2, X3 y X4
  const JE = 170, JX = 239;                                                        // el camion entra entero hasta JE y para pelear avanza hasta JX: solo se ven dos ruedas
  const METRO = 20, FRENO = 70, LIBRE = 440;                                       // unidades por metro; frenada; tramo final sin peligros. COLA: del villano vencido al punto de reciclaje; no cuenta como recorrido
  const NIVELES = [{ nombre: "DIA", metros: 300, desde: 0, hasta: 1900 }, { nombre: "TARDE", metros: 400, desde: 1500, hasta: 3800 }, { nombre: "NOCHE", metros: 500, desde: 3400, hasta: 5400 }];

  // mundos: cada lugar se recorre de dia, de tarde y de noche; el dueño del lugar sale de noche, con una pelea mas dificil. g.lugar: donde se esta; g.vuelta: cuantos mundos se llevan en la ruta
  const LUGARES = [{ id: "basural", nombre: "BASURAL", de: "DEL BASURAL", dueno: "raton" }, { id: "barrio", nombre: "BARRIO", de: "DEL BARRIO", dueno: "mosca" }, { id: "playa", nombre: "PLAYA", de: "DE LA PLAYA", dueno: "bolsa" }, { id: "industrial", nombre: "ZONA INDUSTRIAL", de: "DE LA ZONA INDUSTRIAL", dueno: "esmog" }];
  const esDueno = g => g.nivel === 2 && g.villano === LUGARES[g.lugar].dueno;
  // ataque especial del dueño cuando le queda un solo canon: [tipo, carril, carril al que se cambia, pasos despues del anterior]. Salen todos por el canon de abajo
  const ESPECIAL = { raton: [["rata", 0], ["rata", 0, , 64]], mosca: [["taza", 1]], bolsa: [["bolsita", 0]], esmog: [["nube", 0]] };

  // villanos: uno al azar por nivel, sin repetir en el mismo mundo. Cada ataque: [tipo, carriles posibles, peso]; canon 0 bajo, 1 medio, 2 alto
  const VILLANOS = {
    raton: { nombre: "DON RATON", frases: ["ESTE BASURAL ES MIO!", "A EL, MIS MUCHACHOS!", "MIS RATONES TIENEN HAMBRE!"], ritmo: 1, tiros: [["cohete", [0, 1, 2], 3], ["cepo", [0, 1, 2], 3], ["rata", [0], 3], ["voladora", [0, 1, 2], 3]] },
    mosca: { nombre: "BARON MOSCARDON", frases: ["ES LA HORA DEL TE, DE PAÑAL!", "QUE AROMA TAN EXQUISITO!", "SIRVETE, ESTA TIBIECITO!"], ritmo: 1.05, tiros: [["taza", [0, 1, 2], 3], ["charco", [0, 1, 2], 3], ["mayordomo", [0], 3], ["mucama", [0, 1, 2], 3]] },
    bolsa: { nombre: "LA BOLSA", frases: ["RECICLAR? JAMAS!", "SIEMPRE CABE UNA BOLSA MAS!", "YO DURO CUATROCIENTOS AÑOS!"], ritmo: .72, tiros: [["bolsa", [0, 1, 2], 3], ["revienta", [0, 1, 2], 3], ["bolsita", [0], 3], ["inflada", [0, 1, 2], 3]] },
    esmog: { nombre: "SMOG", frases: ["RESPIRA HONDO!", "HOY NO SALE EL SOL!", "COF, COF! QUE RICO AIRE!"], ritmo: 1, tiros: [["anillo", [0, 1, 2], 3], ["toxico", [0, 1, 2], 3], ["nube", [0], 3], ["obrera", [0, 1, 2], 3]] } };
  // lo que dice cada uno al perder, ya en su nave de huida
  const DERROTAS = { raton: ["RETIRADA, MUCHACHOS!", "MI QUESO! MI IMPERIO!", "ESTO NO SE QUEDA ASI, TARRO!"], mosca: ["ME RINDO, PERO CON ESTILO!", "SE ME ENFRIO EL TE!", "SIRVIENTES, SAQUENME DE AQUI!"],
    bolsa: ["ME DESINFLOOOO!", "VOLVERE EN 400 AÑOS!", "RECICLADA NO! ESO NUNCA!"], esmog: ["PUAJ! AIRE LIMPIO!", "NO SE RIAN DE MI AUTO!", "COF! ME QUEDE SIN HUMO!"] };
  // pelea sin golpes: la basura atrapada llena a Tarrito, que devuelve un cubo compactado y tapa un canon; con los tres tapados el camion falla
  const LLENA = 4, LANZA = 16, VIAJE = 30, COLA = 900, ORDEN = [2, 1, 0], HUIDA = { sube: 55, habla: 85, vuela: 215, fin: 290 };
  const CANON = [10, 31, 58], HABLA = 130, AVISA = 40;                             // alto de salida de cada canon, uno por carril; pasos que dura la frase; pasos con la luz roja antes de disparar

  // cuentas hechas a mano: Math.sin, Math.cos y Math.pow pueden variar en el ultimo decimal entre navegadores, y la partida debe poder repetirse igual en todos
  function seno(a) { const v = a / (2 * Math.PI), q = (v - Math.floor(v)) * 4, k = Math.floor(q), f = (q - k) * Math.PI / 2, z = k % 2 ? Math.PI / 2 - f : f, w = z * z, s = z * (1 - w / 6 * (1 - w / 20 * (1 - w / 42 * (1 - w / 72 * (1 - w / 110 * (1 - w / 156)))))); return k > 1 ? -s : s; }
  const decae = n => { let v = 1; while (n-- > 0) v *= .84; return v; };
  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // nivel sin indicar = carrera sin meta (la usan las pruebas); previo = estado con que termino el nivel anterior
  // lugar: donde transcurre; noche: el lugar donde termina el mundo, para guardar a su dueño (en la ruta del dia puede ser otro)
  function nuevo(semilla, nivel = -1, previo, metros = 0, guia = false, lugar = previo ? previo.lugar : 0, noche = lugar) {
    const n = NIVELES[nivel], b = base(semilla), usados = previo && nivel ? previo.usados : [], dueno = LUGARES[noche].dueno, libres = Object.keys(VILLANOS).filter(v => !usados.includes(v) && v !== dueno), q = b.r(), villano = nivel === 2 ? dueno : libres[Math.floor(q * libres.length)];
    return { ...b, nivel, lugar, vuelta: previo ? previo.vuelta + (nivel ? 0 : 1) : 0, villano, usados: [...usados, villano], caidos: previo ? [...previo.caidos] : [], ruta: n ? (metros || n.metros) * METRO : Infinity, meta: n ? (metros || n.metros) * METRO + COLA : Infinity, pelea: 0, etapa: "corre", bolsa: Object.fromEntries(Object.keys(BASURA).map(n => [n, 0])), entregadas: 0, porEntregar: [], espera: 0, listo: false, guia: guia ? 0 : -1, limpio: previo ? previo.limpio && !previo.golpeado : nivel === 0,
      ...(previo && { puntos: previo.puntos, vidas: Math.min(3, previo.vidas + 1), escudo: previo.escudo, racha: previo.racha, tiros: previo.tiros, lleva: previo.lleva, casillas: [...previo.casillas] }) };
  }
  // modo sin fin: no hay meta; cada TRAMO metros sale un villano y al vencerlo cambia el cielo y todo se pone un poco mas dificil
  const TRAMO = 400, PREMIO = 500;
  // se puede partir con un premio de las misiones (uno por partida) y seguir una sola vez despues de perder: asi el ranking no depende de cuantas fichas se tengan
  const AYUDAS = ["", "vida", "iman", "doble"];
  function sinfin(semilla, guia = false, ayuda = "") {
    const g = Object.assign(nuevo(semilla, 0, null, 0, guia), { sinfin: true, semilla, ruta: Infinity, meta: Infinity, vencidos: 0, dif: 0, proxJefe: TRAMO * METRO, premio: null, cielo: 0, deLugar: 0, cambio: 0, ayuda, continuo: false });
    if (ayuda === "vida") g.vidas = 4; else if (ayuda) g.casillas[0] = ayuda; return g;
  }
  function continua(g) { if (!g.fin || !g.sinfin || g.continuo) return false; Object.assign(g, { fin: false, continuo: true, vidas: 1, invul: 150, racha: 0, soltado: false }); return true; }
  // ruta del dia: la fecha (20261227) decide metros, lugares, villanos y todo lo que aparece; es la misma para todos
  function delDia(fecha) { const r = azar(Math.imul(fecha, 2654435761)); return { largo: [0, 1, 2].map(k => 200 + k * 50 + Math.floor(r() * 4) * 50), semillas: [0, 1, 2].map(() => Math.floor(r() * 4294967296)), lugar: revuelve(r).slice(0, 3) }; }
  function revuelve(r) { const l = LUGARES.map((_, i) => i); for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; }
  const jefeDe = g => g.sinfin ? { cada: Math.max(92, 130 - g.vencidos * 6), alto: g.vencidos ? .7 : 1 } : { cada: JEFES[g.nivel].cada * (1 - .04 * g.vuelta), alto: JEFES[etapaDe(g)].alto };
  // el dueño lanza mas seguido, y cada canon tapado lo enoja un poco mas
  const cadaDe = g => { let c = jefeDe(g).cada * VILLANOS[g.villano].ritmo; if (esDueno(g)) { c *= .9; for (const t of g.jefe.tapados) if (t) c *= .88; c = Math.max(62, c); } return c; };
  const llenaDe = g => esDueno(g) ? LLENA + 1 : LLENA;                              // basuras que pide cada paquete
  function premia(g) { g.caidos.push(g.villano); g.derrotas = (g.derrotas || 0) + 1; const d = esDueno(g), puntos = d ? PREMIO * 2 : PREMIO, vida = (d || !!g.sinfin && g.derrotas % 2 === 0) && g.vidas < 3; if (vida) g.vidas++; g.puntos += puntos; g.premio = { puntos, vida, dueno: d }; }
  function vence(g) {
    g.vencidos++; g.proxJefe += TRAMO * METRO; g.prox = 150;
    g.cielo = g.nivel; g.deLugar = g.lugar; g.nivel = g.vencidos % 3; g.lugar = Math.floor(g.vencidos / 3) % LUGARES.length; g.cambio = 120;
  }
  const nivelDe = g => { if (g.sinfin) return g.dif; const n = NIVELES[g.nivel]; return n ? Math.min(n.hasta, n.desde + g.t * (g.nivel || g.vuelta ? 1 : .5)) + g.vuelta * 450 : g.t; };      // cada mundo parte un poco mas arriba; el primer nivel presenta cada peligro con mas calma
  const metros = g => g.sinfin ? Math.floor((g.mundo - g.pelea) / METRO) : Math.max(0, Math.ceil((g.meta - COLA - g.mundo) / METRO));
  function base(semilla) {
    return { r: azar(semilla), corre: 0, t: 0, mundo: 0, puntos: 0, vidas: 3, fin: false, vel: 0,
      y: 0, vy: 0, suelo: true, agachado: false, invul: 0, traga: 0,
      cosas: [], avisos: [], eventos: [], prox: 130, proxBasura: 40, proxMejora: 900,
      poder: null, poderT: 0, escudo: false, soltado: true, golpes: {},
      casillas: [null, null], gritoT: 0, usaAntes: 0, racha: 0, golpeado: false, bono: null, guia: -1, guiaC: null, pide: null, jefe: null, topes: 0, plan: [], ultima: 0, guarda: null,
      tiros: 0, lleva: 0, bala: null, tiraAntes: false };                          // disparos guardados, basura que lleva el proximo, el que va en el aire
  }
  const multiplica = g => 1 + RACHAS.filter(n => g.racha >= n).length;
  // el camion cierra los tres niveles, cada vez lanzando mas seguido; de dia no lanza por arriba. La pelea dura hasta vencerlo
  const JEFES = [{ cada: 190, alto: 1 }, { cada: 115, alto: .7 }, { cada: 100, alto: .62 }];
  const jefeEn = g => g.guia < 0 && (g.sinfin || JEFES[g.nivel]) ? COLA : -1;      // el villano sale cuando se acaba el recorrido
  const ritmo = g => 1.5 + Math.min(1, nivelDe(g) / 5400) * 0.8 + (g.sinfin ? Math.min(.2, Math.max(0, g.vencidos - 5) * .04) : g.vuelta * .03);      // llega al maximo a los 90 s
  const cajaRobot = g => g.agachado ? [RX - 11, PISO - 25, 22, 25] : [RX - 10, PISO - g.y - 43, 20, 42];
  function cajaCosa(c) {
    const base = PISO - (c.alza || 0);
    if (c.jug !== undefined) { const s = COSAS[c.tipo], vacio = c.tipo === "grua" && c.jug === 1, a = vacio ? 14 : s.a, lo = c.jug ? 3 : 0, hi = vacio ? 36 : c.jug ? 21 : s.hi; return [c.x + (c.w - a) / 2, base - hi, a, hi - lo]; }      // el gancho vacio es angosto y alto
    const t = TIROS[c.tipo] || COSAS[c.tipo]; if (t && c.clase === "peligro") return [c.x + (t.w - t.a) / 2, base - t.hi, t.a, t.hi - t.lo];
    return [c.x, c.y, c.w, c.h];
  }
  const choca = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

  function crear(g, tipo, carril, va) {                                            // va: carril al que se cambia en el camino
    const c = { tipo, carril, clase: "peligro", x: W + 6, vx: -PROPIA[tipo], fase: 0, fase0: g.r(), alza: 0, pose: "corre", w: (COSAS[tipo] || TIROS[tipo]).w };
    if (va !== undefined) { c.va = va; if (TIROS[tipo] && !CAEN.includes(tipo)) { c.propia = DESVIO.lento; c.vx = -DESVIO.lento; } }
    if (VUELAN.includes(tipo)) { c.alza = VUELO[carril]; c.pose = "vuela"; }
    if (SORPRESAS.includes(tipo)) { c.jug = carril; c.pose = "espera"; sorprende(g, c); }
    g.cosas.push(c); return c;
  }
  // la dificultad entra de a poco: primero lo que se salta, a los 13 s el que corre, a los 23 s el que vuela y a los 40 s la sorpresa. Siempre saca los mismos numeros, para que la ruta sea igual para todos
  function peligro(g) {
    const d = nivelDe(g), M = PELIGROS[g.lugar], si = Object.keys(PARTES).filter(k => d >= DESDE[k]), q = g.r(), e = g.r(); let n = q * si.reduce((a, k) => a + PARTES[k], 0); const que = si.find(k => (n -= PARTES[k]) < 0) || si[0];
    let tipo = M[que], carril = 0; if (que === "bloqueo") tipo = tipo[e < .5 ? 0 : e < .75 ? 1 : 2];
    if (que === "vuela") { tipo = tipo[g.nivel === 2 ? 1 : 0]; carril = d < 1080 ? (e < .5 ? 0 : 1) : e < .12 ? 0 : e < .62 ? 1 : 2; }
    if (que === "sorpresa") { const engana = g.nivel !== 0 || g.sinfin && g.vencidos > 2; carril = engana ? e < .4 ? 0 : e < .75 ? 1 : 2 : e < .53 ? 0 : 1; }      // el engano parte en el segundo nivel de cada mundo
    const va = vecino(g, tipo, carril); return crear(g, tipo, carril, va);
  }
  // basura y peligros del mismo carril no deben llegar juntos: se confunden
  const golpea = (d, v = 0) => { let n = 0; while (d > 0) { v = Math.min(RETRASO.tope, v + RETRASO.sube); d -= v; n++; } return n; };      // pasos que demora la taza en llegar desde que parte de golpe
  function llegada(g, c) {
    const d = c.x + c.w / 2 - RX, v = Math.max(1.2, g.vel), t = TIROS[c.tipo];
    if (CAEN.includes(c.tipo) && c.clase === "peligro") { if (c.tira !== undefined) return d / v; const falta = Math.min(d / (v + t.v), DERRAME.falta); return d / (v + t.v) - falta + (falta * (v + t.v) - DERRAME.avisa * DERRAME.lento) / v; }
    if (c.tipo === "taza" && (c.retraso || c.especial)) { if (c.parte !== undefined) return golpea(d, c.parte); if (c.quieta !== undefined) return RETRASO.espera - c.quieta + golpea(d); return Math.max(0, d - RETRASO.lejos) / (v + t.v) + RETRASO.espera + golpea(Math.min(d, RETRASO.lejos)); }
    return pasosDe(g, c);
  }
  const pasosDe = (g, c) => (c.x + c.w / 2 - RX) / (Math.max(1.2, g.vel) + (c.clase === "peligro" ? c.propia ?? PROPIA[c.tipo] : 0));
  // sin villano se compara contra lo planeado y no contra lo que queda en pantalla: asi lo que haga cada jugador no cambia la ruta
  const llegaA = c => c.va2 ?? c.va ?? c.carril;
  const ocupa = c => c.ocupa || (SORPRESAS.includes(c.tipo) ? [0, 1, 2] : BLOQUEOS.includes(c.tipo) ? [0, 1] : [llegaA(c)]);      // lo que esta quieto se mueve junto con la basura: tapa tambien el carril del medio
  const cruza = (o, c, a, b) => ocupa(o).some(k => ocupa(c).includes(k)) && (o.clase === "peligro") !== (c.clase === "peligro") && Math.abs(a - b) < 24;
  function junto(g, c) {
    const l = llegada(g, c); if (g.jefe && !g.jefe.fuera) return g.cosas.some(o => o !== c && cruza(o, c, llegada(g, o), l));
    g.plan = g.plan.filter(o => o.t > g.t - 24); if (g.plan.some(o => cruza(o, c, o.t - g.t, l))) return true;
    g.plan.push({ ocupa: ocupa(c), clase: c.clase, t: g.t + l }); return false;
  }
  // que lanza ahora: por peso, y de dia nunca por el canon de arriba
  function elige(g) {
    const v = VILLANOS[g.villano], total = v.tiros.reduce((n, t) => n + t[2], 0); let k = g.r() * total; const [tipo, cs] = v.tiros.find(t => (k -= t[2]) < 0) || v.tiros[0];
    const alto = jefeDe(g).alto, ps = cs.filter(c => (c < 2 || alto < 1) && !g.jefe.tapados[c]), q = g.r(); if (!ps.length) { const l = v.tiros.map(([n, c]) => [n, c.filter(k => (k < 2 || alto < 1) && !g.jefe.tapados[k])]).filter(t => t[1].length); const t = l[Math.floor(q * l.length)]; return t && { tipo: t[0], carril: t[1][0] }; }
    return { tipo, carril: ps.length < 3 ? ps[Math.floor(q * ps.length)] : q < .4 ? 0 : q < alto ? 1 : 2 };
  }
  function seFue(g) { g.jefe = { fuera: true }; if (g.sinfin) { g.jefe = null; const dueno = LUGARES[g.lugar].dueno, otros = Object.keys(VILLANOS).filter(v => v !== g.villano && v !== dueno);
    // cuanto dura cada pelea depende de quien juega; despues la pista se sortea de nuevo desde la semilla, para que en un reto sea la misma para los dos
    g.r = azar(Math.imul(g.semilla ^ g.vencidos * 40503, 2654435761)); const q = g.r(); g.villano = g.nivel === 2 ? dueno : otros[Math.floor(q * otros.length)]; if (!g.nivel) g.llego = g.t;
    g.plan = []; g.ultima = 0; g.guarda = null; g.sigue = null; g.topes = 0; g.prox = 70 + g.r() * 30; g.proxBasura = 20; g.proxMejora = 300 + g.r() * 500; } }
  const doradas = (g, x) => { for (let i = 0; i < 5; i++) g.cosas.push({ tipo: "dorada", carril: 1, clase: "basura", p: 100, w: 12, h: 18, x: x + 8 + i * 24, y: PISO - 45, vx: 0, fase: i }); };
  function cubos(g, j) {
    if (!j.cubo && j.carga >= llenaDe(g) && !g.agachado) { j.carga -= llenaDe(g); j.cubo = { k: ORDEN.find(k => !j.tapados[k]), t: -LANZA, y: g.y }; g.eventos.push("arma"); }      // t negativo: toma vuelo con el paquete en la mano
    if (j.cubo && j.cubo.t < 0) { j.cubo.y = g.y; if (j.cubo.t === -1) g.eventos.push("cubo"); }
    if (!j.cubo || ++j.cubo.t < VIAJE) return false;
    const k = j.cubo.k; j.cubo = null; j.tapados[k] = true; j.golpe = 16; g.eventos.push("tapa"); if (j.tiro && j.tiro.carril === k) { j.tiro = null; j.va = null; j.lanza = AVISA + 30; }
    if (j.tapados.includes(false)) { if (esDueno(g)) g.eventos.push("enoja"); return false; }
    j.gana = j.sale = true; j.cola = null; j.fin = 0; j.boca = 0; j.va = null; j.tiro = null; j.derrota = Math.floor(g.r() * 3); g.eventos.push("averia"); premia(g);
    if (g.sinfin) { vence(g); g.prox = HUIDA.vuela; } else g.meta = g.mundo + COLA;      // lo que queda del camino alcanza justo para la huida
    return true;
  }
  const calma = (g, c) => Math.min(DESVIO.lento, (c.x + c.w / 2 - RX) / DOBLE.total - Math.max(1.2, g.vel));      // velocidad de la nube que cambia dos veces
  function dispara(g, j, tipo, carril, va, especial = !!j.cola, va2) {
    const c = crear(g, tipo, carril, va); c.x = j.x - c.w + 8; c.sale = CANON[especial ? 0 : carril]; c.edad = 0; c.recto = especial; if (especial && tipo === "taza") c.retraso = true; if (especial && RAPIDO[tipo]) { c.propia = RAPIDO[tipo]; c.vx = -c.propia; } if (va2 !== undefined) { c.va2 = va2; c.propia = calma(g, c); c.vx = -c.propia; } g.eventos.push("lanza"); j.boca = 22; return c;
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
    if (j.boca) j.boca--; if (!j.boca && !j.tiro && !j.cola) j.va = null;
    if (j.cola) {                                   // siguen saliendo los del ataque especial, cada uno cuando llegaria un rato fijo despues del anterior
      while (j.cola) { const [tipo, carril, va, pausa] = j.cola[0], c = { x: j.x - 10, w: TIROS[tipo].w, clase: "peligro", tipo, carril, ...(va !== undefined && { propia: DESVIO.lento }) }; if (g.t + llegada(g, c) < j.llega + pausa) break;
        j.llega = Math.max(j.llega + pausa, g.t + llegada(g, c)); dispara(g, j, tipo, carril, va); j.cola.shift(); if (!j.cola.length) { j.cola = null; j.lanza = Math.round(cadaDe(g) + g.r() * 35); } }
      return;
    }
    j.lanza--;
    if (j.lanza === AVISA) {
      const especial = esDueno(g) && j.tapados.filter(Boolean).length === 2 && (j.turno = (j.turno || 0) + 1) % 2 === 1, tiro = especial ? { tipo: ESPECIAL[g.villano][0][0], carril: ESPECIAL[g.villano][0][1], especial } : elige(g); tiro.va = especial ? ESPECIAL[g.villano][0][2] : vecino(g, tiro.tipo, tiro.carril); if (tiro.va !== undefined && !CAEN.includes(tiro.tipo)) tiro.propia = DESVIO.lento; if (especial && RAPIDO[tiro.tipo]) tiro.propia = RAPIDO[tiro.tipo];
      if (especial && g.villano === "esmog") { [tiro.va, tiro.va2] = DOBLE.van[Math.floor(g.r() * DOBLE.van.length)]; tiro.propia = calma(g, { x: j.x - 10, w: TIROS.nube.w }); }
      const llega = AVISA + llegada(g, { x: j.x - 10, w: TIROS[tiro.tipo] ? TIROS[tiro.tipo].w : 26, clase: "peligro", ...tiro });
      // dos ataques nunca llegan juntos: si uno rapido alcanzaria al anterior, espera
      if (g.cosas.some(c => c.clase === "peligro" && !c.huye && c.x > RX - 20 && Math.abs(llegada(g, c) - llega) < 46)) { j.lanza += 8; if (especial) j.turno--; }
      else { j.tiro = tiro; j.va = especial ? 0 : tiro.carril; g.eventos.push(especial ? "especial" : "abre"); }
    }
    if (j.lanza <= 0) {
      const { tipo, carril, va, especial, va2 } = j.tiro, c = dispara(g, j, tipo, carril, va, especial, va2); j.tiro = null; j.lanza = Math.round(cadaDe(g) + g.r() * 35);
      if (especial && ESPECIAL[g.villano].length > 1) { j.llega = g.t + llegada(g, c); j.cola = ESPECIAL[g.villano].slice(1); }
    }
  }
  // el cambio de carril: avisa quieto en su altura y despues pasa al otro. subida: 0 en el carril de antes, 1 en el nuevo
  const subida = c => { const u = Math.max(0, Math.min(1, ((c.giro || 0) - DESVIO.avisa) / DESVIO.mueve)); return u * u * (3 - 2 * u); };
  function desvia(g, c) {
    if (c.va === undefined || c.huye || CAEN.includes(c.tipo)) return;
    if (c.giro === undefined) { if ((c.x + c.w / 2 - RX) / (g.vel - c.vx) <= (c.va2 !== undefined ? DOBLE.falta : DESVIO.falta)) { c.giro = 0; c.de = c.carril; g.eventos.push("desvia"); } return; }
    if (c.giro < DESVIO.avisa + DESVIO.mueve && ++c.giro === DESVIO.avisa + DESVIO.mueve) { c.carril = c.va; if (c.va2 !== undefined) { c.giro = 0; c.de = c.carril; c.va = c.va2; delete c.va2; g.eventos.push("desvia"); } }
  }
  // la taza: c.tira, pasos desde que se inclina; c.quieta, pasos detenida; c.parte, su velocidad en la pantalla al partir de golpe
  function sirve(g, c) {
    const d = c.x + c.w / 2 - RX;
    if (CAEN.includes(c.tipo)) {
      if (c.tipo === "cepo" && c.pose === "suelo" && d < 3 && !c.clac) { c.clac = true; g.eventos.push("clac"); }
      if (c.tira === undefined) { if (d / (g.vel - c.vx) <= DERRAME.falta) { c.tira = 0; c.vx = -DERRAME.lento; c.pose = "inclina"; g.eventos.push("desvia"); } return false; }
      const n = ++c.tira - DERRAME.avisa; if (n === 1) { c.pose = "vuelca"; c.vx = 0; c.de = c.alza; } if (n < 1) return false;
      if (c.pose === "vuelca") { c.alza = Math.max(0, c.de * (1 - n * n / (DERRAME.cae * DERRAME.cae))); if (n >= DERRAME.cae) { c.pose = "suelo"; c.carril = 0; g.eventos.push({ cepo: "cepo", charco: "quiebra", revienta: "revienta", toxico: "toxico" }[c.tipo]); } } return true;
    }
    if (!c.retraso) return false;
    if (c.parte !== undefined) c.parte = Math.min(RETRASO.tope, c.parte + RETRASO.sube); else if (c.quieta !== undefined) { if (++c.quieta >= RETRASO.espera) { c.parte = RETRASO.sube; c.pose = "parte"; g.eventos.push("parte"); } } else if (d <= RETRASO.lejos) { c.quieta = 0; c.pose = "hierve"; g.eventos.push("desvia"); }
    if (c.quieta !== undefined) c.vx = g.vel - (c.parte || 0); return false;
  }
  // recorrido de cada ataque segun lo que le falta para llegar: llega a la altura del canon por donde salio, salvo que cambie de carril
  function vuelo(g, c) {
    if (sirve(g, c)) return;
    const k = c.de ?? c.carril, sale = c.sale ? (c.sale - 4) * decae(c.edad++) : 0;
    const alto = k => { let y = 0;
    if (["taza", "charco", "cohete", "cepo", "mayordomo", "mucama", "voladora", "bolsa", "revienta", "inflada", "anillo", "toxico", "obrera"].includes(c.tipo)) y = VUELO[k];
    else if (c.tipo === "nube") y = [4, 31, 58][k];
    else if (c.tipo === "bolsita") y = 1;
      return y; };
    let y = alto(k); if (c.giro > DESVIO.avisa) y += (alto(c.va) - y) * subida(c);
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
  // sorpresa: espera, avisa y hace su jugada. c.sorp: pasos desde que partio el aviso; c.alza: alto de lo que golpea
  const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  function sorprende(g, c) {
    const j = c.jug; if (c.sorp !== undefined) c.sorp++; else if ((c.x + c.w / 2 - RX) / (g.vel - c.vx) <= SORPRESA.falta && g.vel) { c.sorp = 0; c.pose = "avisa"; g.eventos.push("sorpresa"); }
    const t = c.sorp ?? -1, s = t - SORPRESA.avisa, alto = SORPRESA.alto[j], hacia = (de, n) => de + (alto - de) * suave(s / n); if (s === 0) c.pose = "actua";
    if (c.tipo === "colchon") { const u = c.fase / .12 % 26 / 26; c.alza = t < 0 ? 46 * u * (1 - u) : s < 0 || !j ? 0 : Math.max(0, alto * (1 - (t - SORPRESA.falta) * (t - SORPRESA.falta) / 1296)); }      // el salto llega a lo mas alto justo sobre Tarrito
    else if (c.tipo === "sabana") c.alza = t < 0 ? 47 + 5 * seno(c.fase * .76) : s < 0 ? 47 : j ? hacia(47, 16) : Math.max(0, 47 - .115 * s * s);
    else if (c.tipo === "pato") c.alza = t < 0 ? 5 * Math.abs(seno(c.fase * .7)) : s < 0 ? 0 : hacia(3, 16);
    else c.alza = j === 1 ? 47 - 18 * suave((t - 16) / 14) : t < 22 ? 32 : j ? 32 + 36 * suave((t - 22) / 26) : Math.max(0, 32 - .15 * (t - 22) * (t - 22));      // el gancho vacio baja; con carga, la suelta o se la lleva
  }
  function mover(g, c) {
    if (c.jug !== undefined) return sorprende(g, c);
    if (c.va !== undefined && VUELAN.includes(c.tipo) && !c.huye) { const a = VUELO[c.de ?? c.carril]; c.alza = a + (VUELO[c.va] - a) * subida(c); return; }
    if (TIROS[c.tipo] && !c.huye) vuelo(g, c);
  }
  // aire de sobra al partir: mas separacion entre peligros, que se va achicando a lo largo del primer nivel (y del primer tramo sin fin)
  const holgura = g => (g.sinfin ? g.vencidos : g.nivel || g.vuelta) ? 0 : Math.max(90, 170 - g.t / 50);
  // jugadas encadenadas desde el segundo nivel: el siguiente llega un rato fijo despues del anterior, nunca antes de alcanzar a responder
  const COMBOS = [["rueda0", "vuela1"], ["vuela1", "rueda0"], ["rueda0", "rueda0"], ["vuela1", "corre0"], ["corre0", "vuela1"], ["rueda0", "vuela1", "rueda0"], ["vuela1", "rueda0", "vuela1"]];
  const comboDe = g => { const n = etapaDe(g); return n < 1 ? null : { chance: [0, .14, .2][n], cuantos: n === 1 ? 5 : 7, pausa: [0, 66, 58][n] }; };
  function encadena(g, falta) {
    const s = g.sigue; if (!s) return; if (g.jefe && !g.jefe.fuera && !g.jefe.sale || falta < LIBRE) { g.sigue = null; return; }
    const que = s.l[0].slice(0, -1), M = PELIGROS[g.lugar], tipo = que === "vuela" ? M.vuela[g.nivel === 2 ? 1 : 0] : M[que], carril = +s.l[0].at(-1), w = COSAS[tipo].w, tarda = llegada(g, { x: W + 6, w, clase: "peligro", tipo, carril });
    if (g.t + tarda < s.llega) return; const c = crear(g, tipo, carril); if (junto(g, c) && s.topes++ < 8) { g.cosas.pop(); return; }
    s.l.shift(); g.ultima = g.t + tarda; s.llega = g.ultima + s.pausa; s.topes = 0; if (!s.l.length) { g.sigue = null; g.prox = 120 + g.r() * 50; } else g.prox = 999;
  }
  function basura(g) {
    // primero el carril: casi toda va arriba y obliga a saltar; desde el segundo nivel, en la pelea va toda. Cada mundo tiene la suya por carril, y arriba a veces sale una lata dorada
    const k = g.r(), q = g.r(), arriba = ALTAS[g.jefe && !g.jefe.fuera && !g.jefe.gana ? "pelea" : "carrera"][etapaDe(g)], carril = k < arriba ? 2 : k < arriba + (1 - arriba) * .32 ? 1 : 0;
    const tipo = carril === 2 && q < .2 ? "dorada" : PELIGROS[g.lugar].basura[carril], [p, w, h] = BASURA[tipo];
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
  // disparo: cada CARGA basuras dan uno. Vuela derecho, rompe lo que esta quieto o rueda y deja tres reciclables; rebota en lo duro y no toca animales ni sorpresas. En la pelea la basura va al camion, como siempre
  const enPelea = g => !!g.jefe && !g.jefe.fuera && !g.jefe.gana;
  function tira(g) {
    if (!g.tiros || g.bala || g.etapa !== "corre" || enPelea(g) || g.poder === "muerto") { g.eventos.push("nada"); return; }
    g.tiros--; g.bala = { x: RX + 20, y: g.y + (g.agachado ? 14 : 26), t: 0 }; g.eventos.push("tira");
  }
  function vuelaBala(g) {
    const b = g.bala; if (!b) return; b.t++; if (b.rebota) { b.x += b.vx - g.vel; b.y += b.vy; b.vy -= .25; if (b.y < -8 || b.x < -20) g.bala = null; return; }
    b.x += 5.5; b.y += (13 - b.y) * .14; if (b.x > W + 10) { g.bala = null; return; }
    const c = g.cosas.find(c => { if (c.clase !== "peligro" || !(BLOQUEOS.includes(c.tipo) || RUEDAS.includes(c.tipo))) return false; const [a, , w] = cajaCosa(c); return b.x + 6 >= a && b.x - 6 <= a + w; }); if (!c) return;
    if (DUROS.includes(c.tipo)) { b.rebota = true; b.vx = -1.2; b.vy = 3; g.eventos.push("rebota"); return; }
    c.muerta = true; g.bala = null; g.roto = { x: c.x + c.w / 2, tipo: c.tipo, t: g.t }; g.eventos.push("rompe");
    PELIGROS[g.lugar].basura.forEach((tipo, i) => { const [p, w, h] = BASURA[tipo]; g.cosas.push({ tipo, carril: 0, clase: "basura", p, w, h, x: c.x + c.w / 2 - w / 2 + (i - 1) * 24, y: PISO - h - 8, vx: 0, fase: i * 2, bota: 2 + i % 2 * .8, pieza: true }); });
    g.cosas = g.cosas.filter(o => o !== c);
  }
  // ordenes: {salto, abajo, usa, tira} ; usa = casilla 1 o 2; tira = disparo; teclas apretadas en este paso
  function paso(g, o) {
    g.eventos.length = 0; if (g.fin) return g;
    o = { salto: !!o.salto, abajo: !!o.abajo, usa: o.usa || 0, tira: !!o.tira }; if (g.guia >= 0 && practica(g, o)) return g;
    g.t++;
    if (g.gritoT) g.gritoT--;
    if (o.usa && o.usa !== g.usaAntes) usar(g, o.usa - 1); g.usaAntes = o.usa;
    if (o.tira && !g.tiraAntes) tira(g); g.tiraAntes = o.tira;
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
    const abierto = (!hayJefe || g.jefe && g.jefe.sale) && falta > Math.max(LIBRE, zonaJefe + 310); if (!abierto) g.guarda = null;      // guarda: el peligro que ya salio sorteado y espera un lugar sin basura
    if (g.guia >= 0) { if (g.prox <= 0 && !g.guiaC) g.guiaC = crear(g, g.guia ? "paloma" : "neumatico", g.guia ? 1 : 0); }
    else if (g.sigue) encadena(g, falta);
    else if (g.prox <= 0 && abierto && !g.guarda && falta > Math.max(LIBRE, zonaJefe + 310) + 420 && comboDe(g) && g.r() < comboDe(g).chance) { const k = comboDe(g); g.sigue = { l: [...COMBOS[Math.floor(g.r() * k.cuantos)]], llega: g.ultima + k.pausa, pausa: k.pausa, topes: 0 }; g.combos = (g.combos || 0) + 1; }
    else if (g.prox <= 0 && abierto) { const c = g.guarda || peligro(g); if (g.guarda) g.cosas.push(c); const l = g.t + llegada(g, c); if ((l < g.ultima + 54 || junto(g, c)) && g.topes++ < 16) { g.cosas.pop(); g.guarda = c; g.prox = 4; } else { g.topes = 0; g.guarda = null; g.ultima = Math.max(g.ultima, l); g.prox = (PROPIA[c.tipo] < .5 ? 122 : 108) + g.r() * 70 - Math.min(18, nivelDe(g) / 300) + (holgura(g) || 20); } }
    if (g.proxBasura <= 0 && !g.guarda && falta > LIBRE - 90 && !(g.jefe && g.jefe.fase) && !(!g.jefe && zonaJefe > 0 && falta < zonaJefe + 310)) {      // antes de que entre el villano se despeja la pantalla
      basura(g); g.proxBasura = 38 + g.r() * 45;
      const c = g.cosas[g.cosas.length - 1]; if (hayJefe && g.jefe && !g.jefe.sale) c.x = g.jefe.x; if (junto(g, c)) { g.cosas.pop(); g.proxBasura = 12; } }
    if (g.proxMejora <= 0 && falta > Math.max(LIBRE, zonaJefe) + 400) { mejora(g); if (junto(g, g.cosas[g.cosas.length - 1])) { g.cosas.pop(); g.proxMejora = 12; } else g.proxMejora = 900 + g.r() * 500; }
    vuelaBala(g);
    for (const c of g.cosas) {
      if (c.bota !== undefined) { c.y -= c.bota; c.bota -= .2; if (c.y >= PISO - c.h) { c.y = PISO - c.h; delete c.bota; } }
      c.x += c.vx - g.vel; c.fase += .12; if (c.clase === "peligro") { desvia(g, c); mover(g, c); }
      if (c.clase === "basura" && g.poder === "iman" && c.x < RX + 126 && !g.agachado) { c.x += (RX - 6 - c.x) * .09; c.y += (PISO - g.y - 36 - c.y) * .09; }
      if (g.gritoT && c.clase === "peligro" && ANIMALES.includes(c.tipo) && !c.huye) { c.huye = true; c.vx = 3.4; c.pose = ALADOS.includes(c.tipo) ? "vuela" : "corre"; }
      if (c.huye && !ALADOS.includes(c.tipo)) c.alza = Math.max(0, c.alza - 3);
      const yo = cajaRobot(g);
      if (c.clase !== "peligro") {
        const lleno = c.clase === "mejora" && c.tipo !== "escudo" && !g.casillas.includes(null);
        if (lleno && !c.visto && c.x < RX + 14) { c.visto = true; avisar(g, c.x, c.y - 4, "LLENO"); }
        if (!lleno && !g.agachado && choca([yo[0] - 4, yo[1] - 3, yo[2] + 8, yo[3] + 3], [c.x, c.y, c.w, c.h])) {
          c.muerta = true; g.traga = 14;
          if (c.clase === "basura") { const antes = multiplica(g); g.racha++; const nivel = multiplica(g), m = nivel * (g.poder === "doble" ? 2 : 1); g.puntos += c.p * m; g.bolsa[c.tipo]++; if (g.jefe && g.jefe.tapados && !g.jefe.fase && !g.jefe.sale) g.jefe.carga++; else if (g.tiros < TIROS_MAX && ++g.lleva >= CARGA) { g.lleva = 0; g.tiros++; g.eventos.push("cargado"); } avisar(g, c.x, c.y - 4, "+" + c.p * m); g.eventos.push(nivel > antes ? "racha" : "traga"); }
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
      if (t === "grito" ? !g.gritoT && g.poder !== "muerto" && cerca(animales, 110) : t === "muerto" ? !g.gritoT && cerca(animales, 90) : t === "doble" ? g.cosas.some(c => c.clase === "basura" && c.x < RX + 120) : t === "iman" ? g.cosas.some(c => c.clase === "basura" && c.x > RX + 40) : cerca([...Object.keys(COSAS), ...Object.keys(TIROS)], 100)) return i + 1;
    }
    return 0;
  }
  // Jugador automatico para el televisor. torpeza = probabilidad de reaccionar mal a un peligro.
  function piloto(torpeza) {
    const m = { mantiene: 0 };
    return function (g) {
      const o = { salto: false, abajo: false, usa: decide(g), tira: false };
      if (g.tiros && !g.tiraAntes && !g.bala && !enPelea(g) && g.poder !== "muerto") { const c = g.cosas.filter(c => c.clase === "peligro" && c.x > RX + 40 && [...BLOQUEOS, ...RUEDAS].includes(c.tipo)).sort((a, b) => a.x - b.x)[0]; o.tira = !!c && c.x < RX + 130 && ROMPIBLES.includes(c.tipo); }
      const ps = g.cosas.filter(c => c.clase === "peligro" && !c.huye).map(c => {
        const b = cajaCosa(c), v = Math.max(.1, g.vel - c.vx); const llega = c.retraso ? llegada(g, c) - 4 : (b[0] - (RX + 11)) / v; return { c, llega, sale: (b[0] + b[2] - (RX - 11)) / v };
      }).filter(p => p.sale > 0 && !(g.poder === "muerto" && ANIMALES.includes(p.c.tipo))).sort((a, b) => a.llega - b.llega);
      for (const { c } of ps) if (c.falla === undefined) c.falla = !!torpeza && g.r() < torpeza;
      for (const p of ps) {
        if (p.c.falla) continue;
        if (p.c.carril === 1 && p.llega < 12) o.abajo = true;
        if (p.c.carril === 0 && g.suelo && p.llega < 9 && p.llega > -4 && !o.abajo) m.mantiene = 24;
      }
      if (g.suelo && !m.mantiene && !o.abajo) {
        const b = g.cosas.find(c => c.clase === "basura" && c.carril === 2 && c.x > RX && (c.x - RX) / Math.max(.5, g.vel) < 20);
        if (b && !ps.some(p => p.llega < 56) && !(g.jefe && g.jefe.lanza < (g.jefe.tiro && g.jefe.tiro.propia > 1 ? AVISA : 12) && !g.jefe.sale)) m.mantiene = 24;      // con la alarma de la bolsita rapida no salta a buscar basura
      }
      if (m.mantiene) { m.mantiene--; o.salto = true; o.abajo = false; }
      return o;
    };
  }
  const perfecta = g => g.limpio && !g.golpeado;                                    // toda la ruta desde el primer nivel sin un golpe
  raiz.Reglas = { PELIGROS, BASURA, COSAS, BLOQUEOS, RUEDAS, SORPRESAS, VUELAN, CORREN, DUROS, ROMPIBLES, SORPRESA, CARGA, TIROS_MAX, enPelea, LUGARES, ESPECIAL, esDueno, llenaDe, DESVIO, DESVIAN, LIBRES, CAEN, DERRAME, RETRASO, RAPIDO, DOBLE, llegada, AYUDAS, continua, delDia, DERROTAS, HUIDA, VIAJE, LANZA, LLENA, COLA, JX, CANON, HABLA, sinfin, TRAMO, perfecta, VILLANOS, TIROS, ANIMALES, AVISA, BONO, RACHAS, multiplica, NIVELES, METRO, metros, W, H, PISO, RX, MEJORAS, nuevo, paso, piloto, crear, cajaRobot, cajaCosa };
})(typeof module !== "undefined" ? module.exports : window);
