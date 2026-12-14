import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { workRecords } from "../src/content/work/records.ts";
import {
  isApprovedCaseStudy,
  isPublicApprovedCaseStudy,
  validateApprovedCaseStudy,
  validatePublicApprovedCaseStudy,
} from "../src/content/work/index.ts";
import { isPublicMediaEntry } from "../src/lib/site/publication.ts";
import {
  publicInquiryDeliveryEnabled,
  publicRobotsPolicy,
} from "../src/lib/site/runtime-environment.ts";
import { verifyPublicApprovedRelease } from "./verify-public-release.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("public robots and inquiry delivery are limited to an actual Vercel Production target", () => {
  const indexable = { index: true, follow: true };
  const privateRobots = { index: false, follow: false, noarchive: true };
  assert.deepEqual(publicRobotsPolicy({ VERCEL_ENV: "production" }), indexable);
  assert.deepEqual(
    publicRobotsPolicy({ VERCEL_ENV: "production", VERCEL_TARGET_ENV: "production" }),
    indexable,
  );
  assert.deepEqual(
    publicRobotsPolicy({ VERCEL_ENV: "preview", VERCEL_TARGET_ENV: "preview" }),
    privateRobots,
  );
  assert.deepEqual(
    publicRobotsPolicy({ VERCEL_ENV: "production", VERCEL_TARGET_ENV: "preview" }),
    privateRobots,
  );
  assert.equal(publicInquiryDeliveryEnabled({ VERCEL_ENV: "production" }), true);
  assert.equal(publicInquiryDeliveryEnabled({ VERCEL_ENV: "production", VERCEL_TARGET_ENV: "production" }), true);
  assert.equal(publicInquiryDeliveryEnabled({ VERCEL_ENV: "preview", VERCEL_TARGET_ENV: "preview" }), false);
  assert.equal(publicInquiryDeliveryEnabled({ VERCEL_ENV: "production", VERCEL_TARGET_ENV: "preview" }), false);
  assert.equal(publicInquiryDeliveryEnabled({ VERCEL_ENV: "preview", VERCEL_TARGET_ENV: "production" }), false);
  assert.equal(publicInquiryDeliveryEnabled({ NODE_ENV: "production" }), false);
});

test("all rendered wordmarks share the approved immutable SVG geometry", async () => {
  const [wordmark, component, template, completeCss, baseCss, workCss, helloCss] = await Promise.all([
    fs.readFile(path.join(root, "src/content/site/brand-wordmark.json"), "utf8").then(JSON.parse),
    fs.readFile(path.join(root, "src/components/site/Brand.tsx"), "utf8"),
    fs.readFile(path.join(root, "src/lib/site/brand.mjs"), "utf8"),
    fs.readFile(path.join(root, "public/site-assets/complete-site.css"), "utf8"),
    fs.readFile(path.join(root, "public/site-assets/v003.css"), "utf8"),
    fs.readFile(path.join(root, "public/site-assets/v008.css"), "utf8"),
    fs.readFile(path.join(root, "src/app/(three)/hello/hello.module.css"), "utf8"),
  ]);

  assert.equal(wordmark.viewBox, "0 0 3033.717 710");
  assert.equal(wordmark.ratio, 4.272841);
  assert.equal(wordmark.capHeightEm, 0.71);
  for (const key of ["rvaPath", "threePath", "dPath"]) {
    assert.match(wordmark[key], /^M/);
  }
  assert.match(component, /import wordmark from "@\/content\/site\/brand-wordmark\.json"/);
  assert.match(component, /<g className="brand-rva"><path d=\{wordmark\.rvaPath\}/);
  assert(template.includes("import wordmark") && template.includes("brand-wordmark.json"));
  assert.match(template, /class='brand-wordmark'/);
  assert.match(baseCss, /\.brand-wordmark \{ width:3\.033717em; height:\.71em;/);
  assert.match(completeCss, /\.inline-brand \.brand-wordmark \{ width:3\.033717em;height:\.71em;/);
  assert.match(workCss, /Previous hybrid optical calibration retained for restoration/);
  assert.match(helloCss, /Previous hybrid RVA\/suffix overrides retained for restoration/);
});

test("contact delivery records the Resend provider ID and ignores the retired manual launch flag", async () => {
  const [action, contact] = await Promise.all([
    fs.readFile(path.join(root, "src/app/(three)/contact-action.ts"), "utf8"),
    fs.readFile(path.join(root, "src/components/site/Contact.tsx"), "utf8"),
  ]);
  const activeAction = action.replace(/\/\/.*$/gm, "");
  const activeContact = contact.replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  assert.doesNotMatch(activeAction, /RVA3D_PUBLIC_LAUNCH_ENABLED/);
  assert.doesNotMatch(activeContact, /RVA3D_PUBLIC_LAUNCH_ENABLED/);
  assert.match(activeAction, /const \{ data: delivery, error \} = await resend\.emails\.send/);
  assert.match(activeAction, /submissionId: delivery\.id/);
  assert.match(activeContact, /sendingEnabled=\{publicInquiryDeliveryEnabled\(\)\}/);
});

test("staged packages select and enforce one deployment target", async () => {
  const [manifest, prepare, previewBuild, productionBuild, releaseGuide] = await Promise.all([
    fs.readFile(path.join(root, "package.json"), "utf8").then(JSON.parse),
    fs.readFile(path.join(root, "scripts/prepare-preview-release.mjs"), "utf8"),
    fs.readFile(path.join(root, "scripts/build-preview-release.mjs"), "utf8"),
    fs.readFile(path.join(root, "scripts/build-production-release.mjs"), "utf8"),
    fs.readFile(path.join(root, "docs/production-release.md"), "utf8"),
  ]);
  assert.equal(manifest.scripts["build:preview"], "node scripts/build-preview-release.mjs");
  assert.equal(manifest.scripts["build:production"], "node scripts/build-production-release.mjs");
  assert.match(prepare, /const releaseTarget = args\.target \?\? "preview"/);
  assert.match(prepare, /createStagedVercelConfig\(releaseTarget\)/);
  assert.match(previewBuild, /process\.env\.VERCEL_ENV, "preview"/);
  assert.match(productionBuild, /process\.env\.VERCEL_ENV, "production"/);
  assert.match(productionBuild, /verifyPreparedSource\(process\.cwd\(\), "production"\)/);
  assert.match(releaseGuide, /npm run release:production/);
  assert.match(releaseGuide, /Do not run `vercel promote`/);
});

test("direct owner approvals validate independently with truthful non-legacy dimensions", () => {
  const geico = workRecords.find(study => study.slug === "geico-geckos-cereal-box");
  assert(geico);
  assert.equal(geico.seo.image.width, 3838);
  assert.equal(geico.seo.image.height, 2156);
  assert.equal(isApprovedCaseStudy(geico), false);
  assert.equal(isPublicApprovedCaseStudy(geico), true);
  assert.doesNotThrow(() => validatePublicApprovedCaseStudy(geico));
  assert.throws(() => validateApprovedCaseStudy(geico), /not approved/);
});

test("direct owner approval fails closed without provenance", () => {
  const source = workRecords[0];
  const study = { ...source, publication: { ...source.publication } };
  delete study.publication.approvalSource;
  assert.throws(() => validatePublicApprovedCaseStudy(study), /direct owner provenance/);
});

test("future preview content cannot inherit public approval", () => {
  const source = workRecords[0];
  const study = { ...source, slug: "future-study", publication: { status: "preview" } };
  assert.equal(isPublicApprovedCaseStudy(study), false);
  assert.throws(() => validatePublicApprovedCaseStudy(study), /not directly approved/);
  assert.equal(isPublicMediaEntry({ publication: "private-review-only" }), false);
  assert.equal(isPublicMediaEntry({ publication: "unapproved" }), false);
});

test("legacy approved gate retains Notion and exact 1200 by 630 requirements", async () => {
  const source = await fs.readFile(path.join(root, "src/content/work/index.ts"), "utf8");
  const start = source.indexOf("export function validateApprovedCaseStudy(");
  const end = source.indexOf("\nexport function validatePublicApprovedCaseStudy", start);
  const legacy = source.slice(start, end);
  assert.match(legacy, /validateNotionDecisionUrl\(study\.publication\.notionDecisionUrl/);
  assert.match(legacy, /study\.seo\.image\.width !== 1200 \|\| study\.seo\.image\.height !== 630/);
  assert.match(legacy, /needs a 1200 by 630 SEO image/);
  assert.doesNotMatch(legacy, /public-approved|direct-owner/);
});

// Previous private-preview expectation retained for restoration; explicit publication approval supersedes it.
// test("release registry records all seven direct approvals and 93 assets", async () => {
//   // Original public-only expectation now rejects pending Phase 3 approval.
//   await assert.rejects(verifyPublicApprovedRelease(root, { verifyDimensions: false }), /separate publication decision/);
//   const result = await verifyPublicApprovedRelease(root, { verifyDimensions: false, allowReviewAssets: true });
//   assert.deepEqual(result, {
//     status: "PASS",
//     studies: 7,
//     assets: 93,
//     logicalUrls: 157,
//     // Previous eight-source preview: reviewAssets: 23.
//     // Three printed-artwork variants added; previous reviewAssets: 44.
//     // Camera-track test adds three variants; previous reviewAssets: 47.
//     // Previous GEICO-only reviewAssets: 50; Uncommon Goods adds 17 private derivatives.
//     // v002 adds eight source derivatives and retires five excerpt/still registrations.
//     // How We Work navigation review adds three private process-image variants.
//     reviewAssets: 73,
//     seoDimensionsVerified: false,
//   });
// });
//
//
test("release registry pins ten owner-approved cases and the exact selectively restored public-media selection", async () => {
  const result = await verifyPublicApprovedRelease(root, { verifyDimensions: false, allowReviewAssets: true });
  const { reviewAssets, ...publicResult } = result;
  // Previous review packages contained 0 or 17 derivatives. This local pass adds 12.
  // Before rollout: assert([undefined, 0, 12, 17, 29].includes(reviewAssets));
  const staged = await fs.readFile(path.join(root, ".preview-release.json"), "utf8").then(JSON.parse).catch(() => null);
  // Source and authenticated Preview keep two private photographs; Production must contain neither.
  assert.equal(reviewAssets, staged?.destination.target === "production" ? 0 : 2);
  // Previous approved selection: 145 assets / 208 logical URLs.
  // Before WHAXE: 199 assets / 262 URLs. Three authorized derivatives are now pinned.
  //  assert.deepEqual(publicResult, { status: "PASS", studies: 8, assets: 199, logicalUrls: 262, seoDimensionsVerified: false });
  // Before owner-supplied GEICO arc and poster: 202 assets / 265 URLs.
  //  assert.deepEqual(publicResult, { status: "PASS", studies: 8, assets: 202, logicalUrls: 265, seoDimensionsVerified: false });
  // Previous GEICO refinement count retained; exact owner-selected derivatives are added below.
  //  assert.deepEqual(publicResult, { status: "PASS", studies: 8, assets: 204, logicalUrls: 267, seoDimensionsVerified: false });
  // Prior combined Capri Sun catalogue: eight cases.
  // Prior rollout count retained; September 28 adds nine owner-selected Noise Tech derivatives.
  // assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 224, logicalUrls: 286, seoDimensionsVerified: false });
  // September 29 sealed selection: 236 assets / 298 URLs; audited additions: 4 About + 14 WHAXE.
  //assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 236, logicalUrls: 298, seoDimensionsVerified: false });
  // Prior selection: 254/316; Wawa added 24, featured images two, Five Below selected derivatives twenty-eight.
  // Previous 330/393; one uncropped Uncommon Goods closing still added.
  // Previous local selection: 331 assets / 394 URLs. Besties adds 18 exact derivatives.
  // assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 331, logicalUrls: 394, seoDimensionsVerified: false });
  // Previous selection before the exact owner-selected AMSOIL hero derivative:
  //assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 349, logicalUrls: 412, seoDimensionsVerified: false });
  // Previous selection before four AMSOIL loops, their posters and the final left still:
  //assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 350, logicalUrls: 413, seoDimensionsVerified: false });
  // Before the AMSOIL _001 / four-loop refinement: 359 assets / 422 URLs.
  // Three new clips, two new posters, and one reused poster add six mappings.
  // Before the exact 4K-source AMSOIL final still: 364 assets / 428 URLs.
  // Before the exact owner-selected Motion Design 003 loop and poster: 365 assets / 429 URLs.
  // Before the three owner-labeled About portraits:
  // assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 367, logicalUrls: 431, seoDimensionsVerified: false });
  // Before the three owner-supplied October 7 About icons:
  // assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 370, logicalUrls: 434, seoDimensionsVerified: false });
  // Before the explicitly selected supplied Cannes graphic: 373 assets / 437 mappings.
  // Before the owner-selected AMSOIL process cutaway: 374 assets / 438 URLs.
  // assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 374, logicalUrls: 438, seoDimensionsVerified: false });
  assert.deepEqual(publicResult, { status: "PASS", studies: 10, assets: 375, logicalUrls: 439, seoDimensionsVerified: false });
});

// GEICO Phase 2 covers the editorial contract and prevents approval drift in shared media.
// Superseded by the September 15 public-safety selection. Historical assertions preserved.
// test("GEICO preview keeps exactly the selected evidence and the approved public asset baseline", async () => {
//   const media = JSON.parse(await fs.readFile(path.join(root, "src/content/site/geico_phase_2.generated.json"), "utf8"));
//   const registry = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media.generated.json"), "utf8"));
//   const urls = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media-urls.generated.json"), "utf8"));
//   const { createHash } = await import("node:crypto");
//   const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
//   assert.equal(digest(Object.fromEntries(Object.entries(registry).filter(([, entry]) => entry.publication === "public-approved" && entry.approvedAt === "2026-09-12"))), "8162e7d34c4ac2839d17520dadd014bc4e69f7fabb504dc39e62bda2f7fa27f8");
//   assert.equal(digest(Object.fromEntries(Object.entries(urls).filter(([, url]) => url.startsWith("/media/") && registry[url.split("/").at(-1)].approvedAt === "2026-09-12"))), "1664ba08b15d4a1baeabf84acc20afb1d3b64d3d78e31cdc5b791fa056fe6b0f");
//   // Previous global count included every private case; scope the preserved GEICO assertions to its logical keys.
//   const geicoKeys = new Set(Object.entries(urls).filter(([logical]) => logical.startsWith("/media/work/geico-geckos-cereal-box/")).map(([, url]) => url.split("/").at(-1)));
//   const review = [...geicoKeys].map(key => registry[key]).filter(entry => entry.approvedAt === "2026-09-13");
//   // Human review adds 21 derivatives to the original 23.
//   // Previous review inventory: assert.equal(review.length, 44);
//   // Before camera-track derivatives: assert.equal(review.length, 47);
//   // Four unselected GEICO derivatives stay out of the production delivery package.
//   assert.equal(review.length, 46);
//   // Printed artwork adds one retained source to the previous fifteen.
//   // The early camera-track test adds one retained source.
//   assert.equal(new Set(review.map(entry => entry.source)).size, 16);
//   const study = workRecords.find(item => item.slug === "geico-geckos-cereal-box");
//   // Previous sequence: assert.deepEqual(study.editorial.sections.map(section => section.id), ["performance", "physical-reference", "integration", "build-details", "commercial-edit"]);
//   assert.deepEqual(study.editorial.sections.map(section => section.id), ["performance", "physical-reference", "integration", "build-details", "pre-color-composite"]);
//   // Previous sequence: assert.equal(study.heroMedia.caption, "RVA3D composite before final color correction.");
//   assert.deepEqual(study.editorial.sections[4].media, media.hero);
//   assert.equal(study.editorial.heroHeading, "Commercial edit");
//   assert.match(media.physical.caption, /Physical cereal box photographed/);
//   assert.equal(media.render.background, "neutral");
//   assert.equal(media.blocking.presentation, "controls");
//   assert.equal(media.blocking.hasAudio, false);
//   assert.doesNotMatch(JSON.stringify(study.editorial), /aired master|approved option|pure AO/);
//   assert.match(study.editorial.closing.copy, /A Flame artist handled the finishing stage/);
//   const visible = [study.heroMedia, ...study.editorial.sections.flatMap(section => section.kind === "media" ? [section.media, ...(section.supporting ?? [])] : section.kind === "composition" ? section.columns.flatMap(column => [column.main, ...(column.supporting ?? [])]) : section.media ?? [])];
//   // Original edit selected eight visible assets; human review expands this to sixteen.
//   // Before the supporting BTS pair: assert.equal(visible.length, 16);
//   assert.equal(visible.length, 18);
//   assert.equal(study.editorial.sections[1].columns[1].supporting[1].caption, "Printed cereal-box artwork on set.");
//   assert.match(study.editorial.sections[1].columns[1].supporting[1].src, /geico_printed_artwork_on_set/);
//   assert.deepEqual(study.editorial.sections[0].supporting.map(item => item.caption), ["Animation blocking and timing in Cinema 4D.", "Early camera-tracked box animation test."]);
//   assert.equal(urls[study.editorial.sections[0].supporting[0].src], "/media/ac46f49a01d73fdd2a38.png");
//   // Previously duplicated perspective sources in the main row and detail gallery.
//   assert.match(study.editorial.sections[0].supporting[1].src, /geico_early_camera_tracked_box_test/);
//   assert.equal(urls[study.editorial.sections[3].media[0].sources[0].src], "/media/32d653ea5c166c189e4a.webp");
//   assert.equal(visible.filter(item => item.src === study.editorial.sections[3].media[0].src).length, 1);
//   assert.deepEqual(study.editorial.sections[2].columns[0].supporting.map(item => item.caption), ["Rendered CG", "Shadow support", "Box mask"]);
//   assert.match(study.editorial.sections[2].columns[1].main.caption, /lighting reference captured on set/);
//   assert.equal(study.editorial.sections[3].media.length, 4);
//   // Previous sequence: assert.equal(study.editorial.sections[4].media.src, "/media/work/geico-geckos-cereal-box/geico-final.mp4");
//   assert.equal(study.heroMedia.src, "/media/work/geico-geckos-cereal-box/geico-final.mp4");
//   // Previous sequence: assert.match(study.editorial.sections[4].media.caption, /^Archived commercial edit/);
//   assert.match(study.heroMedia.caption, /^Archived commercial edit/);
//   // Previous sequence: assert.equal(study.editorial.sections[4].media.hasAudio, false);
//   assert.equal(study.heroMedia.hasAudio, false);
//   assert.equal(study.heroMedia.presentation, "controls");
//   for (const item of visible) {
//     for (const candidate of item.kind === "image" ? item.sources ?? [item] : [item]) {
//       // Previous sequence: assert(urls[candidate.src].startsWith(item === study.editorial.sections[4].media ? "/media/" : "/review/assets/"));
//       // The existing public timeline joins the existing public commercial; other selected media remain private derivatives.
//       assert(urls[candidate.src].startsWith("/media/"));
//       const entry = registry[urls[candidate.src].split("/").at(-1)];
//       if (entry.width !== undefined) assert.equal(entry.width, candidate.width);
//       if (entry.height !== undefined) assert.equal(entry.height, candidate.height);
//     }
//   }
// });
//
//
test("optional responsive and editorial fields fail on invalid geometry or duplicate section IDs", () => {
  const study = structuredClone(workRecords.find(item => item.slug === "geico-geckos-cereal-box"));
  // Previous sequence: study.heroMedia.sources[0].height = 1;
  // The public final still has no responsive derivatives. Inject an invalid one to test validation.
  // Select by meaning so story reordering does not invalidate the geometry test.
  const composite = study.editorial.sections.find(section => section.id === "pre-color-composite");
  composite.media.sources = [{ src: composite.media.src, width: 100, height: 1 }];
  assert.throws(() => validatePublicApprovedCaseStudy(study), /aspect ratio differs/);
  const duplicate = structuredClone(workRecords.find(item => item.slug === "geico-geckos-cereal-box"));
  duplicate.editorial.sections[1].id = duplicate.editorial.sections[0].id;
  assert.throws(() => validatePublicApprovedCaseStudy(duplicate), /duplicate editorial section ID/);
});

// Superseded by the September 15 public-safety selection. Historical assertions preserved.
// test("Uncommon Goods publishes the owner-cleared review selection and closes with the short edit", async () => {
//   const { uncommonGoodsOuttaThisWorld: study } = await import("../src/content/work/cases/uncommon-goods-outta-this-world.ts");
//   const { default: media } = await import("../src/content/site/uncommon_goods_phase_2.generated.json", { with: { type: "json" } });
//   const registry = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media.generated.json"), "utf8"));
//   const urls = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media-urls.generated.json"), "utf8"));
//   assert.equal(study.publication.status, "preview");
//   const publicStudy = workRecords.find(item => item.slug === study.slug);
//   assert.equal(publicStudy.publication.status, "public-approved");
//   assert.deepEqual(publicStudy.editorial, study.editorial);
//   assert.deepEqual(publicStudy.heroMedia, study.heroMedia);
//   assert.throws(() => validatePublicApprovedCaseStudy(study), /not directly approved for public release/);
//   const visible = [study.heroMedia, ...study.editorial.sections.flatMap(section => section.kind === "media" ? [section.media] : section.media)];
//   assert.equal(visible.length, 11);
//   assert.equal(new Set(visible.map(item => item.src)).size, 11);
//   assert.equal(media.M3.width, 640);
//   assert.equal(media.M4.caption, "Prepared background and elements in the production archive.");
//   assert.equal(media.M5, undefined);
//   assert.equal(media.M9, undefined);
//   assert.doesNotMatch(JSON.stringify(media), /continuity_excerpt|closing_name_snowflake/);
//   assert.deepEqual(study.editorial.sections.map(section => section.id), ["supplied-direction", "source-material", "source-preparation", "closer-look", "shorter-route"]);
//   assert.deepEqual(study.editorial.closingBand, { sectionId: "shorter-route", tone: "cool-guy-gray" });
//   assert.equal(study.editorial.sections[1].media.length, 4);
//   assert.match(media.sourceSpinner.caption, /ultimately omitted from the final :30/);
//   for (const [id, item] of Object.entries(media)) {
//     const candidates = item.kind === "video" ? [item, item.poster] : item.sources ?? [item];
//     for (const candidate of candidates) {
//       assert(urls[candidate.src].startsWith("/media/"));
//       const entry = registry[urls[candidate.src].split("/").at(-1)];
//       assert.equal(entry.publication, "public-approved");
//       assert.equal(entry.approvedAt, "2026-09-13");
//       assert.equal(entry.width, candidate.width);
//       assert.equal(entry.height, candidate.height);
//     }
//     if (item.kind === "video") {
//       assert.equal(item.presentation, "controls");
//       assert.equal(item.hasAudio, id === "M1" || id === "M6");
//     }
//   }
//   const puzzle = registry[urls[media.sourcePuzzle.src].split("/").at(-1)];
//   const spinner = registry[urls[media.sourceSpinner.src].split("/").at(-1)];
//   assert.equal(puzzle.frames, 205);
//   assert.equal(spinner.frames, 296);
//   assert.equal(puzzle.frameRate, "24000/1001");
//   assert.equal(spinner.frameRate, "24000/1001");
//   assert.equal(spinner.width, 540);
//   assert.equal(puzzle.hasAudio, false);
//   assert.equal(spinner.hasAudio, false);
//   assert.equal(Object.keys(urls).filter(key => key.startsWith("/media/work/" + study.slug + "/")).length, 20);
//   assert(!Object.keys(urls).some(key => /uncommon_goods_(continuity_excerpt|closing_name_snowflake)/.test(key)));
//   const route = await fs.readFile(path.join(root, "src/app/(three)/work/uncommon-goods-outta-this-world/page.tsx"), "utf8");
//   const activeRoute = route.replace(/\/\/.*$/gm, "");
//   assert.match(activeRoute, /CasePage\(props\)/);
//   assert.match(activeRoute, /caseMetadata\(props\)/);
//   assert.doesNotMatch(activeRoute, /hasPrivateReviewSession|isPublicProduction/);
// });
//
//
//
test("an explicit closing band cannot select missing, earlier or unsupported content", () => {
  for (const closingBand of [
    { sectionId: "missing", tone: "cool-guy-gray" },
    { sectionId: "performance", tone: "cool-guy-gray" },
    { sectionId: "pre-color-composite", tone: "invented-gray" },
  ]) {
    const study = structuredClone(workRecords.find(item => item.slug === "geico-geckos-cereal-box"));
    study.editorial.closingBand = closingBand;
    assert.throws(() => validatePublicApprovedCaseStudy(study), /closing band must select/);
  }
});

test("withdrawn assets and all logical aliases are excluded from public delivery and serialized case content", async () => {
  const registry = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media.generated.json"), "utf8"));
  const urls = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media-urls.generated.json"), "utf8"));
  const archiveFile = JSON.parse(await fs.readFile(path.join(root, "src/content/site/review_media_archive.generated.json"), "utf8"));
  const archive = archiveFile.publicSafetyAudit20260915;
  const { restoredKeys, privateKeys } = archiveFile.projectPublicationRevision20260915;
  assert.equal(restoredKeys.length, 82);
  assert.equal(privateKeys.length, 17);
  for (const key of restoredKeys) assert.equal(registry[key].publication, "public-approved");
  assert.equal(Object.keys(archive.manifest).length, 99);
  const publicCases = JSON.stringify(workRecords);
  for (const key of privateKeys) {
    assert([undefined, "private-review-only"].includes(registry[key]?.publication), key + " must not be public");
    assert.equal(isPublicMediaEntry(registry[key]), false);
    assert(!publicCases.includes(key));
  }
  for (const [logical, delivery] of Object.entries(archive.urls).filter(([, delivery]) => privateKeys.includes(delivery.split("/").at(-1)))) {
    assert([undefined, "/review/assets/" + delivery.split("/").at(-1)].includes(urls[logical]), logical + " must not resolve publicly");
    assert(!publicCases.includes(logical), logical + " leaked into public case data");
  }
  function check(value) {
    if (!value || typeof value !== "object") return;
    if (typeof value.src === "string" && value.src.startsWith("/")) {
      const delivery = urls[value.src] ?? value.src;
      // September 16 deployment authorization makes the reviewed additions public too.
      assert(isPublicMediaEntry(registry[delivery.split("/").at(-1)]), "Public media does not resolve: " + value.src);
    }
    Object.values(value).forEach(check);
  }
  workRecords.forEach(check);
  for (const file of ["home.generated.json", "capability-proof-v2.generated.json", "how_we_work_media.generated.json"]) {
    const content = JSON.parse(await fs.readFile(path.join(root, "src/content/site", file), "utf8"));
    check(content);
    for (const key of privateKeys) assert(!JSON.stringify(content).includes(key));
  }
});

test("GEICO and Uncommon Goods retain final edits and scoped historical attribution", () => {
  const geico = workRecords.find(item => item.slug === "geico-geckos-cereal-box");
  assert.equal(geico.heroMedia.src, "/media/work/geico-geckos-cereal-box/geico-final.mp4");
  // Previous GEICO order retained: assert.deepEqual(geico.editorial.sections.map(section => section.id), ["performance", "physical-reference", "integration", "build-details", "pre-color-composite"]);
  assert.deepEqual(geico.editorial.sections.map(section => section.id), ["performance", "blocking", "physical-reference", "reference-pair", "integration", "pre-color-composite", "build-details"]);
  assert(geico.credits.some(credit => credit.name === "Deven Langston"));
  assert.match(geico.editorial.closing.copy, /separate Flame artist/);
  assert.match(geico.authorship, /initial composit/);
  assert.match(geico.authorship, /separate Flame artist/);
  assert.doesNotMatch(JSON.stringify(geico.editorial), /RVA3D was hired|commissioned RVA3D|RVA3D team produced/);
  const uncommon = workRecords.find(item => item.slug === "uncommon-goods-outta-this-world");
  assert.match(uncommon.heroMedia.src, /commercial_30/);
  // Previous ending: commercial_15 in the shorter-route closing band.
  assert.match(uncommon.editorial.sections.at(-1).media.src, /uncommon_goods_refresh\/sun_lamp.webp/);
  assert.equal(uncommon.editorial.closingBand, undefined);
  assert.match(uncommon.indexMedia.src, /uncommon_goods_refresh\/card.webp/);
  assert(uncommon.credits.some(credit => credit.name === "Spang TV"));
  assert(!uncommon.credits.some(credit => credit.organization === "RVA3D"));
});

// Copy audit follow-up: previous wording retained.
// assert.match(geico.authorship, /Deven Langston/);

// Copy audit follow-up: previous wording retained.
// assert.doesNotMatch(geico.seo.description, /by RVA3D/);

// Copy audit follow-up: previous wording retained.
// assert.doesNotMatch(JSON.stringify(geico.editorial), /RVA3D (?:developed|composite)|RVA3D’s work/);

// Caption-only disclosures remain bounded and do not weaken text or media validation.
test("case refinement keeps caption-only Cable evidence and approved media provenance", async () => {
  const cable = workRecords.find(study => study.slug === "cable-snake");
  const details = cable.editorial.sections.find(section => section.id === "closer-look");
  assert.equal(details.copy, undefined);
  assert.equal(details.media.length, 4);
  assert(details.media.every(media => media.kind === "image"));
  assert.doesNotThrow(() => validatePublicApprovedCaseStudy(cable));
  const invalid = structuredClone(cable);
  invalid.editorial.sections.find(section => section.id === "closer-look").copy = "";
  assert.throws(() => validatePublicApprovedCaseStudy(invalid), /copy must not be empty/);
  const provenance = JSON.parse(await fs.readFile(path.join(root, "src/content/site/case-refinement-20260916.provenance.json"), "utf8"));
  const registry = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media.generated.json"), "utf8"));
  assert.equal(provenance.length, 12);
  for (const asset of provenance) {
    // Previous local selection: assert.equal(registry[asset.key].publication, "private-review-only");
    assert.equal(registry[asset.key].publication, "public-approved");
    assert.equal(registry[asset.key].approvedAt, "2026-09-16");
    assert.equal(registry[asset.key].sourceSha256, asset.sourceSha256);
    assert.equal(registry[asset.key].sha256, asset.sha256);
  }
});

// Prior assertions retained after the local-only media and sequence changes:
// assert([undefined, 0, 17].includes(reviewAssets));
// study.editorial.sections[4].media.sources = [{ src: study.editorial.sections[4].media.src, width: 100, height: 1 }];

// Previous local-only delivery assertion retained for provenance:
//       // The requested local-only additions must resolve through the authenticated review route.
//       if (value.src.startsWith("/media/work/refinement-20260916/")) {
//         assert(delivery.startsWith("/review/assets/"));
//         assert.equal(registry[delivery.split("/").at(-1)]?.publication, "private-review-only");
//       } else {
//         assert(isPublicMediaEntry(registry[delivery.split("/").at(-1)]), "Public media does not resolve: " + value.src);
//       }

test("Wawa media preserves the owner's exact 20-source order and playback roles", async () => {
  const read = async name => JSON.parse(await fs.readFile(path.join(root, "src/content/site", name), "utf8"));
  const [media, registry, urls] = await Promise.all([read("wawa_polish.generated.json"), read("media.generated.json"), read("media-urls.generated.json")]);
  const ordered = [media.hero, ...media.process, ...media.products, media.test, ...media.loops, ...media.stills];
  const expected = [
    "WAWA_LARGE_COFFEE_ISLAND_montage_V01_herovideo.mp4",
    ...Array.from({ length: 8 }, (_, i) => `wawa_coffee_island_process_use${i + 1}.jpg`),
    "wawa_24_0z_cup_preview.jpg", "LARGE_WAWA_ISLAND_FIXTURE_V03_CU_preview.jpg", "wawa_coffee_cups_preview.jpg", "sugar_packets_preview.jpg",
    "wawa_coffee_island_animation_test.mp4", "360_florida_island_V04.mp4", "360_7000_rack_V04.mp4",
    "LARGE_WAWA_ISLAND_FIXTURE_V06_camera_2.jpg", "LARGE_WAWA_ISLAND_FIXTURE_V06_camera_4 copy.jpg", "LARGE_WAWA_ISLAND_FIXTURE_V12_Main0051 (0-00-00-00).jpg", "LARGE_WAWA_ISLAND_FIXTURE_V06_camera_3.jpg",
  ];
  assert.equal(ordered.length, 20);
  assert.deepEqual(ordered.map(item => {
    const entry = registry[urls[item.src].split("/").at(-1)];
    assert.equal(entry.publication, "public-approved");
    assert.equal(item.width / item.height, 16 / 9);
    return path.posix.basename(entry.source);
  }), expected);
  assert.equal(media.hero.presentation, "controls"); assert.equal(media.hero.hasAudio, true);
  for (const loop of [media.test, ...media.loops]) { assert.equal(loop.presentation, "loop"); assert.equal(loop.hasAudio, false); }
  const renderer = (await fs.readFile(path.join(root, "src/components/site/WawaCase.tsx"), "utf8")).split("// Previous Wawa composition")[0];
  for (const text of ["Pak-It supplied CAD models for their wire rack system,", "and we recreated the cups, coffee bags, lids and packets", "that show the counter as it will be seen by customers.", "Pak-It won the contract and its fixtures were integrated across Wawa's entire chain of over 1,200 stores."] ) assert(renderer.includes(text));
});


test("Five Below remains a preview candidate with exact approved source order", async () => {
  const { fiveBelow } = await import("../src/content/work/cases/five_below.ts");
  const { workRecords } = await import("../src/content/work/records.ts");
  const { isPortfolioPreviewBuild } = await import("../src/content/work/index.ts");
  assert.equal(fiveBelow.publication.status, "preview");
  assert(!workRecords.some(study => study.slug === fiveBelow.slug), "Candidate must not enter the public-approved registry");
  const priorEnvironment = process.env.VERCEL_ENV;
  try { process.env.VERCEL_ENV = "production"; assert.equal(isPortfolioPreviewBuild(), false); }
  finally { if (priorEnvironment === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = priorEnvironment; }
  const media = JSON.parse(await fs.readFile(path.join(root, "src/content/site/five_below.generated.json"), "utf8"));
  const registry = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media.generated.json"), "utf8"));
  const urls = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media-urls.generated.json"), "utf8"));
  const sources = items => items.map(item => path.posix.basename(registry[urls[item.src].split("/").at(-1)].source));
  assert.deepEqual(sources(media.process), Array.from({ length: 8 }, (_, i) => `five_below_process_${String(i + 1).padStart(2, "0")}.jpg`));
  assert.deepEqual(sources(media.loops), ["360_softlines.mp4", "360_tubes_V04.mp4", "MEGATUBE_CANDY_DISPLAY_V22.mp4", "VE_STYLE_CART_V22.mp4"]);
  assert.deepEqual(sources(media.stills), ["five_below_TUBES_render_detail.jpg", "five_below_ZIGZAG_render_detail.jpg", "ZIG-ZAG_DISPLAY_V09_wide.jpg", "2-WAY_SOFTLINE_RACK_V02_wide.jpg", "TECH_FOURWAY_DISPLAY_V04 (00000).jpg", "VE_STYLE_CART_V04 (00042).jpg"]);
  assert.equal(media.hero.presentation, "controls"); assert.equal(media.hero.hasAudio, true);
  for (const item of [media.stocked, media.rotation, ...media.loops]) { assert.equal(item.presentation, "loop"); assert.equal(item.hasAudio, false); }
});

test("Uncommon Goods refresh preserves the exact source sequence and silent-loop contract", async () => {
  const media = JSON.parse(await fs.readFile(path.join(root, "src/content/site/uncommon_goods_refresh.generated.json"), "utf8"));
  const registry = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media.generated.json"), "utf8"));
  const urls = JSON.parse(await fs.readFile(path.join(root, "src/content/site/media-urls.generated.json"), "utf8"));
  const source = item => registry[urls[item.src].split("/").at(-1)].source;
  assert.deepEqual(media.slides.map(item => source(item).split("/").at(-1)), [
    "uncommon_good_outa-this-world_storyboard.png", "OTW-FramesMusical.jpg.jpg",
    "OTW-FramesNASA_suit.jpg.jpg", "OTW-FramesPark.jpg.jpg", "OTW-FramesAccordion.jpg.jpg",
  ]);
  for (const id of ["spinner", "puzzle", "process", "flyup", "zoomback"]) {
    assert.equal(media[id].presentation, "loop");
    assert.equal(media[id].hasAudio, false);
    assert.equal(registry[urls[media[id].src].split("/").at(-1)].publication, "public-approved");
  }
  assert.match(source(media.card), /_UncommonGoods_OutaThisWorld_15_V06_sun_lamp.jpg$/);
  assert.equal(media.card.width / media.card.height, 16 / 11);
  // Previous ending was media.ending: moon_rocket.
  assert.match(source(media.sun_lamp), /_UncommonGoods_OutaThisWorld_15_V06_sun_lamp.jpg$/);
  const study = workRecords.find(item => item.slug === "uncommon-goods-outta-this-world");
  assert.equal(study.indexMedia.src, media.card.src);
  assert.notEqual(study.heroMedia.src, media.card.src);
  assert.deepEqual(study.editorial.sections.slice(0, 5).map(section => section.media.src), media.slides.map(item => item.src));
});


test("email signature keeps the approved transparent artwork and live contact details", async () => {
  const png = await fs.readFile(path.join(root, "public/assets/images/logos/email-signature-logo.png"));
  assert.equal(createHash("sha256").update(png).digest("hex"), "40c840ae752da2f5375ebb80388397b5a75759fb63c498e342edc9d602bfa0bd");
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 336);
  assert.equal(png.readUInt32BE(20), 116);
  assert.equal(png[25], 6, "Approved PNG must retain RGBA transparency");
  const html = await fs.readFile(path.join(root, "docs/brand/RVA3D_Deven_Signature_R01_V001.html"), "utf8");
  const plain = await fs.readFile(path.join(root, "docs/brand/RVA3D_Deven_Signature_R01_V001.txt"), "utf8");
  for (const value of ["Deven Langston", "Founder / Lead Artist", "deven@rva3d.com", "(804) 691-7535", "https://www.rva3d.com", "https://cal.com/rva3d/consultation"]) {
    assert(html.includes(value), "HTML signature must retain " + value);
    assert(plain.includes(value), "Plain-text fallback must retain " + value);
  }
  assert(html.includes('src="https://www.rva3d.com/assets/images/logos/email-signature-logo.png"'));
  assert(html.includes('alt="RVA3D studio logo" width="168" height="58"'));
  assert(html.includes('role="presentation" cellpadding="0" cellspacing="0" border="0"'));
  assert(!html.includes("data:image"), "Assistant HTML needs the direct hosted image, not an embedded data URI");
});

test("signature release exports and public routing allow only the exact approved logo", async () => {
  const packaging = await fs.readFile(path.join(root, "scripts/prepare-preview-release.mjs"), "utf8");
  const proxy = await fs.readFile(path.join(root, "src/proxy.ts"), "utf8");
  const roots = packaging.split("const roots = [")[1].split("];")[0];
  for (const file of ["public/assets/images/logos/email-signature-logo.png", "docs/brand/RVA3D_Deven_Signature_R01_V001.html", "docs/brand/RVA3D_Deven_Signature_R01_V001.txt"]) {
    assert(roots.includes(JSON.stringify(file)), "Sealed release must include " + file);
  }
  for (const directory of ["public/assets", "public/assets/images", "public/assets/images/logos", "docs/brand"]) assert(!roots.includes(JSON.stringify(directory)), "Do not export unrelated files from " + directory);
  assert(proxy.includes('pathname === "/assets/images/logos/email-signature-logo.png"'));
  assert(!proxy.includes('pathname.startsWith("/assets/'));
});
