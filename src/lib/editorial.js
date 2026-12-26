// Editorial panel copy. Stored values in site_settings.data.editorial override these defaults,
// so the admin can adjust the main headlines, quote and testimonials without touching code.
export const editorialDefaults = {
  header: {
    cta_label: "Let's Work Together",
    cta_link: '/#contact',
  },
  hero: {
    eyebrow: 'Writer & Content Strategist',
    role: 'Sports · Screen · Storytelling',
    headline: 'Words that turn moments into memories.',
    intro:
      'I write about the games we live for, the stories we watch, and the details that stay long after the final whistle or closing credits.',
    cta_label: 'Explore the writing',
    cta_link: '#articles',
    quote: 'A good story does not just tell you what happened. It lets you feel it.',
    signature: 'Anshuman Aryan',
  },
  about: {
    eyebrow: 'About the writer',
    heading: 'A quiet desk, a sharp eye, and a love for a good story.',
    strengths: [
      { icon: 'pen', title: 'Voice with warmth', text: 'Writing that feels human, unhurried and distinctly its own.' },
      { icon: 'search', title: 'Deep research', text: 'Context, numbers and nuance checked before the first draft.' },
      { icon: 'target', title: 'Built to be found', text: 'SEO-minded structure without ever sacrificing the prose.' },
      { icon: 'compass', title: 'Editorial judgement', text: 'Knowing what deserves attention — and why readers care.' },
    ],
  },
  pillars: {
    eyebrow: 'The four pillars',
    heading: 'What every piece is built on',
    items: [
      { icon: 'eye', number: '01', title: 'Clarity', text: 'Plain, precise sentences that respect the reader’s time.' },
      { icon: 'users', number: '02', title: 'Connection', text: 'Stories rooted in the people and feelings behind the headlines.' },
      { icon: 'compass', number: '03', title: 'Strategy', text: 'Purposeful structure shaped for search, share and substance.' },
      { icon: 'spark', number: '04', title: 'Elevation', text: 'A little more care, a little more craft, in every single line.' },
    ],
  },
  services: {
    eyebrow: 'What I do',
    heading: 'Writing with intent',
    items: [
      {
        icon: 'feather',
        title: 'Editorial & Features',
        text: 'Long-form sports and entertainment stories with a distinct point of view.',
      },
      {
        icon: 'search',
        title: 'SEO Content',
        text: 'Search-led articles and evergreen guides that read naturally and rank honestly.',
      },
      {
        icon: 'pen',
        title: 'Copy & CTA',
        text: 'Web copy, headlines and calls to action shaped around real audience intent.',
      },
      {
        icon: 'layers',
        title: 'Content Strategy',
        text: 'Editorial calendars, topic mapping and structure that keep a publication coherent.',
      },
    ],
  },
  work: {
    eyebrow: 'Selected work',
    heading: 'A few stories worth revisiting',
    items: [
      {
        title: 'On the field',
        label: 'Sports coverage',
        text: 'Match-ups, turning points and the people behind the scoreboard.',
        image: '/images/work-sports.jpg',
        link: '/sports',
      },
      {
        title: 'On the screen',
        label: 'Film & series',
        text: 'Reviews and cultural notes on the stories that keep us talking.',
        image: '/images/work-screen.jpg',
        link: '/entertainment',
      },
      {
        title: 'On the page',
        label: 'Portfolio',
        text: 'Experience, published work and the craft behind the byline.',
        image: '/images/work-manuscript.jpg',
        link: '/portfolio',
      },
    ],
  },
  process: {
    eyebrow: 'How I work',
    heading: 'From first thought to final line',
    steps: [
      { title: 'Listen', text: 'Understand the brief, the audience and the question worth answering.' },
      { title: 'Research', text: 'Gather the facts, context and detail that give a piece its footing.' },
      { title: 'Shape', text: 'Find the angle and build an outline that carries the reader forward.' },
      { title: 'Write', text: 'Draft with clarity, rhythm and a voice that fits the publication.' },
      { title: 'Refine', text: 'Cut, polish and check until every sentence earns its place.' },
    ],
  },
  testimonials: {
    eyebrow: 'Kind words',
    heading: 'What readers and collaborators say',
    items: [
      {
        quote:
          'Anshuman has a rare ability to make a match report feel like a scene you lived through. Clean, sharp and effortlessly readable.',
        name: 'Editorial Desk',
        role: 'Sports publication',
      },
      {
        quote:
          'Thoughtful structure, dependable delivery and copy that actually sounds like a person wrote it. A pleasure to work with.',
        name: 'Content Team',
        role: 'Digital media partner',
      },
      {
        quote:
          'The writing balances warmth with precision — the kind of voice that brings readers back for the next piece.',
        name: 'Readers’ Note',
        role: 'Long-time subscriber',
      },
    ],
  },
  newsletter: {
    eyebrow: 'The Sunday Letter',
    heading: 'A quiet note in your inbox',
    text: 'Occasional essays, reading notes and the stories worth saving. No noise, no clutter.',
    button: 'Subscribe',
  },
  contact: {
    eyebrow: 'Get in touch',
    heading: 'Let’s write something worth reading.',
    text: 'For commissions, collaborations or a conversation about your next editorial project.',
    button: 'Get In Touch',
  },
}

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
}

export function getEditorial(settings = {}) {
  const overrides = isObject(settings.editorial) ? settings.editorial : {}
  const result = {}
  for (const [key, section] of Object.entries(editorialDefaults)) {
    result[key] = isObject(overrides[key]) ? { ...section, ...overrides[key] } : { ...section }
  }
  return result
}
