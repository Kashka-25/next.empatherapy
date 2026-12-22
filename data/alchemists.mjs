/**
 * Alchemist profiles.
 *
 * Six profiles are FICTIONAL EXAMPLES (`demo: true`, verification_status 'demo'). They are invented people
 * created to show how Empatherapy will work. They are not real practitioners, and their qualifications
 * and prices are examples.
 *
 * One profile is real: Cassidy Dugan, founding Alchemist (`verification_status: 'founder'`),
 * written only from Cassidy's own words and the existing site files. Items that still need
 * Cassidy's confirmation are marked `confirm: true` (shown to developers only).
 *
 * `basis` says what kind of experience something is, so they are never presented as interchangeable:
 *   formal      = a qualification or formal training
 *   study       = personal study or short courses
 *   experience  = practised in real work or life
 *   interest    = a developing interest, not an offering
 *   confirm     = not yet confirmed; shown only as "a practice I draw on"
 *
 * @typedef {'formal'|'study'|'experience'|'interest'|'confirm'} Basis
 */

const created = '2026-11-11';

export const alchemists = [
  /* ───────────── Founding Alchemist (real) ───────────── */
  {
    id: 'alch-cassidy',
    name: 'Cassidy Dugan',
    slug: 'cassidy-dugan',
    initials: 'CD',
    palette: ['#D9A441', '#B9823E'],
    motif: 'sun',
    demo: false,
    offering_name: 'The Homecoming Sessions',
    title: 'Founding Alchemist',
    tagline: 'A journey back to yourself.',
    // Cassidy's own words (21 Dec 2026) for her qualifications, approach and philosophy. Her personal experience is left out on purpose.
    short_bio:
      'A compassionate, trained ear that is not clinical. I work with meditation, the imagination, dreams and shadow work, and offer practical tools when you ask for them.',
    pull_quote: 'I navigate the depths of the ocean to bring treasure back for those seeking, so they don’t have to do the long swim.',
    personal_story: [
      'Empatherapy began with my own practice. I work with people who feel deeply: empaths, overthinkers, seekers, and anyone ready to stop running from themselves.',
      'I have navigated, and still navigate, the depths of the ocean to bring treasure back for those seeking, so they don’t have to do the long swim. I want you to know that you are never alone, and to leave with tools that help you feel more capable in this world, as your most authentic self.',
    ],
    what_brought_me:
      'I believe love is the strongest medicine. Sometimes all we need is love from a compassionate, trained ear that isn’t clinical and doesn’t make us wait.',
    philosophy:
      'I believe we are all extensions of each other in some essence, and that the world can be seen through the lens of “what is this reflecting about me?” Emotions are messengers, not enemies. We begin with conversation in a safe, accepting space. I am very open minded, and I offer practical tools when you invite them. Because love is the strongest medicine, my quick-access offerings are by donation: you honour my time by giving what you feel it was worth.',
    modalities: [
      { slug: 'holistic-counselling', basis: 'formal' },
      { slug: 'internal-family-systems', basis: 'formal' },
      { slug: 'meditation-mindfulness', basis: 'experience' },
      { slug: 'reiki-energy-work', basis: 'formal' },
      { slug: 'psychedelic-integration', basis: 'formal' },
      // Cassidy confirmed these as current practices (21 Dec 2026).
      { slug: 'somatic-practices', basis: 'experience' },
      { slug: 'nature-based-practice', basis: 'experience' },
      { slug: 'expressive-arts', basis: 'experience' },
    ],
    practices_drawn_on: [
      'Meditation', 'Imagination and visualisation', 'Dream interpretation', 'Shadow work', 'Yoga',
      // Cassidy, 22 Dec 2026: "one of abilities of understanding is for alternate states and psychedelic integration and preparation assistance".
      'Understanding alternate states of consciousness',
      'Reflective conversation', 'Ritual', 'Practical tools, when you ask for them',
    ],
    interests: ['emotional awareness', 'self-compassion', 'empaths and highly sensitive people', 'shadow work', 'dreams', 'authenticity'],
    approach_tags: ['gentle', 'conversational', 'open-minded', 'intuitive', 'empowering'],
    qualifications: [
      { title: 'Holistic counselling and complementary therapies (dual qualification)', basis: 'formal' },
      { title: 'Psychedelic-assisted therapy certificate', basis: 'formal' },
      { title: 'Shadow work certificate', basis: 'formal' },
      { title: 'Mental Health First Aid certificate', basis: 'formal' },
      { title: '500-hour yoga teacher training (multi-style)', basis: 'formal' },
      { title: 'Reiki Level 2', basis: 'formal' },
      { title: 'AHHCA Registered', basis: 'formal' },
    ],
    training: [],
    experience: [
      { title: 'Holistic guidance and emotional exploration with individuals', basis: 'experience', confirm: true },
    ],
    outcomes: [
      'Knowing that you are not alone',
      'A better understanding of your inner world, and of what it may be reflecting',
      'More emotional awareness and compassion for yourself',
      'Practical tools you can use on your own',
      'Feeling more capable in the world as your most authentic self',
    ],
    suits: [
      'People who feel deeply and want to understand their emotions rather than push them away',
      'Empaths, overthinkers and the quietly overwhelmed',
      'Anyone who wants help making sense of a dream',
      'People preparing for, or making sense of, a psychedelic experience in a legal setting',
      'Anyone wanting to understand an alternate state they have been through',
      'Anyone curious about meditation, imagination and shadow work',
      'People who prefer a conversation first and structure second',
    ],
    session_steps: [
      { title: 'We talk', text: 'A relaxed conversation about what you are experiencing and what you hope to understand. Nothing is rushed.' },
      { title: 'We find the right practice', text: 'From what you share, I may offer a reflective exercise, visualisation, body awareness or ritual. You choose what feels right.' },
      { title: 'We explore', text: 'Together we follow what comes up with curiosity and kindness.' },
      { title: 'You take something with you', text: 'Reflective exercises, journaling prompts and integration guidance for between sessions, plus one follow-up check-in.' },
    ],
    delivery_formats: ['online', 'in-person'],
    location: { label: 'Travelling', region: 'travelling', note: 'Online sessions anywhere. In person, including nature-based sessions, wherever I am travelling.' },
    // Cassidy (21 Dec 2026): leaves Goa on 27 January 2027, then Melbourne.
    travel: [
      { place: 'Goa, India', from: '2026-12', to: '2027-01-27', note: 'In person while I am here' },
      { place: 'Melbourne, Australia', from: '2027-01', note: 'In person from late January' },
    ],
    pricing: {
      currency: 'AUD',
      from: 0,
      sessions: [
        // Cassidy, 21 Dec 2026: "lowest price will donation based for those wanting a quick friend for relief"; "sometimes all we need is love from a compassionate and trained ear that isn't clinical nor having to wait". 15 minutes (her word).
        { title: 'IntoTheLighthouse', duration: '15 min', price: 'By donation', description: 'Sometimes all we need is love from a compassionate, trained ear: not clinical, and without a wait. Pay what you feel the time was worth. Not crisis care.' },
        // Cassidy, 22 Dec 2026: "money shouldn't stop someone from receiving love and release". The old $110 / $220 were
        // never confirmed, so no fixed figure is shown: these are on her sliding scale.
        { title: 'Trial session', duration: '30 min', price: 'Sliding scale', description: 'A gentle introduction to working together.' },
        { title: 'One-to-one session', duration: '60 min', price: 'Sliding scale', description: 'Open conversation with reflective and body-aware practices, plus a follow-up check-in.' },
      ],
      note: '',
      // Cassidy, 21 Dec 2026: "prices to be available as a sliding scale so that those in say india ... can also now afford it."
      // Lowest: a short by-donation conversation (her words above). Whether to show other currencies is still hers to set.
      sliding_scale: true,
      // Cassidy, 22 Dec 2026: "It is important for me to get the message across that money shouldn't stop someone from
      // receiving love and release. A sliding scale/donation based is encouraged for quicker more spontaneous sessions."
      sliding_note: 'Money should never stop someone from receiving love and release. For quicker, more spontaneous sessions, a sliding scale or a donation is encouraged. My time is valuable, and I believe this work was never about the money, in the spirit of yoga\'s original philosophy. Pay what you feel the time was worth, and it is received as a gift. People everywhere, including where living costs are lower such as India, can reach out.',
    },
    booking_url: null,
    enquiry_email: 'hello@empatherapy.co',
    // Cassidy, 22 Dec 2026: "Reach out to me on whatsapp or via email", and her number for it.
    whatsapp: '+61 425210973',
    // Cassidy's own photos (22 Dec 2026), in the order she sent them; the first is her profile picture. Static files in
    // public/alchemists/cassidy (re-saved for the web, with no camera or location data).
    photos: [
      { id: 'cassidy-forest', src: '/alchemists/cassidy/forest.webp', w: 1050, h: 1400, alt: 'Cassidy smiling widely in a beanie and colourful scarf, under tree ferns on a rainy day in the forest.' },
      { id: 'cassidy-tea', src: '/alchemists/cassidy/tea.webp', w: 1050, h: 1400, alt: 'Cassidy by a window looking out to tall gum trees, smiling and holding a mug of herbal tea.' },
      { id: 'cassidy-guitar', src: '/alchemists/cassidy/guitar.webp', w: 787, h: 1400, alt: 'Cassidy laughing with a guitar, in a woven hoodie, with cloudy mountains behind.' },
      { id: 'cassidy-mountains', src: '/alchemists/cassidy/mountains.webp', w: 1050, h: 1400, alt: 'Cassidy grinning with a pencil and notebook, sitting before a green mountain valley and a snowy peak.' },
      { id: 'cassidy-dance', src: '/alchemists/cassidy/dance.webp', w: 1080, h: 1080, alt: 'Cassidy mid-laugh, eyes closed, in a loose white shirt and patterned scarf before a colourful mural.' },
      { id: 'cassidy-nature', src: '/alchemists/cassidy/nature.webp', w: 696, h: 928, alt: 'Cassidy smiling in a green jumper and checked overalls beside still water in a tall forest.' },
      { id: 'cassidy-lake', src: '/alchemists/cassidy/lake.webp', w: 1400, h: 933, alt: 'Cassidy leaping playfully on a rocky point above a wide blue lake and a green headland.' },
      { id: 'cassidy-joy', src: '/alchemists/cassidy/joy.webp', w: 1114, h: 1400, alt: 'Cassidy laughing barefoot with arms crossed, in a white top and brown trousers, in a clothing shop.' },
    ],
    website: null,
    social_links: [],
    safety_information:
      'These sessions offer reflective support and exploration. They are not psychotherapy, medical treatment or crisis care. If you are in crisis, please contact emergency or crisis services where you are. Psychedelic preparation and integration support means talking through your intentions, fears and questions before an experience in a legal setting (such as an approved clinical or retreat setting abroad), and helping you make sense of it afterwards. I do not provide, supply or recommend any substance, and I do not guide anyone through taking one.',
    verification_status: 'founder',
    publication_status: 'published',
    featured_status: true, featured_rank: 3,
    created_at: created,
    updated_at: created,
  },

  /* ───────────── Fictional examples ───────────── */
  {
    id: 'alch-mira',
    name: 'Mira Okafor',
    slug: 'mira-okafor',
    initials: 'MO',
    palette: ['#667D62', '#A6B59A'],
    motif: 'wave',
    demo: true,
    title: 'Somatic and breath Alchemist',
    tagline: 'Coming back into the body, gently.',
    short_bio: 'Body-led sessions for people whose nervous systems have been on alert for too long. Slow breath, grounded attention, no forcing.',
    pull_quote: 'We go at the speed of your body. Nothing needs to be pushed for it to change.',
    personal_story: [
      'For years I lived in my head and ran on adrenaline. I was good at coping, and I was exhausted. The first time someone invited me to simply notice my feet on the floor, I cried, which surprised us both.',
      'That small moment changed how I understood my own body. It was not something to manage. It was where my story had been waiting to be heard.',
      'I trained in somatic practice because I wanted to offer others what I had been given: permission to slow down and listen.',
    ],
    what_brought_me: 'Burnout taught me that the body keeps score long before the mind catches up, and that it softens when it feels safe.',
    philosophy: 'The body is not a problem to fix. It is a place to come home to. I follow your pace and your choices, always.',
    modalities: [{ slug: 'somatic-practices', basis: 'formal' }, { slug: 'breathwork', basis: 'formal' }, { slug: 'meditation-mindfulness', basis: 'experience' }],
    interests: ['nervous system', 'burnout', 'anxiety held in the body'],
    approach_tags: ['gentle', 'body-led', 'slow', 'trauma-aware'],
    qualifications: [{ title: 'Example: Diploma in somatic therapy', basis: 'formal' }, { title: 'Example: Breathwork facilitator certificate', basis: 'formal' }],
    training: [{ title: 'Example: Trauma-informed practice short course', basis: 'study' }],
    experience: [{ title: 'Example: Five years of one-to-one and group somatic sessions', basis: 'experience' }],
    outcomes: ['A calmer baseline', 'Simple practices for overwhelm', 'More trust in your body'],
    suits: ['People who feel wired, tired or numb', 'Anyone who finds talking alone is not reaching it', 'People wanting a slow, choice-led pace'],
    session_steps: [
      { title: 'Arrive', text: 'We settle in and talk about how you are today and what pace feels right.' },
      { title: 'Notice', text: 'Slow attention to sensation, breath and the room around you.' },
      { title: 'Explore', text: 'Gentle breathing or movement, only as far as feels good.' },
      { title: 'Land', text: 'Grounding, a short reflection and one practice to take home.' },
    ],
    delivery_formats: ['online', 'in-person'],
    location: { label: 'Inner West, Sydney', region: 'sydney', note: 'In person in Sydney, or online.' },
    pricing: { currency: 'AUD', from: 90, sessions: [
      { title: 'First meeting', duration: '30 min', price: '$90', description: 'A slow first conversation to see if it feels right.' },
      { title: 'Somatic session', duration: '60 min', price: '$180', description: 'Breath, body awareness and space to settle.' },
      { title: 'Breathwork journey', duration: '90 min', price: '$240', description: 'A guided breath session with time to land afterwards.' },
    ], note: 'Example prices.' },
    booking_url: null, enquiry_email: null, website: null, social_links: [],
    safety_information: 'Intense breathing styles are not suitable with pregnancy, epilepsy, serious heart or blood pressure conditions or severe asthma. Mira will ask about health first and you set the pace.',
    verification_status: 'demo', publication_status: 'published', featured_status: true, featured_rank: 1, created_at: created, updated_at: created,
  },
  {
    id: 'alch-tomas',
    name: 'Tomas Reyes',
    slug: 'tomas-reyes',
    initials: 'TR',
    palette: ['#7A6A4F', '#B58A5A'],
    motif: 'lantern',
    demo: true,
    title: 'Parts work and integration Alchemist',
    tagline: 'Making meaning after the big moments.',
    short_bio: 'Parts-work conversations and integration support for people making sense of intense experiences, so insight turns into everyday change.',
    pull_quote: 'The insight is the seed. Integration is the slow gardening that follows.',
    personal_story: [
      'I used to think the hard part of change was the big moment. Then I spent a year not knowing what to do with something I had understood in an afternoon.',
      'What helped was not advice. It was someone who stayed curious with me while I got to know the parts of myself that were scared, the parts that were angry and the part that just wanted to rest.',
      'Now I sit with other people while they do the same, with training behind me and clear limits about what I can and cannot offer.',
    ],
    what_brought_me: 'I learned that understanding something and living it are different, and that the gap is where people most need company.',
    philosophy: 'Every part of you has been trying to help, even the ones that got in your way. We listen before we try to change anything.',
    modalities: [{ slug: 'internal-family-systems', basis: 'formal' }, { slug: 'psychedelic-integration', basis: 'formal' }, { slug: 'holistic-counselling', basis: 'formal' }],
    interests: ['self-criticism', 'inner conflict', 'making sense of big experiences'],
    approach_tags: ['curious', 'structured', 'compassionate', 'clear boundaries'],
    qualifications: [{ title: 'Example: Counselling diploma', basis: 'formal' }, { title: 'Example: Certificate in IFS therapy', basis: 'formal' }, { title: 'Example: Psychedelic-assisted therapy integration certificate', basis: 'formal' }],
    training: [],
    experience: [{ title: 'Example: Integration sessions with individuals and small groups', basis: 'experience' }],
    outcomes: ['A kinder inner dialogue', 'Clarity on what an experience meant', 'Practices for daily life'],
    suits: ['People who feel pulled in two directions', 'Anyone making sense of a powerful experience', 'Self-critical people curious about a gentler way'],
    session_steps: [
      { title: 'Settle in', text: 'A conversation about what brings you and what you want from our time.' },
      { title: 'Meet a part', text: 'A guided, gentle exploration of one inner voice or pattern.' },
      { title: 'Make meaning', text: 'We connect what you noticed to your values and daily life.' },
      { title: 'Ground', text: 'Closing practice and one small step for the week ahead.' },
    ],
    delivery_formats: ['online'],
    location: { label: 'Melbourne, VIC', region: 'melbourne', note: 'Online sessions.' },
    pricing: { currency: 'AUD', from: 120, sessions: [
      { title: 'Preparation call', duration: '45 min', price: '$120', description: 'Intentions, support and what to have ready.' },
      { title: 'Integration session', duration: '75 min', price: '$200', description: 'Unpacking what arose and choosing what to carry forward.' },
    ], note: 'Example prices.' },
    booking_url: null, enquiry_email: null, website: null, social_links: [],
    safety_information: 'Tomas does not supply, recommend or facilitate any substance. Integration support is not medical advice. If you feel unwell or unsafe, please contact a doctor or crisis service.',
    verification_status: 'demo', publication_status: 'published', featured_status: true, featured_rank: 2, created_at: created, updated_at: created,
  },
  {
    id: 'alch-saoirse',
    name: 'Saoirse Lind',
    slug: 'saoirse-lind',
    initials: 'SL',
    palette: ['#B9823E', '#E8BE67'],
    motif: 'flower',
    demo: true,
    title: 'Expressive arts Alchemist',
    tagline: 'Company for the in-between times.',
    short_bio: 'Creative, ritual-based support through loss, endings and the uncertain middle of big changes. No art experience needed.',
    pull_quote: 'Grief is love that needs somewhere to go. We make a place for it.',
    personal_story: [
      'When my grandmother died I could not speak, but I could not stop drawing. Page after page of hands, kitchens and the garden she grew.',
      'It was not art I would ever show anyone. It was how I stayed close to something I was losing.',
      'I became a facilitator so others could have the same permission: to make something, to mark an ending, and to be accompanied through it.',
    ],
    what_brought_me: 'Making things carried me through grief when words would not. I wanted to share that quiet permission.',
    philosophy: 'There is no right way to feel and no right way to make. Anything that moves feeling out of the body and into the world is welcome.',
    modalities: [{ slug: 'expressive-arts', basis: 'formal' }, { slug: 'nature-based-practice', basis: 'experience' }, { slug: 'holistic-counselling', basis: 'study' }],
    interests: ['grief', 'life transitions', 'ritual'],
    approach_tags: ['creative', 'warm', 'ritual-minded', 'unhurried'],
    qualifications: [{ title: 'Example: Graduate certificate in expressive arts', basis: 'formal' }],
    training: [{ title: 'Example: Grief companioning workshop series', basis: 'study' }],
    experience: [{ title: 'Example: Community grief circles and creative workshops', basis: 'experience' }],
    outcomes: ['A way to express what is hard to say', 'A small ritual to mark an ending', 'A sense of company'],
    suits: ['People in grief or a big life change', 'Anyone who says "I am not creative"', 'People who prefer making to talking'],
    session_steps: [
      { title: 'Gather', text: 'Tea, a few words, and a look at the materials.' },
      { title: 'Make', text: 'A simple invitation and time to draw, paint, write or collage.' },
      { title: 'Notice', text: 'Looking at what you made, only as much as you want to share.' },
      { title: 'Mark it', text: 'A tiny closing ritual to hold what came up.' },
    ],
    delivery_formats: ['online', 'in-person'],
    location: { label: 'Brisbane, QLD', region: 'brisbane', note: 'In person in Brisbane, or online with materials at home.' },
    pricing: { currency: 'AUD', from: 80, sessions: [
      { title: 'Gentle introduction', duration: '30 min', price: '$80', description: 'Meet, share a little, and see what you need.' },
      { title: 'Creative session', duration: '60 min', price: '$170', description: 'Art, ritual and conversation shaped around you.' },
    ], note: 'Example prices.' },
    booking_url: null, enquiry_email: null, website: null, social_links: [],
    safety_information: 'Creative exploration can stir strong feelings. Saoirse offers support and companionship, not clinical treatment. If you are overwhelmed, please contact a crisis service or your doctor.',
    verification_status: 'demo', publication_status: 'published', featured_status: false, created_at: created, updated_at: created,
  },
  {
    id: 'alch-arjun',
    name: 'Arjun Mehra',
    slug: 'arjun-mehra',
    initials: 'AM',
    palette: ['#44583F', '#5FA8A3'],
    motif: 'wave',
    demo: true,
    title: 'Energy and meditation Alchemist',
    tagline: 'Clearing space for sensitive souls.',
    short_bio: 'Reiki, sound and simple meditations for empaths and highly sensitive people who absorb more than their share.',
    pull_quote: 'Sensitivity is a gift that needs good boundaries. We practise both.',
    personal_story: [
      'I was the kid who could feel the mood of a room before anyone spoke. For a long time I treated it as a flaw.',
      'Meditation gave me a way to tell what was mine from what I had picked up. Reiki and sound gave me rest I had not known was possible.',
      'I offer the same to others who feel a lot, and I say plainly what these practices are and what they are not.',
    ],
    what_brought_me: 'Learning to rest and to set boundaries changed how I lived with being sensitive, and I wanted to share that.',
    philosophy: 'You do not need to feel less. You need to feel safely. Rest, boundaries and kindness come first.',
    modalities: [{ slug: 'reiki-energy-work', basis: 'formal' }, { slug: 'sound-healing', basis: 'study' }, { slug: 'meditation-mindfulness', basis: 'formal' }],
    interests: ['empaths', 'boundaries', 'rest'],
    approach_tags: ['quiet', 'restful', 'boundary-minded', 'calm'],
    qualifications: [{ title: 'Example: Reiki Level 2 practitioner', basis: 'formal' }, { title: 'Example: Meditation teacher training', basis: 'formal' }],
    training: [{ title: 'Example: Singing bowl and sound workshops', basis: 'study' }],
    experience: [{ title: 'Example: Weekly meditation evenings for three years', basis: 'experience' }],
    outcomes: ['A deeper rest', 'Boundary practices for daily life', 'A simple meditation you can keep'],
    suits: ['Highly sensitive people and empaths', 'Anyone who needs rest more than talking', 'People curious about energy and sound'],
    session_steps: [
      { title: 'Check in', text: 'A short chat about how you are and what you would like.' },
      { title: 'Rest', text: 'Reiki or sound, fully clothed, with nothing to do.' },
      { title: 'Return', text: 'A slow return, a little water and time to share or stay quiet.' },
      { title: 'Take home', text: 'One short meditation or boundary practice for the week.' },
    ],
    delivery_formats: ['online', 'in-person'],
    location: { label: 'Fremantle, Perth', region: 'perth', note: 'In person in Perth, or distance Reiki and guided meditation online.' },
    pricing: { currency: 'AUD', from: 70, sessions: [
      { title: 'Reset session', duration: '45 min', price: '$70', description: 'A short energy and meditation reset.' },
      { title: 'Energy and sound session', duration: '60 min', price: '$140', description: 'Reiki and sound with a meditation to take home.' },
    ], note: 'Example prices.' },
    booking_url: null, enquiry_email: null, website: null, social_links: [],
    safety_information: 'Reiki and sound are relaxation practices, not medical treatments. Let Arjun know about epilepsy, tinnitus, pregnancy or implanted devices.',
    verification_status: 'demo', publication_status: 'published', featured_status: false, created_at: created, updated_at: created,
  },
  {
    id: 'alch-wren',
    name: 'Wren Castellano',
    slug: 'wren-castellano',
    initials: 'WC',
    palette: ['#5C7A52', '#C9B25F'],
    motif: 'leaf',
    demo: true,
    title: 'Nature-based Alchemist',
    tagline: 'Slow walks, good tea, and a bit of sky.',
    short_bio: 'Guided slow walks and outdoor conversations in the Blue Mountains for people who are frazzled, screen-tired or simply need air.',
    pull_quote: 'The bush does not ask anything of you. That is half the medicine.',
    personal_story: [
      'I spent a decade in offices that never opened a window. When I finally walked into the bush on a weekday, I realised I had been holding my breath for years.',
      'I trained as a forest-therapy guide because I wanted to hand that moment to other people.',
      'My sessions are slow. We stop a lot, notice things and drink tea from a flask. Occasionally we talk about big things. Mostly we just listen to the place.',
    ],
    what_brought_me: 'A long burnout and one walk that taught me how fast my body could relax outdoors.',
    philosophy: 'Nature is not a backdrop for healing. It is a participant. I only hold the door.',
    modalities: [{ slug: 'nature-based-practice', basis: 'formal' }, { slug: 'meditation-mindfulness', basis: 'experience' }, { slug: 'expressive-arts', basis: 'study' }],
    interests: ['burnout recovery', 'seasons', 'slowing down'],
    approach_tags: ['slow', 'sensory', 'grounded', 'playful'],
    qualifications: [{ title: 'Example: Forest therapy guide certification', basis: 'formal' }],
    training: [{ title: 'Example: First aid and bushwalking leadership', basis: 'study' }],
    experience: [{ title: 'Example: Guiding small groups in the Blue Mountains', basis: 'experience' }],
    outcomes: ['A slower pace', 'A habit of noticing', 'A place to return to'],
    suits: ['People who are burnt out or screen-weary', 'Anyone who thinks better when moving slowly', 'People wanting a gentler setting for hard conversations'],
    session_steps: [
      { title: 'Meet at the start', text: 'A short briefing, tea and a look at the day.' },
      { title: 'Slow the pace', text: 'Simple invitations to notice sounds, textures and light.' },
      { title: 'Sit', text: 'A quiet sit in a favourite spot, with space to talk or not.' },
      { title: 'Share tea', text: 'We close with something warm and a few reflections.' },
    ],
    delivery_formats: ['in-person'],
    location: { label: 'Blue Mountains, NSW', region: 'blue-mountains', note: 'In person only.' },
    pricing: { currency: 'AUD', from: 65, sessions: [
      { title: 'Small-group guided walk', duration: '2 hrs', price: '$65', description: 'A gentle walk for up to six people.' },
      { title: 'One-to-one walk', duration: '2 hrs', price: '$140', description: 'A private walk shaped around what you need.' },
    ], note: 'Example prices.' },
    booking_url: null, enquiry_email: null, website: null, social_links: [],
    safety_information: 'Walks are on easy tracks and paced for you. Tell Wren about mobility, allergies or health conditions. This is a wellbeing practice, not a treatment.',
    verification_status: 'demo', publication_status: 'published', featured_status: false, created_at: created, updated_at: created,
  },
  {
    id: 'alch-priya',
    name: 'Priya Nair',
    slug: 'priya-nair',
    initials: 'PN',
    palette: ['#2E75B6', '#5FA8A3'],
    motif: 'mountain',
    demo: true,
    title: 'Holistic counsellor',
    tagline: 'A steady place to be heard.',
    short_bio: 'Warm, structured counselling with mindfulness and body awareness, for life changes, feeling stuck, and understanding your emotions.',
    pull_quote: 'You do not have to have the words yet. We can find them together.',
    personal_story: [
      'My first career was in a hospital, where I watched how often people just needed someone to listen without hurrying.',
      'I retrained in counselling and then added mindfulness and body awareness, because I saw how much of what people carry lives below the words.',
      'I am registered, I work within clear limits, and I try to make every session feel like a deep breath.',
    ],
    what_brought_me: 'Years of seeing how much it matters to be truly listened to.',
    philosophy: 'Change comes from feeling understood, not from being pushed. My job is to make that safe.',
    modalities: [{ slug: 'holistic-counselling', basis: 'formal' }, { slug: 'meditation-mindfulness', basis: 'formal' }, { slug: 'somatic-practices', basis: 'study' }],
    interests: ['life transitions', 'self-understanding', 'emotional awareness'],
    approach_tags: ['warm', 'structured', 'steady', 'practical'],
    qualifications: [{ title: 'Example: Master of Counselling', basis: 'formal' }, { title: 'Example: Mindfulness-based programme teacher certificate', basis: 'formal' }],
    training: [{ title: 'Example: Introduction to somatic approaches', basis: 'study' }],
    experience: [{ title: 'Example: Eight years of private counselling practice', basis: 'experience' }],
    outcomes: ['Clearer understanding of your emotions', 'Practical coping tools', 'A steady place to think'],
    suits: ['People going through change or feeling stuck', 'Anyone who wants to feel heard before trying techniques', 'People who like a clear structure'],
    session_steps: [
      { title: 'Begin', text: 'We agree what you would like from our time together.' },
      { title: 'Talk', text: 'A confidential conversation at your pace.' },
      { title: 'Practise', text: 'If it helps, a short mindfulness or body practice.' },
      { title: 'Plan', text: 'A small step or reflection to take with you.' },
    ],
    delivery_formats: ['online'],
    location: { label: 'Online, based in Melbourne', region: 'melbourne', note: 'Online sessions anywhere in Australia.' },
    pricing: { currency: 'AUD', from: 130, sessions: [
      { title: 'Introductory conversation', duration: '30 min', price: '$130', description: 'A relaxed first chat to see if we are a good fit.' },
      { title: 'Counselling session', duration: '50 min', price: '$190', description: 'One-to-one counselling with optional mindfulness practice.' },
    ], note: 'Example prices.' },
    booking_url: null, enquiry_email: null, website: null, social_links: [],
    safety_information: 'Counselling is not suited to acute crisis. If you or someone else is at risk, please contact emergency or crisis services first.',
    verification_status: 'demo', publication_status: 'published', featured_status: false, created_at: created, updated_at: created,
  },
];

export const getAlchemistBySlug = (slug) => alchemists.find((a) => a.slug === slug) ?? null;
export const publishedAlchemists = () => alchemists.filter((a) => a.publication_status === 'published');
