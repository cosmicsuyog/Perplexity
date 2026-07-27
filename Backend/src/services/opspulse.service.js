const getIntakeUrl = () => {
  const baseUrl = process.env.OPSPULSE_URL?.replace(/\/$/, "");
  if (!baseUrl) return null;
  return `${baseUrl}/api/errors/intake`;
};

export async function reportErrorToOpsPulse({
  service = "perplexity-backend",
  error,
  statusCode = 500,
  stackTrace,
  metadata = {},
}) {
  const apiKey = process.env.OPSPULSE_API_KEY;
  const intakeUrl = getIntakeUrl();

  if (!intakeUrl || !apiKey) {
    console.warn(
      "[OpsPulse] Skipping error report — set OPSPULSE_URL and OPSPULSE_API_KEY in .env"
    );
    return { ok: false, skipped: true };
  }

  const payload = {
    service,
    error: typeof error === "string" ? error : error?.message || "Unknown error",
    statusCode,
    stackTrace: stackTrace || (error instanceof Error ? error.stack : undefined),
    metadata,
  };

  try {
    const response = await fetch(intakeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    const body = await response.text();

    if (!response.ok) {
      console.error("[OpsPulse] Intake failed:", response.status, body);
      return { ok: false, status: response.status, body };
    }

    console.log("[OpsPulse] Error reported successfully");
    return { ok: true, status: response.status, body };
  } catch (err) {
    console.error("[OpsPulse] Failed to reach intake endpoint:", err.message);
    return { ok: false, error: err.message };
  }
}

export async function sendTestErrorToOpsPulse() {
  const testError = new Error("Perplexity backend OpsPulse integration test");
  testError.stack = [
    "Error: Perplexity backend OpsPulse integration test",
    "    at sendTestErrorToOpsPulse (src/services/opspulse.service.js)",
    "    at GET /api/test/opspulse (src/app.js)",
  ].join("\n");

  return reportErrorToOpsPulse({
    service: "perplexity-backend",
    error: testError,
    statusCode: 500,
    metadata: {
      source: "manual-test",
      timestamp: new Date().toISOString(),
    },
  });
}
