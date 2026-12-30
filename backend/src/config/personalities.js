/**
 * Canonical 21-Personality Archetype Matrix:
 * - 6 Core Specialists (when Rank #1 leads Rank #2 by >= 16 percentage points)
 * - 15 Primary + Secondary Strength Blends (all C(6, 2) domain pairs)
 *
 * All 6 Specialists and 4 Blend mascots (`applied-inventor`, `expedition-leader`,
 * `civic-steward`, `master-guildmaker`) have dedicated static illustrations;
 * the remaining 11 blends gracefully pair their two domain mascots as a Dual Crest.
 */

const SLUG_TO_BASE_KEY = {
  'logic-discovery': 'investigator',
  'creative-expression': 'maker',
  'people-community': 'guide',
  'craft-building': 'builder',
  'sports-outdoors': 'performer',
  'organizing-enterprise': 'organizer'
};

const SPECIALIST_PERSONALITIES = {
  investigator: {
    personalityKey: 'investigator',
    kind: 'specialist',
    title: 'The Curious Investigator',
    domains: ['logic-discovery'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/investigator.png',
    synergySummary: 'Deep analytical focus paired with patient, evidence-first curiosity.'
  },
  maker: {
    personalityKey: 'maker',
    kind: 'specialist',
    title: 'The Original Maker',
    domains: ['creative-expression'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/maker.png',
    synergySummary: 'Rich creative voice across storytelling, visuals, music, or culinary craft.'
  },
  guide: {
    personalityKey: 'guide',
    kind: 'specialist',
    title: 'The Community Guide',
    domains: ['people-community'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/guide.png',
    synergySummary: 'Steadfast empathy, mentoring warmth, and natural care for people around you.'
  },
  builder: {
    personalityKey: 'builder',
    kind: 'specialist',
    title: 'The Master Builder',
    domains: ['craft-building'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/builder.png',
    synergySummary: 'Practical tactile mastery—turning raw materials and care into reliable results.'
  },
  performer: {
    personalityKey: 'performer',
    kind: 'specialist',
    title: 'The Field Performer',
    domains: ['sports-outdoors'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/performer.png',
    synergySummary: 'High athletic drive, composure under pressure, and love of outdoor momentum.'
  },
  organizer: {
    personalityKey: 'organizer',
    kind: 'specialist',
    title: 'The Venture Organizer',
    domains: ['organizing-enterprise'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/organizer.png',
    synergySummary: 'Clear coordination, fair initiative, and talent for uniting plans with action.'
  }
};

const BLEND_PERSONALITIES = {
  'craft-building+logic-discovery': {
    personalityKey: 'applied-inventor',
    kind: 'blend',
    title: 'The Applied Inventor',
    domains: ['logic-discovery', 'craft-building'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/applied-inventor.png',
    synergySummary: 'Combines why-focused scientific curiosity with hands-on building, testing, and repair.'
  },
  'creative-expression+logic-discovery': {
    personalityKey: 'scientific-storyteller',
    kind: 'blend',
    title: 'The Scientific Storyteller',
    domains: ['logic-discovery', 'creative-expression'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/scientific-storyteller.png',
    synergySummary: 'Bridges analytical discovery with imagination—making complex truths vivid and clear.'
  },
  'logic-discovery+people-community': {
    personalityKey: 'compassionate-diagnostician',
    kind: 'blend',
    title: 'The Compassionate Diagnostician',
    domains: ['logic-discovery', 'people-community'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/investigator.png',
    secondaryMascotAsset: '/assets/mascots/guide.png',
    synergySummary: 'Unites sharp observation and problem-solving with genuine warmth for human wellbeing.'
  },
  'logic-discovery+sports-outdoors': {
    personalityKey: 'field-strategist',
    kind: 'blend',
    title: 'The Field Strategist',
    domains: ['logic-discovery', 'sports-outdoors'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/investigator.png',
    secondaryMascotAsset: '/assets/mascots/performer.png',
    synergySummary: 'Pairs outdoor stamina and game-sense with tactical reading, physiology, and curiosity.'
  },
  'logic-discovery+organizing-enterprise': {
    personalityKey: 'master-strategist',
    kind: 'blend',
    title: 'The Master Strategist',
    domains: ['logic-discovery', 'organizing-enterprise'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/investigator.png',
    secondaryMascotAsset: '/assets/mascots/organizer.png',
    synergySummary: 'Blends structured investigation with calm planning, economics, and long-horizon judgment.'
  },
  'craft-building+creative-expression': {
    personalityKey: 'studio-artisan',
    kind: 'blend',
    title: 'The Studio Artisan',
    domains: ['creative-expression', 'craft-building'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/maker.png',
    secondaryMascotAsset: '/assets/mascots/builder.png',
    synergySummary: 'Translates original artistic taste straight into tactile wood, ceramic, textile, or culinary work.'
  },
  'creative-expression+people-community': {
    personalityKey: 'cultural-mentor',
    kind: 'blend',
    title: 'The Cultural Mentor',
    domains: ['creative-expression', 'people-community'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/maker.png',
    secondaryMascotAsset: '/assets/mascots/guide.png',
    synergySummary: 'Uses story, music, food, and creative facilitation to bring classrooms and communities alive.'
  },
  'creative-expression+sports-outdoors': {
    personalityKey: 'rhythmic-mover',
    kind: 'blend',
    title: 'The Rhythmic Mover',
    domains: ['creative-expression', 'sports-outdoors'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/maker.png',
    secondaryMascotAsset: '/assets/mascots/performer.png',
    synergySummary: 'Fuses physical agility and outdoor energy with expressive style, timing, and visual flair.'
  },
  'creative-expression+organizing-enterprise': {
    personalityKey: 'creative-producer',
    kind: 'blend',
    title: 'The Creative Producer',
    domains: ['creative-expression', 'organizing-enterprise'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/maker.png',
    secondaryMascotAsset: '/assets/mascots/organizer.png',
    synergySummary: 'Connects artistic originality with practical budgets, event curation, and audience reach.'
  },
  'craft-building+people-community': {
    personalityKey: 'workshop-steward',
    kind: 'blend',
    title: 'The Workshop Steward',
    domains: ['people-community', 'craft-building'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/guide.png',
    secondaryMascotAsset: '/assets/mascots/builder.png',
    synergySummary: 'Cares for neighbors visibly through shared meals, gardens, safe spaces, and patient teaching.'
  },
  'people-community+sports-outdoors': {
    personalityKey: 'team-captain',
    kind: 'blend',
    title: 'The Team Captain',
    domains: ['people-community', 'sports-outdoors'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/performer.png',
    secondaryMascotAsset: '/assets/mascots/guide.png',
    synergySummary: 'Lifts teammates with contagious hustle, encouragement, coaching instinct, and sportsmanship.'
  },
  'organizing-enterprise+people-community': {
    personalityKey: 'civic-steward',
    kind: 'blend',
    title: 'The Civic Steward',
    domains: ['people-community', 'organizing-enterprise'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/civic-steward.png',
    synergySummary: 'Turns empathy into fair community leadership, smooth hospitality, and welcoming initiatives.'
  },
  'craft-building+sports-outdoors': {
    personalityKey: 'trail-pioneer',
    kind: 'blend',
    title: 'The Trail Pioneer',
    domains: ['craft-building', 'sports-outdoors'],
    hasDedicatedMascot: false,
    mascotAsset: '/assets/mascots/builder.png',
    secondaryMascotAsset: '/assets/mascots/performer.png',
    synergySummary: 'Combines outdoor grit and physical endurance with practical gear sense, soil, and wilderness skill.'
  },
  'craft-building+organizing-enterprise': {
    personalityKey: 'master-guildmaker',
    kind: 'blend',
    title: 'The Master Guildmaker',
    domains: ['craft-building', 'organizing-enterprise'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/master-guildmaker.png',
    synergySummary: 'Unites real-world craft and precision with dependable scheduling, trade, and stewardship.'
  },
  'organizing-enterprise+sports-outdoors': {
    personalityKey: 'expedition-leader',
    kind: 'blend',
    title: 'The Expedition Leader',
    domains: ['sports-outdoors', 'organizing-enterprise'],
    hasDedicatedMascot: true,
    mascotAsset: '/assets/mascots/expedition-leader.png',
    synergySummary: 'Channels match-day drive into organizing teams, fixtures, outdoor missions, and decisive leads.'
  }
};

function resolvePersonalityFromBreakdown(sortedCategories) {
  if (!Array.isArray(sortedCategories) || sortedCategories.length === 0) {
    return SPECIALIST_PERSONALITIES.investigator;
  }

  const primary = sortedCategories[0];
  const secondary = sortedCategories[1];
  const pct1 = primary?.percentage ?? (primary?.maxScore > 0 ? Math.round((primary.score / primary.maxScore) * 100) : 0);
  const pct2 = secondary?.percentage ?? (secondary?.maxScore > 0 ? Math.round((secondary.score / secondary.maxScore) * 100) : 0);

  if (!secondary || primary.slug === secondary.slug || pct1 - pct2 >= 16) {
    const baseKey = SLUG_TO_BASE_KEY[primary.slug] || 'investigator';
    return SPECIALIST_PERSONALITIES[baseKey] || SPECIALIST_PERSONALITIES.investigator;
  }

  const pairKey = [primary.slug, secondary.slug].sort().join('+');
  if (BLEND_PERSONALITIES[pairKey]) {
    return BLEND_PERSONALITIES[pairKey];
  }

  const baseKey = SLUG_TO_BASE_KEY[primary.slug] || 'investigator';
  return SPECIALIST_PERSONALITIES[baseKey] || SPECIALIST_PERSONALITIES.investigator;
}

module.exports = {
  SLUG_TO_BASE_KEY,
  SPECIALIST_PERSONALITIES,
  BLEND_PERSONALITIES,
  resolvePersonalityFromBreakdown
};
