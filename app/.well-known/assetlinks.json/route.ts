// Digital Asset Links: proves the Google Play app owns this website, so it opens full-screen
// (no browser address bar). Set in Vercel env:
//   ANDROID_PACKAGE  e.g. in.psquare.feeskanakku
//   ANDROID_SHA256   SHA-256 signing fingerprint(s) from PWABuilder / Play Console (comma-separated)
// (read at build time — redeploy after changing them)
export function GET() {
  const pkg = process.env.ANDROID_PACKAGE?.trim() || "in.psquare.feeskanakku";
  const prints = (process.env.ANDROID_SHA256 || "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
  const body = prints.length
    ? [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: prints } }]
    : [];
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=300" } });
}

