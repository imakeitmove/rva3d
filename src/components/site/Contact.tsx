import Image from "next/image";
import { consultationUrl } from "@/lib/site/booking.mjs";
import styles from "./Contact.module.css";
import data from "@/content/site/home.generated.json";
import { Brand } from "./Brand";
import { InquiryForm } from "./InquiryForm";
import { siteHref } from "@/lib/site/paths";
import { publicInquiryDeliveryEnabled } from "@/lib/site/runtime-environment";
// import data from "@/content/site/home.generated.json"; // Previous colored artwork.
export function Contact({ testMode = false }: { testMode?: boolean }) {
  return (
    <section className="v-contact" id="contact" data-tone="void">
      <div className="v-frame v-contact-grid">
        <div className="v-contact-copy">
          {/* Previous: <img className="v-contact-logo" src={data.logoStill} alt="RVA3D" width={280} height={96} /> */}
          <Image className="v-contact-logo" data-brand-artwork="contact" src={data.logoStill} alt="RVA3D" width={1172} height={352} unoptimized />
          <p className="label">THE IDEA IS NOT THE PROBLEM.</p><h2>Add<br /><em>dimension</em><br />to your work.</h2>
        </div>
        <div className={styles.actions}>
          <p className={styles.invitation}>Bring a rough idea, a creative challenge, or a brief. We’ll talk through what you want to accomplish and where <Brand /> can help.</p>
          <a className="button" href={consultationUrl}>Schedule a conversation <span aria-hidden="true">↗</span></a>
          <p className={styles.bookingInfo}>30 minutes · Zoom · No obligation<br />No finished brief required.</p>
          <details className={styles.message}>
            <summary>Prefer to send us a message?</summary>
            <InquiryForm testMode={testMode} sendingEnabled={publicInquiryDeliveryEnabled()} />
          </details>
          <address><a href="mailto:hello@rva3d.com">hello@rva3d.com</a><a href="tel:+18043928183">(804) 392-8183</a></address>
        </div>
      </div>
      <footer className="v-frame v-footer"><div><Brand /><span>Richmond, VA</span></div><nav className="v-footer-links" aria-label="Studio information">{/* Previous process navigation retained for restoration: <a href={siteHref("/faq#process")}>How we work</a> */}<a href={siteHref("/about")}>About</a><a href={siteHref("/faq")}>FAQ</a><a href={siteHref("/about#collaborate")}>{/* Previous label retained: Collaborate with <Brand /> */}Collaborate</a></nav><small>© 2026 Make It Move, LLC. All rights reserved.</small></footer>
    </section>
  );
}

// Copy audit 2026-09-16: replaced passages retained for editorial rollback.
// <Brand /> brings ideas to life with 3D animation, motion graphics, VFX, and interactive media.

// Previous contact copy and always-open form placement:
//     <p>Bring the brief, the rough idea or the part that has you stuck. We’ll work out where <Brand /> can help and what comes next.</p>
//     <address><a href="mailto:hello@rva3d.com">hello@rva3d.com ↗</a><a href="tel:+18043928183">(804) 392-8183</a></address>
//   </div>{/* Previous UI launch gate: process.env.RVA3D_PUBLIC_LAUNCH_ENABLED === "1". */}<InquiryForm testMode={testMode} sendingEnabled={publicInquiryDeliveryEnabled()} /></div>
