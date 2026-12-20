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
export const headlineFacts = [
    { value: "17", label: "years in product development" },
    { value: "30+", label: "AI agent integrations built at Tolstoy" },
    { value: "63M+", label: "VK Pay transactions a month" },
    { value: "3s", label: "P95 search, down from 30s+" },
] as const;
