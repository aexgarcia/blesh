import type { AnyDatabase } from "@/infrastructure/database/types";
import { consumeRateLimit, type RateRule } from "@/infrastructure/rate-limit/rate-limiter";

/** Límites del registro de solicitudes web (revisar con tráfico real). */

/** Todo envío válido, incluidos los reintentos: holgado para personas, corta los bucles. */
const ATTEMPT_RULES: RateRule[] = [{ scope: "store.request.attempt", limit: 30, windowSeconds: 600 }];
/** Solicitudes nuevas por cliente. */
const CLIENT_RULES: RateRule[] = [
  { scope: "store.request", limit: 6, windowSeconds: 600 },
  { scope: "store.request.day", limit: 30, windowSeconds: 86_400 },
];
/** Solicitudes nuevas de toda la tienda: frena ataques repartidos entre muchas IP. */
const STORE_RULES: RateRule[] = [{ scope: "store.request.all", limit: 200, windowSeconds: 3_600 }];

export function consumeRequestAttempt(db: AnyDatabase, subject: string, now?: Date): Promise<boolean> {
  return consumeRateLimit(db, subject, ATTEMPT_RULES, now);
}

/** El cupo global solo se toca si el cliente tiene cupo: una IP bloqueada no agota el de todos. */
export async function consumeNewRequest(db: AnyDatabase, subject: string, now?: Date): Promise<boolean> {
  return (await consumeRateLimit(db, subject, CLIENT_RULES, now)) && consumeRateLimit(db, "store", STORE_RULES, now);
}
