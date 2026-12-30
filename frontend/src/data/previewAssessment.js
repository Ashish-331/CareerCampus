/**
 * Synthetic bias-free 30-question 3-stage preview dataset with shuffled options
 * and cross-category `target_category_id` scoring matching the live backend.
 */
export const PREVIEW_QUESTIONS = [
  // Stage 1: 6 Fill-in-the-blank + 6 Calibration MCQs (12 total, balanced across all 6 categories)
  {
    id: 1,
    stage: 1,
    question_type: 'fill_blank',
    category_id: 5,
    question_text: 'When I get free time outside of school or chores, the activity that makes me lose track of time is ______.',
    hint_chips: ['playing cricket, football, or running', 'drawing, music, or making videos', 'reading, puzzles, or science experiments', 'fixing things, cooking, or gardening'],
    categories: { id: 5, name: 'Sports, Energy & Outdoors', slug: 'sports-outdoors', archetype_name: 'The Field Performer', skeleton_key: 'performer' },
    options: []
  },
  {
    id: 2,
    stage: 1,
    question_type: 'fill_blank',
    category_id: 3,
    question_text: 'If I could spend a week shadowing anyone in real life, I would love to follow ______.',
    hint_chips: ['a coach or professional athlete', 'a doctor, nurse, vet, or teacher', 'an artist, chef, or filmmaker', 'a scientist, builder, or shop owner'],
    categories: { id: 3, name: 'People & Community', slug: 'people-community', archetype_name: 'The Community Guide', skeleton_key: 'guide' },
    options: []
  },
  {
    id: 3,
    stage: 1,
    question_type: 'fill_blank',
    category_id: 4,
    question_text: 'Something I built, fixed, grew, cooked, or performed that made me genuinely proud was ______.',
    hint_chips: ['giving my best in a match or race', 'fixing something broken at home', 'a painting, song, story, or meal', 'solving a tough project'],
    categories: { id: 4, name: 'Hands-On Craft & Building', slug: 'craft-building', archetype_name: 'The Master Builder', skeleton_key: 'builder' },
    options: []
  },
  {
    id: 4,
    stage: 1,
    question_type: 'fill_blank',
    category_id: 1,
    question_text: 'A question or mystery about the world I always find myself wondering about is ______.',
    hint_chips: ['how the human body, animals, or nature heal', 'how machines, engines, or bridges work', 'why people behave and work together', 'how businesses, teams, or cities grow'],
    categories: { id: 1, name: 'Logic & Discovery', slug: 'logic-discovery', archetype_name: 'The Curious Investigator', skeleton_key: 'investigator' },
    options: []
  },
  {
    id: 5,
    stage: 1,
    question_type: 'fill_blank',
    category_id: 2,
    question_text: 'When my friends or family describe what I am naturally good at, they usually say ______.',
    hint_chips: ['staying calm under pressure in games', 'listening well and helping everyone get along', 'making things look, sound, or taste great', 'figuring out answers or organizing plans'],
    categories: { id: 2, name: 'Creativity & Expression', slug: 'creative-expression', archetype_name: 'The Original Maker', skeleton_key: 'maker' },
    options: []
  },
  {
    id: 6,
    stage: 1,
    question_type: 'fill_blank',
    category_id: 6,
    question_text: 'One dream goal I would feel proud achieving in the next few years is ______.',
    hint_chips: ['competing at a higher level in my sport', 'becoming skilled in a practical craft or trade', 'excelling in academics, medicine, or science', 'starting a club, stall, or community project'],
    categories: { id: 6, name: 'Organizing & Enterprise', slug: 'organizing-enterprise', archetype_name: 'The Venture Organizer', skeleton_key: 'organizer' },
    options: []
  },
  {
    id: 7,
    stage: 1,
    question_type: 'mcq',
    category_id: 5,
    question_text: 'On a bright weekend morning with nothing scheduled, what sounds most energizing?',
    categories: { id: 5, name: 'Sports, Energy & Outdoors', slug: 'sports-outdoors', archetype_name: 'The Field Performer', skeleton_key: 'performer' },
    options: [
      { id: 702, option_text: 'Making something with my hands—cooking a meal, repairing gear, or gardening', value: 4, target_category_id: 4 },
      { id: 701, option_text: 'Heading to the field, court, or park for a match, practice, or outdoor trek', value: 4, target_category_id: 5 },
      { id: 704, option_text: 'Planning a neighborhood tournament or hangout for friends', value: 4, target_category_id: 6 },
      { id: 703, option_text: 'Getting lost in a good book, experiment, or documentary', value: 4, target_category_id: 1 }
    ]
  },
  {
    id: 8,
    stage: 1,
    question_type: 'mcq',
    category_id: 2,
    question_text: 'If your school or community hosted a big annual festival, which role would you pick first?',
    categories: { id: 2, name: 'Creativity & Expression', slug: 'creative-expression', archetype_name: 'The Original Maker', skeleton_key: 'maker' },
    options: [
      { id: 802, option_text: 'Managing the schedule, budget, stalls, and coordination', value: 4, target_category_id: 6 },
      { id: 804, option_text: 'Setting up the sound gear, booths, lighting, and power', value: 4, target_category_id: 4 },
      { id: 801, option_text: 'Performing, designing posters, filming, or creating the stage look', value: 4, target_category_id: 2 },
      { id: 803, option_text: 'Running the sports matches or obstacle events', value: 4, target_category_id: 5 }
    ]
  },
  {
    id: 9,
    stage: 1,
    question_type: 'mcq',
    category_id: 3,
    question_text: 'When someone younger than you is struggling to learn something new, how do you react?',
    categories: { id: 3, name: 'People & Community', slug: 'people-community', archetype_name: 'The Community Guide', skeleton_key: 'guide' },
    options: [
      { id: 903, option_text: 'Explain the logic and reason behind how it works', value: 4, target_category_id: 1 },
      { id: 901, option_text: 'Patiently encourage them and break it down step by step until they smile', value: 4, target_category_id: 3 },
      { id: 904, option_text: 'Turn it into a fun active game or friendly challenge', value: 4, target_category_id: 5 },
      { id: 902, option_text: 'Show them by doing it alongside them hands-on', value: 4, target_category_id: 4 }
    ]
  },
  {
    id: 10,
    stage: 1,
    question_type: 'mcq',
    category_id: 4,
    question_text: 'At the end of a busy day, what kind of achievement makes you feel proudest?',
    categories: { id: 4, name: 'Hands-On Craft & Building', slug: 'craft-building', archetype_name: 'The Master Builder', skeleton_key: 'builder' },
    options: [
      { id: 1002, option_text: 'Knowing my teammates or neighbors felt supported because of me', value: 4, target_category_id: 3 },
      { id: 1003, option_text: 'Finally understanding a difficult subject or solving a tricky puzzle', value: 4, target_category_id: 1 },
      { id: 1001, option_text: 'Seeing something clean, repaired, cooked, or built with my own two hands', value: 4, target_category_id: 4 },
      { id: 1004, option_text: 'Giving everything I had in a physical match, race, or outdoor task', value: 4, target_category_id: 5 }
    ]
  },
  {
    id: 11,
    stage: 1,
    question_type: 'mcq',
    category_id: 1,
    question_text: 'When you watch a skilled professional at work, what fascinates you most?',
    categories: { id: 1, name: 'Logic & Discovery', slug: 'logic-discovery', archetype_name: 'The Curious Investigator', skeleton_key: 'investigator' },
    options: [
      { id: 1102, option_text: 'The physical precision, reflexes, and stamina they show', value: 4, target_category_id: 5 },
      { id: 1104, option_text: 'How cleanly they organize people, time, and resources', value: 4, target_category_id: 6 },
      { id: 1101, option_text: 'How they diagnose a tough problem and reason through clues', value: 4, target_category_id: 1 },
      { id: 1103, option_text: 'Their creativity and unique personal style', value: 4, target_category_id: 2 }
    ]
  },
  {
    id: 12,
    stage: 1,
    question_type: 'mcq',
    category_id: 6,
    question_text: 'When a group of classmates wants to start a new club or project, what do you offer first?',
    categories: { id: 6, name: 'Organizing & Enterprise', slug: 'organizing-enterprise', archetype_name: 'The Venture Organizer', skeleton_key: 'organizer' },
    options: [
      { id: 1202, option_text: 'Making sure every member feels welcomed and included', value: 4, target_category_id: 3 },
      { id: 1204, option_text: 'Gathering the supplies, tools, or space we need', value: 4, target_category_id: 4 },
      { id: 1201, option_text: 'Mapping out the plan, roles, budget, and timeline to make it happen', value: 4, target_category_id: 6 },
      { id: 1203, option_text: 'Designing the club logo, poster, or opening activity', value: 4, target_category_id: 2 }
    ]
  },

  // Stage 2: 18 Scenarios (3 per category, shuffled option orders, cross-category target_category_id)
  ...[
    [13, 1, 'Logic & Discovery', 'logic-discovery', 'dossier', 'Which school subject or activity pulls your attention fastest?', [
      ['Art, music, writing stories, dance, or drama', 4, 2],
      ['Science, math, history mysteries, or figuring out how nature works', 4, 1],
      ['Debate, club leadership, or organizing class events', 4, 6],
      ['Sports, physical training, or outdoor excursions', 4, 5]
    ]],
    [14, 1, 'Logic & Discovery', 'logic-discovery', 'dossier', 'What kind of documentary or show would you watch all the way through?', [
      ['Behind the scenes of a cricket World Cup or Olympic training camp', 4, 5],
      ['How giant bridges, farms, or cities are built and kept clean', 4, 4],
      ['How doctors and vets heal patients or how detectives crack mysteries', 4, 1],
      ['How master chefs, painters, or musicians create their work', 4, 2]
    ]],
    [15, 1, 'Logic & Discovery', 'logic-discovery', 'dossier', 'When two friends argue about the rules of a game, how do you step in?', [
      ['Make sure both sides cool down and feel respected', 4, 3],
      ['Suggest replaying the point quickly so the match keeps moving', 4, 5],
      ['Propose a clear referee or scorekeeping plan for next time', 4, 6],
      ['Walk calmly through what the rulebook says and check what happened', 4, 1]
    ]],
    [16, 2, 'Creativity & Expression', 'creative-expression', 'folio', 'When given a blank notebook or free afternoon, what are you most likely to make?', [
      ['A plan for a game, club, or neighborhood event', 4, 6],
      ['A drawing, song, short story, comic, or homemade recipe', 4, 2],
      ['Something useful out of wood, fabric, tools, or spare parts', 4, 4],
      ['A list of facts or questions about a topic I’m curious about', 4, 1]
    ]],
    [17, 2, 'Creativity & Expression', 'creative-expression', 'folio', 'Which workshop would you sign up for immediately?', [
      ['Cricket/football coaching clinic or wilderness survival', 4, 5],
      ['Carpentry, bike repair, gardening, or tailoring', 4, 4],
      ['Pottery, photography, filmmaking, dance, music, or baking', 4, 2],
      ['First aid, peer counseling, or community volunteering', 4, 3]
    ]],
    [18, 2, 'Creativity & Expression', 'creative-expression', 'folio', 'If you had a camera for a day, what would you capture?', [
      ['Portraits of workers, elders, and friends in my community', 4, 3],
      ['Fast-moving sports action and outdoor landscapes', 4, 5],
      ['How a train station, farm, or market operates from morning to night', 4, 6],
      ['Shadows, expressions, street moments, and colors that tell a quiet story', 4, 2]
    ]],
    [19, 3, 'People & Community', 'people-community', 'brief', 'Which kind of everyday helper in society do you admire most?', [
      ['Sanitation workers, builders, drivers, and farmers keeping life running', 4, 4],
      ['Doctors, nurses, teachers, social workers, and counselors', 4, 3],
      ['Scientists, writers, musicians, and artists', 4, 2],
      ['Athletes, coaches, firefighters, and rescue teams', 4, 5]
    ]],
    [20, 3, 'People & Community', 'people-community', 'brief', 'Which community activity sounds most rewarding for a Saturday?', [
      ['Running a clean-up drive, planting trees, or repairing park benches', 4, 4],
      ['Refereeing or organizing a local football or cricket match', 4, 5],
      ['Tutoring younger kids, visiting elders, or helping at a health camp', 4, 3],
      ['Painting a community mural or hosting a music afternoon', 4, 2]
    ]],
    [21, 3, 'People & Community', 'people-community', 'brief', 'When someone is hurt, sad, or stressed before an exam or match, what is your instinct?', [
      ['Bring them water, fix their gear, and take care of practical needs', 4, 4],
      ['Help them review the facts or practice one more time', 4, 1],
      ['Take them for a short walk outside to clear their head', 4, 5],
      ['Sit beside them, listen without interrupting, and offer steady encouragement', 4, 3]
    ]],
    [22, 4, 'Hands-On Craft & Building', 'craft-building', 'blueprint', 'Which everyday skill would you love to master completely?', [
      ['Playing a sport at a competitive level', 4, 5],
      ['Carpentry, cooking, tailoring, mechanics, farming, or electrical craft', 4, 4],
      ['Mathematics, medicine, or scientific research', 4, 1],
      ['Teaching, nursing, or speaking another language', 4, 3]
    ]],
    [23, 4, 'Hands-On Craft & Building', 'craft-building', 'blueprint', 'What kind of work deserves way more respect than it gets?', [
      ['Nurses, counselors, and primary school teachers', 4, 3],
      ['Local sports coaches, referees, and groundkeepers', 4, 5],
      ['Essential hands-on work—cleaners, sweepers, plumbers, farmers, and builders keeping cities alive', 4, 4],
      ['Quiet researchers, doctors, and archivists', 4, 1]
    ]],
    [24, 4, 'Hands-On Craft & Building', 'craft-building', 'blueprint', 'Which workspace sounds most comfortable to spend your day in?', [
      ['An open sports ground, forest trail, or track', 4, 5],
      ['A lively classroom, clinic, or community center', 4, 3],
      ['A quiet desk with books, charts, and notebooks', 4, 1],
      ['A sunlit workshop, kitchen, farm, construction site, or maintenance studio', 4, 4]
    ]],
    [25, 5, 'Sports, Energy & Outdoors', 'sports-outdoors', 'brief', 'When the game is tied in the final over or final minute, how do you feel?', [
      ['Steady and ready to give my best effort for the team', 3, 5],
      ['Alive and locked in—I love high-energy pressure moments', 4, 5],
      ['Happier in relaxed, non-competitive activities', 1, 5],
      ['Excited to watch from the sidelines or cheer loudly', 2, 5]
    ]],
    [26, 5, 'Sports, Energy & Outdoors', 'sports-outdoors', 'brief', 'Which active or outdoor role sounds genuinely exciting?', [
      ['Physiotherapist, sports doctor, or biologist studying nature', 4, 1],
      ['Sports photographer, commentator, or match artist', 4, 2],
      ['Professional cricketer/footballer, coach, referee, or fitness trainer', 4, 5],
      ['Tournament director or sports academy manager', 4, 6]
    ]],
    [27, 5, 'Sports, Energy & Outdoors', 'sports-outdoors', 'brief', 'How does your body feel after sitting indoors at a desk for three hours straight?', [
      ['Comfortable if I can shift positions or work with my hands', 2, 5],
      ['Ready for a brisk walk or fresh air', 3, 5],
      ['Totally fine—I can stay seated reading or drawing for hours', 1, 5],
      ['Restless—I need to stretch, run, walk outside, or play a sport right away', 4, 5]
    ]],
    [28, 6, 'Organizing & Enterprise', 'organizing-enterprise', 'dossier', 'When friends want to plan a trip, match, or bake sale, who turns it into a real plan?', [
      ['I pitch the fun theme, name, and posters', 4, 2],
      ['Me—I map out dates, costs, who brings what, and make sure it actually happens', 4, 6],
      ['I bring energy on the field and rally players', 4, 5],
      ['I help carry supplies, cook, or set up the space', 4, 4]
    ]],
    [29, 6, 'Organizing & Enterprise', 'organizing-enterprise', 'dossier', 'Which school or club role makes you feel most trusted and capable?', [
      ['Being lead artist, musician, writer, or stage director', 4, 2],
      ['Being equipment steward, gardener, or lab keeper', 4, 4],
      ['Being treasurer, club secretary, team captain, or event coordinator', 4, 6],
      ['Being peer mentor or first-aid helper', 4, 3]
    ]],
    [30, 6, 'Organizing & Enterprise', 'organizing-enterprise', 'dossier', 'Which part of running a small café, shop, or sports academy appeals most?', [
      ['Cooking the food, coaching the players, or crafting the goods', 4, 4],
      ['Creating a warm, welcoming space neighbors love visiting', 4, 3],
      ['Designing the look, menu art, and music inside', 4, 2],
      ['Understanding visitors, pricing fairly, managing staff, and growing steadily', 4, 6]
    ]]
  ].map(([id, catId, catName, slug, skel, text, opts]) => ({
    id,
    stage: 2,
    question_type: 'mcq',
    category_id: catId,
    question_text: text,
    categories: { id: catId, name: catName, slug, skeleton_key: skel },
    options: opts.map(([option_text, value, target_category_id], idx) => ({
      id: id * 100 + idx + 1,
      option_text,
      value,
      target_category_id
    }))
  })),

  // Stage 3: 4 Adaptive Follow-Ups (34 total)
  ...[
    [31, 5, 'Sports, Energy & Outdoors', 'sports-outdoors', 'brief', 'How would you inspire younger kids to love movement and the outdoors?', [
      ['Teaching them gardening, camp craft, and caring for parks', 4, 4],
      ['Organizing fun, welcoming matches where everyone gets to play and improve', 4, 5],
      ['Building a league schedule with fair teams and snacks', 4, 6],
      ['Designing colorful team jerseys, chants, and highlight reels', 4, 2]
    ]],
    [32, 1, 'Logic & Discovery', 'logic-discovery', 'dossier', 'How do you prefer sharing a complicated discovery with younger students?', [
      ['With colorful drawings and stories', 4, 2],
      ['Through a hands-on model they can touch and build', 4, 4],
      ['With real-world examples and clear cause-and-effect steps', 4, 1],
      ['Through an active outdoor game', 4, 5]
    ]],
    [33, 4, 'Hands-On Craft & Building', 'craft-building', 'blueprint', 'When learning from an experienced craftsperson, chef, or builder, what do you watch closely?', [
      ['How they organize their workspace, inventory, and schedule', 4, 6],
      ['How they explain the science behind why materials behave that way', 4, 1],
      ['How warmly they mentor apprentices and treat customers', 4, 3],
      ['How they handle tools, pace their movements, and check quality by hand', 4, 4]
    ]],
    [34, 3, 'People & Community', 'people-community', 'brief', 'What kind of daily impact makes hard work feel completely worth it?', [
      ['Seeing a neighborhood space clean, safe, and running smoothly', 4, 4],
      ['Hearing cheers after a shared performance or match', 4, 5],
      ['Seeing someone heal, gain confidence, or learn because you stood by them', 4, 3],
      ['Cracking a puzzle or discovering something new', 4, 1]
    ]]
  ].map(([id, catId, catName, slug, skel, text, opts]) => ({
    id,
    stage: 3,
    is_dynamic: true,
    origin: 'seed',
    question_type: 'mcq',
    category_id: catId,
    question_text: text,
    categories: { id: catId, name: catName, slug, skeleton_key: skel },
    options: opts.map(([option_text, value, target_category_id], idx) => ({
      id: id * 100 + idx + 1,
      option_text,
      value,
      target_category_id
    }))
  }))
];
