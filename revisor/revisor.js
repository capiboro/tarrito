// node revisor.js : pide los puntajes por revisar, los vuelve a jugar y avisa cuales no calzan. Usa SERVIDOR y REVISOR_CLAVE.
import { createRequire } from "node:module"; import { existsSync, readFileSync } from "node:fs"; import { rejuega, rejuegaSinfin } from "./rejuega.js";
const pide = createRequire(import.meta.url), aqui = n => new URL(n, import.meta.url), cache = {};
const reglas = v => cache[v] ??= existsSync(aqui(`reglas/${v}.cjs`)) ? pide(`./reglas/${v}.cjs`).Reglas : null;
export function juzga(f) { const R = reglas(f.v); if (!R) return 0; return (f.dia === 1 || f.dia > 1e8 ? rejuegaSinfin(R, f.s, f.a, f.toques) : rejuega(R, f.dia, f.toques)).p === f.p ? 1 : -2; }
// antes de acusar a nadie, comprueba que repite bien partidas conocidas
export const sano = () => JSON.parse(readFileSync(aqui("muestras.json"), "utf8")).every(f => juzga(f) === 1);
export async function revisa(servidor, clave, trae = fetch) {
  if (!sano()) throw new Error("El revisor no repite bien las partidas de muestra: no marco nada.");
  const cabeza = { Authorization: "Bearer " + clave }, cuenta = { bien: 0, trampa: 0, sinReglas: 0 };
  for (let vuelta = 0; vuelta < 20; vuelta++) {
    const r = await trae(servidor + "/revisar", { headers: cabeza }); if (!r.ok) throw new Error("El servidor respondio " + r.status);
    const lista = (await r.json()).lista.map(f => ({ dia: f.dia, id: f.id, p: f.p, ok: juzga(f) })), hechos = lista.filter(f => f.ok);
    cuenta.sinReglas = lista.length - hechos.length; for (const f of hechos) f.ok === 1 ? cuenta.bien++ : cuenta.trampa++;
    if (!hechos.length) break;
    const s = await trae(servidor + "/revisado", { method: "POST", headers: cabeza, body: JSON.stringify({ lista: hechos }) }); if (!s.ok) throw new Error("El servidor respondio " + s.status);
    if (lista.length < 60) break;
  }
  return cuenta;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) console.log(await revisa(process.env.SERVIDOR, process.env.REVISOR_CLAVE));
