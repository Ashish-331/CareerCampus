import { ARCHETYPE_BY_KEY } from './archetypeCatalog';

export const SLUG_TO_BASE_KEY = {
  'logic-discovery': 'investigator',
  'creative-expression': 'maker',
  'people-community': 'guide',
  'craft-building': 'builder',
  'sports-outdoors': 'performer',
  'organizing-enterprise': 'organizer'
};

export const PERSONALITY_CATALOG = [
  // 6 Core Specialists
  {
    key: 'investigator',
    kind: 'specialist',
    title: 'The Curious Investigator',
    domains: ['logic-discovery'],
    skeletonKey: 'investigator',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/investigator.png',
    mascotCaption: 'Barn Owl · Discovery Specialist',
    synergySummary: 'Deep analytical focus paired with patient, evidence-first curiosity.'
  },
  {
    key: 'maker',
    kind: 'specialist',
    title: 'The Original Maker',
    domains: ['creative-expression'],
    skeletonKey: 'maker',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/maker.png',
    mascotCaption: 'Red Fox · Atelier Specialist',
    synergySummary: 'Rich creative voice across storytelling, visuals, music, or culinary craft.'
  },
  {
    key: 'guide',
    kind: 'specialist',
    title: 'The Community Guide',
    domains: ['people-community'],
    skeletonKey: 'guide',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/guide.png',
    mascotCaption: 'River Otter · Lantern Specialist',
    synergySummary: 'Steadfast empathy, mentoring warmth, and natural care for people around you.'
  },
  {
    key: 'builder',
    kind: 'specialist',
    title: 'The Master Builder',
    domains: ['craft-building'],
    skeletonKey: 'builder',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/builder.png',
    mascotCaption: 'Woodland Beaver · Craft Specialist',
    synergySummary: 'Practical tactile mastery—turning raw materials and care into reliable results.'
  },
  {
    key: 'performer',
    kind: 'specialist',
    title: 'The Field Performer',
    domains: ['sports-outdoors'],
    skeletonKey: 'performer',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/performer.png',
    mascotCaption: 'Meadow Hare · Field Specialist',
    synergySummary: 'High athletic drive, composure under pressure, and love of outdoor momentum.'
  },
  {
    key: 'organizer',
    kind: 'specialist',
    title: 'The Venture Organizer',
    domains: ['organizing-enterprise'],
    skeletonKey: 'organizer',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/organizer.png',
    mascotCaption: 'Woodland Badger · Charter Specialist',
    synergySummary: 'Clear coordination, fair initiative, and talent for uniting plans with action.'
  },

  // 15 Strength Blend Personalities
  {
    key: 'applied-inventor',
    pairKey: 'craft-building+logic-discovery',
    kind: 'blend',
    title: 'The Applied Inventor',
    domains: ['logic-discovery', 'craft-building'],
    skeletonKey: 'investigator',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/applied-inventor.png',
    mascotCaption: 'Curious Raccoon · Applied Inventor Seal',
    synergySummary: 'Combines why-focused scientific curiosity with hands-on building, testing, and repair.'
  },
  {
    key: 'scientific-storyteller',
    pairKey: 'creative-expression+logic-discovery',
    kind: 'blend',
    title: 'The Scientific Storyteller',
    domains: ['logic-discovery', 'creative-expression'],
    skeletonKey: 'maker',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/scientific-storyteller.png',
    mascotCaption: 'Pine Marten · Scientific Storyteller Seal',
    synergySummary: 'Bridges analytical discovery with imagination—making complex truths vivid and clear.'
  },
  {
    key: 'compassionate-diagnostician',
    pairKey: 'logic-discovery+people-community',
    kind: 'blend',
    title: 'The Compassionate Diagnostician',
    domains: ['logic-discovery', 'people-community'],
    skeletonKey: 'investigator',
    hasDedicatedMascot: false,
    dualBaseKeys: ['investigator', 'guide'],
    mascotCaption: 'Owl + Otter · Inquiry & Care Crest',
    synergySummary: 'Unites sharp observation and problem-solving with genuine warmth for human wellbeing.'
  },
  {
    key: 'field-strategist',
    pairKey: 'logic-discovery+sports-outdoors',
    kind: 'blend',
    title: 'The Field Strategist',
    domains: ['logic-discovery', 'sports-outdoors'],
    skeletonKey: 'performer',
    hasDedicatedMascot: false,
    dualBaseKeys: ['investigator', 'performer'],
    mascotCaption: 'Owl + Hare · Analysis & Field Crest',
    synergySummary: 'Pairs outdoor stamina and game-sense with tactical reading, physiology, and curiosity.'
  },
  {
    key: 'master-strategist',
    pairKey: 'logic-discovery+organizing-enterprise',
    kind: 'blend',
    title: 'The Master Strategist',
    domains: ['logic-discovery', 'organizing-enterprise'],
    skeletonKey: 'organizer',
    hasDedicatedMascot: false,
    dualBaseKeys: ['investigator', 'organizer'],
    mascotCaption: 'Owl + Badger · Research & Strategy Crest',
    synergySummary: 'Blends structured investigation with calm planning, economics, and long-horizon judgment.'
  },
  {
    key: 'studio-artisan',
    pairKey: 'craft-building+creative-expression',
    kind: 'blend',
    title: 'The Studio Artisan',
    domains: ['creative-expression', 'craft-building'],
    skeletonKey: 'maker',
    hasDedicatedMascot: false,
    dualBaseKeys: ['maker', 'builder'],
    mascotCaption: 'Fox + Beaver · Studio Craft Crest',
    synergySummary: 'Translates original artistic taste straight into tactile wood, ceramic, textile, or culinary work.'
  },
  {
    key: 'cultural-mentor',
    pairKey: 'creative-expression+people-community',
    kind: 'blend',
    title: 'The Cultural Mentor',
    domains: ['creative-expression', 'people-community'],
    skeletonKey: 'guide',
    hasDedicatedMascot: false,
    dualBaseKeys: ['maker', 'guide'],
    mascotCaption: 'Fox + Otter · Creative Community Crest',
    synergySummary: 'Uses story, music, food, and creative facilitation to bring classrooms and communities alive.'
  },
  {
    key: 'rhythmic-mover',
    pairKey: 'creative-expression+sports-outdoors',
    kind: 'blend',
    title: 'The Rhythmic Mover',
    domains: ['creative-expression', 'sports-outdoors'],
    skeletonKey: 'performer',
    hasDedicatedMascot: false,
    dualBaseKeys: ['maker', 'performer'],
    mascotCaption: 'Fox + Hare · Expression & Motion Crest',
    synergySummary: 'Fuses physical agility and outdoor energy with expressive style, timing, and visual flair.'
  },
  {
    key: 'creative-producer',
    pairKey: 'creative-expression+organizing-enterprise',
    kind: 'blend',
    title: 'The Creative Producer',
    domains: ['creative-expression', 'organizing-enterprise'],
    skeletonKey: 'maker',
    hasDedicatedMascot: false,
    dualBaseKeys: ['maker', 'organizer'],
    mascotCaption: 'Fox + Badger · Creative Venture Crest',
    synergySummary: 'Connects artistic originality with practical budgets, event curation, and audience reach.'
  },
  {
    key: 'workshop-steward',
    pairKey: 'craft-building+people-community',
    kind: 'blend',
    title: 'The Workshop Steward',
    domains: ['people-community', 'craft-building'],
    skeletonKey: 'guide',
    hasDedicatedMascot: false,
    dualBaseKeys: ['guide', 'builder'],
    mascotCaption: 'Otter + Beaver · Caring Craft Crest',
    synergySummary: 'Cares for neighbors visibly through shared meals, gardens, safe spaces, and patient teaching.'
  },
  {
    key: 'team-captain',
    pairKey: 'people-community+sports-outdoors',
    kind: 'blend',
    title: 'The Team Captain',
    domains: ['people-community', 'sports-outdoors'],
    skeletonKey: 'performer',
    hasDedicatedMascot: false,
    dualBaseKeys: ['performer', 'guide'],
    mascotCaption: 'Hare + Otter · Team Spirit Crest',
    synergySummary: 'Lifts teammates with contagious hustle, encouragement, coaching instinct, and sportsmanship.'
  },
  {
    key: 'civic-steward',
    pairKey: 'organizing-enterprise+people-community',
    kind: 'blend',
    title: 'The Civic Steward',
    domains: ['people-community', 'organizing-enterprise'],
    skeletonKey: 'guide',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/civic-steward.png',
    mascotCaption: 'Woodland Capybara · Civic Steward Seal',
    synergySummary: 'Turns empathy into fair community leadership, smooth hospitality, and welcoming initiatives.'
  },
  {
    key: 'trail-pioneer',
    pairKey: 'craft-building+sports-outdoors',
    kind: 'blend',
    title: 'The Trail Pioneer',
    domains: ['craft-building', 'sports-outdoors'],
    skeletonKey: 'builder',
    hasDedicatedMascot: false,
    dualBaseKeys: ['builder', 'performer'],
    mascotCaption: 'Beaver + Hare · Outdoor Craft Crest',
    synergySummary: 'Combines outdoor grit and physical endurance with practical gear sense, soil, and wilderness skill.'
  },
  {
    key: 'master-guildmaker',
    pairKey: 'craft-building+organizing-enterprise',
    kind: 'blend',
    title: 'The Master Guildmaker',
    domains: ['craft-building', 'organizing-enterprise'],
    skeletonKey: 'builder',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/master-guildmaker.png',
    mascotCaption: 'Woodland Tortoise · Guildmaker Seal',
    synergySummary: 'Unites real-world craft and precision with dependable scheduling, trade, and stewardship.'
  },
  {
    key: 'expedition-leader',
    pairKey: 'organizing-enterprise+sports-outdoors',
    kind: 'blend',
    title: 'The Expedition Leader',
    domains: ['sports-outdoors', 'organizing-enterprise'],
    skeletonKey: 'performer',
    hasDedicatedMascot: true,
    mascotSrc: '/assets/mascots/expedition-leader.png',
    mascotCaption: 'Timber Wolf · Expedition Leader Seal',
    synergySummary: 'Channels match-day drive into organizing teams, fixtures, outdoor missions, and decisive leads.'
  }
];

export const PERSONALITY_BY_KEY = Object.fromEntries(PERSONALITY_CATALOG.map((p) => [p.key, p]));

export function resolvePersonalityProfile(sortedCategories, preferredKey = null) {
  if (preferredKey && PERSONALITY_BY_KEY[preferredKey]) {
    return enrichVisualMascots(PERSONALITY_BY_KEY[preferredKey], sortedCategories?.[0]);
  }

  if (!Array.isArray(sortedCategories) || sortedCategories.length === 0) {
    return enrichVisualMascots(PERSONALITY_BY_KEY.investigator);
  }

  const primary = sortedCategories[0];
  const secondary = sortedCategories[1];
  const pct1 = primary?.percentage ?? 0;
  const pct2 = secondary?.percentage ?? 0;

  if (!secondary || primary.slug === secondary.slug || pct1 - pct2 >= 16) {
    const baseKey = SLUG_TO_BASE_KEY[primary.slug] || 'investigator';
    return enrichVisualMascots(PERSONALITY_BY_KEY[baseKey] || PERSONALITY_BY_KEY.investigator, primary);
  }

  const pairKey = [primary.slug, secondary.slug].sort().join('+');
  const match = PERSONALITY_CATALOG.find((p) => p.pairKey === pairKey);
  if (match) {
    return enrichVisualMascots(match, primary);
  }

  const baseKey = SLUG_TO_BASE_KEY[primary.slug] || 'investigator';
  return enrichVisualMascots(PERSONALITY_BY_KEY[baseKey] || PERSONALITY_BY_KEY.investigator, primary);
}

function enrichVisualMascots(persona, primaryCategory) {
  const skeletonKey =
    (primaryCategory?.slug && SLUG_TO_BASE_KEY[primaryCategory.slug]) || persona.skeletonKey || 'investigator';

  if (persona.hasDedicatedMascot && persona.mascotSrc) {
    return {
      ...persona,
      skeletonKey,
      dualMascots: null
    };
  }

  const [kA = 'investigator', kB = 'guide'] = persona.dualBaseKeys || ['investigator', 'guide'];
  const archA = ARCHETYPE_BY_KEY[kA] || ARCHETYPE_BY_KEY.investigator;
  const archB = ARCHETYPE_BY_KEY[kB] || ARCHETYPE_BY_KEY.guide;

  return {
    ...persona,
    skeletonKey,
    mascotSrc: archA.mascotSrc,
    dualMascots: [
      { src: archA.mascotSrc, alt: archA.mascotAlt },
      { src: archB.mascotSrc, alt: archB.mascotAlt }
    ]
  };
}
