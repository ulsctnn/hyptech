// Lights the background comet must keep clear of, besides [data-glow] elements: functions that return the
// light's circle on screen ({ x, y, r } in CSS px) or null while it is not showing. Shared between the
// dynamically imported scene modules (one module instance per page load).
export const lights = new Set()
