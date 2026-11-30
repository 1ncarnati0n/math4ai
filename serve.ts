// 개발용 정적 서버 (의존성 없음): bun dev  또는  bun serve.ts [포트]
// 모든 인터페이스(0.0.0.0)에서 받으므로 Tailscale로 원격 접속할 수 있다. 시작할 때 Tailscale 주소를 함께 출력한다.
import { resolve, join, sep } from "node:path";
import { networkInterfaces } from "node:os";

const root = resolve(import.meta.dir);
const port = Number(process.argv[2] ?? process.env.PORT ?? 8000);
const TYPES: Record<string, string> = { ".webmanifest": "application/manifest+json", ".mjs": "text/javascript" };

Bun.serve({
  port,
  hostname: "0.0.0.0",
  async fetch(req) {
    let path = decodeURIComponent(new URL(req.url).pathname);
    if (path.endsWith("/")) path += "index.html";
    const full = resolve(join(root, path));
    if (full !== root && !full.startsWith(root + sep)) return new Response("Forbidden", { status: 403 });
    const file = Bun.file(full);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });
    const ext = full.slice(full.lastIndexOf("."));
    // 개발 중에는 캐시하지 않는다(수정 사항이 바로 보이도록)
    const headers: Record<string, string> = { "Cache-Control": "no-cache" };
    if (TYPES[ext]) headers["Content-Type"] = TYPES[ext];
    return new Response(file, { headers });
  },
});

/** Tailscale IPv4와 MagicDNS 이름. tailscale CLI가 없으면 100.64.0.0/10 대역 인터페이스로 추정 */
function tailscaleAddrs(): { ip?: string; dns?: string } {
  const run = (...args: string[]) => {
    try {
      const r = Bun.spawnSync(["tailscale", ...args], { stderr: "ignore" });
      return r.exitCode === 0 ? r.stdout.toString().trim() : "";
    } catch { return ""; }
  };
  let ip = run("ip", "-4").split("\n")[0] || undefined;
  let dns: string | undefined;
  try { dns = JSON.parse(run("status", "--json") || "{}").Self?.DNSName?.replace(/\.$/, "") || undefined; } catch {}
  if (!ip) {
    for (const addrs of Object.values(networkInterfaces())) for (const a of addrs ?? []) {
      const [o1, o2] = a.address.split(".").map(Number);
      if (a.family === "IPv4" && o1 === 100 && o2 >= 64 && o2 <= 127) ip = a.address;
    }
  }
  return { ip, dns };
}

const ts = tailscaleAddrs();
console.log(`math4ai 개발 서버`);
console.log(`  로컬:       http://localhost:${port}`);
if (ts.ip) console.log(`  Tailscale:  http://${ts.ip}:${port}`);
if (ts.dns) console.log(`  MagicDNS:   http://${ts.dns}:${port}`);
if (!ts.ip && !ts.dns) console.log(`  Tailscale:  (찾지 못함. tailscale이 실행 중인지 확인)`);
