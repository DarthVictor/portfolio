import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
    assertNoClientJavaScript,
    assertRootRelativeLinksResolve,
    cvPath,
    distDirectory,
    caseStudies,
    expectHeadings,
    indexPath,
    readOutput,
    readPageStyles,
    workIndexPath,
    workPagePath,
    writingIndexPath,
    writingPagePath,
    writingPieces,
} from "./output-helpers.mjs";

const removedThemePaths = ["theme-a", "theme-b", "theme-c", "theme-d"].map(
    (theme) => join(distDirectory, theme, "index.html"),
);

test("production output is static and loads no bundled client-side JavaScript", () => {
    const indexHtml = readOutput(indexPath);

    assert.match(
        indexHtml,
        /<link rel="stylesheet" href="\/_astro\/[^"']+\.css"/,
    );
    assertNoClientJavaScript(indexHtml, "production homepage");
});

test("production homepage has the planned semantic structure", () => {
    const indexHtml = readOutput(indexPath);
    const mainMatch = indexHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/);

    assert.ok(mainMatch);
    assert.equal((mainMatch[1].match(/<section\b/g) ?? []).length, 6);

    const headings = [
        ...indexHtml.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g),
    ].map(([, level, content]) => ({
        level: Number(level),
        text: content
            .replace(/<[^>]+>/g, "")
            .replace(/\s+/g, " ")
            .trim(),
    }));

    expectHeadings(headings, [
        { level: 1, text: "Victor Follet" },
        { level: 2, text: "Selected work" },
        { level: 2, text: "Experience" },
        { level: 2, text: "Capabilities" },
        { level: 2, text: "How I work" },
        { level: 2, text: "Contact" },
    ]);
    assert.match(indexHtml, /href="\/work\/"/);
    assert.match(indexHtml, /href="\/#experience-heading"/);
    assert.match(indexHtml, /href="\/#about-heading"/);
    assert.match(indexHtml, /href="\/#contact-heading"/);
    assert.match(indexHtml, /Discuss an engineering role/);
    assert.match(indexHtml, /href="\/cv\.pdf"/);
    assert.match(
        indexHtml,
        /<link rel="canonical" href="https:\/\/darthvictor\.xyz\/"/,
    );
    assert.match(indexHtml, /<link rel="sitemap" href="\/sitemap\.xml"/);
    assert.match(
        indexHtml,
        /<meta property="og:image" content="https:\/\/darthvictor\.xyz\/images\/social-preview\.jpg"/,
    );
    assert.match(
        indexHtml,
        /<meta name="twitter:card" content="summary_large_image"/,
    );
    assert.match(indexHtml, /"@type":"Person"/);
    assert.match(indexHtml, /"@type":"ProfilePage"/);
    assert.match(indexHtml, /"jobTitle":"Senior Full-Stack Engineer"/);
    assert.match(indexHtml, /https:\/\/medium\.com\/@follet\.victor/);
    assert.match(
        indexHtml,
        /<meta property="og:image:alt" content="Victor Follet, Senior Full-Stack Engineer"/,
    );
    assert.match(indexHtml, /"@type":"WebSite"/);
    assert.equal(existsSync(cvPath), true);

    for (const { slug } of caseStudies) {
        assert.match(indexHtml, new RegExp(`href="/work/${slug}/"`));
    }
});

test("production publishes a sitemap containing only public portfolio routes", () => {
    const sitemap = readOutput(join(distDirectory, "sitemap.xml"));
    const googleSitemap = readOutput(join(distDirectory, "sitemap-google.xml"));
    const robots = readOutput(join(distDirectory, "robots.txt"));

    assert.equal(googleSitemap, sitemap);

    assert.match(
        sitemap,
        /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/,
    );
    assert.match(sitemap, /<loc>https:\/\/darthvictor\.xyz\/<\/loc>/);
    assert.match(sitemap, /<loc>https:\/\/darthvictor\.xyz\/work\/<\/loc>/);

    for (const { slug } of caseStudies) {
        assert.match(
            sitemap,
            new RegExp(`<loc>https://darthvictor\\.xyz/work/${slug}/</loc>`),
        );
    }

    const urlCount = (sitemap.match(/<url>/g) ?? []).length;
    const lastmodCount = (
        sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) ?? []
    ).length;
    const sitemapLocations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        ([, location]) => location,
    );
    const sitemapLastModifiedDates = [
        ...sitemap.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g),
    ].map(([, date]) => date);

    assert.match(sitemap, /<loc>https:\/\/darthvictor\.xyz\/writing\/<\/loc>/);

    for (const { slug } of writingPieces) {
        assert.match(
            sitemap,
            new RegExp(
                `<url><loc>https://darthvictor\\.xyz/writing/${slug}/</loc></url>`,
            ),
        );
    }

    assert.equal(urlCount, caseStudies.length + writingPieces.length + 3);
    assert.equal(lastmodCount, caseStudies.length);
    assert.equal(new Set(sitemapLocations).size, sitemapLocations.length);
    assert.equal(
        sitemapLocations.every((location) =>
            location.startsWith("https://darthvictor.xyz/"),
        ),
        true,
    );
    assert.equal(
        sitemapLastModifiedDates.every((date) => new Date(date) <= new Date()),
        true,
    );
    assert.doesNotMatch(
        sitemap,
        /<url><loc>https:\/\/darthvictor\.xyz\/<\/loc><lastmod>/,
    );
    assert.doesNotMatch(
        sitemap,
        /<url><loc>https:\/\/darthvictor\.xyz\/work\/<\/loc><lastmod>/,
    );

    assert.match(robots, /User-agent: \*/);
    assert.match(robots, /Allow: \//);
    assert.match(robots, /Sitemap: https:\/\/darthvictor\.xyz\/sitemap\.xml/);
});

test("production work archive contains published case studies and routes", () => {
    const workHtml = readOutput(workIndexPath);
    const cardCount = (workHtml.match(/class="archive-card"/g) ?? []).length;

    assert.match(workHtml, /<h1[^>]*>Work<\/h1>/);
    assert.match(workHtml, /"@type":"BreadcrumbList"/);
    assert.equal(cardCount, caseStudies.length);
    assert.doesNotMatch(workHtml, /Case studies are being prepared/);
    assert.match(workHtml, /href="\/work\/"[^>]*aria-current="page"/);
    assert.match(workHtml, /href="\/#experience-heading"/);
    assert.match(workHtml, /href="\/#about-heading"/);
    assert.match(workHtml, /href="\/#contact-heading"/);
    assert.match(workHtml, /href="#top"/);
    assert.match(
        workHtml,
        /<h2 id="personal-projects-heading"[^>]*>Personal projects<\/h2>/,
    );
    assert.match(
        workHtml,
        /href="https:\/\/israel-election-results\.darthvictor\.xyz"/,
    );
    assertNoClientJavaScript(workHtml, "production work archive");

    for (const {
        slug,
        title,
        cover,
        coverAspectRatio,
        optimizedImageCount,
    } of caseStudies) {
        const caseStudyHtml = readOutput(workPagePath(slug));

        assert.match(workHtml, new RegExp(`href="/work/${slug}/"`));
        assert.match(workHtml, new RegExp(escapeRegExp(title)));
        assert.doesNotMatch(
            caseStudyHtml,
            /<meta name="robots" content="noindex, nofollow"/,
        );
        assert.doesNotMatch(caseStudyHtml, /draft-label/);
        assert.match(
            caseStudyHtml,
            new RegExp(
                `<link rel="canonical" href="https://darthvictor\\.xyz/work/${slug}/"`,
            ),
        );
        assert.doesNotMatch(caseStudyHtml, /images\/social-preview\.jpg/);
        assert.match(
            caseStudyHtml,
            /<meta property="og:image" content="https:\/\/darthvictor\.xyz\/(?:_astro\/|images\/work\/)[^"']+"/,
        );
        assert.match(
            caseStudyHtml,
            /<meta property="og:image:alt" content="[^"']+"/,
        );
        assert.match(
            caseStudyHtml,
            /<meta property="og:type" content="article"/,
        );
        assert.match(
            caseStudyHtml,
            /<meta property="article:published_time" content="[^"']+"/,
        );
        assert.match(caseStudyHtml, /"@type":"Article"/);
        assert.match(caseStudyHtml, /"@type":"BreadcrumbList"/);
        assert.match(caseStudyHtml, /Written by Victor Follet/);
        assert.match(
            caseStudyHtml,
            new RegExp(`<h1[^>]*>${escapeRegExp(title)}</h1>`),
        );
        assert.match(
            caseStudyHtml,
            /<h2 id="evidence-heading"[^>]*>At a glance<\/h2>/,
        );
        assert.match(
            caseStudyHtml,
            new RegExp(
                `<figure class="cover" style="--cover-aspect-ratio: ${escapeRegExp(coverAspectRatio)}"[^>]*>`,
            ),
        );

        for (const label of [
            "Problem",
            "My scope",
            "Key decision",
            "Outcome",
        ]) {
            assert.match(caseStudyHtml, new RegExp(`<dt[^>]*>${label}</dt>`));
        }

        if (optimizedImageCount === 0) {
            assert.match(
                caseStudyHtml,
                new RegExp(`<img[^>]*src="${escapeRegExp(cover)}"`),
            );
        } else {
            assert.equal(
                (caseStudyHtml.match(/<picture\b/g) ?? []).length,
                optimizedImageCount,
            );
            assert.match(caseStudyHtml, /<source[^>]*type="image\/avif"/);
            assert.match(caseStudyHtml, /<source[^>]*type="image\/webp"/);
        }

        assertNoClientJavaScript(caseStudyHtml, `production ${slug}`);
    }

    assert.match(
        readOutput(workPagePath("tolstoy-ai-integrations")),
        /<meta name="description" content="Lessons from building 30\+ third-party AI integrations for Tolstoy AI Studio, covering product design, access, testing, and operations\."/,
    );
    assert.match(
        readOutput(workPagePath("tolstoy-ai-integrations")),
        /<span class="work-image" style="--work-image-aspect-ratio: 910 \/ 739"[^>]*>/,
    );
});

test("homepage fact cards link to the experience they come from", () => {
    const html = readOutput(indexPath);
    const anchors = [
        "experience-heading",
        "fact-integrations",
        "fact-vk-pay",
        "fact-search",
    ];

    for (const anchor of anchors) {
        assert.match(html, new RegExp(`<a href="#${anchor}"`), anchor);
        assert.match(html, new RegExp(`id="${anchor}"`), anchor);
    }

    assert.match(
        html,
        /<li id="fact-vk-pay"[^>]*>Built the customizable VK Pay/,
    );
    assert.match(html, /<li id="fact-search"[^>]*>Moved full text search/);
});

test("production uses the light Neo-Brutalist palette on every page type", () => {
    for (const themePath of removedThemePaths) {
        assert.equal(existsSync(themePath), false);
    }

    const pages = [
        indexPath,
        workIndexPath,
        writingIndexPath,
        ...caseStudies.map(({ slug }) => workPagePath(slug)),
        ...writingPieces.map(({ slug }) => writingPagePath(slug)),
    ];

    for (const page of pages) {
        const html = readOutput(page);
        const styles = readPageStyles(html);

        assert.doesNotMatch(html, /data-palette|theme-comparison|data-style=/);
        assert.doesNotMatch(styles, /prefers-color-scheme/, page);
        assert.doesNotMatch(styles, /data-theme/, page);
        assert.match(styles, /--color-background:\s*#f4f1ea/, page);
        assert.match(styles, /--color-highlight:\s*#ffd400/, page);
        assert.match(styles, /--font-display:\s*"Archivo Black"/, page);
        assert.match(styles, /font-family:\s*"?Space Grotesk/, page);
    }

    const indexStyles = readPageStyles(readOutput(indexPath));
    assert.match(indexStyles, /outline-color:\s*var\(--color-panel-accent\)/);
});

test("production writing archive lists published articles", () => {
    const writingHtml = readOutput(writingIndexPath);
    const cardCount = (writingHtml.match(/class="writing-card"/g) ?? []).length;

    assert.match(writingHtml, /<h1[^>]*>Writing<\/h1>/);
    assert.match(writingHtml, /"@type":"BreadcrumbList"/);
    assert.equal(cardCount, writingPieces.length);
    assert.match(writingHtml, /href="\/writing\/"[^>]*aria-current="page"/);
    assert.doesNotMatch(writingHtml, /class="[^"]*draft-label/);
    assertNoDates(writingHtml, "writing archive");
    assertNoClientJavaScript(writingHtml, "production writing archive");

    for (const {
        slug,
        title,
        socialImage,
        links = [],
        optimizedImageCount = 0,
    } of writingPieces) {
        const articleHtml = readOutput(writingPagePath(slug));

        assert.equal(
            (articleHtml.match(/<picture\b/g) ?? []).length,
            optimizedImageCount,
        );

        if (optimizedImageCount > 0) {
            assert.match(articleHtml, /<source[^>]*type="image\/avif"/);
            assert.match(articleHtml, /<source[^>]*type="image\/webp"/);
        }

        for (const href of links) {
            assert.match(
                articleHtml,
                new RegExp(`<a href="${escapeRegExp(href)}"`),
            );
        }

        if (socialImage !== undefined) {
            assert.equal(existsSync(join(distDirectory, socialImage)), true);
            assert.match(
                articleHtml,
                new RegExp(
                    `<meta property="og:image" content="https://darthvictor\\.xyz${escapeRegExp(socialImage)}"`,
                ),
            );
            assert.doesNotMatch(articleHtml, /images\/social-preview\.jpg/);
        }

        assert.match(writingHtml, new RegExp(`href="/writing/${slug}/"`));
        assert.match(
            articleHtml,
            new RegExp(
                `<link rel="canonical" href="https://darthvictor\\.xyz/writing/${slug}/"`,
            ),
        );
        assert.match(
            articleHtml,
            new RegExp(`<h1[^>]*>${escapeRegExp(escapeHtml(title))}</h1>`),
        );
        assert.doesNotMatch(
            articleHtml,
            /<meta name="robots" content="noindex, nofollow"/,
        );
        assert.doesNotMatch(articleHtml, /class="[^"]*draft-label/);
        assert.match(articleHtml, /<meta property="og:type" content="article"/);
        assert.match(articleHtml, /"@type":"Article"/);
        assert.match(articleHtml, /"@type":"BreadcrumbList"/);
        assert.match(articleHtml, /Written by Victor Follet/);
        assertNoDates(articleHtml, `writing ${slug}`);
        assert.match(articleHtml, /href="\/writing\/"[^>]*aria-current="page"/);
        assertNoClientJavaScript(articleHtml, `production writing ${slug}`);
    }
});

test("production root-relative links resolve", () => {
    assertRootRelativeLinksResolve([
        indexPath,
        workIndexPath,
        ...caseStudies.map(({ slug }) => workPagePath(slug)),
        writingIndexPath,
        ...writingPieces.map(({ slug }) => writingPagePath(slug)),
    ]);
});

// Writing pages must not let readers date the projects: no dates in text, meta or JSON-LD.
function assertNoDates(html, label) {
    // Only visible text counts: CSS such as unicode-range: U+2000-206F is not a date.
    const text = html
        .replace(/<(style|script)\b[\s\S]*?<\/\1>/g, " ")
        .replace(/<[^>]+>/g, " ");

    assert.doesNotMatch(html, /article:(published|modified)_time/, label);
    assert.doesNotMatch(html, /"date(Published|Modified)"/, label);
    assert.doesNotMatch(html, /<time\b/, label);
    assert.doesNotMatch(
        text,
        /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/,
        label,
    );
    assert.doesNotMatch(text, /\b(19|20)\d{2}\b/, label);
    assert.doesNotMatch(text, /\b\d+\s+(weeks?|months?|years?)\b/i, label);
    assert.doesNotMatch(text, /\bten weeks\b/i, label);
}

function escapeHtml(value) {
    return value.replace(/'/g, "&#39;");
}

function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
