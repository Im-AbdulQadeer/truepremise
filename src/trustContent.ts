import type { TrustSlug } from "./router";

export const CONTACT_EMAIL = "contact@truepremise.tech";

export const mailto = (subject?: string) =>
  `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

/** Building blocks used inside a section. One renderer draws all of them, so every page looks the same. */
export type Block =
  | { t: "p"; text: string }
  | { t: "h3"; text: string }
  | { t: "list"; items: string[] }
  | { t: "cards"; items: { title: string; text: string; href?: string; cta?: string }[]; cols?: 2 | 3 }
  | { t: "steps"; items: { title: string; text: string }[] }
  | { t: "chips"; kind: "cat" | "region" }
  | { t: "email"; subject?: string }
  | { t: "links"; items: { label: string; href: string; external?: boolean }[] }
  | { t: "note"; text: string }
  | { t: "form" };

export type TrustSection = { id: string; title: string; blocks: Block[] };

export type TrustPageData = {
  slug: TrustSlug;
  /** Headline of the page. */
  title: string;
  /** Short name used in the footer box. */
  short: string;
  /** The short line under the headline. */
  tagline: string;
  /** Small fact rows shown beside the headline. */
  glance: { label: string; value: string }[];
  cta?: { label: string; href: string };
  sections: TrustSection[];
};

export const TRUST_ORDER: TrustSlug[] = ["about", "contact", "privacy", "terms", "corrections", "advertise"];

export const TRUST_PAGES: Record<TrustSlug, TrustPageData> = {
  /* ------------------------------------------------------------------ ABOUT */
  about: {
    slug: "about",
    title: "About",
    short: "About",
    tagline: "A global news site that reports on the world as it is.",
    glance: [
      { label: "Coverage", value: "Worldwide" },
      { label: "Topics", value: "14" },
      { label: "Regions", value: "6" },
    ],
    cta: { label: "Contact us", href: "#/contact" },
    sections: [
      {
        id: "who",
        title: "Who we are",
        blocks: [
          {
            t: "p",
            text: "True Premise International News is a news website that covers the world. We report on politics, business, technology, health, security and much more, with readers everywhere in mind.",
          },
          {
            t: "p",
            text: "Our aim is simple: clear facts that you can trust. We write in plain language, so a story makes sense the first time you read it.",
          },
        ],
      },
      {
        id: "coverage",
        title: "Worldwide coverage",
        blocks: [
          {
            t: "p",
            text: "Big stories do not stay inside borders, and neither do we. Our reporting spans six regions, so you can follow what is happening close to home and far away.",
          },
          { t: "h3", text: "Regions we cover" },
          { t: "chips", kind: "region" },
          { t: "h3", text: "Topics we cover" },
          { t: "chips", kind: "cat" },
        ],
      },
      {
        id: "how",
        title: "How we work",
        blocks: [
          { t: "p", text: "Every story follows the same four steps." },
          {
            t: "steps",
            items: [
              { title: "Gather", text: "We start with what is known: official statements, documents, data and first hand accounts." },
              { title: "Check", text: "Facts, names, numbers and quotes are checked before a story goes live." },
              { title: "Publish", text: "We write in plain language and file each story under its topic and region." },
              { title: "Update", text: "When news develops, we update the story. If we get something wrong, we fix it and say so." },
            ],
          },
        ],
      },
      {
        id: "fast",
        title: "Fast and accurate",
        blocks: [
          {
            t: "p",
            text: "Speed matters in news, but accuracy matters more. We aim to report quickly, and we do not publish until the key facts are checked.",
          },
          {
            t: "cards",
            cols: 3,
            items: [
              { title: "Fast", text: "We move quickly when news breaks and keep stories current." },
              { title: "Accurate", text: "Key facts are checked first. Speed never comes before getting it right." },
              { title: "Clear", text: "Short sentences, plain words and no jargon." },
            ],
          },
          {
            t: "p",
            text: "When a story is still developing, we say so and add details as they are confirmed. Our approach to mistakes is explained in the Corrections Policy.",
          },
          { t: "links", items: [{ label: "Read the Corrections Policy", href: "#/corrections" }] },
        ],
      },
      {
        id: "touch",
        title: "Get in touch",
        blocks: [
          { t: "p", text: "Questions, feedback, or a story you think we should look at? Write to us." },
          { t: "email" },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- CONTACT */
  contact: {
    slug: "contact",
    title: "Contact",
    short: "Contact",
    tagline: "We would like to hear from you. Email is the best way to reach us.",
    glance: [
      { label: "Best way", value: "Email" },
      { label: "Form", value: "Opens your email app" },
      { label: "Phone or post", value: "Not offered" },
    ],
    cta: { label: "Write a message", href: "#s-message" },
    sections: [
      {
        id: "email",
        title: "Email us",
        blocks: [
          {
            t: "p",
            text: "Use the address below for questions, feedback, story tips, privacy requests, corrections and advertising enquiries.",
          },
          { t: "email" },
          { t: "h3", text: "What do you need?" },
          {
            t: "cards",
            cols: 2,
            items: [
              { title: "General questions", text: "Feedback, story ideas and anything about the site." },
              { title: "Report an error", text: "Spotted a mistake in a story? Tell us.", href: "#/corrections", cta: "Corrections Policy" },
              { title: "Privacy", text: "Questions about your data or cookies.", href: "#/privacy", cta: "Privacy Policy" },
              { title: "Advertising", text: "Ads and sponsored content enquiries.", href: "#/advertise", cta: "Advertise With Us" },
            ],
          },
        ],
      },
      {
        id: "message",
        title: "Write a message",
        blocks: [{ t: "p", text: "Fill in the form and we will prepare an email for you." }, { t: "form" }],
      },
      {
        id: "tips",
        title: "Before you write",
        blocks: [
          {
            t: "list",
            items: [
              "Tell us which page or article you mean, and include the link if you can.",
              "Keep it short and clear. The key facts first.",
              "Do not send passwords or sensitive personal details by email.",
              "We read the messages we receive, but we cannot promise a personal reply to every one.",
            ],
          },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- PRIVACY */
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    short: "Privacy",
    tagline: "What we collect, why we collect it, and the choices you have.",
    glance: [
      { label: "Cookies", value: "Explained below" },
      { label: "Ad cookies", value: "Third party" },
      { label: "Your control", value: "Browser settings" },
    ],
    cta: { label: "Privacy questions", href: mailto("Privacy question") },
    sections: [
      {
        id: "overview",
        title: "Overview",
        blocks: [
          {
            t: "p",
            text: "This policy explains how True Premise International News (truepremise.tech) handles information when you visit the site. We try to collect only what we need.",
          },
          { t: "p", text: "By using the site, you accept this policy. If you do not agree with it, please stop using the site." },
        ],
      },
      {
        id: "collect",
        title: "Data we collect",
        blocks: [
          {
            t: "cards",
            cols: 3,
            items: [
              { title: "What you send us", text: "Your name, email address and message, if you write to us." },
              {
                title: "Collected automatically",
                text: "Browser and device type, pages visited, time on site, and an approximate location based on your IP address.",
              },
              { title: "Your preferences", text: "The site remembers your light or dark mode choice in your browser." },
            ],
          },
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        blocks: [
          {
            t: "p",
            text: "Cookies are small text files that a website stores on your device. They help a site work, remember your choices and understand how it is used.",
          },
          {
            t: "cards",
            cols: 3,
            items: [
              { title: "Essential", text: "Needed for the site to work and to remember settings such as your theme." },
              { title: "Analytics", text: "Help us see which stories are read and how the site performs." },
              { title: "Advertising", text: "Set by our advertising partners to show and measure ads." },
            ],
          },
        ],
      },
      {
        id: "analytics",
        title: "Analytics",
        blocks: [
          {
            t: "p",
            text: "We may use analytics tools to understand how readers use the site, for example which pages are popular and how fast they load.",
          },
          {
            t: "p",
            text: "We use this information in summary form to improve the site. It is not used to identify you personally.",
          },
        ],
      },
      {
        id: "ads",
        title: "Third party advertising cookies",
        blocks: [
          {
            t: "p",
            text: "We may show ads from third party partners. These partners may use cookies and similar technology to show ads based on your visits to this site and to other sites.",
          },
          {
            t: "p",
            text: "We do not control these cookies. Each partner's own privacy policy applies to the cookies it sets. Paid content on our site is always labelled Sponsored.",
          },
        ],
      },
      {
        id: "control",
        title: "How to control cookies",
        blocks: [
          { t: "p", text: "You are in control. You can:" },
          {
            t: "list",
            items: [
              "Change your browser settings to block or limit cookies.",
              "Delete cookies that are already stored on your device.",
              "Opt out of interest based ads using the tools below.",
            ],
          },
          {
            t: "links",
            items: [
              { label: "Your Online Choices", href: "https://www.youronlinechoices.com/", external: true },
              { label: "Digital Advertising Alliance opt out", href: "https://optout.aboutads.info/", external: true },
            ],
          },
          { t: "note", text: "If you block all cookies, some parts of the site may not work as expected." },
        ],
      },
      {
        id: "use",
        title: "How we use and share data",
        blocks: [
          {
            t: "list",
            items: [
              "To run the site and keep it secure.",
              "To understand what readers want and improve our reporting.",
              "To answer messages that you send us.",
              "To show and measure advertising.",
            ],
          },
          {
            t: "p",
            text: "We share data only with service providers who help us run the site, with advertising partners as described above, or when the law requires it.",
          },
        ],
      },
      {
        id: "questions",
        title: "Your rights and privacy questions",
        blocks: [
          {
            t: "p",
            text: "You can ask what information we hold about you, and you can ask us to correct or delete it. Send your request or any privacy question to the email below.",
          },
          { t: "email", subject: "Privacy question" },
          { t: "p", text: "We may update this policy from time to time. The latest version is always on this page." },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ TERMS */
  terms: {
    slug: "terms",
    title: "Terms",
    short: "Terms",
    tagline: "The simple rules for using True Premise.",
    glance: [
      { label: "Content", value: "Owned by True Premise" },
      { label: "Copying", value: "Needs permission" },
      { label: "Other sites", value: "Not our control" },
    ],
    cta: { label: "Read the Privacy Policy", href: "#/privacy" },
    sections: [
      {
        id: "using",
        title: "Using the site",
        blocks: [
          { t: "p", text: "By using truepremise.tech, you agree to these terms. If you do not agree, please do not use the site." },
          {
            t: "list",
            items: [
              "Use the site for lawful purposes only.",
              "Do not try to harm, overload or break into the site.",
              "Do not use automated tools to collect content in bulk without our permission.",
            ],
          },
        ],
      },
      {
        id: "ownership",
        title: "Content ownership",
        blocks: [
          {
            t: "p",
            text: "The articles, headlines, graphics, logo and design on this site belong to True Premise International News, or are used with permission.",
          },
          { t: "p", text: "Photos, names and trademarks from other parties belong to their owners." },
        ],
      },
      {
        id: "copying",
        title: "No copying without permission",
        blocks: [
          {
            t: "p",
            text: "You are welcome to read our stories, share links to them, and quote a short extract with clear credit and a link back to the original.",
          },
          {
            t: "p",
            text: "You may not copy, republish, sell or distribute our content, in whole or in large part, without our written permission. To ask for permission, email us.",
          },
          { t: "email", subject: "Permission request" },
        ],
      },
      {
        id: "links",
        title: "External links",
        blocks: [
          {
            t: "p",
            text: "Some pages link to other websites. We do not control those sites and we are not responsible for their content or privacy practices.",
          },
          { t: "p", text: "A link is not an endorsement. Please read the terms and policies of any site you visit." },
        ],
      },
      {
        id: "information",
        title: "Information, not advice",
        blocks: [
          {
            t: "p",
            text: "We work hard to be accurate, but news changes quickly. What you read here is for general information. It is not legal, financial or medical advice.",
          },
        ],
      },
      {
        id: "changes",
        title: "Changes to these terms",
        blocks: [
          {
            t: "p",
            text: "We may change these terms from time to time. Updated terms are posted on this page and apply from the moment they are posted.",
          },
          { t: "p", text: "If you keep using the site after a change, you accept the new terms." },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------ CORRECTIONS */
  corrections: {
    slug: "corrections",
    title: "Corrections Policy",
    short: "Corrections",
    tagline: "When we get something wrong, we fix it and we say so.",
    glance: [
      { label: "Fixes", value: "Noted on the article" },
      { label: "Report", value: "By email" },
      { label: "Approach", value: "Clear and open" },
    ],
    cta: { label: "Report an error", href: mailto("Correction request") },
    sections: [
      {
        id: "promise",
        title: "Our promise",
        blocks: [
          { t: "p", text: "Getting it right is our job. Even so, mistakes can happen, especially when news moves fast." },
          { t: "p", text: "When we find one, we fix it quickly and openly." },
        ],
      },
      {
        id: "fix",
        title: "How we fix mistakes",
        blocks: [
          {
            t: "steps",
            items: [
              { title: "We review", text: "We look at the report and check it against reliable sources." },
              { title: "We correct", text: "If we got it wrong, we fix the error in the article." },
              { title: "We note it", text: "A clear correction note is added to the same article, so readers can see what changed." },
              { title: "We stay open", text: "We do not quietly change facts. A change that matters always gets a note." },
            ],
          },
        ],
      },
      {
        id: "types",
        title: "Types of change",
        blocks: [
          {
            t: "cards",
            cols: 3,
            items: [
              { title: "Correction", text: "A factual error is fixed and a note is added to the article." },
              { title: "Clarification", text: "Wording that was unclear or could mislead is made clearer, with a note." },
              { title: "Update", text: "New information is added to a developing story and the story is marked as updated." },
            ],
          },
          { t: "note", text: "Small spelling and style fixes may be made without a note." },
        ],
      },
      {
        id: "report",
        title: "Report an error",
        blocks: [
          { t: "p", text: "Spotted a mistake? Send us an email. It helps if you include:" },
          {
            t: "list",
            items: [
              "The headline or link of the article.",
              "What is wrong.",
              "What you believe is correct.",
              "A source or link that supports it, if you have one.",
            ],
          },
          { t: "email", subject: "Correction request" },
          { t: "p", text: "We review every report we receive." },
        ],
      },
    ],
  },

  /* -------------------------------------------------------------- ADVERTISE */
  advertise: {
    slug: "advertise",
    title: "Advertise With Us",
    short: "Advertise",
    tagline: "Put your message next to clear, carefully checked world news.",
    glance: [
      { label: "Sponsored content", value: "Always labelled" },
      { label: "Newsroom", value: "Kept separate" },
      { label: "Enquiries", value: "By email" },
    ],
    cta: { label: "Advertising enquiries", href: mailto("Advertising enquiry") },
    sections: [
      {
        id: "why",
        title: "Advertise on True Premise",
        blocks: [
          {
            t: "p",
            text: "True Premise International News covers world news in clear, plain language. Advertising here sits next to that reporting.",
          },
          {
            t: "p",
            text: "We keep things simple and honest. Readers always know what is an ad, and advertisers know where their message appears.",
          },
        ],
      },
      {
        id: "formats",
        title: "Ad formats",
        blocks: [
          {
            t: "cards",
            cols: 2,
            items: [
              { title: "Display ads", text: "Banner and display placements shown alongside our news pages." },
              { title: "Sponsored content", text: "Stories made with or for a brand. Always labelled Sponsored." },
              { title: "Newsletter sponsorship", text: "A brand message placed in our email briefings." },
              { title: "Custom ideas", text: "Tell us your goal and we will suggest what could fit." },
            ],
          },
        ],
      },
      {
        id: "labelled",
        title: "Sponsored content is always labelled",
        blocks: [
          {
            t: "p",
            text: "Readers should always know what is paid for. Anything created or paid for by a brand carries a clear Sponsored label.",
          },
          {
            t: "list",
            items: [
              "Clearly marked as Sponsored.",
              "Kept apart from our news reporting.",
              "Advertisers do not decide what our newsroom covers.",
              "We may decline ads that are misleading or harmful.",
            ],
          },
        ],
      },
      {
        id: "start",
        title: "Get started",
        blocks: [
          { t: "p", text: "Email us and tell us:" },
          {
            t: "list",
            items: ["Your company name.", "What you want to promote.", "Your goals and the ad format you are interested in."],
          },
          { t: "email", subject: "Advertising enquiry" },
        ],
      },
    ],
  },
};
