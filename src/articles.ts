import { STORIES, newestFirst, type Story } from "./data";

/**
 * A block of article body: a paragraph, a subhead, a pull quote, or a photo.
 * A photo block holds either a photo id (a Pexels id, shown through photo()) or a full https address.
 */
export type Block = string | { h: string } | { q: string; by: string } | { img: number | string; alt: string };

/** The name shown as the author of every article. We publish all articles ourselves. */
export const PUBLISHER = "True Premise";

export interface Article {
  /** Short key points shown in the box above the text. */
  points: string[];
  body: Block[];
  /** Photo caption. The credit line is added by the page. */
  caption: string;
  /** Photo credit. */
  credit?: string;
  tags: string[];
}

export interface Bio {
  role: string;
  text: string;
}

/** Role and short note of a reporter. Every reporter gets the same plain note until real bios are added here. */
export const bioFor = (_name: string): Bio => ({ role: "True Premise Reporter", text: "Reports for True Premise International News." });

/** Related stories: same category first, then same region, then the newest left. Real published articles only. */
export function relatedTo(story: Story, count = 3): Story[] {
  const others = STORIES.filter((s) => s.id !== story.id);
  const score = (s: Story) => (s.cat === story.cat ? 2 : 0) + (s.region === story.region ? 1 : 0);
  return [...others].sort((a, b) => score(b) - score(a) || newestFirst(a, b)).slice(0, count);
}

export { initials } from "./utils/initials";
