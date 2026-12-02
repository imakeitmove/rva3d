import { HeaderLogoReview } from "./HeaderLogoReview";
import { Brand } from "./Brand";
import { consultationUrl } from "@/lib/site/booking.mjs";
import { siteHref } from "@/lib/site/paths";
// Contact remains the single prominent header CTA on desktop and mobile.
// Previous links also included ["/#contact", "Contact"], duplicating that action.
// Previous order/labels: Work, Capabilities, About, Client login.
const links = [["/capabilities", "Capabilities"], ["/work", "Case Studies"], ["/about", "About"], ["/login", "Client Login"]];
export function Header() {
  return <><a className="skip-link" href="#main">Skip to content</a><header className="site-header"><div className="frame header-inner">
    <a className="brand" href={siteHref()} aria-label="RVA3D home">{/* Previous gate: NODE_ENV=development or RVA3D_HEADER_LOGO_REVIEW=1. Public enhancement now keeps its static child until ready. */}<HeaderLogoReview><Brand accent /></HeaderLogoReview></a>
    <nav className="primary-nav" aria-label="Primary navigation">{links.map(([path, label]) => <a key={path} className={path === "/login" ? "nav-client-login" : undefined} href={siteHref(path)}>{label}</a>)}</nav>
    <a href={consultationUrl} className="header-inquiry">Schedule a call <span aria-hidden="true">&#8599;</span></a>
    <details className="v-mobile-nav"><summary aria-label="Open navigation"><span className="hamburger" aria-hidden="true"><i /><i /><i /></span></summary><nav aria-label="Mobile navigation">{links.map(([path, label]) => <a key={path} className={path === "/login" ? "nav-client-login" : undefined} href={siteHref(path)}>{label}</a>)}</nav></details>
  </div></header></>;
}

// Previous contact CTA to /#contact: Get in touch.
