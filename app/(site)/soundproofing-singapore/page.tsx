import type { Metadata } from 'next'
import PaidSearchLandingPage, { type PaidSearchPageConfig } from '@/components/ads/PaidSearchLandingPage'
import { getPaidSearchData } from '@/lib/paidSearchData'
import { pageMetadata, serializeJsonLd, serviceJsonLd } from '@/lib/seo'

export const revalidate = 86400

const PAGE_PATH = '/soundproofing-singapore'

export const metadata: Metadata = pageMetadata({
  title: 'Soundproofing Singapore: Doors, Windows & Panels',
  description: 'Soundproof doors, windows, door seals and acoustic panels in Singapore. Tell us where the noise comes from and we will say what fixes it. Free quote.',
  path: PAGE_PATH,
})

// Search Console, Nov 2026: "soundproof room singapore", "sound insulation singapore" and "acoustic sound insulation"
// (~270 impressions a month) all landed on the homepage or a blog article. This page says plainly which
// problems panels fix and which need a door, window or seal, so it can rank for the money version of the search.
const intro = {
  title: 'Find where the noise comes from, then fix that.',
  paragraphs: [
    'Soundproofing is about stopping sound travelling between rooms or from outside. Acoustic treatment is about the sound inside a room. They are different jobs, and the wrong fix wastes money. Acoustic panels will not stop a neighbour’s music, but they will stop your own room sounding hollow and loud.',
    'Most noise gets in or out through the weakest point. In a lot of Singapore homes and offices that is the door, with its gaps at the bottom and sides, or the window. Fixing those usually does more than adding material to a wall. We supply and install soundproof doors, soundproof windows and door seals, so we can tell you honestly which one your room needs.',
    'Send us photos of the door, window or wall and tell us when the noise happens. We will say what we think is going on, what we would do about it, and what it would cost.',
  ],
}

const related = {
  sameSolution: [
    { href: '/acoustic-panels-singapore', label: 'Acoustic panels in Singapore' },
    { href: '/pricing', label: 'Acoustic panel prices' },
    { href: '/acoustic-treatment/hdb-soundproofing', label: 'HDB soundproofing' },
  ],
  sameSpace: [
    { href: '/acoustic-treatment/office-soundproofing', label: 'Office soundproofing' },
    { href: '/studio-acoustic-treatment', label: 'Home and music studios' },
    { href: '/office-acoustic-treatment', label: 'Meeting rooms and offices' },
  ],
  posts: [
    { href: '/blog/acoustic-treatment-vs-soundproofing-singapore', label: 'Acoustic treatment vs soundproofing' },
    { href: '/blog/can-acoustic-panels-help-neighbour-noise', label: 'Can acoustic panels help with neighbour noise?' },
    { href: '/blog/acoustic-treatment-vs-noise-control', label: 'Acoustic treatment vs noise control' },
  ],
}

const config: PaidSearchPageConfig = {
  eyebrow: 'Soundproofing Singapore',
  title: 'Noise getting in or out? Fix the right thing first.',
  summary: 'Soundproof doors, windows and door seals to block sound between spaces, and acoustic panels and baffles to tame echo inside the room. We supply and install all of it.',
  projectCategory: 'studios-homes',
  projectSlugs: ['mixing-studio', 'hdb-drum-room', 'podcast-studio', 'amazon-office-meeting-room', 'home-theatre-2', 'mixing-recording-studio'],
  spaceLabel: 'room',
  whatsappText: 'Hi Just Acoustics, I would like to find out how to soundproof a room. The noise is coming from…',
  heroImage: '/assets/process/installation.webp',
  heroAlt: 'Just Acoustics team installing acoustic panels on site',
  soundproofing: {
    title: 'Soundproofing and acoustic panels do different jobs.',
    fixes: 'sound leaking through doors, windows and gaps (soundproof doors, windows and seals), and echo or loudness inside the room (acoustic panels and baffles).',
    doesNot: 'a thin layer on a wall to stop heavy noise through a shared wall or floor. That needs mass and structure, and we will tell you if that is what your room needs.',
  },
  problemTitle: 'Noise finds the weak point: the door, the window or the gap.',
  problems: [
    'Meeting room conversations can be heard in the corridor.',
    'A studio, drum room or home theatre leaks sound into the rest of the home.',
    'Traffic or construction noise comes through the window.',
    'Panels were added to a wall but the noise from next door is still there.',
  ],
  approachTitle: 'From “where is it coming from?” to a fix that fits.',
  approach: [
    { title: 'Tell us where the noise comes from', copy: 'Send photos of the door, window or wall and a short note on when it happens and how loud it is. A short video helps.' },
    { title: 'We match the fix to the problem', copy: 'Leaks around a door get a better door or seals. Outside noise through glass gets a soundproof window. Echo inside the room gets panels or baffles.' },
    { title: 'We supply and install', copy: 'Our team measures, supplies and fits it, and cleans up after. Panels are made to order, usually in 4 to 6 weeks.' },
  ],
  pricing: 'Acoustic panels are from S$185 each, supplied and installed. Soundproof doors, windows and seals depend on the size, the opening and what is already there, so we quote them from your photos and measurements.',
  proof: ['Doors, windows, seals and panels from one team', 'An honest answer on what will and will not work', 'Free quote from photos', 'Installed across Singapore'],
  faq: [
    { q: 'Can acoustic panels soundproof a room?', a: 'No. Acoustic panels absorb echo inside a room. They improve clarity and make a loud room calmer, but they do not stop sound passing through a wall, floor or door. For that you need soundproofing work.' },
    { q: 'Do you supply and install soundproof doors and windows?', a: 'Yes. We supply and install soundproof doors, soundproof windows and door seals, as well as acoustic panels and baffles.' },
    { q: 'Where does noise usually leak from?', a: 'Most often the door, especially the gaps at the bottom and sides, and then the window. Sealing and upgrading those often makes a bigger difference than treating the wall.' },
    { q: 'Will panels stop my neighbour’s noise?', a: 'Not by themselves. Noise through a shared wall travels through the structure. Panels can make your own room less echoey, and we will tell you honestly if the real fix is something else.' },
    { q: 'How much does soundproofing cost?', a: 'It depends on what is leaking. Acoustic panels are from S$185 each installed. Doors, windows and seals are quoted from photos and measurements, so send us pictures and we will come back with a price.' },
    { q: 'How do I find out what my room needs?', a: 'WhatsApp us photos of the door, window or wall and tell us where and when you hear the noise. We reply within an hour and will say what we think is going on before you spend anything.' },
  ],
}

export default async function Page() {
  const data = await getPaidSearchData()
  const jsonLd = serviceJsonLd({
    name: 'Soundproofing and acoustic treatment in Singapore',
    description: config.summary,
    path: PAGE_PATH,
    serviceType: 'Soundproofing',
  })
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <PaidSearchLandingPage config={config} {...data} polish intro={intro} related={related} />
    </>
  )
}
