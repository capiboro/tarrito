// Vuelve a jugar una ruta del dia a partir de sus toques. Cada tramo es "pasos desde el anterior en base 36" + una letra:
// letra = saltar(1) + agacharse(2) + casilla usada(0 a 2) x 4 + 12 si el juego venia de una pausa.
export function rejuega(R, dia, toques) {
  const D = R.delDia(dia), l = [...toques.matchAll(/([0-9a-z]+)([A-X])/g)].map(m => [parseInt(m[1], 36), m[2].charCodeAt(0) - 65]);
  let k = 0, paso = 0, toca = l.length ? l[0][0] : Infinity, o = { salto: false, abajo: false, usa: 0 }, g = null;
  for (let n = 0; n < 3; n++) {
    g = R.nuevo(D.semillas[n], n, g || undefined, D.largo[n]); g.soltado = false;
    for (let tope = 60000; !g.fin && !g.listo; paso++) {
      if (!--tope) return { p: -1, pasos: paso };
      if (paso === toca) { let c = l[k][1]; if (c >= 12) { c -= 12; g.soltado = false; } o = { salto: !!(c & 1), abajo: !!(c & 2), usa: c >> 2 }; k++; toca = k < l.length ? paso + Math.max(1, l[k][0]) : Infinity; }
      R.paso(g, { ...o });
    }
    if (g.fin) break;
  }
  return { p: g.puntos, pasos: paso, sobran: l.length - k };
}
