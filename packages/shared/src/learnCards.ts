// Learn cards, word for word from the final mockup's Learn tab. Their facts come from
// docs/research/water-intake-research-report.html: never add a card without checking it there.
// Only the cards the app uses so far are here; the full Learn tab comes later.

export type LearnCard = {
  id: string;
  /** sci = science fact, tip = everyday tip */
  type: 'sci' | 'tip';
  title: string;
  body: string;
  source: string;
};

const TIP_SOURCE = 'Mayo Clinic · Healthline · Better Health';

export const LEARN_CARDS: Record<string, LearnCard> = {
  s2: {
    id: 's2',
    type: 'sci',
    title: "Your kidneys' limit",
    body: 'Healthy kidneys can clear only about 0.8 to 1 litre of water an hour at rest. Drinking faster than that dilutes the salt in your blood. That is why small sips through the day work better than big gulps.',
    source: 'Kidney urine-output study',
  },
  s4: {
    id: 's4',
    type: 'sci',
    title: "Signs you're drinking enough",
    body: 'You rarely feel thirsty and your urine is colourless or light yellow. Signs you need more: strong thirst, tiredness, headache, dark urine and peeing less often.',
    source: 'Mayo Clinic · Better Health · Healthline',
  },
  s7: {
    id: 's7',
    type: 'sci',
    title: 'Hot days and sick days',
    body: 'You need more water in heat and when you are unwell. On hot days, do not wait to feel thirsty. For diarrhoea, use ORS (oral rehydration solution).',
    source: 'ICMR · CDC · ACSM',
  },
  t0: {
    id: 't0',
    type: 'tip',
    title: 'Carry your bottle everywhere',
    body: 'Work, gym, travel. If it is in sight, you sip more.',
    source: TIP_SOURCE,
  },
  t1: {
    id: 't1',
    type: 'tip',
    title: 'A glass with each meal',
    body: 'And one between meals. Easy to remember, easy to keep.',
    source: TIP_SOURCE,
  },
};
