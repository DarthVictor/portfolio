import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
    assertNoClientJavaScript,
    assertRootRelativeLinksResolve,
    distDirectory,
    indexPath,
    readOutput,
    readPageStyles,
} from "./output-helpers.mjs";

const styles = ["swiss", "editorial", "terminal", "blueprint", "classic"];
const stylePagePath = (slug) =>
    join(distDirectory, "styles", slug, "index.html");

test("every homepage style builds as a static, non-indexed page", () => {
    for (const slug of styles) {
        const html = readOutput(stylePagePath(slug));

        assert.match(html, new RegExp(`<html lang="en" data-style="${slug}"`));
        assert.match(html, /<meta name="robots" content="noindex, follow"/);
        assert.match(
            html,
            /<link rel="canonical" href="https:\/\/darthvictor\.xyz\/"/,
        );
        assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
        assert.match(html, /Victor Follet/);
        assert.match(html, /href="\/cv\.pdf"/);
        assert.match(html, /href="mailto:follet\.victor@gmail\.com\?subject=/);
        assert.match(
            html,
            /href="https:\/\/israel-election-results\.darthvictor\.xyz"/,
        );
        assert.match(html, /Tolstoy/);
        assert.match(
            html,
            new RegExp(`href="/styles/${slug}/"[^>]*aria-current="page"`),
        );
        assertNoClientJavaScript(html, `${slug} style`);
    }

    assertRootRelativeLinksResolve(styles.map(stylePagePath));
});

test("homepage styles use only self-hosted fonts that exist", () => {
    for (const slug of styles) {
        const html = readOutput(stylePagePath(slug));
        const css = readPageStyles(html);

        assert.doesNotMatch(html, /fonts\.(googleapis|gstatic)\.com/);
        assert.doesNotMatch(css, /fonts\.(googleapis|gstatic)\.com/);

        const fontUrls = [...css.matchAll(/url\("?(\/fonts\/[^")]+)"?\)/g)].map(
            ([, url]) => url,
        );

        assert.ok(fontUrls.length > 0, `${slug} style declares no fonts`);

        for (const url of fontUrls) {
            assert.equal(
                existsSync(join(distDirectory, url)),
                true,
                `Missing font ${url}`,
            );
            const family = url.split("/")[2];
            assert.equal(
                existsSync(join(distDirectory, "fonts", family, "OFL.txt")),
                true,
                `Missing licence for ${family}`,
            );
        }
    }
});

test("the default homepage stays indexable and does not link to alternative styles", () => {
    const html = readOutput(indexPath);

    assert.doesNotMatch(html, /data-style=/);
    assert.doesNotMatch(html, /<meta name="robots"/);
    assert.doesNotMatch(html, /href="\/styles\//);
    assert.doesNotMatch(html, /\?style=/);
});

test("Swiss fact links point at the experience they come from", () => {
    const html = readOutput(stylePagePath("swiss"));

    for (const anchor of [
        "experience-heading",
        "fact-integrations",
        "fact-vk-pay",
        "fact-search",
    ]) {
        assert.match(html, new RegExp(`<a href="#${anchor}"`), anchor);
        assert.match(html, new RegExp(`id="${anchor}"`), anchor);
    }
});

test("the Classic style keeps the original palette and dark mode", () => {
    const html = readOutput(stylePagePath("classic"));
    const css = readPageStyles(html);

    assert.match(css, /prefers-color-scheme:\s*light/);
    assert.match(css, /--color-background:\s*#0d1424/);
    assert.match(css, /--color-background:\s*#f3f0e9/);
    assert.match(css, /--color-accent:\s*#a34124/);
    assert.match(
        html,
        /<h1[^>]*>Victor Follet, <span[^>]*>senior full-stack engineer<\/span>/,
    );
});

test("vercel.json redirects /?style=<slug> to each style page and the old Brutalist page home", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8"));

    assert.deepEqual(
        config.redirects,
        styles
            .map((slug) => ({
                source: "/",
                has: [{ type: "query", key: "style", value: slug }],
                destination: `/styles/${slug}/`,
                permanent: false,
            }))
            .concat({
                source: "/styles/brutalist/",
                destination: "/",
                permanent: false,
            }),
    );
    assert.equal(existsSync(stylePagePath("brutalist")), false);
});
