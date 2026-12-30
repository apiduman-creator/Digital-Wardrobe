import type { Request } from "express";

// Render'da trafik Cloudflare üzerinden gelir ve zincirde birden fazla proxy vardır.
// X-Forwarded-For'un ilk değerini istemci uydurabilir; req.ip ise değişen bir ara
// proxy adresi olabilir. CF-Connecting-IP'yi Cloudflare kendisi yazar.
// Başlık yoksa (yerel geliştirme) req.ip kullanılır.
export function clientIp(req: Request): string {
  const cfIp = req.headers["cf-connecting-ip"];
  if (typeof cfIp === "string" && cfIp) return cfIp;
  return req.ip ?? req.socket.remoteAddress ?? "unknown";
}
