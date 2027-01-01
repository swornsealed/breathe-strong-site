const origins = [
  "https://breathestrong.com.au",
  "https://www.breathestrong.com.au",
];
const watches = [
  "none",
  "Apple Watch",
  "Garmin",
  "Samsung Galaxy Watch",
  "Google Pixel Watch",
  "Fitbit",
  "Other watch or ring",
];
function reply(status) {
  return Response.json(
    { accepted: status === 200 },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
function validString(s, n) {
  return typeof s === "string" && s.length <= n && !/[\x00-\x1f\x7f]/.test(s);
}
function valid(d) {
  return (
    d &&
    !d.website &&
    d.consent === true &&
    validString(d.firstName, 60) &&
    d.firstName.trim() &&
    validString(d.email, 254) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()) &&
    ["iPhone", "Android"].includes(d.platform) &&
    watches.includes(d.watch) &&
    validString(d.phoneModel ?? "", 80) &&
    validString(d.watchModel ?? "", 80) &&
    ["", "Yes", "No", "Maybe"].includes(d.interest ?? "")
  );
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname != "/api/testers") return reply(404);
    if (request.method !== "POST") return reply(405);
    if (
      !origins.includes(url.origin) ||
      request.headers.get("origin") !== url.origin
    )
      return reply(403);
    if (
      request.headers.get("content-type")?.split(";")[0] !== "application/json"
    )
      return reply(415);
    if (!request.body || request.headers.get("content-encoding"))
      return reply(400);
    try {
      const reader = request.body.getReader(),
        decoder = new TextDecoder();
      let size = 0,
        body = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 4096) {
          await reader.cancel();
          return reply(413);
        }
        body += decoder.decode(value, { stream: true });
      }
      let d;
      try {
        d = JSON.parse(body + decoder.decode());
      } catch {
        return reply(400);
      }
      if (!valid(d)) return reply(400);
      if (!(await env.LIMITER.limit({ key: url.pathname })).success)
        return reply(429);
      const wearable = d.watch !== "none";
      // A retry must never overwrite someone else's application or reveal membership.
      const result = await env.DB.prepare(
        "INSERT INTO applications(first_name,email,platform,phone_model,watch,watch_model,watch_interest) VALUES(?,?,?,?,?,?,?) ON CONFLICT(email,platform) DO NOTHING",
      )
        .bind(
          d.firstName.trim(),
          d.email.trim().toLowerCase(),
          d.platform,
          d.phoneModel?.trim() || null,
          d.watch,
          wearable ? d.watchModel?.trim() || null : null,
          wearable ? d.interest || null : null,
        )
        .run();
      return reply(result.success ? 200 : 503);
    } catch {
      return reply(503);
    }
  },
};
