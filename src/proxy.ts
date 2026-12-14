import { brandLogos } from "./components/work/brandLogos";
import { NextRequest, NextResponse } from "next/server";
import { verifyPrivateReviewToken, privateReviewTokenScope, PRIVATE_REVIEW_COOKIE } from "@/lib/private_review_auth";
import { canReviewAsset, permissionReviewAvailable } from "@/lib/permission-review";
import { safeReviewNext } from "@/lib/review-boundary";
import { isPublicProduction } from "@/lib/site/runtime-environment";
import { localAboutDesignPreviewEnabled } from "@/lib/site/local-about-design-preview";

const privateHeaders = { "Cache-Control": "private, no-store", "CDN-Cache-Control": "no-store", "Vercel-CDN-Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow, noarchive", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY" };
const publicHeaders = { "Referrer-Policy": "strict-origin-when-cross-origin", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY" };
const previewPublicHeaders = { ...publicHeaders, "X-Robots-Tag": "noindex, nofollow, noarchive" };
/* Previous buyer allowlist retained for rollback; it did not include /interactive.
const buyerRoutePattern = /^\/(?:$|work(?:\/[^/]+)?\/?$|capabilities(?:\/[^/]+)?\/?$|about\/?$|privacy\/?$|login\/?$|client-login\/?$|contact(?:-test)?\/?$)/;
*/
const buyerRoutePattern = /^\/(?:$|work(?:\/[^/]+)?\/?$|capabilities(?:\/[^/]+)?\/?$|interactive\/?$|about\/?$|how-we-work\/?$|faq\/?$|privacy\/?$|login(?:\/recovery)?\/?$|client-login\/?$|contact(?:-test)?\/?$)/;
const publicRoutePattern = /^\/(?:$|work(?:\/[^/]+)?\/?$|capabilities(?:\/[^/]+)?\/?$|interactive\/?$|about\/?$|how-we-work\/?$|faq\/?$|hello\/?$|privacy\/?$|login(?:\/recovery)?\/?$|client-login\/?$|contact\/?$)/;
const publicMediaPattern = /^\/media\/[a-f0-9]{20}\.(?:webp|png|jpg|mp4|glb)$/;

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const finish = (response: NextResponse, values: Record<string, string>) => {
    for (const [key, value] of Object.entries(values)) response.headers.set(key, value);
    return response;
  };
  const finishPrivate = (response: NextResponse) => finish(response, privateHeaders);
  const finishPublic = (response: NextResponse) => finish(response, isPublicProduction() ? publicHeaders : previewPublicHeaders);

  // HTTP redirect preserves inbound fragments; the FAQ adapter forwards moved process anchors.
  if (/^\/how-we-work\/?$/.test(pathname)) return finishPublic(NextResponse.redirect(new URL("/faq" + request.nextUrl.search, request.url), 308));

  /* Previous local review model gate retained for restoration.
  // One authored model for loopback-only header review; never open /models globally.
  if (pathname === "/models/RVA_Logo_010_spin_loop_001.glb" && !isPublicProduction() &&
      (process.env.NODE_ENV === "development" || process.env.RVA3D_HEADER_LOGO_REVIEW === "1") &&
      /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(request.headers.get("host") || "")) return finishPrivate(NextResponse.next());

  */
  // Owner-approved public logo only; other models and all private routes stay gated.
  if (pathname === "/models/RVA_Logo_010_spin_loop_001.glb") return finishPublic(NextResponse.next());

  // Exact owner-approved email signature PNG; other logo assets remain private.
  if (pathname === "/assets/images/logos/email-signature-logo.png") return finishPublic(NextResponse.next());

  // Exact App Router icon routes only; all other publication boundaries remain unchanged.
  if (pathname === "/icon.png" || pathname === "/apple-icon.png") return finishPublic(NextResponse.next());
  // Noise Tech uses this exact processed public brand mark as its outcome-section label.
  if (pathname === "/media/brand_logos/capri-sun.webp") return finishPublic(NextResponse.next());
  // Exact processed marks used by the editorial case sections.
  if (["/media/brand_logos/axe.webp", "/media/brand_logos/twist.webp", "/media/brand_logos/wawa.webp"].includes(pathname)) return finishPublic(NextResponse.next());
  // Only the restored ribbon manifest and the supplied DESMI section mark.
  if (pathname === "/media/brand_logos/desmi.webp" || brandLogos.some(logo => logo.src === pathname)) return finishPublic(NextResponse.next());
  // Code, approved buyer pages, allowlisted media keys, fonts, metadata and the site favicon are public.
  if (pathname.startsWith("/_next/static/") || pathname.startsWith("/site-assets/") || pathname.startsWith("/fonts/Geist/") || pathname.startsWith("/fonts/Geist_Mono/") || pathname === "/favicon.ico") return NextResponse.next();
  if (publicRoutePattern.test(pathname) || pathname === "/sitemap.xml") return finishPublic(NextResponse.next());
  if (publicMediaPattern.test(pathname)) return finishPublic(NextResponse.next());
  if (pathname === "/robots.txt") return finishPublic(new NextResponse(
    isPublicProduction()
      ? "User-agent: *\nDisallow: /review/\nDisallow: /api/\nSitemap: https://www.rva3d.com/sitemap.xml\n"
      : "User-agent: *\nDisallow: /\n",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  ));

  if (pathname === "/review/login" || pathname === "/review/auth") return finishPrivate(NextResponse.next());

  // Exact local About design exception, enabled only by the loopback launcher.
  if (pathname === "/review/about-team") {
    if (!localAboutDesignPreviewEnabled() || !/^(?:localhost|127\.0\.0\.1|\[::1\])$/i.test(request.nextUrl.hostname)) return finishPrivate(new NextResponse(null, { status: 404 }));
    return finishPrivate(NextResponse.next());
  }

  const token = request.cookies.get(PRIVATE_REVIEW_COOKIE)?.value;
  const authenticated = !!token && verifyPrivateReviewToken(token);
  const scope = token ? privateReviewTokenScope(token) : null;
  /* Previous password-required About gate retained for restoration.
  // Exact About layout fixture: existing review auth, loopback only, never public production.
  if (pathname === "/review/about-team") {
    if (isPublicProduction() || !/^(?:localhost|127\.0\.0\.1|\[::1\])$/i.test(request.nextUrl.hostname)) return finishPrivate(new NextResponse(null, { status: 404 }));
    if (!authenticated) return finishPrivate(NextResponse.redirect(new URL("/review/login?next=" + encodeURIComponent("/review/about-team"), request.url), 303));
    return finishPrivate(NextResponse.next());
  }
  */
  if (pathname.startsWith("/review/projects/")) {
    const slug = pathname.slice("/review/projects/".length).replace(/\/$/, "");
    if (!permissionReviewAvailable(slug)) return finishPrivate(new NextResponse(null, { status: 404 }));
    if (!token || !verifyPrivateReviewToken(token, Date.now(), slug)) return finishPrivate(NextResponse.redirect(new URL("/review/login?next=" + encodeURIComponent(safeReviewNext(pathname)), request.url), 303));
    return finishPrivate(NextResponse.next());
  }
  if (pathname.startsWith("/review/assets/")) return finishPrivate(canReviewAsset(scope, pathname.slice("/review/assets/".length)) ? NextResponse.next() : new NextResponse(null, { status: 404 }));
  if (pathname === "/review/logout") return finishPrivate(scope ? NextResponse.next() : new NextResponse(null, { status: 404 }));
  if (pathname === "/review" || pathname === "/review/") return finishPrivate(NextResponse.redirect(new URL("/review/site/", request.url), 303));
  if (pathname.startsWith("/review/site")) {
    if (!authenticated) return finishPrivate(NextResponse.redirect(new URL("/review/login?next=" + encodeURIComponent(safeReviewNext(pathname + request.nextUrl.search)), request.url), 303));
    const target = request.nextUrl.clone(); target.pathname = pathname.slice("/review/site".length) || "/";
    // Only the intended buyer routes may be reached through the review adapter.
    if (!buyerRoutePattern.test(target.pathname)) return finishPrivate(new NextResponse("Page not found", { status: 404 }));
    return finishPrivate(NextResponse.rewrite(target));
  }
  if (pathname.startsWith("/review/assets/") || pathname.startsWith("/review/media/") || pathname === "/review/logout") {
    return finishPrivate(authenticated ? NextResponse.next() : new NextResponse(null, { status: 404 }));
  }
  // Deny drafts, legacy APIs, non-allowlisted media paths and optimizer bypasses.
  return finishPrivate(new NextResponse("Not found", { status: 404 }));
}
export const config = { matcher: ["/:path*"] };

/* Previous candidate baseline retained for restoration.
import { NextResponse } from "next/server";

export function proxy() {
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export const config = {
  matcher: ["/review/:path*"],
};

*/
