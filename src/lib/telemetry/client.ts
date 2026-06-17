"use client";

export function trackProductEvent(name: string, properties?: Record<string, string | number | boolean>) {
  fetch("/api/telemetry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      route: window.location.pathname,
      properties,
    }),
    keepalive: true,
  }).catch(() => {
    // Analytics should never block the product action.
  });
}
