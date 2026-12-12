import { isIP } from "node:net";

/**
 * Identificador del cliente para límites de tasa. Solo se confía en `x-forwarded-for` cuando
 * el despliegue lo fija (Vercel) o cuando se declara un proxy de confianza con
 * `TRUST_PROXY_HEADERS=true` (el proxy debe sobrescribir la cabecera, no añadirla).
 * Sin confianza, todos comparten un cupo: estricto, pero un solo cliente puede agotarlo.
 * En IPv6 cuenta la red /64: un solo cliente controla todas sus direcciones y podría rotarlas.
 */
export function rateLimitSubject(headers: Pick<Headers, "get">, trustedProxy: boolean): string {
  if (!trustedProxy) return "unknown";
  const value = headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? headers.get("x-real-ip")?.trim();
  if (!value) return "unknown";
  const version = isIP(value);
  if (version === 4) return value;
  return version === 6 ? ipv6Subject(value) : "unknown";
}

function ipv6Subject(value: string): string {
  // La URL normaliza la dirección: minúsculas, sin ceros a la izquierda y sin IPv4 con puntos.
  const canonical = new URL(`http://[${value.split("%")[0]}]`).hostname.slice(1, -1);
  const [head, tail = ""] = canonical.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = [...left, ...Array<string>(8 - left.length - right.length).fill("0"), ...right];
  // ::ffff:a.b.c.d es un cliente IPv4: comparte cupo con su forma habitual.
  if (groups.slice(0, 5).every((g) => g === "0") && groups[5] === "ffff") {
    return groups.slice(6).flatMap((g) => { const n = parseInt(g, 16); return [n >> 8, n & 255]; }).join(".");
  }
  return `${groups.slice(0, 4).join(":")}::/64`;
}

export function trustsProxyHeaders(source: Record<string, string | undefined>): boolean {
  return source.VERCEL === "1" || source.TRUST_PROXY_HEADERS === "true";
}
