import posthog from "posthog-js";

const productionHost = "bigpond.feuer.dev";

export function startAnalytics() {
  if (location.hostname !== productionHost) return;
  posthog.init("phc_CBDTT8y2Z6GfTkCNwmxPNY4x3hQDHjeUqBDZCUm2QZ9w", {
    api_host: "https://eu.i.posthog.com",
    cookieless_mode: "always",
  });
}

const roughly = (degrees: number) => Math.round(degrees * 10) / 10;

export function captureMapPick(lng: number, lat: number) {
  if (!posthog.__loaded) return;
  posthog.capture("map_pick", { lng: roughly(lng), lat: roughly(lat) });
}
