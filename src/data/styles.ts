export interface StyleDirection {
    slug: string;
    name: string;
    summary: string;
}

/** Alternative homepage styles, reachable at /styles/<slug>/ and /?style=<slug>. */
export const styleDirections = [
    {
        slug: "swiss",
        name: "Swiss Grid",
        summary: "Strict grid, oversized type, and the numbers up front.",
    },
    {
        slug: "editorial",
        name: "Editorial",
        summary: "A magazine layout that leads with writing and case studies.",
    },
    {
        slug: "terminal",
        name: "Terminal Log",
        summary: "A dark, monospace engineer's log.",
    },
    {
        slug: "blueprint",
        name: "Blueprint",
        summary: "Technical drawings of the systems behind the work.",
    },
    {
        slug: "classic",
        name: "Classic",
        summary:
            "The original warm paper and terracotta design, with dark mode.",
    },
] as const satisfies readonly StyleDirection[];

export type StyleSlug = (typeof styleDirections)[number]["slug"];

/** Headline figures from CV.md shared by the alternative styles. */
export interface HeadlineFact {
    value: string;
    label: string;
    /** Id of the element the fact links to on the default homepage. */
    anchor: string;
    /** Text that appears in exactly one experience highlight; that highlight gets `anchor` as its id. */
    evidence?: string;
}

export const headlineFacts: readonly HeadlineFact[] = [
    {
        value: "17",
        label: "years in product development",
        anchor: "experience-heading",
    },
    {
        value: "30+",
        label: "AI agent integrations built at Tolstoy",
        anchor: "fact-integrations",
        evidence: "30+ third party integrations",
    },
    {
        value: "63M+",
        label: "VK Pay transactions a month",
        anchor: "fact-vk-pay",
        evidence: "63M+ transactions a month",
    },
    {
        value: "3s",
        label: "P95 search, down from 30s+",
        anchor: "fact-search",
        evidence: "from over 30 seconds to 3 seconds",
    },
];

/** The anchor id for an experience highlight that backs a headline fact, if any. */
export function getHighlightAnchor(highlight: string): string | undefined {
    return headlineFacts.find(
        (fact) => fact.evidence && highlight.includes(fact.evidence),
    )?.anchor;
}
