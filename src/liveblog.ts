/**
 * Live blog data shapes. A live blog is a published article from the publishing API with
 * "live" set to true (see liveDataFor in apiArticles.ts). The site has no built-in live blog.
 * Updates are listed newest first. "mins" is how many minutes before the page was opened
 * the update was posted.
 */
export interface LiveUpdate {
  id: number;
  mins: number;
  /** A short label above the heading, for example "Result" or "Reaction". */
  tag: string;
  heading: string;
  /** Two or three short lines. */
  text: string;
  author: string;
}

/** The data one live blog page needs. */
export interface LiveData {
  storyId: number;
  headline: string;
  summary: string;
  points: string[];
  updates: LiveUpdate[];
}
