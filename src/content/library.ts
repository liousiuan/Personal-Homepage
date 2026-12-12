import { sitePath } from '../config/paths';
import { getCollection } from 'astro:content';
import { planets, type Section } from '../config/planets';

export type SectionPreview = {
  id: Section;
  title: string;
  summary: string;
  empty: string;
  entries: { title: string; href: string; category?: string }[];
};

export function publishedEntries() {
  return getCollection('entries', ({ data }) => !data.draft);
}

export const entryPath = (section: Section, id: string) => sitePath(`/${section}/${id}/`);

export async function getLibrary() {
  const [sections, entries] = await Promise.all([getCollection('sections'), publishedEntries()]);
  entries.sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0) || a.id.localeCompare(b.id));

  return planets.map((planet) => {
    const section = sections.find(({ id }) => id === planet.section);
    if (!section) throw new Error(`Missing content for ${planet.section}`);
    return { planet, section, entries: entries.filter(({ data }) => data.section === planet.section) };
  });
}

export async function getSectionPreviews(): Promise<SectionPreview[]> {
  return (await getLibrary()).map(({ planet, section, entries }) => ({
    id: planet.section,
    ...section.data,
    entries: entries.slice(0, 3).map(({ id, data }) => ({
      title: data.title,
      href: entryPath(data.section, id),
      category: data.category,
    })),
  }));
}
