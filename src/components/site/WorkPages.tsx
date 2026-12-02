// Back-to-index label was "Back to Work"; route and fragment remain unchanged.
import { visibleWorkStudies, nextWorkStudy } from "@/lib/site/work_navigation";
import { AmsoilCase } from "./AmsoilCase";
import { isPortfolioPreviewBuild } from "@/content/work";
import { fiveBelow } from "@/content/work/cases/five_below";
import { besties } from "@/content/work/cases/besties";
import { BestiesCase } from "./BestiesCase";
import { FiveBelowCase } from "./FiveBelowCase";
import featuredMedia from "@/content/site/featured_images.generated.json";
import featuredStyles from "./FeaturedImages.module.css";
import type { WorkImageMedia } from "@/content/work/types";
// Public-safety audit 2026-09-15; previous wording retained for reference:
// "RVA3D completed the contracted 3D work described below"
// Public-safety audit 2026-09-15; previous wording retained for reference:
// "And advertised the hell out of things! We’d love to elevate your idea, too."
// Public-safety audit 2026-09-15; previous wording retained for reference:
// "We’ve brought characters to life. Made ideas memorable."
import { WORK_INITIAL_COUNT } from "@/content/work/work_curation";
import navigation from "./EditorialNavigation.module.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { capabilities } from "@/content/capabilities";
import { studies, headline, context, protectedMedia } from "@/lib/site/content";
import { consultationUrl } from "@/lib/site/booking.mjs";
import { siteHref } from "@/lib/site/paths";
import { Shell } from "./Shell";
import { SiteMedia } from "./SiteMedia";
import { BrandLogoRibbon } from "@/components/work/BrandLogoRibbon";
import { ProjectCard } from "./ProjectCard";
import { EditorialCasePage } from "./EditorialCasePage";
import { GeicoCase } from "./GeicoCase";
import { WhaxeCase } from "./WhaxeCase";
import { CableSnakeCase } from "./CableSnakeCase";
import { WawaCase } from "./WawaCase";
import { DesmiCase } from "./DesmiCase";
import { UncommonGoodsCase } from "./UncommonGoodsCase";
import { NoiseTechCase, SolsticeCase, TrickTreatCase } from "./CapriSunCases";
type Props = { params: Promise<{ slug: string }> };
export function WorkIndex() {
  // Keep secondary Capri Sun routes in studies; feature only Noise Tech on Work.
  // Previous catalogue used the full studies array, adding two sibling cards.
  // Previous Work-only selection/count retained: studies.filter(excluding Capri siblings), Math.min(4, length).
  // Work-only cover overrides; canonical heroes and other page selections stay intact.
  // Previous Work-only order appended Five Below after AMSOIL and the remaining cases.
  /* Previous Work-only selection retained; the shared eligible sequence now owns these swaps.
  const selectedStudies = [...curateWorkStudies(studies), ...(isPortfolioPreviewBuild() ? [fiveBelow] : [])];
  const amsoilIndex = selectedStudies.findIndex(study => study.slug === "amsoil-xpd-wind-grease");
  const fiveBelowIndex = selectedStudies.findIndex(study => study.slug === "five-below");
  if (amsoilIndex >= 0 && fiveBelowIndex >= 0) {
    [selectedStudies[amsoilIndex], selectedStudies[fiveBelowIndex]] = [selectedStudies[fiveBelowIndex], selectedStudies[amsoilIndex]];
  }
  */
  const selectedStudies = visibleWorkStudies();
  const featuredStudies = selectedStudies.map(study => {
    const cover = study.slug === "wawa-coffee-island" ? featuredMedia.wawa : study.slug === "amsoil-xpd-wind-grease" ? featuredMedia.amsoil : null;
    return cover ? { ...study, indexMedia: cover as WorkImageMedia } : study;
  });
  // Append this local review candidate after existing curation; flagship order stays intact.
  // Previous append: if (isPortfolioPreviewBuild()) featuredStudies.push(besties);
  const initialCount = Math.min(WORK_INITIAL_COUNT, featuredStudies.length);
  return <Shell>
    <section className="editorial-opening work-index-opening" data-tone="paper"><div className="v-frame">
      {/* The unrequested top project counter was removed. Collection progress is announced to screen readers; the visible counter is removed. */}
      {/* Previous intro: Products to explore. Characters to believe. Ideas made visible. Find the work closest to what you have in mind. */}
      <h1>The proof<br />is in the <em>pixels.</em></h1><p className="editorial-lead work-intro-copy"><span>Products to explain. Characters to animate. Shots to solve.</span><span>See what each project needed, what we contributed and how it came together.</span></p>
    </div></section>
    {/* Keep the ribbon's existing bottom margin inside the paper header region.
        Previous direct child: <BrandLogoRibbon /> left that gap unclassified. */}
    <div data-tone="paper" style={{ display: "flow-root" }}><BrandLogoRibbon /></div>
    <section className={`project-catalogue v-broad ${featuredStyles.workCovers}`} data-tone="paper" aria-label="Case studies" data-project-gallery data-project-mode="inventory" data-project-group-size="4" data-project-initial-count={initialCount}>
      <div className="catalogue" data-project-cards>{featuredStudies.map((study, index) => <ProjectCard key={study.slug} study={study} hidden={index >= initialCount} />)}</div>
      <div data-project-controls hidden><p className="label work-project-announcement" data-project-status role="status" aria-atomic="true">Showing {initialCount} of {featuredStudies.length} projects</p><button className="button" data-control-tone="purple" data-project-load-more type="button">Load more <span aria-hidden="true">↓</span></button></div>
      <noscript><style>{'[data-project-mode="inventory"] [data-project-card][hidden]{display:block!important}'}</style><p>All projects are shown when JavaScript is unavailable.</p></noscript>
    </section>
    <section className="work-closing" data-tone="paper"><div className="v-frame"><h2><span className="work-closing-highlight">Your project</span> doesn’t have to look like any of these.</h2><div className="work-closing-copy"><p>Bring the product, story or shot you need to solve. We’ll work out what to make and how to get it finished.</p><a className={[navigation.link, navigation.greenCta].join(" ")} href={consultationUrl}>Schedule a conversation <span aria-hidden="true">↗</span></a></div></div></section>
  </Shell>;
}
// Superseded four-card replacement/long closing treatment retained as source-only comments.
// export function WorkIndex() {
//   return <Shell><section className="editorial-opening" data-tone="paper"><div className="v-frame"><p className="label">Selected work / 01—{String(studies.length).padStart(2, "0")}</p><h1>The proof<br />is in the <em>pixels.</em></h1><p className="editorial-lead">Products to explore. Characters to believe. Ideas made visible. Find the work closest to what you have in mind.</p></div></section><section className="project-catalogue v-broad" data-tone="paper" aria-label="Case studies" data-project-gallery data-project-group-size="4"><div className="catalogue" data-project-cards>{studies.map(study => <ProjectCard key={study.slug} study={study} />)}</div><nav data-project-controls aria-label="Project groups"><button type="button" data-project-direction="previous" aria-label="Previous project group" disabled><span aria-hidden="true">◀</span></button><p className="label" data-project-status role="status">Projects 1–4 of {studies.length}</p><button type="button" data-project-direction="next" aria-label="Next project group"><span aria-hidden="true">▶</span></button></nav><noscript><p>All projects are shown when JavaScript is unavailable.</p></noscript></section><section className="work-closing" data-tone="paper"><div className="v-frame">{/* Previous plain headline retained for restoration: Your project doesn’t have to look like any of these. */}<h2>Your project doesn’t have to look like any of these. It has to look like <span className="work-closing-highlight">your project.</span></h2><div className="work-closing-copy"><p>The work changes with the brief. A product to explain, a story to tell, a shot that needs something you can’t film... bring us the challenge. We’ll help figure out what to make and the best way to make it.</p><a className="editorial-link" href={siteHref("/about#how-we-work")}>How we work <span aria-hidden="true">↗</span></a></div></div></section></Shell>;
// }
export async function caseMetadata({ params }: Props): Promise<Metadata> {
  // Previous preview fallback handled Five Below only; retain both canonical candidates.
  // const { slug } = await params, study = studies.find(item => item.slug === slug) || (isPortfolioPreviewBuild() && slug === fiveBelow.slug ? fiveBelow : undefined);
  const { slug } = await params, study = studies.find(item => item.slug === slug) || (isPortfolioPreviewBuild() ? [fiveBelow, besties].find(item => item.slug === slug) : undefined);
  if (!study) notFound();
  // Previous private-review metadata set robots to noindex/noarchive.
  return { title: study.seo.title, description: study.seo.description,
    ...(study.publication.status === "preview" ? { robots: { index: false, follow: false, noarchive: true } } : {}),
    ...(slug === "geico-geckos-cereal-box" && process.env.NODE_ENV === "development" ? { robots: { index: false, follow: false } } : {}),
    alternates: { canonical: `https://www.rva3d.com/work/${study.slug}` },
    openGraph: { title: study.seo.title, description: study.seo.description, images: [protectedMedia(study.seo.image).src] },
    twitter: { card: "summary_large_image", title: study.seo.title, description: study.seo.description, images: [protectedMedia(study.seo.image).src] },
  };
}
export async function CasePage({ params }: Props) {
  if ((await params).slug === besties.slug && isPortfolioPreviewBuild()) return <BestiesCase />;
  if ((await params).slug === fiveBelow.slug && isPortfolioPreviewBuild()) return <FiveBelowCase />;
  const { slug } = await params, index = studies.findIndex(item => item.slug === slug), study = studies[index];
  if (!study) notFound();
  // Previous registry-order next: studies[(index + 1) % studies.length].
  const next = nextWorkStudy(slug);
  // GEICO opts into its refreshed composition; the prior renderer remains intact.
  if (slug === "geico-geckos-cereal-box") return <GeicoCase />;
  if (slug === "axe-whaxe-lil-baby") return <WhaxeCase />;
  if (slug === "cable-snake") return <CableSnakeCase />;
  if (slug === "wawa-coffee-island") return <WawaCase />;
  if (slug === "desmi-rotan-pump") return <DesmiCase />;
  if (slug === "uncommon-goods-outta-this-world") return <UncommonGoodsCase />;
  if (slug === "capri-sun") return <NoiseTechCase />;
  if (slug === "capri-sun-solstice-pouch") return <SolsticeCase />;
  if (slug === "capri-sun-trick-and-treat") return <TrickTreatCase />;
  if (slug === "amsoil-xpd-wind-grease") return <AmsoilCase />;
  if (study.editorial) return <EditorialCasePage study={study} editorial={study.editorial} next={next} />;
  const chapters = slug === "cable-snake" ? [study.processChapters[1], study.processChapters[3]] : slug === "amsoil-xpd-wind-grease" ? [study.processChapters[0], study.processChapters[2]] : slug === "wawa-coffee-island" ? [study.processChapters[0], study.processChapters[1], study.processChapters[3]] : study.processChapters.slice(0, 3).filter(chapter => chapter.media.length > 0);
  const related = capabilities.filter(item => study.capabilities.includes(item.title));
  return <Shell><article className={`case-story case-${slug}`}>
    <section className="case-opening" data-tone="paper"><div className="v-frame"><a className="editorial-link" href={siteHref(`/work#${slug}`)}>← Back to Case Studies</a><p className="label">{context[slug]}</p><h1>{headline[slug]}</h1><p className="editorial-lead">{study.summary}</p></div><div className="v-broad case-hero"><SiteMedia media={protectedMedia(study.heroMedia)} priority /></div></section>
    <section className="v-frame case-facts" data-tone="paper"><dl><div><dt>{slug === "wawa-coffee-island" ? "Client" : "Brand"}</dt><dd>{study.client}</dd></div>{study.year && <div><dt>Year</dt><dd>{study.year}</dd></div>}{slug === "capri-sun" ? <div><dt>Agency / production</dt><dd>Candy Factory</dd></div> : study.productionPartner ? <div><dt>Production partner</dt><dd>{study.productionPartner}</dd></div> : null}<div className="facts-contribution"><dt>Our contribution</dt><dd>{study.role.join(" · ")}</dd></div></dl>
      <p>{slug === "capri-sun" ? "Our role covered modeling, materials, animation, rendering and compositing within the Candy Factory production." : study.authorship}</p>
    </section>
    <section className="v-frame case-brief" data-tone="paper"><p className="label">The assignment</p><h2>{study.eyebrow}</h2><p>{study.problem}</p></section>
    <div className="v-broad case-chapters" data-tone="paper">{chapters.filter(Boolean).map((chapter, i) => <section className="visual-chapter" key={chapter.title}><div className="chapter-text"><p className="label">0{i + 1} / {chapter.label || "The work"}</p><h2>{chapter.title}</h2><p>{chapter.summary}</p></div><div className="chapter-evidence">{chapter.media.slice(0, slug === "capri-sun" ? 1 : 2).map(media => <SiteMedia key={media.src} media={protectedMedia(media)} />)}</div></section>)}</div>
    <section className="v-frame delivery" data-tone="paper"><p className="label">What was delivered</p><h2>Built to do the job.</h2><p>{slug === "axe-whaxe-lil-baby" ? "The products, custom chain, diamond treatment, camera language and pacing came together in a finished campaign film within the SuperJoy production." : study.result}</p><p>{study.value}</p>{slug === "axe-whaxe-lil-baby" && <p>{study.processChapters[2].summary}</p>}
      {slug === "cable-snake" && <details className="process-details"><summary>Behind the practical / digital match</summary><p>{study.processChapters[0].summary}</p>{study.processChapters[0].media.map(media => <SiteMedia key={media.src} media={protectedMedia(media)} />)}</details>}
      {slug === "amsoil-xpd-wind-grease" && <details className="process-details"><summary>From animation to a ten-foot image</summary><p>{study.processChapters[3].summary}</p>{study.processChapters[3].media.map(media => <SiteMedia key={media.src} media={protectedMedia(media)} />)}</details>}
      <div className="related-capabilities"><h3>Related capabilities</h3>{related.map(item => <a className="editorial-link" key={item.slug} href={siteHref(`/capabilities#${item.slug}`)}>{item.title} ↗</a>)}</div>
      <a className="button" href={consultationUrl}>Schedule a conversation ↗</a>
    </section>
    <nav className="v-broad case-next" aria-label="More projects" data-tone="paper"><div><p className="label">Next project</p><a href={siteHref(`/work/${next.slug}`)}>{headline[next.slug]} ↗</a></div><a className="editorial-link" href={siteHref(`/work#${slug}`)}>← Back to Case Studies</a></nav>
  </article></Shell>;
}

// Previous five-case catalogue ending retained for restoration.
// export function WorkIndex() {
//   return <Shell><section className="editorial-opening" data-tone="paper"><div className="v-frame"><p className="label">Selected work / 01—05</p><h1>The proof<br />is in the <em>pixels.</em></h1><p className="editorial-lead">Products to explore. Characters to believe. Ideas made visible. Find the work closest to what you have in mind.</p></div></section><section className="catalogue v-broad" data-tone="paper" aria-label="Case studies">{studies.map(study => <ProjectCard key={study.slug} study={study} />)}</section></Shell>;
// }

// Copy audit 2026-09-16: replaced passages retained for editorial rollback.
// <span>Deven Langston has brought characters to life. Made ideas memorable.</span><span>This is the experience behind RVA3D. We’d love to elevate your idea, too.</span>
// The work changes with the brief. A product to explain, a story to tell, a shot that needs something you can’t film... bring us the challenge. We’ll help figure out what to make and the best way to make it.
// href={siteHref("/how-we-work")}>How we work <span
// Deven Langston / Contribution
// Agency / production: Candy Factory. Deven Langston completed the contracted 3D work described below, including modeling, materials, animation, rendering and compositing.
// Have something in mind? Get in touch ↗

// Copy audit follow-up: previous wording retained.
//   return { title: study.seo.title, description: study.seo.description,
//     ...(slug === "geico-geckos-cereal-box" && process.env.NODE_ENV === "development" ? { robots: { index: false, follow: false } } : {}),
//     alternates: { canonical: `https://www.rva3d.com/work/${study.slug}` },
//   };

// Previous contact CTA to /#contact: Tell us what you’re making / Tell us about your project.
