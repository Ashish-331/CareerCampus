/**
 * Static psychometric archetype & domain catalog for CareerCompass reports.
 * Maps both the 6 distinct personality skeleton keys and legacy aliases
 * to static mascot illustrations, framing styles, and exploratory career cards.
 */

export const ARCHETYPE_BY_KEY = {
  investigator: {
    key: 'investigator',
    slug: 'logic-discovery',
    mascotSrc: '/assets/mascots/investigator.png',
    mascotAlt: 'Barn Owl Curious Investigator mascot holding an antique brass magnifying glass over a field notebook',
    mascotCaption: 'Barn Owl · Discovery Emblem',
    skeletonLabel: 'Discovery Field Dossier',
    leadBadge: 'Primary Investigator Lens',
    focusTitle: 'Research, Analysis & Discovery Habits',
    domainName: 'Logic & Discovery',
    whereYouFlourish: 'Quiet labs, libraries, field notebooks, clinical observation, and open-ended puzzles where "why" matters.',
    outOfAlignment: 'Rushed memorization without understanding how concepts connect underneath.',
    healthyStretch: 'Share your unfinished questions aloud early instead of waiting until every answer feels complete.',
    dailyBehaviors: [
      'Notices small clues, patterns, or contradictions others walk straight past',
      'Enjoys taking an idea or organism apart mentally to learn how it works',
      'Prefers clear evidence and honest explanations over surface guesses'
    ],
    careerSpotlight: [
      {
        role: 'Doctor / Medical Researcher',
        dayInLife: 'Combines careful listening, diagnostic puzzles, and biology to solve real human health mysteries.',
        firstStep: 'Keep an observation log on how everyday nutrition, sleep, or nature habits affect energy.'
      },
      {
        role: 'Scientist / Field Biologist',
        dayInLife: 'Designs fair tests, collects real specimens or data outdoors, and turns messy clues into discoveries.',
        firstStep: 'Run a small 2-week backyard or kitchen experiment tracking one clear variable.'
      },
      {
        role: 'Teacher / Science Communicator',
        dayInLife: 'Breaks tricky concepts into crisp mental models that spark curiosity in other learners.',
        firstStep: 'Explain one fascinating idea from class to a younger sibling or friend using only everyday analogies.'
      }
    ],
    mentorPrompts: [
      'What puzzle, question, or "why does this work?" topic made time fly for you lately?',
      'Who in science, medicine, teaching, or exploration would you like to ask one honest question this month?'
    ]
  },

  maker: {
    key: 'maker',
    slug: 'creative-expression',
    mascotSrc: '/assets/mascots/maker.png',
    mascotAlt: 'Terracotta Red Fox Original Maker mascot in a studio apron holding a paintbrush and origami crane',
    mascotCaption: 'Red Fox · Atelier Emblem',
    skeletonLabel: 'Atelier Studio Folio',
    leadBadge: 'Original Maker Lens',
    focusTitle: 'Creative Expression & Portfolio Habits',
    domainName: 'Creativity & Expression',
    whereYouFlourish: 'Sketchbooks, kitchens, rehearsal rooms, writing corners, and studios where original taste shapes the work.',
    outOfAlignment: 'Rigid copy-paste templates with zero room for personal voice, story, or experimentation.',
    healthyStretch: 'Finish and share "version one" of a creative piece instead of keeping drafts tucked away forever.',
    dailyBehaviors: [
      'Reimagines ordinary assignments, meals, or stories with an unexpected visual or narrative twist',
      'Sensitive to mood, color, sound, rhythm, or how an experience makes others feel',
      'Gets restless repeating one fixed routine without room to invent'
    ],
    careerSpotlight: [
      {
        role: 'Visual Artist / Illustrator',
        dayInLife: 'Translates ideas, cultural stories, and observation into books, packaging, murals, or digital worlds.',
        firstStep: 'Fill 10 pages in a blank notebook observing everyday people, plants, and textures.'
      },
      {
        role: 'Chef / Pastry Baker',
        dayInLife: 'Blends flavor intuition, sensory craft, timing, and presentation into memorable shared meals.',
        firstStep: 'Adapt one family recipe by testing a spice, plating, or seasonal ingredient variation.'
      },
      {
        role: 'Filmmaker / Storyteller',
        dayInLife: 'Builds mood through framing, dialogue, editing pace, and music so audiences feel the story.',
        firstStep: 'Storyboard and shoot a 60-second silent short story about your neighborhood on any camera.'
      }
    ],
    mentorPrompts: [
      'What story, meal, melody, or visual piece did you enjoy making from scratch most recently?',
      'Which space or simple set of tools helps your imagination feel uncluttered at home or school?'
    ]
  },

  guide: {
    key: 'guide',
    slug: 'people-community',
    mascotSrc: '/assets/mascots/guide.png',
    mascotAlt: 'River Otter Community Guide mascot in a matcha scarf holding a glowing brass lantern and parchment book',
    mascotCaption: 'River Otter · Lantern Emblem',
    skeletonLabel: 'Stewardship & Empathy Journal',
    leadBadge: 'Community Guide Lens',
    focusTitle: 'Care, Teaching & Connection Habits',
    domainName: 'People & Community',
    whereYouFlourish: 'Classrooms, clinics, volunteer teams, welcoming spaces, and one-on-one conversations built on trust.',
    outOfAlignment: 'Solo isolated routines where nobody sees how the work actually helps real people.',
    healthyStretch: 'Protect quiet recharge time for yourself so caring for everyone else never leaves you drained.',
    dailyBehaviors: [
      'Notices right away when a classmate, teammate, or family member feels left out or nervous',
      'Listens patiently before jumping in with advice, helping people feel genuinely heard',
      'Energized by group morale, mentoring younger students, or smoothing over friction'
    ],
    careerSpotlight: [
      {
        role: 'Educator / Mentor',
        dayInLife: 'Creates calm, encouraging rooms where hesitant learners gain confidence step by step.',
        firstStep: 'Volunteer to help a younger student practice reading, math, or a sport skill once a week.'
      },
      {
        role: 'Nurse / Health Counselor',
        dayInLife: 'Pairs steady human warmth with practical care during stressful moments for patients and families.',
        firstStep: 'Learn basic community first aid or interview someone working at a local clinic.'
      },
      {
        role: 'Community & Youth Coordinator',
        dayInLife: 'Connects neighbors, local resources, and volunteers so shared programs welcome everyone.',
        firstStep: 'Help plan a welcoming activity for newcomers at your school, library, or neighborhood club.'
      }
    ],
    mentorPrompts: [
      'When was the last time helping someone else understand or feel included gave you real energy?',
      'How do you recharge best after spending lots of hours listening to and supporting others?'
    ]
  },

  builder: {
    key: 'builder',
    slug: 'craft-building',
    mascotSrc: '/assets/mascots/builder.png',
    mascotAlt: 'Friendly Beaver Master Builder mascot wearing brass workshop goggles holding calipers and wood joinery',
    mascotCaption: 'Woodland Beaver · Craft Emblem',
    skeletonLabel: 'Master Draftsman Blueprint',
    leadBadge: 'Master Builder Lens',
    focusTitle: 'Craftsmanship, Tools & Stewardship Habits',
    domainName: 'Hands-On Craft & Building',
    whereYouFlourish: 'Workshops, kitchens, gardens, farms, repair benches, and job sites where you can touch real materials.',
    outOfAlignment: 'Endless abstract slides or theory with zero tangible object, meal, or repair to hold afterward.',
    healthyStretch: 'Sketch or measure two minutes ahead before cutting, fixing, or assembling so craft stays crisp.',
    dailyBehaviors: [
      'Learns fastest by touching real tools, ingredients, plants, or mechanical parts directly',
      'Takes quiet pride in repairing what broke, keeping spaces clean, or making sturdy things last',
      'Values practical usefulness and steady hands over flashy talk'
    ],
    careerSpotlight: [
      {
        role: 'Architect / Civil Builder',
        dayInLife: 'Turns real sketches, soil or structural limits, and durable materials into safe spaces people use daily.',
        firstStep: 'Measure and draw a scaled floor plan of your room or school courtyard on graph paper.'
      },
      {
        role: 'Master Craftsperson / Mechanic',
        dayInLife: 'Diagnoses squeaks, aligns parts, restores woodwork or engines, and leaves every mechanism reliable.',
        firstStep: 'Shadow an adult repairing a bicycle, sewing machine, appliance, or piece of furniture.'
      },
      {
        role: 'Urban Farmer / Agronomist',
        dayInLife: 'Cares for soil health, water timing, crops, or animals with seasonal rhythm and practical patience.',
        firstStep: 'Grow two herbs or vegetables from seed and keep a simple watering and sunlight log.'
      }
    ],
    mentorPrompts: [
      'What tangible object—repaired gear, cooked dish, plant, or craft—made you proudest this year?',
      'Which practical workshop tool, kitchen technique, or trade skill would you love to master properly?'
    ]
  },

  performer: {
    key: 'performer',
    slug: 'sports-outdoors',
    mascotSrc: '/assets/mascots/performer.png',
    mascotAlt: 'Athletic Meadow Hare Field Performer mascot in a matcha varsity sash holding a brass stopwatch and baton',
    mascotCaption: 'Meadow Hare · Field Emblem',
    skeletonLabel: 'Athletic & Field Dispatch',
    leadBadge: 'Field Performer Lens',
    focusTitle: 'Movement, Stamina & Fieldwork Habits',
    domainName: 'Sports, Energy & Outdoors',
    whereYouFlourish: 'Playing fields, tracks, trails, wildlife reserves, outdoor camps, and fast-moving team arenas.',
    outOfAlignment: 'Sitting motionless indoors all week with no chance to move, breathe fresh air, or test stamina.',
    healthyStretch: 'Pair physical hustle with deliberate film, recovery, or strategy reflection so momentum compounds.',
    dailyBehaviors: [
      'Thinks sharpest outdoors, pacing the room, throwing a ball, or training with teammates',
      'Stays remarkably calm and reactive when a game clock ticks down or weather shifts',
      'Learns discipline and sportsmanship directly through sweat, repetition, and honest effort'
    ],
    careerSpotlight: [
      {
        role: 'Cricketer / Footballer / Track Athlete',
        dayInLife: 'Builds daily footwork, endurance, focus under pressure, and seamless unspoken chemistry with teammates.',
        firstStep: 'Track three simple consistency habits—warmups, footwork drills, and hydration—for 21 days.'
      },
      {
        role: 'Physiotherapist / Athletic Coach',
        dayInLife: 'Studies movement mechanics to prevent injuries, guide recovery, and lift team confidence.',
        firstStep: 'Offer to lead safe dynamic warmups or time drills for younger players at your club.'
      },
      {
        role: 'Wildlife Ranger / Rescue Responder',
        dayInLife: 'Patrols trails, protects habitats, reads weather and terrain, and keeps outdoor visitors safe.',
        firstStep: 'Take an introductory outdoor navigation, trail stewardship, or basic first-aid course.'
      }
    ],
    mentorPrompts: [
      'What sport, outdoor setting, or physical challenge makes your mind feel clearest and most alive?',
      'What habit helped you stay steady after a tough match, race, or physically demanding day?'
    ]
  },

  organizer: {
    key: 'organizer',
    slug: 'organizing-enterprise',
    mascotSrc: '/assets/mascots/organizer.png',
    mascotAlt: 'Woodland Badger Venture Organizer mascot in a matcha waistcoat holding a brass compass key and scroll',
    mascotCaption: 'Woodland Badger · Charter Emblem',
    skeletonLabel: 'Executive Ledger & Charter',
    leadBadge: 'Venture Organizer Lens',
    focusTitle: 'Planning, Fair Leadership & Enterprise Habits',
    domainName: 'Organizing & Enterprise',
    whereYouFlourish: 'Tournament brackets, market stalls, club treasuries, debate halls, and schedules turning chaos into order.',
    outOfAlignment: 'Vague plans where nobody knows deadlines, budgets, roles, or who owns the next step.',
    healthyStretch: 'Check in with teammates how plans *feel* on the ground before locking down another schedule.',
    dailyBehaviors: [
      'Naturally steps in to sort checklists, assign fair roles, track budgets, and keep events on time',
      'Spots smarter ways to run school clubs, matches, fundraisers, or neighborhood stalls',
      'Enjoys weighing trade-offs calmly and standing up for clear, fair rules'
    ],
    careerSpotlight: [
      {
        role: 'Entrepreneur / Independent Owner',
        dayInLife: 'Notices unmet everyday needs, balances honest budgets, serves customers reliably, and grows teams.',
        firstStep: 'Price out and run a weekend book swap, lemonade/craft stall, or school event mini-budget.'
      },
      {
        role: 'Sports / Event Coordinator',
        dayInLife: 'Maps venues, match schedules, gear logistics, and volunteer shifts so big days run smoothly.',
        firstStep: 'Draft the fixture table, checklist, and snack/water plan for your next class or friend tournament.'
      },
      {
        role: 'Lawyer / Civic Steward',
        dayInLife: 'Reads agreements carefully, weighs evidence, mediates disagreements fairly, and defends principles.',
        firstStep: 'Join a school debate circle, student council, or read up on how your town budget works.'
      }
    ],
    mentorPrompts: [
      'Tell me about a group event or goal you helped organize—what part did you secretly enjoy most?',
      'When two teammates disagree, how do you usually help everyone reach a fair decision?'
    ]
  }
};

export const LEGACY_KEY_MAP = {
  dossier: 'investigator',
  folio: 'maker',
  brief: 'guide',
  blueprint: 'builder'
};

export function resolveArchetypeMeta(skeletonKey, primarySlug) {
  if (skeletonKey && ARCHETYPE_BY_KEY[skeletonKey]) {
    return ARCHETYPE_BY_KEY[skeletonKey];
  }
  if (primarySlug) {
    const bySlug = Object.values(ARCHETYPE_BY_KEY).find((entry) => entry.slug === primarySlug);
    if (bySlug) return bySlug;
  }
  if (skeletonKey && LEGACY_KEY_MAP[skeletonKey]) {
    return ARCHETYPE_BY_KEY[LEGACY_KEY_MAP[skeletonKey]];
  }
  return ARCHETYPE_BY_KEY.investigator;
}

export function resolveArchetypeByCategory(category) {
  if (!category) return ARCHETYPE_BY_KEY.investigator;
  return resolveArchetypeMeta(category.skeletonKey, category.slug);
}
