import type { MatrixPage } from './types'

export const PAGES: MatrixPage[] = [
  {
    slug: 'acoustic-panels-for-gyms-and-pilates-studios',
    solution: 'ceiling-panels',
    space: 'gyms',
    // Live 8 Dec 2026 (pending owner merge): fitness wins 67% of quotes at ~S$5.9k (insights, Nov 2026) and is
    // the top-priority space. Proof is one pilates studio with a written case study plus a dance school with
    // a photo. Replace the dance school with a second pilates or gym case study when one is written.
    status: 'live',
    metaTitle: 'Acoustic Panels for Gyms and Pilates Studios',
    metaDescription: 'Acoustic panels for gyms and pilates studios: ceiling clouds that keep mirrors clear and tame the echo in classes. Fitted after hours. Free quote.',
    primaryKeyword: 'acoustic panels for gyms',
    config: {
      eyebrow: 'Panels for gyms and pilates studios',
      title: 'Echo in your studio? Hang the panels above the class, keep the mirrors clear.',
      summary: 'Acoustic panels for gyms and pilates studios, hung from the ceiling so your mirrors and walls stay as they are. Fitted after your last class.',
      projectCategory: 'gym-leisure',
      projectSlugs: ['schola-pilates-studio', 'pei-school-of-dance'],
      spaceLabel: 'studio',
      whatsappText: 'Hi Just Acoustics, I would like a free quote for acoustic panels in our gym / pilates studio.',
      heroImage: '/assets/process/installation.webp',
      heroAlt: 'Just Acoustics team installing acoustic panels on site',
      soundproofing: {
        fixes: 'the echo inside your studio, so the instructor and the class music are clear.',
        doesNot: 'music or weights noise reaching the unit next door or the floor below. That needs building work.',
      },
      problemTitle: 'Mirrors, hard floors and bare ceilings make a studio echo.',
      problems: [
        'Class music and the instructor’s voice blur into each other.',
        'Mirrors cover the walls, so there is no wall left for panels.',
        'Instructors use a mic or shout to cut through the echo.',
        'Members say the room feels harsh after a full class.',
      ],
      approachTitle: 'Treat the ceiling and leave the mirrors alone.',
      approach: [
        { title: 'Send photos of the studio', copy: 'Photos or a short video of the ceiling and walls, and the number of machines or mats. Point out the beams, track lights and aircon units.' },
        { title: 'Panels between the beams', copy: 'We hung clouds in neat rows between the beams of one pilates studio, fitted around the track lights and two aircon units. We offered ceiling only, or ceiling plus walls.' },
        { title: 'Fitted after your last class', copy: 'Your equipment is photographed, moved aside, wrapped while we drill and put back where it stood.' },
      ],
      pricing: 'Studios and gyms are quoted after we see photos or visit, because the ceiling decides the job. Panels are from S$185 each, supplied and installed. Night work, Sunday work and custom sizes cost extra.',
      proof: ['Ceiling clouds that keep mirrors clear', 'Fitted after your last class', 'Equipment moved and put back', 'Colour chosen from our chart'],
      faq: [
        { q: 'Do gyms and pilates studios need ceiling panels or wall panels?', a: 'It depends on the room. If mirrors fill the walls, ceiling panels are the way in. If you have bare wall space, wall panels can work too. We can quote both.' },
        { q: 'Will the install stop our classes?', a: 'It should not. One pilates studio was fitted on a Saturday after the last class, with every machine photographed, moved and put back.' },
        { q: 'Can panels go around track lights and aircon?', a: 'Yes. We mark the lights, aircon and beams first and place the panels in the gaps.' },
        { q: 'Will panels make a loud class quiet?', a: 'No. They cut the echo so music and the instructor’s voice are clearer. The class will still be lively.' },
      ],
    },
    intro: [
      'A pilates or fitness studio has a lot of hard surfaces: floor, mirrors, glass and a bare ceiling. Class music and the instructor’s voice bounce between them, so everyone hears a blur. Mirrors take the wall space, which leaves the ceiling as the surface to treat.',
      'In one reformer pilates studio with about 12 reformers, we hung 22 ceiling panels as clouds in neat rows between the beams, fitted around the track lights and two aircon units. The studio chose ceiling only, so the mirrors and walls stayed clear. We installed on a Saturday after the last class, photographed where every reformer stood, wrapped them during drilling and put them back.',
      'Send photos of your ceiling, the room size and the number of machines or mats, and we will say how many panels it needs.',
    ],
    facts: [
      { label: 'Ceiling panels hung between the beams of a studio with about 12 reformers', value: '22', sourceProjectSlug: 'schola-pilates-studio' },
      { label: 'Install time, after the last Saturday class', value: 'One afternoon', sourceProjectSlug: 'schola-pilates-studio' },
    ],
    relatedPosts: [
      { href: '/blog/yoga-pilates-studio-acoustics', label: 'Yoga and Pilates Studio Acoustics: Calm Sound for Calm Classes' },
      { href: '/blog/gym-acoustic-treatment-singapore', label: 'Gym Acoustic Treatment in Singapore' },
      { href: '/blog/dance-studio-acoustic-panels-singapore', label: 'Dance Studio Acoustic Panels in Singapore' },
      { href: '/blog/commercial-gym-acoustic-panels-cost', label: 'How Much Do Acoustic Panels Cost for a Gym?' },
    ],
  },
]
