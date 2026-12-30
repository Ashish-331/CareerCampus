require('dotenv').config();
const bcrypt = require('bcrypt');
const prisma = require('../src/config/prisma');

const CATEGORIES = [
  {
    name: 'Logic & Discovery',
    slug: 'logic-discovery',
    description: 'Curiosity, academics, scientific investigation, puzzles, medicine, and figuring out how things work.',
    archetype_name: 'The Curious Investigator',
    skeleton_key: 'investigator'
  },
  {
    name: 'Creativity & Expression',
    slug: 'creative-expression',
    description: 'Art, music, writing, drama, cooking, design, and bringing original ideas to life.',
    archetype_name: 'The Original Maker',
    skeleton_key: 'maker'
  },
  {
    name: 'People & Community',
    slug: 'people-community',
    description: 'Teaching, caring, teamwork, public service, coaching, and helping people feel supported.',
    archetype_name: 'The Community Guide',
    skeleton_key: 'guide'
  },
  {
    name: 'Hands-On Craft & Building',
    slug: 'craft-building',
    description: 'Working with your hands, repairing, building, farming, cooking, trades, and creating tangible results.',
    archetype_name: 'The Master Builder',
    skeleton_key: 'builder'
  },
  {
    name: 'Sports, Energy & Outdoors',
    slug: 'sports-outdoors',
    description: 'Cricket, football, athletics, physical movement, nature, rescue work, and high-energy fieldwork.',
    archetype_name: 'The Field Performer',
    skeleton_key: 'performer'
  },
  {
    name: 'Organizing & Enterprise',
    slug: 'organizing-enterprise',
    description: 'Planning events, leading initiatives, managing resources, trade, law, and turning ideas into action.',
    archetype_name: 'The Venture Organizer',
    skeleton_key: 'organizer'
  }
];

// 6 Stage-1 Fill-in-the-Blank prompts (1 anchored per category)
const STAGE1_FILL_BLANKS = [
  {
    categorySlug: 'sports-outdoors',
    question_text: 'When I get free time outside of school or chores, the activity that makes me lose track of time is ______.',
    hint_chips: ['playing cricket, football, or running', 'drawing, music, or making videos', 'reading, puzzles, or science experiments', 'fixing things, cooking, or gardening']
  },
  {
    categorySlug: 'people-community',
    question_text: 'If I could spend a week shadowing anyone in real life, I would love to follow ______.',
    hint_chips: ['a coach or professional athlete', 'a doctor, nurse, vet, or teacher', 'an artist, chef, or filmmaker', 'a scientist, builder, or shop owner']
  },
  {
    categorySlug: 'craft-building',
    question_text: 'Something I built, fixed, grew, cooked, or performed that made me genuinely proud was ______.',
    hint_chips: ['giving my best in a match or race', 'fixing something broken at home', 'a painting, song, story, or meal', 'solving a tough project or helping a friend']
  },
  {
    categorySlug: 'logic-discovery',
    question_text: 'A question or mystery about the world I always find myself wondering about is ______.',
    hint_chips: ['how the human body, animals, or nature heal', 'how machines, engines, or bridges work', 'why people behave and work together', 'how businesses, teams, or cities grow']
  },
  {
    categorySlug: 'creative-expression',
    question_text: 'When my friends or family describe what I am naturally good at, they usually say ______.',
    hint_chips: ['staying calm under pressure in games', 'listening well and helping everyone get along', 'making things look, sound, or taste great', 'figuring out answers or organizing plans']
  },
  {
    categorySlug: 'organizing-enterprise',
    question_text: 'One dream goal I would feel proud achieving in the next few years is ______.',
    hint_chips: ['competing at a higher level in my sport', 'becoming skilled in a practical craft or trade', 'excelling in academics, medicine, or science', 'starting a club, stall, or community project']
  }
];

// 6 Stage-1 Calibration MCQs (1 per category, with cross-category targetSlug scoring)
const STAGE1_CALIBRATION_MCQS = [
  {
    categorySlug: 'sports-outdoors',
    question_text: 'On a bright weekend morning with nothing scheduled, what sounds most energizing?',
    options: [
      { option_text: 'Heading to the field, court, or park for a match, practice, or outdoor trek', value: 4, targetSlug: 'sports-outdoors' },
      { option_text: 'Making something with my hands—cooking a meal, repairing gear, or gardening', value: 4, targetSlug: 'craft-building' },
      { option_text: 'Getting lost in a good book, experiment, or documentary', value: 4, targetSlug: 'logic-discovery' },
      { option_text: 'Planning a neighborhood tournament or hangout for friends', value: 4, targetSlug: 'organizing-enterprise' }
    ]
  },
  {
    categorySlug: 'creative-expression',
    question_text: 'If your school or community hosted a big annual festival, which role would you pick first?',
    options: [
      { option_text: 'Performing, designing posters, filming, or creating the stage look', value: 4, targetSlug: 'creative-expression' },
      { option_text: 'Managing the schedule, budget, stalls, and coordination', value: 4, targetSlug: 'organizing-enterprise' },
      { option_text: 'Running the sports matches or obstacle events', value: 4, targetSlug: 'sports-outdoors' },
      { option_text: 'Setting up the sound gear, booths, lighting, and power', value: 4, targetSlug: 'craft-building' }
    ]
  },
  {
    categorySlug: 'people-community',
    question_text: 'When someone younger than you is struggling to learn something new, how do you react?',
    options: [
      { option_text: 'Patiently encourage them and break it down step by step until they smile', value: 4, targetSlug: 'people-community' },
      { option_text: 'Show them by doing it alongside them hands-on', value: 4, targetSlug: 'craft-building' },
      { option_text: 'Explain the logic and reason behind how it works', value: 4, targetSlug: 'logic-discovery' },
      { option_text: 'Turn it into a fun active game or friendly challenge', value: 4, targetSlug: 'sports-outdoors' }
    ]
  },
  {
    categorySlug: 'logic-discovery',
    question_text: 'When you watch a skilled professional at work, what fascinates you most?',
    options: [
      { option_text: 'How they diagnose a tough problem and reason through clues', value: 4, targetSlug: 'logic-discovery' },
      { option_text: 'The physical precision, reflexes, and stamina they show', value: 4, targetSlug: 'sports-outdoors' },
      { option_text: 'Their creativity and unique personal style', value: 4, targetSlug: 'creative-expression' },
      { option_text: 'How cleanly they organize people, time, and resources', value: 4, targetSlug: 'organizing-enterprise' }
    ]
  },
  {
    categorySlug: 'craft-building',
    question_text: 'At the end of a busy day, what kind of achievement makes you feel proudest?',
    options: [
      { option_text: 'Seeing something clean, repaired, cooked, or built with my own two hands', value: 4, targetSlug: 'craft-building' },
      { option_text: 'Knowing my teammates or neighbors felt supported because of me', value: 4, targetSlug: 'people-community' },
      { option_text: 'Finally understanding a difficult subject or solving a tricky puzzle', value: 4, targetSlug: 'logic-discovery' },
      { option_text: 'Giving everything I had in a physical match, race, or outdoor task', value: 4, targetSlug: 'sports-outdoors' }
    ]
  },
  {
    categorySlug: 'organizing-enterprise',
    question_text: 'When a group of classmates wants to start a new club or project, what do you offer first?',
    options: [
      { option_text: 'Mapping out the plan, roles, budget, and timeline to make it happen', value: 4, targetSlug: 'organizing-enterprise' },
      { option_text: 'Making sure every member feels welcomed and included', value: 4, targetSlug: 'people-community' },
      { option_text: 'Designing the club logo, poster, or opening activity', value: 4, targetSlug: 'creative-expression' },
      { option_text: 'Gathering the supplies, tools, or space we need', value: 4, targetSlug: 'craft-building' }
    ]
  }
];

// Each option tuple: [option_text, value, optional_targetSlug]
// When targetSlug is provided, picking that option credits THAT category cleanly.
// When targetSlug is omitted (null), it measures intensity (4..1) within the host category.
const STAGE2_POOL = {
  'logic-discovery': [
    ['When you hear a surprising claim from a friend or on TV, what do you usually do?', [
      ['Ask where the evidence came from and check if the facts add up', 4, 'logic-discovery'],
      ['Talk to a teacher or trusted adult to hear their perspective', 4, 'people-community'],
      ['Test it out in real life if possible to see what happens', 4, 'craft-building'],
      ['Notice how the story makes people feel', 4, 'creative-expression']
    ]],
    ['Which school subject or activity pulls your attention fastest?', [
      ['Science, math, history mysteries, or figuring out how nature works', 4, 'logic-discovery'],
      ['Art, music, writing stories, dance, or drama', 4, 'creative-expression'],
      ['Sports, physical training, or outdoor excursions', 4, 'sports-outdoors'],
      ['Debate, club leadership, or organizing class events', 4, 'organizing-enterprise']
    ]],
    ['How do you feel when a puzzle, riddle, or study problem takes an hour to crack?', [
      ['Excited—I hate giving up before finding the real answer', 4],
      ['Patient—I enjoy working through clues step by step', 3],
      ['Steady—I do okay if I take a short movement break halfway', 2],
      ['Ready to switch—I learn faster through active hands-on tasks than sitting still', 1]
    ]],
    ['What kind of documentary or show would you watch all the way through?', [
      ['How doctors and vets heal patients or how detectives crack mysteries', 4, 'logic-discovery'],
      ['Behind the scenes of a cricket World Cup or Olympic training camp', 4, 'sports-outdoors'],
      ['How master chefs, painters, or musicians create their work', 4, 'creative-expression'],
      ['How giant bridges, farms, or cities are built and kept clean', 4, 'craft-building']
    ]],
    ['When something in nature—like a storm, plant, or animal—catches your eye, what is your instinct?', [
      ['Wonder why and how it works scientifically', 4, 'logic-discovery'],
      ['Try to sketch, photograph, or write about how striking it looks', 4, 'creative-expression'],
      ['Want to go outside and experience it directly', 4, 'sports-outdoors'],
      ['Think about how neighbors and animals stay safe around it', 4, 'people-community']
    ]],
    ['If you visited a hospital, library, or museum, where would you linger longest?', [
      ['Reading exhibits, lab tools, and archives to understand every detail', 4, 'logic-discovery'],
      ['Watching how nurses, guides, and staff care for visitors calmly', 4, 'people-community'],
      ['Admiring the architecture, displays, and artwork', 4, 'creative-expression'],
      ['Checking how the building systems and daily operations stay spotless', 4, 'craft-building']
    ]],
    ['How do you prepare before trying something unfamiliar and difficult?', [
      ['Read, study examples, and understand the principles first', 4, 'logic-discovery'],
      ['Watch someone skilled do it and practice the form hands-on', 4, 'craft-building'],
      ['Jump right onto the field and adjust through energy and motion', 4, 'sports-outdoors'],
      ['Team up with a friend so we encourage each other', 4, 'people-community']
    ]],
    ['Which type of praise feels best coming from a teacher or mentor?', [
      ['“Your thinking is sharp—you asked the question nobody else thought of.”', 4, 'logic-discovery'],
      ['“Your effort, stamina, and spirit lifted the whole team.”', 4, 'sports-outdoors'],
      ['“What you made is truly original and expressive.”', 4, 'creative-expression'],
      ['“We could count on you to keep everything running cleanly.”', 4, 'craft-building']
    ]],
    ['If you were helping run a local farm or animal sanctuary, what part would interest you most?', [
      ['Checking soil health, animal nutrition, and scientific records', 4, 'logic-discovery'],
      ['Doing the physical planting, feeding, watering, and harvesting', 4, 'craft-building'],
      ['Arranging the farmstand displays and photographing the animals', 4, 'creative-expression'],
      ['Managing visitor tours, orders, and local family partnerships', 4, 'organizing-enterprise']
    ]],
    ['When two friends argue about the rules of a game, how do you step in?', [
      ['Walk calmly through what the rulebook says and check what happened', 4, 'logic-discovery'],
      ['Make sure both sides cool down and feel respected', 4, 'people-community'],
      ['Suggest replaying the point quickly so the match keeps moving', 4, 'sports-outdoors'],
      ['Propose a clear referee or scorekeeping plan for next time', 4, 'organizing-enterprise']
    ]],
    ['Which kind of book would you pick up from a shelf first?', [
      ['Science mysteries, animal medicine, explorer tales, or detective fiction', 4, 'logic-discovery'],
      ['Poetry, graphic novels, art books, or music memoirs', 4, 'creative-expression'],
      ['Sports biographies, survival tales, or outdoor adventures', 4, 'sports-outdoors'],
      ['Stories about building local businesses, leadership, or teamwork', 4, 'organizing-enterprise']
    ]],
    ['What makes a future career feel exciting when you imagine growing up?', [
      ['Discovering new truths—in medicine, biology, teaching, or science', 4, 'logic-discovery'],
      ['Training hard, competing, or staying active outdoors', 4, 'sports-outdoors'],
      ['Making art, food, or stories that bring joy to people', 4, 'creative-expression'],
      ['Doing honest hands-on work that keeps my neighborhood thriving', 4, 'craft-building']
    ]]
  ],
  'creative-expression': [
    ['When given a blank notebook or free afternoon, what are you most likely to make?', [
      ['A drawing, song, short story, comic, or homemade recipe', 4, 'creative-expression'],
      ['A plan for a game, club, or neighborhood event', 4, 'organizing-enterprise'],
      ['A list of facts or questions about a topic I’m curious about', 4, 'logic-discovery'],
      ['Something useful out of wood, fabric, tools, or spare parts', 4, 'craft-building']
    ]],
    ['When you listen to music, watch a match highlight, or read a book, what stays with you?', [
      ['The rhythm, mood, colors, and how it made me feel inside', 4, 'creative-expression'],
      ['The physical skill and discipline behind the performance', 4, 'sports-outdoors'],
      ['How the team or characters supported one another', 4, 'people-community'],
      ['How all the pieces fit together logically', 4, 'logic-discovery']
    ]],
    ['How do you like explaining an idea to your friends?', [
      ['Acting it out, drawing a quick picture, or telling a vivid story', 4, 'creative-expression'],
      ['Giving clear step-by-step reasons', 4, 'logic-discovery'],
      ['Showing them physically how to do it with my hands', 4, 'craft-building'],
      ['Turning it into an active group demonstration', 4, 'sports-outdoors']
    ]],
    ['In a school play or cultural festival, which role excites you most?', [
      ['Performing on stage, writing the script, painting sets, or picking music', 4, 'creative-expression'],
      ['Coordinating the schedule, tickets, and guest flow', 4, 'organizing-enterprise'],
      ['Handling stage props, lighting, and backstage carpentry', 4, 'craft-building'],
      ['Helping nervous performers calm down and feel confident', 4, 'people-community']
    ]],
    ['What catches your attention first when you walk into a new shop, kitchen, or park?', [
      ['The colors, layout, smells, lettering, and atmosphere', 4, 'creative-expression'],
      ['How friendly the people working there are', 4, 'people-community'],
      ['How clean, tidy, and well-maintained everything is', 4, 'craft-building'],
      ['How efficiently customers and queues are organized', 4, 'organizing-enterprise']
    ]],
    ['When you cook, dress up, or decorate your space, how much do you experiment?', [
      ['Constantly—I love inventing fresh combinations until it feels uniquely mine', 4],
      ['Often—I mix a reliable base with a few creative twists', 3],
      ['Occasionally—I mainly stick to classic styles I already trust', 2],
      ['Rarely—I prefer practical, no-fuss routines so I can focus elsewhere', 1]
    ]],
    ['Which kind of compliment makes you smile the most?', [
      ['“Nobody else could have imagined or made something quite like this!”', 4, 'creative-expression'],
      ['“You worked harder than anyone else on that field today.”', 4, 'sports-outdoors'],
      ['“Thank you—you really made everyone feel included.”', 4, 'people-community'],
      ['“That explanation solved the mystery completely.”', 4, 'logic-discovery']
    ]],
    ['If you had a camera for a day, what would you capture?', [
      ['Shadows, expressions, street moments, and colors that tell a quiet story', 4, 'creative-expression'],
      ['Fast-moving sports action and outdoor landscapes', 4, 'sports-outdoors'],
      ['Portraits of workers, elders, and friends in my community', 4, 'people-community'],
      ['How a train station, farm, or market operates from morning to night', 4, 'organizing-enterprise']
    ]],
    ['How do you feel about strict step-by-step instructions on an art or craft project?', [
      ['I learn the basics quickly, then love adding my own original twist', 4],
      ['I blend traditional rules with occasional personal flair', 3],
      ['I enjoy working accurately within a proven pattern', 2],
      ['I prefer clear rules so the result is reliable every time', 1]
    ]],
    ['Which workshop would you sign up for immediately?', [
      ['Pottery, photography, filmmaking, dance, music, or baking', 4, 'creative-expression'],
      ['Cricket/football coaching clinic or wilderness survival', 4, 'sports-outdoors'],
      ['First aid, peer counseling, or community volunteering', 4, 'people-community'],
      ['Carpentry, bike repair, gardening, or tailoring', 4, 'craft-building']
    ]],
    ['When an art project, dish, or story doesn’t turn out right, what do you do?', [
      ['Try a completely different style, melody, or flavor to see what clicks', 4, 'creative-expression'],
      ['Study what went wrong scientifically before trying again', 4, 'logic-discovery'],
      ['Ask a mentor or friend for honest encouragement and advice', 4, 'people-community'],
      ['Clean up, reset the workspace, and rebuild step by step', 4, 'craft-building']
    ]],
    ['What kind of everyday work sounds meaningful to you?', [
      ['Crafting art, food, clothes, architecture, films, or music that brighten lives', 4, 'creative-expression'],
      ['Healing, teaching, or serving people directly', 4, 'people-community'],
      ['Moving, training, and working outdoors', 4, 'sports-outdoors'],
      ['Discovering knowledge in medicine, science, or research', 4, 'logic-discovery']
    ]]
  ],
  'people-community': [
    ['When a new student joins your class or sports team looking shy, what do you do?', [
      ['Walk over, introduce myself, and include them right away', 4],
      ['Invite them warmly to join our group or game', 3],
      ['Offer a welcoming smile and chat once we are paired up', 2],
      ['Stay focused on the activity and say hello afterward', 1]
    ]],
    ['When two friends are upset with each other, what role do you usually end up playing?', [
      ['Listening patiently to both sides and helping them make peace', 4, 'people-community'],
      ['Getting everyone moving with a friendly game or walk', 4, 'sports-outdoors'],
      ['Walking through the facts fairly to see what happened', 4, 'logic-discovery'],
      ['Proposing a structured agreement so it doesn’t repeat', 4, 'organizing-enterprise']
    ]],
    ['Which kind of everyday helper in society do you admire most?', [
      ['Doctors, nurses, teachers, social workers, and counselors', 4, 'people-community'],
      ['Sanitation workers, builders, drivers, and farmers keeping life running', 4, 'craft-building'],
      ['Athletes, coaches, firefighters, and rescue teams', 4, 'sports-outdoors'],
      ['Scientists, writers, musicians, and artists', 4, 'creative-expression']
    ]],
    ['What happens when you work completely alone for several hours?', [
      ['I start missing conversation and shared energy with people', 4],
      ['I enjoy quiet focus for a bit, then love reconnecting with friends', 3],
      ['I’m balanced—I work well either in a group or solo', 2],
      ['I recharge best working quietly by myself', 1]
    ]],
    ['In a group assignment, which job do classmates trust you with?', [
      ['Keeping morale high, talking with teachers, and presenting to the class', 4, 'people-community'],
      ['Dividing tasks fairly, managing time, and tracking deadlines', 4, 'organizing-enterprise'],
      ['Making the posters, illustrations, or creative visuals', 4, 'creative-expression'],
      ['Checking the facts or building the hands-on model', 4, 'craft-building']
    ]],
    ['When someone is hurt, sad, or stressed before an exam or match, what is your instinct?', [
      ['Sit beside them, listen without interrupting, and offer steady encouragement', 4, 'people-community'],
      ['Bring them water, fix their gear, and take care of practical needs', 4, 'craft-building'],
      ['Help them review the facts or practice one more time', 4, 'logic-discovery'],
      ['Take them for a short walk outside to clear their head', 4, 'sports-outdoors']
    ]],
    ['Which community activity sounds most rewarding for a Saturday?', [
      ['Tutoring younger kids, visiting elders, or helping at a health camp', 4, 'people-community'],
      ['Running a clean-up drive, planting trees, or repairing park benches', 4, 'craft-building'],
      ['Refereeing or organizing a local football or cricket match', 4, 'sports-outdoors'],
      ['Painting a community mural or hosting a music afternoon', 4, 'creative-expression']
    ]],
    ['How quickly do you notice when someone in a room feels left out—even if they stay quiet?', [
      ['Right away—I notice body language fast and bring them in gently', 4],
      ['Usually within a few minutes and check in on them', 3],
      ['Sometimes, especially when the group is small', 2],
      ['I tend to stay absorbed in the task or game until someone mentions it', 1]
    ]],
    ['Which work setting sounds happiest to you?', [
      ['Working face-to-face with people—a classroom, clinic, or community center', 4, 'people-community'],
      ['A lively kitchen, art studio, bakery, or workshop', 4, 'creative-expression'],
      ['An open sports ground, forest trail, or stadium', 4, 'sports-outdoors'],
      ['A quiet lab, library, or study focused on deep puzzles', 4, 'logic-discovery']
    ]],
    ['What makes a great leader in your eyes?', [
      ['Someone who listens, cares for their team, and brings out the best in others', 4, 'people-community'],
      ['Someone who leads by example with grit and hard physical effort', 4, 'sports-outdoors'],
      ['Someone with clear plans, fairness, and organized follow-through', 4, 'organizing-enterprise'],
      ['Someone with bold, original creative vision', 4, 'creative-expression']
    ]],
    ['If you could improve one thing about your school or town, where would you start?', [
      ['Making sure every kid feels safe, heard, and supported', 4, 'people-community'],
      ['Keeping streets, parks, water, and facilities spotless and working', 4, 'craft-building'],
      ['Adding better sports grounds and outdoor parks', 4, 'sports-outdoors'],
      ['Adding better libraries, science labs, or art studios', 4, 'logic-discovery']
    ]],
    ['When you finish helping someone else succeed, how do you feel?', [
      ['Even happier than if I had won a prize myself', 4],
      ['Really glad we pulled it off together', 3],
      ['Pleased, and ready to dive into my own next goal', 2],
      ['Satisfied that things turned out well', 1]
    ]]
  ],
  'craft-building': [
    ['When a bicycle chain slips, a door hinge squeaks, or something breaks at home, what do you do?', [
      ['Grab tools, inspect how it works, and repair it myself', 4],
      ['Watch closely while someone repairs it and pitch in to help', 3],
      ['Look up a diagram or ask how the mechanism works', 2],
      ['Let someone experienced handle it while I focus on other tasks', 1]
    ]],
    ['How do you feel about hands-on physical care—keeping spaces spotless, gardening, cooking, or building?', [
      ['Deeply proud—clean, safe, well-made spaces make everyone’s life better', 4],
      ['Satisfying whenever I can see the clear before-and-after difference', 3],
      ['Comfortable when needed, though I prefer creative or team tasks', 2],
      ['I enjoy ideas, conversation, or movement more than maintenance tasks', 1]
    ]],
    ['Which everyday skill would you love to master completely?', [
      ['Carpentry, cooking, tailoring, mechanics, farming, or electrical craft', 4, 'craft-building'],
      ['Playing a sport at a competitive level', 4, 'sports-outdoors'],
      ['Teaching, nursing, or speaking another language', 4, 'people-community'],
      ['Mathematics, medicine, or scientific research', 4, 'logic-discovery']
    ]],
    ['When assembling furniture or building a model, how careful are you with tools and details?', [
      ['Very—I lay out every part neatly, measure twice, and test strength step by step', 4],
      ['Careful—I follow the steps steadily until it feels solid', 3],
      ['Balanced—I get the main structure built and refine if needed', 2],
      ['Quick—I prefer jumping straight to using the finished item', 1]
    ]],
    ['What kind of work deserves way more respect than it gets?', [
      ['Essential hands-on work—cleaners, sweepers, plumbers, farmers, and builders keeping cities alive', 4, 'craft-building'],
      ['Nurses, counselors, and primary school teachers', 4, 'people-community'],
      ['Local sports coaches, referees, and groundkeepers', 4, 'sports-outdoors'],
      ['Quiet researchers, doctors, and archivists', 4, 'logic-discovery']
    ]],
    ['How do you learn a new practical skill (like baking bread, riding a bike, or using a tool) fastest?', [
      ['By touching the materials and practicing with my own hands right away', 4, 'craft-building'],
      ['By watching an expert’s footwork and rhythm on the field', 4, 'sports-outdoors'],
      ['By asking someone to guide and encourage me step by step', 4, 'people-community'],
      ['By reading the principles and safety guide carefully first', 4, 'logic-discovery']
    ]],
    ['If your neighborhood park was messy or overgrown, what would you volunteer for?', [
      ['Clearing debris, planting saplings, repairing benches, and leaving it spotless', 4, 'craft-building'],
      ['Organizing volunteers, gloves, and shifts smoothly', 4, 'organizing-enterprise'],
      ['Painting bright murals and signs around the park', 4, 'creative-expression'],
      ['Setting up friendly matches once the ground is ready', 4, 'sports-outdoors']
    ]],
    ['Which workspace sounds most comfortable to spend your day in?', [
      ['A sunlit workshop, kitchen, farm, construction site, or maintenance studio', 4, 'craft-building'],
      ['An open sports ground, forest trail, or track', 4, 'sports-outdoors'],
      ['A lively classroom, clinic, or community center', 4, 'people-community'],
      ['A quiet desk with books, charts, and notebooks', 4, 'logic-discovery']
    ]],
    ['When someone hands you a worn-out item or messy room, what do you notice first?', [
      ['Possibility—how to clean, mend, sharpen, or restore it to work like new', 4],
      ['Practical fixes that will make it usable again', 3],
      ['Whether it can be repurposed into something creative', 2],
      ['Only the basics needed before moving on to other plans', 1]
    ]],
    ['On a camping trip, which job would you take happily?', [
      ['Pitching the tents, safely setting up the camp stove, and keeping gear dry', 4, 'craft-building'],
      ['Scouting the trail and leading the hike', 4, 'sports-outdoors'],
      ['Tell stories, sketch nature, or play music around the campfire', 4, 'creative-expression'],
      ['Managing the group supplies, timings, and safety plan', 4, 'organizing-enterprise']
    ]],
    ['What frustrates you fastest in a shared kitchen, workshop, or classroom?', [
      ['Messy, poorly maintained tools where nothing is cared for properly', 4],
      ['Tools left out of order when people are rushing', 3],
      ['Lack of clear teamwork or communication', 2],
      ['Too many rules slowing down creative energy', 1]
    ]],
    ['What kind of pride do you want from your future job?', [
      ['Knowing people rely every day on real things I built, grew, cooked, or kept clean and safe', 4, 'craft-building'],
      ['Helping people heal and learn', 4, 'people-community'],
      ['Performing at my physical peak in sport or outdoors', 4, 'sports-outdoors'],
      ['Solving big intellectual mysteries in science or medicine', 4, 'logic-discovery']
    ]]
  ],
  'sports-outdoors': [
    ['When the game is tied in the final over or final minute, how do you feel?', [
      ['Alive and locked in—I love high-energy pressure moments', 4],
      ['Steady and ready to give my best effort for the team', 3],
      ['Excited to watch from the sidelines or cheer loudly', 2],
      ['Happier in relaxed, non-competitive activities', 1]
    ]],
    ['How does your body feel after sitting indoors at a desk for three hours straight?', [
      ['Restless—I need to stretch, run, walk outside, or play a sport right away', 4],
      ['Ready for a brisk walk or fresh air', 3],
      ['Comfortable if I can shift positions or work with my hands', 2],
      ['Totally fine—I can stay seated reading or drawing for hours', 1]
    ]],
    ['What do you enjoy most about sports like cricket, football, athletics, or swimming?', [
      ['Training daily, pushing my fitness and reflexes, and competing hard', 4],
      ['Being outside on the field moving with friends', 3],
      ['Following match strategy and cheering on favorite players', 2],
      ['I prefer creative, craft, or study hobbies over sports', 1]
    ]],
    ['Which active or outdoor role sounds genuinely exciting?', [
      ['Professional cricketer/footballer, coach, referee, or fitness trainer', 4, 'sports-outdoors'],
      ['Physiotherapist, sports doctor, or biologist studying nature', 4, 'logic-discovery'],
      ['Sports photographer, commentator, or match artist', 4, 'creative-expression'],
      ['Tournament director or sports academy manager', 4, 'organizing-enterprise']
    ]],
    ['When you make a mistake on the field—like dropping a catch or missing a pass—what happens next?', [
      ['Shake it off immediately, focus on the next play, and train twice as hard', 4],
      ['Keep my chin up and encourage teammates to stay sharp', 3],
      ['Take a breath to reset before the next play', 2],
      ['Prefer lower-pressure settings where one slip isn’t in the spotlight', 1]
    ]],
    ['How comfortable are you working or playing outdoors in sun, wind, or open terrain?', [
      ['I thrive outside—open fields, trails, tracks, and fresh air energize me', 4],
      ['I really enjoy being outdoors for games and trips', 3],
      ['Comfortable for a few hours when the weather is nice', 2],
      ['I do my best focus indoors in a calm room', 1]
    ]],
    ['When watching a live match, what do you notice before anyone else?', [
      ['Body language, stamina, positioning, and split-second momentum shifts', 4, 'sports-outdoors'],
      ['The crowd energy and how teammates support each other', 4, 'people-community'],
      ['The statistics, matchups, and physics of the play', 4, 'logic-discovery'],
      ['The broadcast visuals, uniforms, and storytelling', 4, 'creative-expression']
    ]],
    ['How do you feel about waking up early at 5:30 AM for practice, training, or fieldwork?', [
      ['Worth it—morning discipline and training feel empowering', 4],
      ['Tough for a minute, though I show up reliably for my team', 3],
      ['Okay for special matches, treks, or trips', 2],
      ['I do my best thinking and creating much later in the day', 1]
    ]],
    ['If an injury kept you off the field for a season, how would you stay involved?', [
      ['Coaching younger players, studying sports fitness, or refereeing', 4, 'sports-outdoors'],
      ['Doing commentary, writing match stories, or photography', 4, 'creative-expression'],
      ['Organizing tournaments and team travel logistics', 4, 'organizing-enterprise'],
      ['Researching recovery science and helping teammates stretch', 4, 'people-community']
    ]],
    ['How much does physical movement help you clear your head when stressed?', [
      ['Enormously—running, batting, kicking a ball, or cycling resets me fast', 4],
      ['Noticeably—a walk outside always improves my mood', 3],
      ['Somewhat, alongside talking or listening to music', 2],
      ['I unwind best sitting quietly with a book, sketch, or craft', 1]
    ]],
    ['Which adventure sounds best for a school break?', [
      ['A multi-day trek, sports camp, swimming course, or cycling trip', 4, 'sports-outdoors'],
      ['Volunteering at a local clinic, school, or community center', 4, 'people-community'],
      ['A theater, music, baking, or photography workshop', 4, 'creative-expression'],
      ['A science camp, cooking/building fair, or young-founders market', 4, 'organizing-enterprise']
    ]],
    ['What lesson from sports or outdoor life means the most to you?', [
      ['Grit—showing up every day, respecting teammates, and bouncing back after loss', 4],
      ['Fair play and looking out for everyone on the field', 3],
      ['Reading conditions quickly in the moment', 2],
      ['I draw more inspiration from books, art, or hands-on craft', 1]
    ]]
  ],
  'organizing-enterprise': [
    ['When friends want to plan a trip, match, or bake sale, who turns it into a real plan?', [
      ['Me—I map out dates, costs, who brings what, and make sure it actually happens', 4, 'organizing-enterprise'],
      ['I pitch the fun theme, name, and posters', 4, 'creative-expression'],
      ['I help carry supplies, cook, or set up the space', 4, 'craft-building'],
      ['I bring energy on the field and rally players', 4, 'sports-outdoors']
    ]],
    ['When you see a long line or chaotic stall at a school fair, what pops into your head?', [
      ['“If we split orders and payments into two lanes, we’d serve twice as many people!”', 4, 'organizing-enterprise'],
      ['“They need brighter handmade signs so people know what’s being sold.”', 4, 'creative-expression'],
      ['“The volunteers look tired—someone should bring them water and help.”', 4, 'people-community'],
      ['“Let’s tidy the tables and organize the supplies neatly.”', 4, 'craft-building']
    ]],
    ['How do you feel about negotiating, trading, or persuading someone fairly?', [
      ['Enjoyable—I like finding a win-win deal where everyone walks away happy', 4],
      ['Comfortable when advocating for a teammate or fair price', 3],
      ['Fine when structured around clear rules', 2],
      ['I prefer letting my craft, play, or study speak for itself', 1]
    ]],
    ['If your class was given a small budget to raise funds for library books or sports kits, what would you lead?', [
      ['Compare costs, pick high-demand items, set prices, and track every penny', 4, 'organizing-enterprise'],
      ['Design eye-catching posters or handmade crafts to sell', 4, 'creative-expression'],
      ['Run a penalty shootout or cricket challenge booth', 4, 'sports-outdoors'],
      ['Reach out to parents and neighbors to build community warmth', 4, 'people-community']
    ]],
    ['Which school or club role makes you feel most trusted and capable?', [
      ['Being treasurer, club secretary, team captain, or event coordinator', 4, 'organizing-enterprise'],
      ['Being lead artist, musician, writer, or stage director', 4, 'creative-expression'],
      ['Being peer mentor or first-aid helper', 4, 'people-community'],
      ['Being equipment steward, gardener, or lab keeper', 4, 'craft-building']
    ]],
    ['How do you handle a busy week with exams, practice, and family chores all at once?', [
      ['Build a clear priority list early and coordinate my time block by block', 4],
      ['Keep a rough plan in mind and check off big tasks first', 3],
      ['Tackle whatever feels most urgent in the moment', 2],
      ['Prefer focusing deeply on one single task rather than juggling many', 1]
    ]],
    ['What kind of grown-up role sounds exciting to run one day?', [
      ['Starting a local business, managing a school/hospital, practicing law, or civic leadership', 4, 'organizing-enterprise'],
      ['Coaching a sports club or leading outdoor expeditions', 4, 'sports-outdoors'],
      ['Running a bakery, design studio, or carpentry workshop', 4, 'craft-building'],
      ['Working as a doctor, teacher, or scientist', 4, 'logic-discovery']
    ]],
    ['When a group brainstorm goes in ten directions at once, what do you do?', [
      ['Summarize the top two choices, check time/cost, and help everyone decide', 4, 'organizing-enterprise'],
      ['Add an even bolder imaginative idea to the mix', 4, 'creative-expression'],
      ['Make sure quieter members get a chance to speak', 4, 'people-community'],
      ['Volunteer to test or build a quick sample right away', 4, 'craft-building']
    ]],
    ['How naturally do you track details like budgets, deadlines, or borrowed supplies?', [
      ['Very naturally—I notice missing details and keep commitments organized', 4],
      ['Well enough when I jot down a quick list', 3],
      ['Reasonably well for things I personally lead', 2],
      ['I’d rather focus on playing, making, or exploring than tracking lists', 1]
    ]],
    ['Which part of running a small café, shop, or sports academy appeals most to you?', [
      ['Understanding visitors, pricing fairly, managing staff, and growing steadily', 4, 'organizing-enterprise'],
      ['Cooking the food, coaching the players, or crafting the goods', 4, 'craft-building'],
      ['Creating a warm, welcoming space neighbors love visiting', 4, 'people-community'],
      ['Designing the look, menu art, and music inside', 4, 'creative-expression']
    ]],
    ['When reading about inspiring people, whose story grips you most?', [
      ['Local shop founders, judges, principals, and organizers who built lasting communities', 4, 'organizing-enterprise'],
      ['Athletes and mountaineers who overcame huge odds', 4, 'sports-outdoors'],
      ['Painters, filmmakers, musicians, and chefs who moved people', 4, 'creative-expression'],
      ['Doctors, teachers, and scientists who saved or changed lives', 4, 'logic-discovery']
    ]],
    ['What gives you confidence when stepping into an unfamiliar situation?', [
      ['Having a clear goal, backup plan, and knowing how people and resources connect', 4, 'organizing-enterprise'],
      ['Knowing I’m physically prepared and resilient', 4, 'sports-outdoors'],
      ['Knowing I can read people and build warmth', 4, 'people-community'],
      ['Knowing I can observe carefully and figure things out', 4, 'logic-discovery']
    ]]
  ]
};

// Stage 3 pool: behavioral & situational dilemmas (no arbitrary career ranking!)
const STAGE3_POOL = {
  'logic-discovery': [
    ['When an experiment, medical check, or investigation gives a surprising result, what excites you?', [
      ['Digging deeper to uncover the hidden cause nobody noticed yet', 4],
      ['Discussing the clue with teammates to test another angle', 3],
      ['Finding a practical way the surprise helps people right away', 2],
      ['Noting it down and moving on to the next task', 1]
    ]],
    ['How do you prefer sharing a complicated discovery with younger students?', [
      ['With real-world examples and clear cause-and-effect steps', 4, 'logic-discovery'],
      ['With colorful drawings and stories', 4, 'creative-expression'],
      ['Through a hands-on model they can touch and build', 4, 'craft-building'],
      ['Through an active outdoor game', 4, 'sports-outdoors']
    ]],
    ['When you have a tough decision with no obvious right answer, what helps most?', [
      ['Listing evidence, testing assumptions, and weighing long-term facts', 4],
      ['Asking wise people I trust for perspective', 3],
      ['Trying a small trial step to see how it feels', 2],
      ['Trusting my immediate instinct', 1]
    ]]
  ],
  'creative-expression': [
    ['What makes a piece of art, food, music, or storytelling unforgettable to you?', [
      ['Honest emotion and an original voice that stays with you afterward', 4],
      ['Extraordinary daily practice and precision behind it', 3],
      ['How warmly it brings a community together', 2],
      ['Smart, surprising structure', 1]
    ]],
    ['If you created something for your town or school, what would you make?', [
      ['A mural, short film, concert, recipe book, or illustrated story celebrating local life', 4, 'creative-expression'],
      ['A redesigned park bench, shaded garden, or sturdy shelter', 4, 'craft-building'],
      ['A neighborhood sports festival bringing families together', 4, 'sports-outdoors'],
      ['A guide helping kids find mentors and support', 4, 'people-community']
    ]],
    ['When inspiration hits while working on something ordinary, what do you do?', [
      ['Pause to sketch, hum, write, or test the creative twist right away', 4],
      ['Save the idea for later once my main task is finished', 3],
      ['Share it with a friend to bounce ideas back and forth', 2],
      ['Keep focused on finishing the exact original plan', 1]
    ]]
  ],
  'people-community': [
    ['In a tense moment between teammates or classmates, what helps you stay steady?', [
      ['Remembering everyone’s feelings and listening calmly without taking sides too fast', 4],
      ['Focusing on one small practical task we can finish together', 3],
      ['Checking the facts objectively', 2],
      ['Taking a brief walk outdoors to cool down first', 1]
    ]],
    ['What kind of daily impact makes hard work feel completely worth it?', [
      ['Seeing someone heal, gain confidence, or learn because you stood by them', 4, 'people-community'],
      ['Seeing a neighborhood space clean, safe, and running smoothly', 4, 'craft-building'],
      ['Hearing cheers after a shared performance or match', 4, 'sports-outdoors'],
      ['Cracking a puzzle or discovering something new', 4, 'logic-discovery']
    ]],
    ['How comfortable are you speaking up for someone who is nervous to speak for themselves?', [
      ['Very—standing beside others and helping their voice be heard feels natural', 4],
      ['Comfortable when I see something clearly unfair', 3],
      ['I prefer comforting them privately one-on-one', 2],
      ['I encourage them gently to try speaking first', 1]
    ]]
  ],
  'craft-building': [
    ['What do you enjoy most about building, cooking, farming, or keeping spaces working?', [
      ['Turning raw or worn materials into something sturdy, clean, nourishing, and lasting', 4],
      ['Solving tricky mechanical or physical problems by touch and sight', 3],
      ['Working side-by-side with a crew that takes pride in honest work', 2],
      ['Finishing efficiently so others can enjoy the space', 1]
    ]],
    ['When learning from an experienced craftsperson, chef, or builder, what do you watch closely?', [
      ['How they handle tools, pace their movements, and check quality by hand', 4, 'craft-building'],
      ['How they organize their workspace, inventory, and schedule', 4, 'organizing-enterprise'],
      ['How they explain the science behind why materials behave that way', 4, 'logic-discovery'],
      ['How warmly they mentor apprentices and treat customers', 4, 'people-community']
    ]],
    ['If something essential in your community broke down tomorrow, how would you pitch in?', [
      ['Roll up my sleeves immediately to clean, repair, carry, or rebuild', 4],
      ['Help organize tools and coordinate volunteers', 3],
      ['Check on neighbors and bring food or water', 2],
      ['Document what happened and look up repair guidance', 1]
    ]]
  ],
  'sports-outdoors': [
    ['What keeps you going when training, a long match, or outdoor fieldwork gets exhausting?', [
      ['Grit, steady rhythm, and knowing my teammates are counting on me', 4],
      ['Focusing on one small checkpoint at a time until the finish', 3],
      ['Remembering why I started and enjoying the fresh air', 2],
      ['I pace myself gently rather than pushing past exhaustion', 1]
    ]],
    ['How would you inspire younger kids to love movement and the outdoors?', [
      ['Organizing fun, welcoming matches where everyone gets to play and improve', 4, 'sports-outdoors'],
      ['Teaching them gardening, camp craft, and caring for parks', 4, 'craft-building'],
      ['Designing colorful team jerseys, chants, and highlight reels', 4, 'creative-expression'],
      ['Building a league schedule with fair teams and snacks', 4, 'organizing-enterprise']
    ]],
    ['When choosing between indoor comfort and active outdoor challenges, where do you lean?', [
      ['Outdoors almost every time—fields, tracks, trails, and sun bring out my best', 4],
      ['Mostly outdoors for games and active work, indoors for rest', 3],
      ['Equal mix of both depending on the day', 2],
      ['Mainly indoors where I can focus quietly', 1]
    ]]
  ],
  'organizing-enterprise': [
    ['When leading a group project with limited time and budget, what is your strength?', [
      ['Setting clear priorities, balancing costs, and keeping everyone moving smoothly', 4],
      ['Keeping detailed checklists accurate so nothing slips', 3],
      ['Motivating teammates so morale stays strong', 2],
      ['Jumping into the hands-on work myself', 1]
    ]],
    ['What kind of team or place would you love to build or guide one day?', [
      ['An honest business or organization known for fairness and community pride', 4, 'organizing-enterprise'],
      ['A creative studio, bakery, or cultural workshop', 4, 'creative-expression'],
      ['A thriving sports club, academy, or outdoor center', 4, 'sports-outdoors'],
      ['A welcoming school, clinic, or neighborhood center', 4, 'people-community']
    ]],
    ['When two good ideas compete for limited time, how do you help pick?', [
      ['Compare impact, effort, and resources clearly so the group commits confidently', 4],
      ['Combine the best parts of both into one practical plan', 3],
      ['Check which idea has stronger team energy behind it', 2],
      ['Test whichever one is fastest to try first', 1]
    ]]
  ]
};

const DEFAULT_SETTINGS = {
  landing_content: {
    heroTitle: 'Discover where your strengths naturally point.',
    heroSubtitle:
      'CareerCompass helps students explore every possible path—from sports, arts, and science to skilled trades, teaching, healthcare, and leadership—through a calm three-stage evaluation and a printable personality dossier.',
    aboutTitle: 'Every talent deserves a fair, unhurried compass.',
    aboutBody:
      'Whether a student dreams of playing cricket or football, healing patients, teaching, cooking, building with their hands, conducting research, or keeping communities running—CareerCompass avoids narrow labels and listens to what genuinely energizes them.',
    guidanceNote:
      'There is no timer and no single right answer. Be honest about what actually excites you—every path from athletics and hands-on craft to science and arts is valued equally.',
    stage1Count: 12,
    stage2Count: 18,
    stage3Count: 4,
    dynamicEnabled: true
  },
  llm_config: {
    systemPrompt:
      "You are CareerCompass, a warm, unbiased, encouraging student career advisor and personality strategist. Students using this platform may grow into ANY career in the world—professional sportspersons (cricketers, footballers, coaches), doctors, teachers, scientists, artists, musicians, chefs, skilled tradespeople, builders, farmers, civic/sanitation heroes, public servants, entrepreneurs, or technologists. Never default to tech or office-only careers unless the student's answers clearly point there. Adjust your tone and suggested next steps for the student's age_band (middle_school, high_school, or college_early_career). Highlight real evidence from their Stage-1 reflections and choices, suggest diverse paths, and encourage them warmly.",
    adaptiveQuestionPrompt:
      "You are designing tailored follow-up multiple-choice evaluation questions for a student based on their age_band, Stage-1 written reflections, and Stage-2 scores across 6 universal dimensions (Logic & Discovery, Creativity & Expression, People & Community, Hands-On Craft & Building, Sports Energy & Outdoors, Organizing & Enterprise). Never bias toward programming or corporate jargon—match the student's actual world (sports, arts, nature, science, trades, helping others, leadership). Generate realistic behavioral scenarios with 4 distinct options weighted 4, 3, 2, 1 (do NOT mention points or scores in the option text)."
  }
};

async function createQuestionWithOptions({
  categoryId,
  categoryBySlug,
  question_text,
  question_type,
  stage,
  is_dynamic,
  origin,
  hint_chips = [],
  trigger_category_id = null,
  order_index = 0,
  options = []
}) {
  return prisma.questions.create({
    data: {
      category_id: categoryId,
      question_text,
      question_type,
      stage,
      is_dynamic,
      origin,
      is_active: true,
      hint_chips,
      trigger_category_id,
      order_index,
      options: options.length
        ? {
            create: options.map((opt) => ({
              option_text: opt.option_text,
              value: opt.value,
              target_category_id: opt.targetSlug ? categoryBySlug.get(opt.targetSlug)?.id ?? null : null
            }))
          }
        : undefined
    }
  });
}

async function main() {
  const refreshSeed = process.argv.includes('--refresh-seed');
  console.log('Seeding CareerCompass bias-free question pool...');

  if (refreshSeed) {
    await prisma.responses.deleteMany({});
    await prisma.report_scores.deleteMany({});
    await prisma.attempts.deleteMany({});
    await prisma.questions.deleteMany({ where: { origin: 'seed' } });
    await prisma.categories.deleteMany({
      where: { slug: { in: ['analytical-logic', 'creative-design', 'people-leadership', 'practical-systems'] } }
    });
  }

  const categoryBySlug = new Map();
  for (const cat of CATEGORIES) {
    const existing = await prisma.categories.findUnique({ where: { slug: cat.slug } });
    const saved = existing
      ? await prisma.categories.update({
          where: { id: existing.id },
          data: {
            name: cat.name,
            description: cat.description,
            archetype_name: cat.archetype_name,
            skeleton_key: cat.skeleton_key
          }
        })
      : await prisma.categories.create({ data: cat });
    categoryBySlug.set(cat.slug, saved);
  }

  const existingSeededCount = await prisma.questions.count({ where: { origin: 'seed' } });
  if (existingSeededCount === 0) {
    let order = 1;

    for (const item of STAGE1_FILL_BLANKS) {
      const cat = categoryBySlug.get(item.categorySlug);
      await createQuestionWithOptions({
        categoryId: cat.id,
        categoryBySlug,
        question_text: item.question_text,
        question_type: 'fill_blank',
        stage: 1,
        is_dynamic: false,
        origin: 'seed',
        hint_chips: item.hint_chips,
        order_index: order++
      });
    }

    for (const item of STAGE1_CALIBRATION_MCQS) {
      const cat = categoryBySlug.get(item.categorySlug);
      await createQuestionWithOptions({
        categoryId: cat.id,
        categoryBySlug,
        question_text: item.question_text,
        question_type: 'mcq',
        stage: 1,
        is_dynamic: false,
        origin: 'seed',
        order_index: order++,
        options: item.options
      });
    }

    for (const [slug, rows] of Object.entries(STAGE2_POOL)) {
      const cat = categoryBySlug.get(slug);
      for (const [question_text, rawOpts] of rows) {
        await createQuestionWithOptions({
          categoryId: cat.id,
          categoryBySlug,
          question_text,
          question_type: 'mcq',
          stage: 2,
          is_dynamic: false,
          origin: 'seed',
          order_index: order++,
          options: rawOpts.map(([option_text, value, targetSlug]) => ({
            option_text,
            value,
            targetSlug: targetSlug || null
          }))
        });
      }
    }

    for (const [slug, rows] of Object.entries(STAGE3_POOL)) {
      const cat = categoryBySlug.get(slug);
      for (const [question_text, rawOpts] of rows) {
        await createQuestionWithOptions({
          categoryId: cat.id,
          categoryBySlug,
          question_text,
          question_type: 'mcq',
          stage: 3,
          is_dynamic: true,
          origin: 'seed',
          trigger_category_id: cat.id,
          order_index: order++,
          options: rawOpts.map(([option_text, value, targetSlug]) => ({
            option_text,
            value,
            targetSlug: targetSlug || null
          }))
        });
      }
    }

    console.log(`Seeded ${order - 1} bias-free questions across ${CATEGORIES.length} categories.`);
  } else {
    console.log(`Seeded pool already has ${existingSeededCount} questions; skipping.`);
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    if (refreshSeed) {
      await prisma.app_settings.upsert({
        where: { key },
        update: { value },
        create: { key, value }
      });
    } else {
      const existing = await prisma.app_settings.findUnique({ where: { key } });
      if (!existing) {
        await prisma.app_settings.create({ data: { key, value } });
      }
    }
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@careercompass.local';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPass123!';
  const existingAdmin = await prisma.users.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await prisma.users.create({
      data: {
        name: 'CareerCompass Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        age_band: 'college_early_career'
      }
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  } else if (existingAdmin.role !== 'admin') {
    await prisma.users.update({
      where: { id: existingAdmin.id },
      data: { role: 'admin' }
    });
  }

  console.log('Seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
