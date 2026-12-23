// A separate local server on a free port, for the browser checks only.
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

export async function serve() {
  const port = await new Promise((resolve) => {
    const probe = http.createServer().listen(0, () => {
      const free = probe.address().port;
      probe.close(() => resolve(free));
    });
  });
  const script = path.join(fileURLToPath(new URL("..", import.meta.url)), "serve.mjs");
  const child = spawn(process.execPath, [script], { env: { ...process.env, PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((resolve) => child.stdout.once("data", resolve));
  return { url: `http://localhost:${port}`, close: () => child.kill() };
}
