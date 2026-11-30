// 개발용 정적 서버 (의존성 없음): bun dev  또는  bun serve.ts [포트]
import { resolve, join, sep } from "node:path";

const root = resolve(import.meta.dir);
const port = Number(process.argv[2] ?? process.env.PORT ?? 8000);
const TYPES: Record<string, string> = { ".webmanifest": "application/manifest+json", ".mjs": "text/javascript" };

Bun.serve({
  port,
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

console.log(`math4ai → http://localhost:${port}`);
