import { experience, selectedWork } from "../data/homepage";
import { profileLinks, siteIdentity } from "../data/site";
import { getVisibleWorkEntries } from "./work-content";
import { getWorkHref } from "./work-entries";
import { getVisibleWritingEntries } from "./writing-content";
import { getWritingHref } from "./writing-entries";

export interface StyleWorkItem {
    meta: string;
    title: string;
    summary: string;
    technologies: readonly string[];
    href?: string;
    external: boolean;
}

export interface StyleWritingItem {
    title: string;
    description: string;
    href: string;
}

export interface StyleExperienceItem {
    company: string;
    title: string;
    period: string;
    years: string;
    highlights: readonly string[];
}

export interface StyleHomeData {
    contactHref: string;
    work: StyleWorkItem[];
    writing: StyleWritingItem[];
    experience: StyleExperienceItem[];
}

/** The homepage content, shaped for the alternative styles. */
export async function getStyleHomeData(): Promise<StyleHomeData> {
    const visibleWork = new Set(
        (await getVisibleWorkEntries()).map((entry) => entry.id),
    );
    const writingEntries = await getVisibleWritingEntries();

    return {
        contactHref: `mailto:${profileLinks.email}?subject=${encodeURIComponent(siteIdentity.contactSubject)}`,
        work: selectedWork.map((item) => {
            const caseStudy = item.caseStudySlugs.find((slug) =>
                visibleWork.has(slug),
            );
            const externalLink =
                "externalLinks" in item ? item.externalLinks?.[0] : undefined;

            return {
                meta: item.meta,
                title: item.title,
                summary: item.summary,
                technologies: item.technologies,
                href: caseStudy ? getWorkHref(caseStudy) : externalLink?.href,
                external: caseStudy === undefined && externalLink !== undefined,
            };
        }),
        writing: writingEntries.map((entry) => ({
            title: entry.data.title,
            description: entry.data.description,
            href: getWritingHref(entry.id),
        })),
        experience: experience.map((item) => {
            const startYear = item.start.datetime?.slice(0, 4) ?? "";
            const endYear = item.end.datetime?.slice(0, 4) ?? item.end.label;

            return {
                company: item.company,
                title: item.title,
                period: `${item.start.label} — ${item.end.label}`,
                years:
                    startYear === endYear
                        ? startYear
                        : `${startYear}–${endYear}`,
                highlights: item.highlights,
            };
        }),
    };
}
