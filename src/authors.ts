import { onApiChange } from "./apiArticles";
import { bioFor } from "./articles";
import { STORIES, type Category, type Story } from "./data";
import { authorHref, authorSlug } from "./router";

/**
 * Every author of the site, built from the stories themselves. Nothing is invented:
 * the name and the articles come from the stories, the role and the short bio from the
 * existing author notes. One page design is used for all of them.
 */
export interface Author {
  name: string;
  slug: string;
  href: string;
  role: string;
  bio: string;
  /** Newest first. */
  stories: Story[];
  /** Topics this author writes about, most used first. */
  topics: [Category, number][];
}

const byNewest = (a: Story, b: Story) => a.mins - b.mins;

export function authorStories(name: string): Story[] {
  return STORIES.filter((s) => s.author === name).sort(byNewest);
}

export function getAuthor(name: string): Author {
  const stories = authorStories(name);
  const counts = new Map<Category, number>();
  stories.forEach((s) => counts.set(s.cat, (counts.get(s.cat) ?? 0) + 1));
  const bio = bioFor(name);
  return {
    name,
    slug: authorSlug(name),
    href: authorHref(name),
    role: bio.role,
    bio: bio.text,
    stories,
    topics: [...counts.entries()].sort((a, b) => b[1] - a[1]),
  };
}

const buildAuthors = (): Author[] =>
  [...new Set(STORIES.map((s) => s.author))].map(getAuthor).sort((a, b) => a.stories[0].mins - b.stories[0].mins);

/** All authors, the one with the newest story first. The list is refreshed in place when API articles arrive. */
export const AUTHORS: Author[] = buildAuthors();

onApiChange(() => AUTHORS.splice(0, AUTHORS.length, ...buildAuthors()));

export const articleCountLabel = (n: number) => `${n} ${n === 1 ? "article" : "articles"}`;
