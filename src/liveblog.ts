import { byId, type Story } from "./data";

/**
 * Live blog content (edit here). The example uses the top story, the electoral reform vote.
 * Updates are listed newest first. "mins" is how many minutes before the page was opened
 * (or before the build, for the search tags) the update was posted.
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

export const LIVE_STORY_ID = 1;

export const LIVE = {
  storyId: LIVE_STORY_ID,
  headline: "Electoral reform vote: lawmakers pass the bill after a 19-hour overnight session",
  summary:
    "Follow the last hours of the overnight session in parliament, from the first speeches to the final count. We add new details here as soon as they are confirmed.",
  points: [
    "Parliament passed the electoral reform bill by 312 votes to 284 after a 19-hour overnight session.",
    "The vote ends seven months of deadlock between the main parties.",
    "From 2028, citizens will elect their parliament under the new rules.",
    "The bill now goes to the head of state for signature. Court challenges are expected.",
  ],
  updates: [
    {
      id: 8,
      mins: 3,
      tag: "Next steps",
      heading: "Bill heads to the head of state",
      text: "The speaker's office says the signed text will be sent over shortly. A review panel will then publish a guide for voters. No date for the signature has been given yet.",
      author: "Elena Marchetti",
    },
    {
      id: 7,
      mins: 9,
      tag: "Result",
      heading: "Reform bill passes 312 to 284",
      text: "The final count is in. 312 lawmakers voted yes and 284 voted no. The chamber ended its 19-hour session, and members cheered as the result was read out.",
      author: "Elena Marchetti",
    },
    {
      id: 6,
      mins: 21,
      tag: "Vote",
      heading: "Speaker calls the final vote",
      text: "Lawmakers are now voting by roll call, one name at a time. The speaker has asked the public gallery to stay quiet. The count is expected within minutes.",
      author: "Elena Marchetti",
    },
    {
      id: 5,
      mins: 47,
      tag: "Reaction",
      heading: "Business groups welcome an end to the deadlock",
      text: "Employer groups and trade bodies say seven months of delay was hurting confidence. They want a clear election calendar. Several said they will study the details before they comment further.",
      author: "Sofia Lindqvist",
    },
    {
      id: 4,
      mins: 95,
      tag: "Deal",
      heading: "Late compromise on district boundaries",
      text: "Negotiators from the coalition and the opposition agree a new text on how districts are drawn. It was the last big sticking point. Lawmakers are reading the changes now.",
      author: "Elena Marchetti",
    },
    {
      id: 3,
      mins: 240,
      tag: "Debate",
      heading: "Amendments are voted one by one",
      text: "Lawmakers are working through dozens of amendments. Most are rejected by wide margins. The mood in the chamber is tense, but the session is moving forward.",
      author: "Elena Marchetti",
    },
    {
      id: 2,
      mins: 600,
      tag: "Talks",
      heading: "Talks nearly collapse for a second time",
      text: "Opposition leaders leave the chamber for an hour in protest over the district rules. Coalition whips ask them to return. They come back after a short break.",
      author: "Elena Marchetti",
    },
    {
      id: 1,
      mins: 1140,
      tag: "Opening",
      heading: "Final debate opens",
      text: "Lawmakers begin the last debate on the reform bill. Seven months of deadlock are on the line. More than 120 members have asked to speak.",
      author: "Elena Marchetti",
    },
  ] as LiveUpdate[],
};

/** The data one live blog page needs. The built-in example above and every live article from the API use this shape. */
export type LiveData = typeof LIVE;

export const liveStory = (): Story => byId(LIVE.storyId);

/** The newest update decides the author and the "updated" time shown at the top. */
export const latestUpdate = (): LiveUpdate => LIVE.updates.reduce((a, b) => (b.mins < a.mins ? b : a));
