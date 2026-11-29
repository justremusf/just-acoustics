import type { MatrixPage } from './types'

// Home studios and practice rooms are stored in Sanity under category 'studios-homes'.
// Numbers are taken word for word from the project metrics in proof.json.
export const PAGES: MatrixPage[] = [
  {
    slug: 'acoustic-panels-for-music-studios',
    solution: 'wall-panels',
    space: 'studios',
    status: 'live',
    metaTitle: 'Acoustic Panels for Music Studios in Singapore',
    metaDescription: 'Acoustic panels for home music studios, drum rooms, practice rooms and bedroom studios. Thick bass panels fitted for you. Free quote, reply in 1 hour.',
    primaryKeyword: 'acoustic panels music studio',
    config: {
      eyebrow: 'Acoustic panels for music studios',
      title: 'Acoustic panels for your music studio, drum room or practice room.',
      summary: 'We fit thick bass panels and fabric panels in home studios, drum rooms and practice rooms, so you hear the music and not the room. Made to your wall sizes and fixed for you.',
      projectCategory: 'studios-homes',
      projectSlugs: ['jam-studio-the-audio-tonic', 'hdb-drum-room', 'home-music-studio', 'condo-office-studio', 'drum-practice-room'],
      spaceLabel: 'studio',
      whatsappText: 'Hi Just Acoustics, I would like a free quote for acoustic panels in my music studio / drum room / practice room.',
      heroImage: '/assets/process/installation.webp',
      heroAlt: 'Just Acoustics team installing fabric wall panels on site',
      soundproofing: {
        fixes: 'the boom, flutter echo and harshness inside your studio, so you can trust what you hear.',
        doesNot: 'drums or amps bothering the neighbours. Keeping sound in needs a room built for it, with heavy walls and sealed doors.',
      },
      problemTitle: 'What a bare room does to your music.',
      problems: [
        'Drums and bass sound boomy, and the low notes seem to come from everywhere.',
        'Clapping or snare hits ring back off two parallel walls.',
        'Your mix sounds fine at home and wrong in the car, because the room is colouring it.',
        'Practice sounds harsh and tiring, so sessions get shorter.',
      ],
      approachTitle: 'Planned for how you play, not from a template.',
      approach: [
        { title: 'Tell us how you use the room', copy: 'Are you mixing, recording vocals or playing drums? Send photos, a wall size and where the desk, speakers or kit sit. We plan around that.' },
        { title: 'Thick panels for bass, fabric for the rest', copy: 'We choose thick 100 mm panels where boom builds up, and standard fabric panels for mid and high echo. We place them clear of doors and speakers, at seated ear height beside the desk where that suits.' },
        { title: 'We fix them, with no drilling when we can', copy: 'Our HDB drum room took about an hour and a condo studio about two hours, with anchors and adhesive instead of drill holes. We keep the area by the door swing clear.' },
      ],
      pricing: 'Supplied and installed, a small home studio usually costs S$1,000–S$2,000 and a medium one S$2,000–S$3,500. Larger rooms start from S$3,500, and very large ones from S$6,000 after a site visit.',
      proof: ['Thick 100 mm bass panels', 'Placed at your seated ear height', 'Colours matched to your room', 'No drilling in most installs'],
      faq: [
        { q: 'How many acoustic panels does a home music studio need?', a: 'In our recent jobs, a bedroom studio took 9 panels, an HDB drum room 8, and a full band room 22 thick bass panels. We count yours from photos and a rough size.' },
        { q: 'Should I use foam or fabric panels in my studio?', a: 'We use fabric-wrapped panels. They are fully wrapped and sealed so no fibres come out. Thin foam from online mostly takes out high echo and leaves the boomy bass.' },
        { q: 'Where should acoustic panels go in a drum room?', a: 'We spread them evenly at one height all around the room, so it is balanced and not dead in one corner and live in another. Doors take up some wall, and we plan around them.' },
        { q: 'Do I need bass traps in a small studio?', a: 'If low notes sound boomy, yes. Thin panels mostly soak up middle and high sound, so we use thick 100 mm panels for the bass.' },
        { q: 'Will acoustic panels stop my drums from disturbing the neighbours?', a: 'No. Panels make the room sound better for you, but the noise still passes through the walls. Keeping drums in needs a specially built room.' },
      ],
    },
    intro: [
      'A music room usually has two problems at once. One is flutter echo, where a clap or snare hit bounces between two parallel walls. The other is boom, where drums and bass pile up in the room and the low notes get loose. Thin panels deal with the first and barely touch the second, so we use both thin and thick.',
      'In a private band and jam room with drums, amps and a PA, we fitted 22 thick panels at 1200 x 600 x 100 mm in one colour. They are twice the thickness of our standard 50 mm panels. We mounted them upright at one height, 6 on the front wall, 6 on the rear and 5 on each side wall, because each long wall gave up one spot to a door.',
      'In smaller rooms the count is lower. An HDB bedroom drum room took 8 panels, and a bedroom studio took 9, fitted at seated ear height beside the desk, the mic spot and a niche above the sofa. Send photos, a rough room size and what you play, and we will tell you how many panels it needs.',
    ],
    facts: [
      { label: 'Thick bass panels in a private band and jam room', value: '22 bass traps', sourceProjectSlug: 'jam-studio-the-audio-tonic' },
      { label: 'Size of those panels', value: '1200 x 600 x 100 mm', sourceProjectSlug: 'jam-studio-the-audio-tonic' },
      { label: 'Panels in an HDB bedroom drum room', value: '8', sourceProjectSlug: 'hdb-drum-room' },
      { label: 'Install time in that drum room', value: 'About 1 hour', sourceProjectSlug: 'hdb-drum-room' },
      { label: 'Panels in an HDB bedroom music studio', value: '9', sourceProjectSlug: 'home-music-studio' },
      { label: 'Panels in a condo home office studio', value: '9', sourceProjectSlug: 'condo-office-studio' },
    ],
    relatedPosts: [
      { href: '/blog/drum-room-acoustic-treatment-singapore', label: 'Drum room acoustic treatment in Singapore' },
      { href: '/blog/home-studio-acoustic-treatment-singapore', label: 'Home studio acoustic treatment in Singapore' },
      { href: '/blog/acoustic-panels-streaming-gaming-room', label: 'Acoustic panels for a streaming or gaming room' },
      { href: '/blog/podcast-room-acoustic-treatment-singapore', label: 'Acoustic treatment for podcast rooms in Singapore' },
      { href: '/blog/acoustic-treatment-vs-soundproofing-singapore', label: 'Acoustic treatment vs soundproofing: which do you need?' },
    ],
  },
]
