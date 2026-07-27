import "dotenv/config";

const apiKey = process.env.OPSPULSE_API_KEY;
const candidates = [
  process.env.OPSPULSE_URL,
  "http://localhost:5000",
  "http://localhost:3001",
  "http://localhost:4000",
  "http://localhost:8080",
  "http://127.0.0.1:5000",
].filter(Boolean);

const payload = {
  service: "perplexity-backend",
  error: "Perplexity backend OpsPulse integration test",
  statusCode: 500,
  stackTrace: "Error: test\n    at test-opspulse.js",
  metadata: { source: "cli-test", timestamp: new Date().toISOString() },
};

for (const base of [...new Set(candidates)]) {
  const url = `${base.replace(/\/$/, "")}/api/errors/intake`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });
    const body = await res.text();
    console.log(`\n${url}`);
    console.log(`Status: ${res.status}`);
    console.log(`Body: ${body.slice(0, 300)}`);
    if (res.ok) process.exit(0);
  } catch (err) {
    console.log(`\n${url}`);
    console.log(`Error: ${err.message}`);
  }
}

console.log("\nNo OpsPulse server responded successfully. Update OPSPULSE_URL in Backend/.env");
process.exit(1);
