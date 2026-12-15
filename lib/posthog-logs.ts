import { SeverityNumber, type AnyValueMap, type Logger } from "@opentelemetry/api-logs"
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http"
import { resourceFromAttributes } from "@opentelemetry/resources"
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs"

// Dedicated PostHog log exporter. Only lines emitted through emitPostHogLog() leave the app;
// the app's existing console output is not routed here. Node.js runtime only.
let provider: LoggerProvider | null = null
let logger: Logger | null = null

function getLogger(): Logger | null {
  if (logger) return logger
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, "")
  if (!token || !host) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN and NEXT_PUBLIC_POSTHOG_HOST variables required by PostHog logs are missing or un-configured, this causes logs to be silently missed. This warning stops appearing once they are configured"
      )
    }
    return null
  }

  provider = new LoggerProvider({
    resource: resourceFromAttributes({
      "service.name": "just-acoustics-web",
      "deployment.environment": process.env.NODE_ENV ?? "development",
    }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host}/i/v1/logs`,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        }),
      }),
    ],
  })
  // Take the logger from our own provider, not the global logs API.
  logger = provider.getLogger("just-acoustics-web")

  // Flush anything still queued when the process winds down; bounded so it can never hang exit.
  process.once("beforeExit", () => {
    void Promise.race([provider?.shutdown(), new Promise((resolve) => setTimeout(resolve, 3000))]).catch(() => {})
  })
  return logger
}

// Queues one log line and returns immediately. Never throws and never waits on delivery.
export function emitPostHogLog(severity: "info" | "warn" | "error", body: string, attributes?: AnyValueMap) {
  try {
    getLogger()?.emit({
      body,
      severityNumber:
        severity === "error" ? SeverityNumber.ERROR : severity === "warn" ? SeverityNumber.WARN : SeverityNumber.INFO,
      severityText: severity.toUpperCase(),
      attributes,
    })
  } catch {
    // Logging must never break the app.
  }
}

// For short-lived route handlers: call inside after() so the response is not held up.
export async function flushPostHogLogs() {
  try {
    await Promise.race([provider?.forceFlush(), new Promise((resolve) => setTimeout(resolve, 2000))])
  } catch {
    // Delivery problems must never fail the request.
  }
}
