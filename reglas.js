// Reglas del microjuego, sin dibujo. 60 pasos por segundo.
// Tres carriles: 0 bajo (se salta), 1 medio (hay que agacharse), 2 alto (no hay que saltar).
(function (raiz) {
  const W = 229, H = 129, PISO = 116, RX = 44;   // unidades de juego; en pantalla se multiplican por 1,4
  const BASURA = { platano: [10, 18, 15], lata: [25, 12, 18], pescado: [50, 25, 14], dorada: [100, 12, 18] };
  const MEJORAS = { iman: 420, propulsor: 300, escudo: 0, grito: 45, muerto: 240, cola: 240 };
  const PROPIA = { neumatico: 0.8, perro: 1.3, gato: 0.35, paloma: 1.0 };          // velocidad propia de cada uno
  const BRINCO = { 1: { alto: 34, t: 30 }, 2: { alto: 62, t: 34 } };               // salto de perro y gato segun carril
  const AVISO = 14, EMPUJE = { perro: 1.5, gato: 1.6 };                            // pasos agazapado antes de brincar
  const VUELO = [5, 30, 58];                                                       // altura de la paloma por carril

  // niveles: metros hasta el punto de reciclaje y tramo de dificultad (antes era una sola partida sin fin)
  const METRO = 20, FRENO = 70, LIBRE = 330;                                       // unidades por metro; frenada; tramo final sin peligros
  const NIVELES = [{ nombre: "DIA", metros: 300, desde: 0, hasta: 1900 }, { nombre: "TARDE", metros: 400, desde: 1500, hasta: 3800 }, { nombre: "NOCHE", metros: 500, desde: 3400, hasta: 5400 }];

  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // nivel sin indicar = carrera sin meta (la usan las pruebas); previo = estado con que termino el nivel anterior
  function nuevo(semilla, nivel = -1, previo, metros = 0) {
    const n = NIVELES[nivel];
    return { ...base(semilla), nivel, meta: n ? (metros || n.metros) * METRO : Infinity, etapa: "corre", bolsa: { platano: 0, lata: 0, pescado: 0, dorada: 0 }, entregadas: 0, porEntregar: [], espera: 0, listo: false,
      ...(previo && { puntos: previo.puntos, vidas: Math.min(3, previo.vidas + 1), escudo: previo.escudo }) };
  }
  const nivelDe = g => { const n = NIVELES[g.nivel]; return n ? Math.min(n.hasta, n.desde + g.t) : g.t; };
  const metros = g => Math.max(0, Math.ceil((g.meta - g.mundo) / METRO));
  function base(semilla) {
    return { r: azar(semilla), t: 0, mundo: 0, puntos: 0, vidas: 3, fin: false, vel: 0,
      y: 0, vy: 0, suelo: true, agachado: false, invul: 0, traga: 0,
      cosas: [], avisos: [], eventos: [], prox: 130, proxBasura: 40, proxMejora: 900,
      poder: null, poderT: 0, escudo: false, soltado: true, abajoAntes: false, golpes: {} };
  }
  const ritmo = g => 1.5 + Math.min(1, nivelDe(g) / 5400) * 0.8;      // llega al maximo a los 90 s
  const cajaRobot = g => g.poder === "cola" ? [RX - 11, PISO - g.y - 26, 22, 25] : g.agachado ? [RX - 11, PISO - 25, 22, 25] : [RX - 10, PISO - g.y - 43, 20, 42];
  function cajaCosa(c) {
    const base = PISO - (c.alza || 0);
    if (c.tipo === "neumatico") return [c.x + 4, PISO - 17, 13, 16];
    if (c.tipo === "perro") return [c.x + 7, base - 22, 32, 20];
    if (c.tipo === "gato") return [c.x + 9, base - 16, 22, 14];
    if (c.tipo === "paloma") return [c.x + 4, base - 19, 20, 16];
    return [c.x, c.y, c.w, c.h];
  }
  const choca = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

  function crear(g, tipo, carril) {
    const c = { tipo, carril, clase: "peligro", x: W + 6, vx: -PROPIA[tipo], fase: 0, alza: 0, pose: "corre", w: { neumatico: 21, perro: 46, gato: 46, paloma: 30 }[tipo] };
    if (tipo === "paloma") { c.alza = VUELO[carril]; c.pose = "vuela"; }
    g.cosas.push(c); return c;
  }
  // la dificultad entra de a poco: primero lo bajo, a los 10 s el medio, a los 18 s el alto, a los 25 s el gato
  function peligro(g) {
    const d = nivelDe(g), k = g.r(), q = g.r(), tipo = d < 400 || k < .22 ? "neumatico" : d < 1500 ? (k < .62 ? "perro" : "paloma") : k < .47 ? "perro" : k < .74 ? "gato" : "paloma";
    const carril = tipo === "neumatico" || d < 600 ? 0 : d < 1080 ? (q < .5 ? 0 : 1) : q < .36 ? 0 : q < .74 ? 1 : 2;
    return crear(g, tipo, carril);
  }
  function mover(g, c) {
    if (c.huye || c.tipo === "neumatico" || c.tipo === "paloma" || !c.carril) return;
    const b = BRINCO[c.carril];
    if (c.pose === "corre" || c.pose === "agazapa") {
      const falta = c.x + c.w / 2 - RX, v = g.vel + EMPUJE[c.tipo];
      if (c.pose === "corre" && falta <= v * b.t + (g.vel + .2) * AVISO) { c.pose = "agazapa"; c.vx = -.2; }
      if (c.pose === "agazapa" && falta <= v * b.t) { c.pose = "salta"; c.vx = -EMPUJE[c.tipo]; c.aire = 0; }
    } else if (c.pose === "salta") {
      c.aire++; const d = (c.aire - b.t) / b.t; c.alza = Math.max(0, b.alto * (1 - d * d));
      if (c.aire >= 2 * b.t) { c.pose = "cae"; c.alza = 0; c.vx = -PROPIA[c.tipo]; }
    }
  }
  function basura(g) {
    const k = g.r(), q = g.r(), tipo = k < .4 ? "platano" : k < .75 ? "lata" : k < .94 ? "pescado" : "dorada";
    const [p, w, h] = BASURA[tipo], carril = tipo === "platano" ? 0 : tipo === "lata" ? (q < .5 ? 0 : 1) : tipo === "pescado" ? (q < .3 ? 1 : 2) : 2;
    g.cosas.push({ tipo, carril, clase: "basura", p, w, h, x: W + 6, y: PISO - h - [0, 27, 60][carril], vx: 0, fase: g.r() * 6 });
  }
  function mejora(g) {
    const ks = Object.keys(MEJORAS), tipo = ks[Math.floor(g.r() * ks.length)];
    g.cosas.push({ tipo, carril: 1, clase: "mejora", w: 18, h: 18, x: W + 6, y: PISO - 46, vx: 0, fase: 0 });
  }
  function avisar(g, x, y, txt) { g.avisos.push({ x, y, txt, t: 50 }); }

  // ordenes: {salto, abajo} = teclas apretadas en este paso
  function paso(g, o) {
    g.eventos.length = 0; if (g.fin) return g; g.t++;
    const vuela = g.poder === "propulsor", antes = g.agachado;
    // colgado de la cola: una pulsacion nueva de "abajo" lo suelta; al soltarse queda protegido un momento
    if (g.poder === "cola" && o.abajo && !g.abajoAntes) { g.poder = null; g.poderT = 0; g.vy = 0; g.invul = Math.max(g.invul, 50); g.eventos.push("suelta"); }
    g.abajoAntes = !!o.abajo; const cuelga = g.poder === "cola";
    if (!o.salto) g.soltado = true;
    g.agachado = !!o.abajo && g.suelo && !vuela && !cuelga;
    if (g.agachado && !antes) g.eventos.push("agacha");
    if (vuela) { g.vy += ((46 + Math.sin(g.t / 12) * 5 - g.y) * .02 - g.vy * .18); g.y += g.vy; g.suelo = false; }
    else if (cuelga) { g.y += (58 + Math.sin(g.t / 14) - g.y) * .14; g.vy = 0; g.suelo = false; }
    else {
      if (o.salto && g.soltado && g.suelo && !g.agachado) { g.vy = 4.3; g.suelo = false; g.soltado = false; g.eventos.push("salto"); }
      if (!g.suelo) {
        if (!o.salto && g.vy > 2) g.vy = 2;                      // salto corto si suelta
        g.vy -= o.abajo ? .5 : .2; g.y += g.vy;                  // abajo en el aire: cae rapido
        if (g.y <= 0) { g.y = 0; g.vy = 0; g.suelo = true; }
      }
    }
    const falta = g.meta - g.mundo;
    if (g.etapa !== "corre") g.vel = 0;
    else if (falta < FRENO) g.vel = Math.max(.35, Math.min(g.vel, ritmo(g) * falta / FRENO));
    else g.vel += (ritmo(g) - g.vel) * .14;
    g.mundo = Math.min(g.meta, g.mundo + g.vel);
    if (falta < FRENO + 60 && g.poder && g.poder !== "grito") { g.poder = null; g.poderT = 0; }     // baja a tierra antes de llegar
    if (g.etapa === "corre" && g.mundo >= g.meta && g.suelo) {
      g.etapa = "entrega"; g.espera = 40; g.eventos.push("llega");
      for (const k of Object.keys(g.bolsa)) for (let i = 0; i < g.bolsa[k]; i++) g.porEntregar.push(k);
    } else if (g.etapa === "entrega" && --g.espera <= 0) {
      if (g.porEntregar.length) { const n = Math.ceil(g.porEntregar.length / 30); g.vuelan = g.porEntregar.splice(0, n)[0]; g.entregadas += n; g.espera = 6; g.eventos.push("entrega"); }
      else { g.etapa = "listo"; g.listo = true; g.eventos.push("nivel"); }
    }
    if (g.invul) g.invul--; if (g.traga) g.traga--;
    if (g.poderT && --g.poderT === 0) { if (vuela || cuelga || g.poder === "muerto") g.invul = Math.max(g.invul, 50); g.poder = null; }
    g.prox--; g.proxBasura--; g.proxMejora--;
    if (g.prox <= 0 && falta > LIBRE) { const c = peligro(g); g.prox = (c.tipo === "gato" ? 135 : 112) + g.r() * 70 - Math.min(18, nivelDe(g) / 300); }
    if (g.proxBasura <= 0 && falta > LIBRE - 90) { basura(g); g.proxBasura = vuela ? 16 : cuelga ? 26 : 38 + g.r() * 45; if (vuela) g.cosas[g.cosas.length - 1].y = PISO - 62 - g.r() * 16; if (cuelga) { const c = g.cosas[g.cosas.length - 1]; c.carril = 2; c.y = PISO - c.h - 60 - g.r() * 6; } }
    if (g.proxMejora <= 0 && falta > LIBRE + 400) { mejora(g); g.proxMejora = 900 + g.r() * 500; }
    for (const c of g.cosas) {
      c.x += c.vx - g.vel; c.fase += .12; if (c.clase === "peligro") mover(g, c);
      if (c.clase === "basura" && g.poder === "iman" && c.x < 170 && !g.agachado) { c.x += (RX - 6 - c.x) * .09; c.y += (PISO - g.y - 36 - c.y) * .09; }
      if (g.poder === "grito" && c.clase === "peligro" && c.tipo !== "neumatico" && !c.huye) { c.huye = true; c.vx = 3.4; c.pose = c.tipo === "paloma" ? "vuela" : "corre"; }
      if (c.huye && c.tipo !== "paloma") c.alza = Math.max(0, c.alza - 3);
      const yo = cajaRobot(g);
      if (c.clase !== "peligro") {
        if (!g.agachado && choca([yo[0] - 4, yo[1] - 3, yo[2] + 8, yo[3] + 3], [c.x, c.y, c.w, c.h])) {
          c.muerta = true; g.traga = 14;
          if (c.clase === "basura") { g.puntos += c.p; g.bolsa[c.tipo]++; avisar(g, c.x, c.y - 4, "+" + c.p); g.eventos.push("traga"); }
          else { g.eventos.push("mejora"); if (c.tipo === "escudo") g.escudo = true; else { g.poder = c.tipo; g.poderT = MEJORAS[c.tipo]; if (c.tipo === "cola") g.invul = Math.max(g.invul, 35); } }
        }
      } else if (!c.huye && !g.invul && g.poder !== "propulsor" && !(g.poder === "muerto" && c.tipo !== "neumatico") && choca(yo, cajaCosa(c))) {      // volando no hay como esquivar
        const k = c.tipo + " " + ["bajo", "medio", "alto"][c.carril]; g.golpes[k] = (g.golpes[k] || 0) + 1; g.invul = 100;
        if (g.escudo) { g.escudo = false; g.eventos.push("escudo"); }
        else { g.vidas--; g.eventos.push("golpe"); if (g.vidas <= 0) { g.fin = true; g.eventos.push("fin"); break; } }
      }
    }
    g.cosas = g.cosas.filter(c => !c.muerta && c.x > -50 && c.x < W + 60);
    for (const a of g.avisos) { a.t--; a.y -= .4; } g.avisos = g.avisos.filter(a => a.t > 0);
    return g;
  }

  // Jugador automatico para el televisor. torpeza = probabilidad de reaccionar mal a un peligro.
  function piloto(torpeza) {
    const m = { mantiene: 0 };
    return function (g) {
      const o = { salto: false, abajo: false };
      if (g.poder === "propulsor") return o;
      const ps = g.cosas.filter(c => c.clase === "peligro" && !c.huye).map(c => {
        const b = cajaCosa(c), v = Math.max(.1, g.vel - (c.pose === "agazapa" ? -EMPUJE[c.tipo] : c.vx)); return { c, llega: (b[0] - (RX + 11)) / v, sale: (b[0] + b[2] - (RX - 11)) / v };
      }).filter(p => p.sale > 0 && !(g.poder === "muerto" && p.c.tipo !== "neumatico")).sort((a, b) => a.llega - b.llega);
      for (const { c } of ps) if (c.falla === undefined) c.falla = g.r() < torpeza;
      if (g.poder === "cola") { m.mantiene = 0; o.abajo = ps.some(p => !p.c.falla && p.c.carril === 2 && p.llega < 14); return o; }
      for (const p of ps) {
        if (p.c.falla) continue;
        if (p.c.carril === 1 && p.llega < 12) o.abajo = true;
        if (p.c.carril === 0 && g.suelo && p.llega < 9 && p.llega > -4 && !o.abajo) m.mantiene = 24;
      }
      if (g.suelo && !m.mantiene && !o.abajo) {
        const b = g.cosas.find(c => c.clase === "basura" && c.carril === 2 && c.x > RX && (c.x - RX) / Math.max(.5, g.vel) < 20);
        if (b && !ps.some(p => p.llega < 75)) m.mantiene = 24;
      }
      if (m.mantiene) { m.mantiene--; o.salto = true; o.abajo = false; }
      return o;
    };
  }
  raiz.Reglas = { NIVELES, METRO, metros, W, H, PISO, RX, MEJORAS, nuevo, paso, piloto, crear, cajaRobot, cajaCosa };
})(typeof module !== "undefined" ? module.exports : window);
