// Structured data (schema.org JSON-LD) for search engines and AI answer engines. The @ids match the
// maintainer's portfolio (www.praveensingh.co.in), so both sites describe the same person and project.

export const site = 'https://bareship.praveensingh.co.in';

export const ids = {
  website: `${site}/#website`,
  software: `${site}/#software`,
  person: 'https://www.praveensingh.co.in/#person',
};

const description =
  'Bareship is a production-ready, offline-first bare React Native template for teams and AI agents.';

export const author = {
  '@type': 'Person',
  '@id': ids.person,
  name: 'Praveen Singh',
  url: 'https://www.praveensingh.co.in/',
  jobTitle: 'Senior React Native Engineer',
  sameAs: ['https://www.linkedin.com/in/praveens2/', 'https://github.com/psingh2907'],
};

export const website = {
  '@type': 'WebSite',
  '@id': ids.website,
  url: `${site}/`,
  name: 'Bareship',
  description,
  inLanguage: 'en',
  publisher: { '@id': ids.person },
};

export const software = {
  '@type': 'SoftwareSourceCode',
  '@id': ids.software,
  name: 'Bareship',
  description,
  url: `${site}/`,
  codeRepository: 'https://github.com/psingh2907/bareship',
  sameAs: [
    'https://www.npmjs.com/package/create-bareship',
    'https://www.npmjs.com/package/bareship',
    'https://reactnative.directory/package/create-bareship',
    'https://github.com/psingh2907/bareship',
  ],
  programmingLanguage: 'TypeScript',
  runtimePlatform: 'React Native',
  license: 'https://spdx.org/licenses/MIT.html',
  author,
  keywords:
    'React Native template, bare React Native, offline-first, TypeScript, AI coding agents, fastlane',
};

/**
 * Search titles: the page's `<title>` and share title when its own title is too short to say what it's about
 * ("Offline" says nothing in a search result). The sidebar and the page heading keep the short title. Keep
 * each under ~50 characters, so with " | Bareship" it fits a search result.
 */
export const searchTitles: Record<string, string> = {
  'start-here/introduction': 'Bareship: a bare React Native template, explained',
  'start-here/quick-start': 'Create a React Native app in one command',
  'start-here/environments': 'React Native dev, staging and prod environments',
  'start-here/faq': 'React Native template FAQ: Expo, offline, AI',
  'build/architecture': 'React Native app architecture, enforced by ESLint',
  'build/offline': 'Offline-first writes in React Native',
  'build/languages': 'React Native i18n: languages and right-to-left',
  'build/social-sign-in': 'Sign in with Apple and Google in React Native',
  'build/permissions': 'React Native permission prompts that explain first',
  'build/uploads': 'Offline photo uploads in React Native',
  'build/app-icon-and-splash': 'React Native app icon and splash screen',
  'build/generators': 'React Native code generators for features',
  'build/ai-agents': 'React Native for AI coding agents: AGENTS.md',
  'build/styling': 'React Native styling with Unistyles 3',
  'build/testing': 'Testing React Native with Jest and a mock backend',
  'build/project-rules': 'AGENTS.md for a React Native app',
  'production/going-live': 'Take a React Native app to production',
  'production/releasing': 'Release a React Native app with fastlane',
  'production/demo-build': 'A React Native demo APK with sample data',
  'production/native-changes': 'Native iOS and Android changes, with Expo equivalents',
  'reference/decisions': 'React Native architecture decisions (ADRs)',
  'reference/version-matrix': 'React Native library version matrix',
  'reference/best-practices-audit': 'React Native best-practices audit',
  'reference/changelog': 'Bareship changelog',
  'reference/contributing': 'Contributing to Bareship',
};

// Markdown to plain text, for answers quoted out of context.
const plain = (md: string) =>
  md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // Backticks and asterisks only: underscores belong to names like API_URL.
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** "### Question" headings and the paragraphs under them, or `<details>` blocks whose `<summary>` is the
 * question, as FAQPage questions. */
export function faqPage(body: string) {
  const details = [...body.matchAll(/<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
  if (details.length)
    return faqNode(details.map(([, name, text]) => ({ name: plain(name), text: plain(text) })));
  const questions: { name: string; text: string }[] = [];
  let current: { name: string; lines: string[] } | undefined;
  const flush = () => {
    if (current?.lines.join('').trim())
      questions.push({ name: current.name, text: plain(current.lines.join('\n')) });
  };
  for (const line of body.split('\n')) {
    if (line.startsWith('#')) {
      flush();
      current = line.startsWith('### ') ? { name: plain(line.slice(4)), lines: [] } : undefined;
    } else current?.lines.push(line);
  }
  flush();
  return faqNode(questions);
}

const faqNode = (questions: { name: string; text: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: questions.map(q => ({
    '@type': 'Question',
    name: q.name,
    acceptedAnswer: { '@type': 'Answer', text: q.text },
  })),
});

/** One @graph document; escaping "<" keeps a stray "</script>" from closing the tag. */
export const graph = (...nodes: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
