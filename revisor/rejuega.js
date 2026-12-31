// Vuelve a jugar una partida a partir de sus toques. Cada tramo es "pasos desde el anterior en base 36" + una letra:
// letra (con un "!" delante si estaba apretado el disparo, desde las reglas 13) = saltar(1) + agacharse(2) + casilla usada(0 a 2) x 4 + 12 si el juego venia de una pausa.
function lector(toques) {
  const l = [...toques.matchAll(/([0-9a-z]+)(!?)([A-X])/g)].map(m => [parseInt(m[1], 36), m[3].charCodeAt(0) - 65, !!m[2]]);
  let k = 0, toca = l.length ? l[0][0] : Infinity, o = { salto: false, abajo: false, usa: 0, tira: false };
  return { paso: 0, sobran: () => l.length - k, avanza(R, g) {
    if (this.paso === toca) { let c = l[k][1]; if (c >= 12) { c -= 12; g.soltado = false; } o = { salto: !!(c & 1), abajo: !!(c & 2), usa: c >> 2, tira: l[k][2] }; k++; toca = k < l.length ? this.paso + Math.max(1, l[k][0]) : Infinity; }
    R.paso(g, { ...o }); this.paso++;
  } };
}
export function rejuega(R, dia, toques) {
  const D = R.delDia(dia), t = lector(toques); let g = null;
  for (let n = 0; n < 3; n++) {
    g = R.nuevo(D.semillas[n], n, g || undefined, D.largo[n], false, D.lugar?.[n], D.lugar?.[2]); g.soltado = false;      // el lugar existe desde las reglas 13
    for (let tope = 60000; !g.fin && !g.listo;) { if (!--tope) return { p: -1, pasos: t.paso }; t.avanza(R, g); }
    if (g.fin) break;
  }
  return { p: g.puntos, pasos: t.paso, sobran: t.sobran() };
}
// sin fin: s = semilla; a = premio con que partio (0 a 3) + 4 si siguio una vez despues de perder
export function rejuegaSinfin(R, s, a, toques) {
  const g = R.sinfin(s, false, R.AYUDAS[a & 3]), t = lector(toques); g.soltado = false;
  for (let tope = 1000000, sigue = a > 3; !g.fin || sigue && R.continua(g);) { if (!--tope) return { p: -1, pasos: t.paso }; t.avanza(R, g); }
  return { p: g.puntos, pasos: t.paso, sobran: t.sobran() };
}
