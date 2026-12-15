// Next.js calls onRequestError when a Server Component, Route Handler or Server Action throws.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getPostHogServer } = await import("./lib/posthog-server")
    getPostHogServer()
    // Queued without waiting, so a slow PostHog host never delays boot.
    const { emitPostHogLog } = await import("./lib/posthog-logs")
    emitPostHogLog("info", "server_started", { node_env: process.env.NODE_ENV ?? "development" })
  }
}

export async function onRequestError(
  err: unknown,
  request: { path: string; method: string; headers: Record<string, string | string[] | undefined> },
  context: { routerKind: string; routePath: string; routeType: string }
) {
  if (process.env.NEXT_RUNTIME !== "nodejs") return

  try {
    const { getPostHogServer } = await import("./lib/posthog-server")
    const posthog = getPostHogServer()
    if (!posthog) return

    // Link the error to the browser's PostHog person when its cookie is present.
    let distinctId: string | undefined
    const rawCookie = request.headers.cookie
    const cookieHeader = Array.isArray(rawCookie) ? rawCookie.join("; ") : rawCookie
    const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
    if (cookieHeader && token) {
      const match = cookieHeader.match(new RegExp(`ph_${token}_posthog=([^;]+)`))
      if (match) {
        distinctId = JSON.parse(decodeURIComponent(match[1])).distinct_id
      }
    }

    await posthog.captureExceptionImmediate(err, {
      distinctId,
      properties: {
        request_path: request.path,
        request_method: request.method,
        router_kind: context.routerKind,
        route_path: context.routePath,
        route_type: context.routeType,
      },
    })
  } catch {
    // Error reporting must never break the request.
  }
}
