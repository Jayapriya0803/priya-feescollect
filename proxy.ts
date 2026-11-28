import { NextResponse, type NextRequest } from "next/server";

// /admin is protected with HTTP Basic auth: any username, password = ADMIN_PASSWORD.
function adminAllowed(req: NextRequest) {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  const h = req.headers.get("authorization") ?? "";
  if (!pw || !h.startsWith("Basic ")) return false;
  try {
    const decoded = atob(h.slice(6));
    return decoded.slice(decoded.indexOf(":") + 1) === pw;
  } catch {
    return false;
  }
}

// Real HTTP redirects (work in every browser, even if page scripts fail to run).
// The accounts page itself checks login/payment with the server and redirects as needed.
export function proxy(req: NextRequest) {
  // Opened from the Google Play app (TWA)? Its start URL is /?app=android, and Chrome sends an
  // android-app:// referrer on launch. Remember it in a cookie (so prices and payment are hidden
  // in the app) and reload once so this very first page already sees the cookie.
  const fromApp = req.nextUrl.searchParams.get("app") === "android" || (req.headers.get("referer") ?? "").startsWith("android-app://");
  if (fromApp && req.cookies.get("fees_app")?.value !== "1" && req.method === "GET") {
    const url = req.nextUrl.clone();
    url.searchParams.delete("app");
    const res = NextResponse.redirect(url, 303);
    res.cookies.set("fees_app", "1", { path: "/", maxAge: 60 * 60 * 24 * 365 * 5, sameSite: "lax", secure: true });
    return res;
  }
  return route(req);
}

function route(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin" || pathname === "/api/admin") {
    if (adminAllowed(req)) return NextResponse.next();
    return new NextResponse("Login required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Fees admin"' } });
  }
  const loggedIn = req.cookies.has("fees_session");
  if (pathname === "/" && loggedIn) return NextResponse.redirect(new URL("/fees.html", req.url), 303);
  if ((pathname === "/pay" || pathname === "/change-password") && !loggedIn) return NextResponse.redirect(new URL("/login", req.url), 303);
  return NextResponse.next();
}

export const config = { matcher: ["/", "/pay", "/change-password", "/login", "/signup", "/fees.html", "/admin", "/api/admin"] };
