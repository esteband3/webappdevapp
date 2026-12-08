// Serves the built app over HTTPS, so everything between the browser and the
// server is encrypted. Run "npm run build" first, then "npm run start:https".
// TLS_KEY_FILE and TLS_CERT_FILE in .env.local point to the key and certificate.
// See README.md for how to create a self-signed pair for a demonstration.
import { readFileSync } from "node:fs";
import { createServer } from "node:https";
import next from "next";

const { TLS_KEY_FILE = "certificates/key.pem", TLS_CERT_FILE = "certificates/cert.pem" } = process.env;
const port = Number(process.env.PORT || 3443);

let tls;
try {
  tls = { key: readFileSync(TLS_KEY_FILE), cert: readFileSync(TLS_CERT_FILE) };
} catch (error) {
  console.error(`Could not read the TLS key or certificate (${error.message}). See "HTTPS" in README.md.`);
  process.exit(1);
}

const app = next({ dev: false, hostname: "localhost", port });
const handle = app.getRequestHandler();
await app.prepare();

createServer(tls, (req, res) => {
  // Tells browsers to keep using HTTPS for this site. Must be set before Next.js starts the response.
  res.setHeader("Strict-Transport-Security", "max-age=31536000");
  handle(req, res);
}).listen(port, () => console.log(`> Ready on https://localhost:${port}`));
