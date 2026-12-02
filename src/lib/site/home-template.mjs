// Previous capabilities heading: More motion. More depth. More ways to share the idea.
// Previous disclosure placement: between #work and #about; now follows the capability samples.
// Previous label: Does RVA3D make sense for this? Previous indicator: ›.
// Public-safety audit 2026-09-15; previous wording retained for reference:
// "Led by Deven Langston, ${brandName()} brings 20 years of experience"
// Public-safety audit 2026-09-15; previous wording retained for reference:
// "Selected 3D animation and motion work by ${brandName()}."
// Public-safety audit 2026-09-15; previous wording retained for reference:
// "${brandName()} — selected animation & motion"
// Previous home action: link("#contact", "Get in touch", "button").
import { consultationUrl } from "./booking.mjs";
import { brandName, brandTextHtml, escapeHtml as e } from "./brand.mjs";

import { icon } from "../../../public/site-assets/v004_icons.js";

const arrow = '<span aria-hidden="true">↗</span>';
const link = (href, text, cls = "v-link") => `<a class="${cls}" href="${e(href)}">${e(text)} ${arrow}</a>`;
export function filmMarkup(media, name = "hero", label = media.title) {
  return `<div class="v-player" data-player="${name}"><div class="v-picture">
    <video playsinline muted preload="none" poster="${e(media.poster?.src || "")}" ${media.loop ? "loop" : ""} aria-label="${e(label)}"><source src="${e(media.src)}" type="video/mp4"></video>
    <button class="v-fullscreen custom-control" type="button" aria-label="Enter reel fullscreen">${arrow}</button>
    <button class="v-play custom-control" type="button" data-action="play" aria-label="Play ${e(label)}">${icon("play")}</button>
    <button class="v-sound custom-control" type="button" data-action="sound" aria-label="Unmute ${e(label)}" aria-pressed="false">${icon("muted")}</button>
    <p class="v-player-status" role="status"></p></div></div>`;
}

// Previous hiring-fit presentation retained for reference; replaced by the accessible disclosure.
// <section class="v-fit" id="fit" data-tone="paper" aria-labelledby="fit-title"><div class="v-frame v-fit-grid"><div class="v-fit-intro"><p class="label">A good time to call</p><h2 id="fit-title">When ${brandName()} makes sense.</h2><p>Start with the problem, not the software. These are the situations where our mix of visual disciplines is especially useful.</p><a class="editorial-link v-fit-link" href="https://www.rva3d.com/how-we-work">How we work <span aria-hidden="true">↗</span></a></div><ul class="v-fit-list"><li>You need to explain a product, mechanism, process or space that conventional production cannot show clearly.</li><li>Campaign or brand work needs to move, transform or feel more visually distinctive.</li><li>You need to show something that does not exist yet, cannot be filmed or would be impractical to shoot.</li><li>Existing footage needs extending, replacing, integrating, cleaning up or otherwise making believable.</li><li>An agency, production company or internal creative team needs senior 3D, motion or visualization capacity without bringing in a large studio.</li><li>A project needs design, 3D, animation, compositing, visualization or interactive work handled as one coherent engagement.</li></ul></div></section>
export function v008Page(data, { header, tokens }) {
  const first = data.hero[0];
  // Previous wording retained for rollback: "imagine what an animation could say."
  // Previous opening service copy retained for editorial rollback:
  // RVA3D creates 3D animation, product visualization, motion design and VFX for campaigns, launches and technical stories. Bring an early idea or an existing production that needs experienced hands.
  const body = `<section class="v-opening" data-tone="void" id="reel-section"><div class="v-hero-firstview"><div class="v-broad">
    <div class="v-kicker"><span>3D visualization, animation & motion design</span><a href="#work" id="hero-case-link">See case studies</a></div>
    <div class="v-hero-stage">${filmMarkup(first)}</div>
    <div class="v-film-caption"><p id="hero-title">RVA3D — selected animation & motion</p><span id="hero-count">1 / ${data.hero.length}</span></div>
    <p class="sr-only" id="hero-announcement" role="status"></p>
    <details class="v-film-details"><summary>Film details</summary><p id="hero-description">Selected 3D animation, visualization and motion design. Explore the case studies for our role and project credits.</p></details>
    </div><div class="v-frame v-tagline-unit"><div class="v-hero-copy"><h1><span>If a picture is worth a thousand words,</span> <strong>imagine what an <em>animation</em> can say.</strong></h1></div>
    <div class="v-intro"><p>${brandName(true)} is a Richmond, Virginia studio creating 3D animation, product and technical visualization, motion graphics and VFX. Bring an early idea or an existing production that needs experienced hands.</p><div class="v-intro-anchors"><img class="v-intro-logo" data-brand-artwork="home-intro" src="${data.logoStill}" alt="RVA3D" width="1172" height="352">${link(consultationUrl, "Schedule a conversation", "button")}</div></div></div></div></section>
    <!-- V005 standalone logo separator retained in archived template; V007 places the exact mark in the intro row. -->
    <section class="v-ribbon-section" data-tone="void" aria-label="Finished work gallery"><div class="v-ribbon" id="ribbon" tabindex="-1"><div class="v-ribbon-track">${data.ribbon.map((item, i) => `<button class="v-thumb" type="button" data-index="${i}" data-media-id="${e(item.id)}" aria-label="View ${e(item.alt || item.title)}" aria-expanded="false" aria-controls="inline-viewer"><img src="${e(item.thumbnail || item.poster?.src || item.src)}" alt="" width="320" height="180" loading="lazy" decoding="async" style="object-position:${e(item.focalPoint)}"></button>`).join("")}</div></div>
    <section id="inline-viewer" class="v-viewer" aria-label="Selected gallery media" hidden><div class="v-viewer-inner"><div class="v-viewer-stage"><div class="v-viewer-backdrop" aria-hidden="true"></div><button type="button" class="v-circle" id="viewer-prev" aria-label="Previous gallery item"><span aria-hidden="true">&#9664;</span></button><div class="v-viewer-media"></div><button type="button" class="v-circle" id="viewer-next" aria-label="Next gallery item"><span aria-hidden="true">&#9654;</span></button><button type="button" id="viewer-fullscreen" class="v-viewer-fullscreen" aria-label="Enter gallery fullscreen">${arrow}</button></div></div></section><p class="sr-only" id="gallery-announcement" role="status"></p></section>
    <section class="v-band" id="statement" data-tone="purple" data-mode="phrase"><h2 class="v-band-tagline"><span class="sr-only">Add dimension to your work.</span><span class="v-band-reserve" aria-hidden="true">${data.phrases.map(item => `<span>${e(item.before)}<strong>${e(item.emphasis)}</strong>${e(item.after)}</span>`).join("")}</span><span id="band-phrase" aria-hidden="true">Add <strong>dimension</strong> to your work.</span></h2><div class="v-purple-info" id="purple-info" inert aria-hidden="true"><div class="v-info-left"><button type="button" class="v-viewer-close" id="viewer-close" aria-label="Close gallery"><span aria-hidden="true">&#215;</span></button><div><h3 id="viewer-title"></h3><!-- V005 description omitted in V006. --><p id="viewer-meta" class="label"></p></div></div><a id="viewer-case" class="v-link" hidden>See case study <span aria-hidden="true">↗</span></a></div></section>
    <section class="v-capabilities" id="capabilities" data-tone="paper"><div class="v-frame"><div class="v-section-top"><h2>Our work will make your work more compelling.</h2>${link("https://www.rva3d.com/capabilities", "All capabilities")}</div>
    <div class="v-sampler">${data.sampler.map((item, i) => `<article><div class="v-sample-media"><video muted playsinline loop preload="none" poster="${item.poster}" width="${item.width}" height="${item.height}" aria-label="${e(item.alt)}" data-loop="${i}" data-src="${item.src}"><source src="${item.src}" type="video/mp4"></video><button type="button" class="v-loop-toggle custom-control" aria-label="Pause ${e(item.title)} example" aria-pressed="false">${icon("play")}</button></div><h3>${link(`https://www.rva3d.com/capabilities#${item.slug}`, item.title)}</h3><p>${brandTextHtml(item.copy)}</p></article>`).join("")}</div><!-- Former global sampler pause removed; individual playback intent remains authoritative. -->
    <section class="v-fit v-fit-disclosure" id="fit" data-tone="paper" aria-labelledby="fit-title">
      <details id="hiring-fit"><summary id="fit-title" aria-expanded="false" aria-controls="fit-answer"><span>When ${brandName()} makes sense for you</span><span class="v-fit-indicator" aria-hidden="true"><span>↓</span></span></summary>
      <p class="v-fit-hint">A few situations where we're especially useful.</p>
      <div id="fit-answer" class="v-fit-answer"><div>
        <h3>Make complex ideas easy to see.</h3><p>A product, mechanism, process or space needs explaining. Something does not exist yet, cannot be filmed or would be impractical to shoot.</p>
        <h3>Make the footage work.</h3><p>A shot needs a new element, a surface replacement or cleanup that holds up in motion.</p>
      </div><div>
        <h3>Bring more range to the project.</h3><p>A campaign needs design, animation and compositing to work together, from the first visual direction to the final formats.</p>
        <h3>Add senior capacity, without a large studio.</h3><p>Your agency or in-house team needs someone who can take ownership of a difficult asset, shot or sequence within your production workflow.</p>
      </div></div>
      <a class="editorial-link v-fit-link" href="https://www.rva3d.com/faq#process">How we work <span aria-hidden="true">↗</span></a></details>
    </section>
</div></section>
    <section data-project-gallery data-project-mode="sampler" data-project-group-size="2" class="v-work" id="work" data-tone="void"><div class="v-frame"><div class="v-section-top"><h2><span>The proof</span><br>is in the pixels.</h2>${link("https://www.rva3d.com/work", "View all work", "v-explore-link")}</div><!-- V007 removes the non-interactive taxonomy strip. -->
    <div class="v-cases" data-project-cards>${data.cases.map((item, i) => `<article class="v-case" data-project-card data-case="${item.slug}" ${i > 1 ? "hidden" : ""}><p class="v-case-role"><span class="label">${e(item.contextLine)}</span></p><a class="v-case-image" href="/project/${item.slug}" tabindex="-1" aria-hidden="true"><img src="${item.cover.src}" alt="" width="${item.cover.width}" height="${item.cover.height}" loading="lazy" style="object-fit:${item.fit};object-position:${item.focalPoint}"></a><div class="v-case-heading"><h3><a href="/project/${item.slug}">${brandTextHtml(item.publicHeadline)}</a></h3></div><p class="v-case-summary">${brandTextHtml(item.summary)}</p>${link(`/project/${item.slug}`, "See case study", "v-case-study-link")}</article>`).join("")}</div><div class="v-case-controls" data-project-controls hidden><button class="v-circle" type="button" id="case-prev" data-project-direction="previous" aria-label="Previous featured projects"><span aria-hidden="true">&#9664;</span></button><button class="v-circle" type="button" id="case-next" data-project-direction="next" aria-label="Next featured projects"><span aria-hidden="true">&#9654;</span></button><button class="v-circle" type="button" id="case-down" data-project-direction="down" aria-label="Show next two featured projects"><span aria-hidden="true">↓</span></button></div><p class="sr-only" id="case-announcement" data-project-announcement role="status" aria-atomic="true"></p></div></section>
    <section class="v-about" id="about" data-tone="paper"><div class="v-about-clip"><div class="v-frame v-about-grid"><div class="v-portrait"><img src="/private/deven_portrait.webp" alt="Deven Langston, RVA3D founder" width="955" height="1000" loading="lazy"></div><div class="v-about-editorial"><!-- V004 has no About eyebrow; approved wording restored. --><h2>Rendered with <em>confidence.</em></h2><p>Deven Langston, founder and creative lead of ${brandName()}, brings 20 years of experience in animation, motion design and 3D production. Work directly with Deven from the first conversation through final delivery.</p></div></div></div></section>
    <section class="v-contact" id="contact" data-tone="void"><div class="v-frame v-contact-grid"><div class="v-contact-copy"><img class="v-contact-logo" src="${data.logoStill}" alt="RVA3D" width="280" height="96"><p class="label">THE IDEA IS NOT THE PROBLEM.</p><h2>Add<br><em>dimension</em><br>to your work.</h2><p>${brandName()} brings ideas to life with 3D animation, motion graphics, VFX, and interactive media.</p><address><a href="mailto:hello@rva3d.com">hello@rva3d.com ↗</a><a href="tel:+18043928183">(804) 392-8183</a></address></div><div class="v-contact-form"><h2>Ready to say hello?</h2><form id="inquiry" aria-describedby="form-notice"><p id="form-notice" class="form-notice">Design preview — this form does not send.</p><div class="form-row"><label>Name<input name="name" autocomplete="name" required maxlength="100"></label><label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label></div><div class="form-row"><label>Company <span>(optional)</span><input name="company" autocomplete="organization" maxlength="150"></label><label>What can we help with?<select name="inquiryType" required><option value="">Select one</option><option>3D visualization</option><option>Product or technical animation</option><option>Motion design or VFX</option><option>Production support</option><option>Something else</option></select></label></div><label>Message<textarea name="message" rows="3" minlength="10" maxlength="5000" required></textarea></label><button class="button" type="button" id="preview-submit">Preview inquiry ↗</button><p class="form-result" role="status" id="form-result"></p></form></div></div><footer class="v-frame v-footer"><div>${brandName()}<span>Richmond, VA</span></div><!-- Duplicate footer email omitted. --><small>© 2026 Make It Move, LLC. All rights reserved.</small></footer></section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><title>RVA3D V008 · Private design review</title><style>:root{${tokens}}</style><link rel="icon" href="data:,"><link rel="stylesheet" href="/composition.css"><link rel="stylesheet" href="/v003.css"><link rel="stylesheet" href="/v004.css"><link rel="stylesheet" href="/v005.css"><link rel="stylesheet" href="/v006.css"><link rel="stylesheet" href="/v007.css"><link rel="stylesheet" href="/v008.css"><script type="module" src="/v008.js"></script></head><body class="v003 v004 v005 v006 v007 v008" data-page="v008">${header().replace(/<img src="\/header_mark.png"[^>]+>/, brandName())}<main id="main">${body}</main><script type="application/json" id="v008-data">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script></body></html>`;
}


// Superseded finite-group controls and numerical label, retained only for restoration.
// <div class="v-case-controls" data-project-controls><button class="v-circle" type="button" id="case-prev" data-project-direction="previous" aria-label="Previous project group" disabled><span aria-hidden="true">&#9664;</span></button><span class="label" id="case-count" data-project-status role="status">1–2 / ${data.cases.length}</span><button class="v-circle" type="button" id="case-next" data-project-direction="next" aria-label="Next project group"><span aria-hidden="true">&#9654;</span></button></div><p class="sr-only" id="case-announcement" role="status"></p>
// Previous hero composition retained for restoration; current scope explicitly supersedes its alignment/fold/copy.
//   const body = `<section class="v-opening" data-tone="void" id="reel-section"><div class="v-broad">
//     <div class="v-kicker"><span>3D visualization, animation & motion design</span><a href="#work" id="hero-case-link">See case studies</a></div>
//     <div class="v-hero-stage">${filmMarkup(first)}</div>
//     <div class="v-film-caption"><p id="hero-title">${brandName()} — selected animation & motion</p><span id="hero-count">1 / ${data.hero.length}</span></div>
//     <p class="sr-only" id="hero-announcement" role="status"></p>
//     <details class="v-film-details"><summary>Film details</summary><p id="hero-description">Selected 3D animation and motion work by ${brandName()}.</p></details>
//     </div><div class="v-frame v-hero-copy"><h1><span>If a picture is worth a thousand words,</span> <strong>imagine what an <em>animation</em> could say.</strong></h1>
//     <div class="v-intro"><p>${brandName(true)} uses 3D animation, motion graphics, VFX, and interactive media to give products, campaigns, and presentations new dimension.</p><div class="v-intro-anchors"><img class="v-intro-logo" src="${data.logoStill}" alt="RVA3D" width="280" height="96">${link("#contact", "Get in touch", "button")}</div></div></div></section>
// 

// Recovered intro began "Make the invisible visible," and used data.logoStill beside it.
// Full-color TEXT is restricted to the header and first paragraph; the approved image artwork is a separate placement.

// Copy audit 2026-09-16: replaced passages retained for editorial rollback.
// Deven Langston — selected animation & motion
// Selected prior professional work by Deven Langston, the experience behind ${brandName()}.
// At ${brandName(true)}, we make the invisible visible, present ideas clearly and consistently, and give people something worth watching. Let’s put your idea in motion.
// Founded in 2026 by Deven Langston, ${brandName()} brings his 20 years of experience in animation, motion design, and 3D production to every project... combining senior-level creative direction with the speed and flexibility of a small studio.
// Existing footage needs extending, replacing, integrating, cleaning up or otherwise making believable.
// Campaign or brand work needs to move, transform or feel more visually distinctive. Design, 3D, animation, compositing, visualization or interactive work needs to come together as one coherent engagement.
// An agency, production company or internal creative team needs senior 3D, motion or visualization capacity — with creative and technical thinking, not just software execution.

// Previous fit-disclosure heading retained for rollback; not rendered:
// <h3>Make the hard-to-show clear.</h3>

// Previous Homepage experience paragraph retained for restoration:
// Work directly with Deven Langston, founder and creative lead of ${brandName()}. His 20 years in animation, motion design and 3D production help us make sound creative and technical decisions, from the first conversation through final delivery.
