import type { FaqItem } from '@/components/sections/FAQ'

/**
 * Home page FAQ, in the order and words prospects use on WhatsApp (themes counted from about 1,190
 * customer questions, Jul–Oct 2026). Facts match what the team states in chat and lib/priceGuide.ts.
 * The first answer clears up the most common mix-up: people expecting soundproofing.
 */
export const HOME_FAQS: FaqItem[] = [
  {
    q: 'What do acoustic panels actually fix?',
    a: "Echo inside the room. Voices stop bouncing around, so meetings, calls, sermons, classes and recordings sound clear. They don't block noise coming through walls or ceilings, like neighbours, footsteps or traffic. That's soundproofing, which we don't do, and we'll tell you honestly if that's what your room needs.",
  },
  {
    q: 'How much does it cost?',
    a: 'A standard wall panel (120 × 60 cm, 5 cm thick) is from S$185, supplied and installed, in any colour. Most rooms come to S$1,000–3,000: a bedroom or home studio usually S$1,000–2,000, a meeting room S$2,500–4,000, a restaurant S$2,000–6,000. Churches and halls start from about S$1,500. The price estimator above gives a range for your room in two taps.',
  },
  {
    q: 'Why does it cost more than panels I see online?',
    a: "Online prices are usually for a panel on its own, posted to you. Ours include a layout designed for your room, professional installation and a 1-year warranty. The panels themselves are a dense 96 kg/m³ core that absorbs almost all the echo that hits it (NRC up to 1.0), not foam.",
  },
  {
    q: 'How does it work? Do I have to design it myself?',
    a: "No. Send us photos of the room, or we visit for free with colour samples and full-size panels so you can hear the difference. We design a 3D layout and walk you through it on video, then send the quote. When you're happy, it's a 50% deposit, and the rest after installation. We take PayNow or bank transfer.",
  },
  {
    q: 'How soon can you install, and how long does it take?',
    a: 'Most projects are installed about 4 weeks after you confirm, because the panels are made to your colour and size. The install itself takes a few hours for most homes, and one to two days for offices, halls and restaurants.',
  },
  {
    q: 'Will you drill into my walls?',
    a: 'Usually not for wall panels: we fix them with metal pins and strong adhesive. Ceiling panels need a few small drill holes. The wall just needs to be reasonably flat.',
  },
  {
    q: 'Can you install after hours or on weekends?',
    a: "Yes. Weekday evenings are routine for homes, and we can work outside opening hours for offices, restaurants, schools and churches. Weekend and late-night installs have a surcharge, which we tell you before you confirm.",
  },
  {
    q: 'What are the panels made of, and can I pick the colour?',
    a: 'A dense fibreglass core wrapped in fabric, about 5 cm thick. They are fire-rated, low in VOCs and have no smell. You choose from a wide range of fabric colours, and we bring real samples so you can see them in your room. Every panel has a 1-year warranty.',
  },
  {
    q: 'How much difference will it make?',
    a: 'Our layouts usually cut echo by about 60–70%. We measure echo time (RT60) before and after, so you can see the change as well as hear it. Most rooms need fewer panels than people expect, placed where the sound actually bounces.',
  },
  {
    q: 'Is Just Acoustics right for my space?',
    a: "If your room sounds echoey (voices bounce, calls sound hollow, recordings sound boxy), yes. We've done 100+ projects across studios, offices, churches, schools, homes and restaurants, from a single bedroom to large halls. If you need to block noise from outside instead, we'll say so and point you to a soundproofing specialist.",
  },
]
