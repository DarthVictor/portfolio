import { profileLinks } from "./site";

export interface SelectedWorkItem {
    meta: string;
    title: string;
    summary: string;
    technologies: readonly string[];
    caseStudySlugs: readonly string[];
    externalLinks?: readonly {
        href: string;
        label: string;
    }[];
}

interface DateLabel {
    datetime?: string;
    label: string;
}

export interface ExperienceItem {
    company: string;
    title: string;
    location: string;
    start: DateLabel;
    end: DateLabel;
    highlights: readonly string[];
}

export interface CapabilityItem {
    label: string;
    title: string;
    summary: string;
    mark: string;
    featured?: boolean;
    markClass?: string;
}

export interface ContactLink {
    href: string;
    label: string;
    symbol: string;
}

export const selectedWork = [
    {
        meta: "Tolstoy · AI integrations",
        title: "Building 30+ AI integrations",
        summary:
            "Building a connector catalogue for AI Studio across customer workflows, access, testing, and operations.",
        technologies: ["React", "TypeScript", "AI integrations"],
        caseStudySlugs: ["tolstoy-ai-integrations"],
    },
    {
        meta: "Tenengroup · E-commerce architecture",
        title: "From better architecture to better sales",
        summary:
            "Modernizing a multi-brand commerce platform: all UI to Next.js and React, and .NET Framework services to a modern .NET API.",
        technologies: ["Next.js", "SWR", "Zustand"],
        caseStudySlugs: ["tenengroup-ui-migration"],
    },
    {
        meta: "Yandex · Frontend modernization",
        title: "The patient rewrite of Yandex.Disk",
        summary:
            "Moving a live Yandex.Disk product from an internal frontend framework to React and Redux without stopping feature delivery.",
        technologies: ["React 16", "Redux", "ES6"],
        caseStudySlugs: ["yandex-disk-spa-migration"],
    },
    {
        meta: "Personal project · Election data",
        title: "Israel Election Results Explorer",
        summary:
            "Official Knesset results for elections 21–25, mapped by locality and comparable across elections.",
        technologies: ["SolidJS", "TypeScript", "Leaflet"],
        caseStudySlugs: [],
        externalLinks: [
            {
                href: "https://israel-election-results.darthvictor.xyz",
                label: "Open the live explorer",
            },
        ],
    },
] satisfies readonly SelectedWorkItem[];

/** Selected work without a case study that links to a live project. */
export const personalProjects = selectedWork.flatMap((work) => {
    const link = "externalLinks" in work ? work.externalLinks?.[0] : undefined;

    return work.caseStudySlugs.length === 0 && link
        ? [{ ...work, href: link.href }]
        : [];
});

export const experience = [
    {
        company: "Tolstoy",
        title: "Senior Full Stack Engineer",
        location: "Tel Aviv-Yafo, Israel",
        start: { datetime: "2024-11", label: "Nov 2024" },
        end: { datetime: "2026-10", label: "Oct 2026" },
        highlights: [
            "Designed and built from scratch the integrations platform for Tolstoy's AI agent, and grew it from an MVP to 30+ third party integrations. Implemented both prompt-based skills and traditional infrastructure (API, authorization and data layer).",
            "Added monitoring and alerting for the agent’s integrations, and benchmarking for how the agent uses its skills. Worked directly with the first customers to turn their feedback into fixes.",
            "Moved the video processing pipeline to AWS CDK and TypeScript in parallel with product work, with no downtime.",
            "Migrated 32 customers from the legacy Serverless Framework infrastructure to the new platform.",
            "Moved full text search from PostgreSQL to Elasticsearch, which cut P95 search time for the largest customers from over 30 seconds to 3 seconds.",
        ],
    },
    {
        company: "Bright Data",
        title: "Senior Full Stack Developer",
        location: "Netanya, Israel",
        start: { datetime: "2024-02", label: "Feb 2024" },
        end: { datetime: "2024-11", label: "Nov 2024" },
        highlights: [
            "Led development of Toolip, Bright Data’s React and TypeScript product for managing proxy infrastructure.",
            "Built billing with three payment providers (Stripe, PayPal, BlueSnap) across React and Node.js services.",
        ],
    },
    {
        company: "Tenengroup",
        title: "Senior Full Stack Developer",
        location: "Tel Aviv-Yafo, Israel",
        start: { datetime: "2022-07", label: "Jul 2022" },
        end: { datetime: "2024-02", label: "Feb 2024" },
        highlights: [
            "Built CI/CD and automatic deployment for the shared Next.js frontend and backend across 4 e-commerce brands with AWS routing that let one frontend work with several C# backends by locale, up to 18 for MYKA.",
            "Fully rebuilt the cart and checkout for the MYKA and Oak & Luna e-commerce brands, which cut cart abandonment by 19%.",
            "Designed a shared Next.js API layer that the frontend teams used to access data on a high traffic e-commerce platform.",
        ],
    },
    {
        company: "Luxoft",
        title: "Lead Frontend Developer",
        location: "Moscow, Russia",
        start: { datetime: "2021-02", label: "Feb 2021" },
        end: { datetime: "2022-07", label: "Jul 2022" },
        highlights: [
            "Led the move to Webpack Module Federation, so teams at a top 3 Russian bank could deploy frontend modules independently.",
            "Refactored the frontend logic layer of a large reporting system by moving all async logic to Redux Saga, reducing its size by 38%.",
            "Built the backend API layer in Java and Spring, according to OpenAPI specs.",
        ],
    },
    {
        company: "Mail.ru Group (now VK)",
        title: "Senior Full Stack Engineer",
        location: "Moscow, Russia",
        start: { datetime: "2019-03", label: "Mar 2019" },
        end: { datetime: "2021-02", label: "Feb 2021" },
        highlights: [
            "Built CI/CD for branch and client specific payment environments inside a PCI DSS compliant network.",
            "Built the customizable VK Pay payment forms used by 100+ merchants and 63M+ transactions a month.",
            "Rewrote the payment initialization backend from synchronous Perl to Go with WebSockets, which cut P95 initialization time on the frontend by 374 ms.",
        ],
    },
    {
        company: "Yandex",
        title: "Frontend Developer",
        location: "Moscow, Russia",
        start: { datetime: "2017-01", label: "Jan 2017" },
        end: { datetime: "2019-03", label: "Mar 2019" },
        highlights: [
            "Built the UI of the Yandex.Disk photo library, which shows 50K+ photos in one scrolling list.",
            "Moved the Yandex.Disk web app from an internal UI framework to React during its redesign, for 4M+ monthly users.",
            "Built a React Native embedding module that brought real-time notifications to five platforms for the Yandex Global Notification Center, used across all major Yandex products with 62M+ monthly users.",
        ],
    },
    {
        company: "Idea Platform",
        title: "Senior Frontend Developer",
        location: "Moscow, Russia",
        start: { datetime: "2013-08", label: "Aug 2013" },
        end: { datetime: "2017-01", label: "Jan 2017" },
        highlights: [
            "Designed and built the company's AngularJS product frontend, used for three new client projects.",
            "Expanded the frontend team by hiring and mentoring three developers.",
            "Introduced TDD process by establishing automated frontend and backend testing.",
        ],
    },
    {
        company: "Earlier Financial Technology Experience",
        title: "Development Consultant and Financial Engineer",
        location: "Moscow, Russia",
        start: { datetime: "2010-02", label: "Feb 2010" },
        end: { datetime: "2013-07", label: "Jul 2013" },
        highlights: [
            "Development Consultant at Systematica Business Software; Financial Engineer at Allied Testing.",
        ],
    },
] satisfies readonly ExperienceItem[];

export const capabilities = [
    {
        label: "Full stack",
        title: "End-to-end product systems",
        summary:
            "React, TypeScript, Node.js, APIs, PostgreSQL, DynamoDB, and the systems that connect product experiences to reliable services.",
        mark: "∞",
        featured: true,
    },
    {
        label: "Frontend",
        title: "Product interfaces",
        summary:
            "React, Next.js, TypeScript, design systems, performance, and frontend architecture for complex product workflows.",
        mark: "Aa",
    },
    {
        label: "Operations",
        title: "Cloud and delivery",
        summary:
            "AWS, Lambda, Docker, Kubernetes, CI/CD, and integration automation.",
        mark: "↗",
    },
] satisfies readonly CapabilityItem[];

export const principles = [
    "Start with the user and the constraint",
    "Make tradeoffs explicit",
    "Build systems teams can extend",
] as const;

export const contactLinks = [
    {
        href: profileLinks.linkedin,
        label: "LinkedIn",
        symbol: "↗",
    },
    {
        href: profileLinks.github,
        label: "GitHub",
        symbol: "↗",
    },
    {
        href: profileLinks.medium,
        label: "Medium",
        symbol: "↗",
    },
    {
        href: profileLinks.cv,
        label: "Download CV",
        symbol: "↓",
    },
] satisfies readonly ContactLink[];
