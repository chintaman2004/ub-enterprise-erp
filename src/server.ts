import http from "node:http";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
throw new Error("DATABASE_URL is missing. Ensure .env.local is loaded.");
}

const pool = new Pool({ connectionString: databaseUrl });
const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
if (req.url === "/health") {
try {
  const result = await pool.query("SELECT current_database() AS db_name, NOW() AS server_time");
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true, neon: result.rows[0] }));
  return;
} catch (err) {
  res.writeHead(500, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: false, error: (err as Error).message }));
  return;
}
}
res.writeHead(200, { "Content-Type": "text/plain" });
res.end("ub-enterprise-erp running");
});

async function start() {
const check = await pool.query("SELECT current_database() AS db_name");
console.log("Connected to Neon database:", check.rows[0].db_name);
server.listen(port, () => {
console.log("Server listening on http://localhost:" + port);
});
}

start().catch((err) => {
console.error("Startup failed:", err);
process.exit(1);
});
