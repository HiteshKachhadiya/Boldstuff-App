// Every Learn card, word for word from the final mockup (generated from it, not retyped). Each fact
// traces to docs/research/water-intake-research-report.html: never add or change a card without
// checking it there. mf = myth or fact, sci = science, tip = everyday tip, ayu = Ayurveda.

export type LearnType = 'mf' | 'sci' | 'tip' | 'ayu';

export type LearnCard = {
  id: string;
  type: LearnType;
  title: string;
  body: string;
  source: string;
  /** how sure the report is: ok = confirmed, part = partly, tip = everyday advice */
  confidence: 'ok' | 'part' | 'tip';
  /** myth or fact only: is the statement true? */
  fact?: boolean;
  /** Ayurveda only: the Sanskrit verse */
  verse?: string;
  /** science and Ayurveda: a big number, its label and a one-line takeaway */
  short?: { big: string; label: string; line: string };
  /** tips: an emoji; Ayurveda: emoji, what the texts say, what science says */
  emoji?: string;
  then?: string;
  now?: string;
};

export const LEARN: LearnCard[] = [
  {
    id: 'mf0',
    type: 'mf',
    title: 'Everyone needs 8 glasses of water a day.',
    body: 'No study backs "8 glasses". Needs vary with body size, activity and weather, and food gives about 20% of your water.',
    source: 'Valtin 2002 · US National Academies',
    confidence: 'ok',
    fact: false,
  },
  {
    id: 'mf1',
    type: 'mf',
    title: 'Tea and coffee count towards your water.',
    body: 'In moderation they hydrate about as well as water. Keep caffeine under about 400 mg a day.',
    source: 'Killer 2014 · Maughan 2016',
    confidence: 'ok',
    fact: true,
  },
  {
    id: 'mf2',
    type: 'mf',
    title: "If you feel thirsty, it's already too late.",
    body: 'For healthy adults, thirst is a reliable signal. In heat, during exercise and as you get older, drink by routine too.',
    source: 'Valtin 2002 · ESPEN · CDC',
    confidence: 'ok',
    fact: false,
  },
  {
    id: 'mf3',
    type: 'mf',
    title: "Pale yellow urine means you're well hydrated.",
    body: 'Pale straw is a good sign and dark means drink more. Vitamins and food can change the colour too.',
    source: 'Armstrong urine colour chart',
    confidence: 'part',
    fact: true,
  },
  {
    id: 'mf4',
    type: 'mf',
    title: 'More water is always better.',
    body: 'Your kidneys clear only about 0.8 to 1 litre an hour. Too much too fast can dilute the salt in your blood.',
    source: 'Kidney urine-output study',
    confidence: 'ok',
    fact: false,
  },
  {
    id: 'mf5',
    type: 'mf',
    title: 'Drinking water with meals harms digestion.',
    body: 'There is no good scientific evidence for this. Water with meals is fine.',
    source: 'Research report, section 5',
    confidence: 'ok',
    fact: false,
  },
  {
    id: 'mf6',
    type: 'mf',
    title: 'Fruit, dal and soups add to your water intake.',
    body: 'Food gives about 20% of your daily water. In one study, milk kept more water in the body than plain water.',
    source: 'US National Academies · Maughan 2016',
    confidence: 'ok',
    fact: true,
  },
  {
    id: 'mf7',
    type: 'mf',
    title: 'Cold water is bad for you.',
    body: "There's no good evidence that cold water harms digestion. Cool water is absorbed fine and helps in hot weather.",
    source: 'Research report, section 7',
    confidence: 'ok',
    fact: false,
  },
  {
    id: 'mf8',
    type: 'mf',
    title: 'You need less water in winter or in AC.',
    body: 'Cold can cut your thirst by up to 40%, and dry air raises the water you lose through skin and breath.',
    source: 'Kenefick 2004 · 2006 humidity study',
    confidence: 'part',
    fact: false,
  },
  {
    id: 'mf9',
    type: 'mf',
    title: 'Extra water flushes out more toxins.',
    body: 'Your kidneys remove waste from your blood. Drinking more than you need isn\'t proven to "detox" you.',
    source: 'NIDDK (US National Institutes of Health)',
    confidence: 'ok',
    fact: false,
  },
  {
    id: 'mf10',
    type: 'mf',
    title: 'For a workout under an hour, plain water is enough.',
    body: 'For most workouts under an hour, water is enough. Long, hot or very sweaty sessions may need electrolytes.',
    source: 'ACSM / AAP guidance',
    confidence: 'part',
    fact: true,
  },
  {
    id: 'mf11',
    type: 'mf',
    title: 'Older adults feel thirst less.',
    body: 'Thirst weakens with age, so drinking by routine works better than waiting to feel thirsty.',
    source: 'ESPEN · CDC',
    confidence: 'ok',
    fact: true,
  },
  {
    id: 's1',
    type: 'sci',
    title: 'How much water do you need?',
    body: 'For a healthy Indian adult, about 2 litres a day from drinks (ICMR-NIN 2024). Food gives about 20% more. US figures for total water, food included, are about 3.7 L for men and 2.7 L for women. Needs go up in heat, with exercise and when you are ill.',
    source: 'ICMR-NIN 2024 · US National Academies',
    confidence: 'ok',
    short: { big: '≈ 2 L', label: 'a day from drinks', line: 'For a healthy Indian adult. Food adds about 20% more.' },
  },
  {
    id: 's2',
    type: 'sci',
    title: "Your kidneys' limit",
    body: 'Healthy kidneys can clear only about 0.8 to 1 litre of water an hour at rest. Drinking faster than that dilutes the salt in your blood. That is why small sips through the day work better than big gulps.',
    source: 'Kidney urine-output study',
    confidence: 'ok',
    short: {
      big: '0.8–1 L',
      label: 'an hour, at most',
      line: "That is all healthy kidneys can clear. So sip through the day, don't gulp.",
    },
  },
  {
    id: 's3',
    type: 'sci',
    title: 'Where your water comes from',
    body: 'About 70% of your water comes from drinks, about 20% from food and about 10% is made by your body while digesting. Watermelon and spinach are almost all water, and milk is about 90% water.',
    source: 'Better Health · Mayo Clinic',
    confidence: 'part',
    short: {
      big: '70 · 20 · 10',
      label: 'drinks · food · body',
      line: 'Most of your water comes from drinks, a fifth from food, a little is made by your body.',
    },
  },
  {
    id: 's4',
    type: 'sci',
    title: "Signs you're drinking enough",
    body: 'You rarely feel thirsty and your urine is colourless or light yellow. Signs you need more: strong thirst, tiredness, headache, dark urine and peeing less often.',
    source: 'Mayo Clinic · Better Health · Healthline',
    confidence: 'ok',
    short: {
      big: 'Light yellow',
      label: "means you're on track",
      line: "Rarely thirsty and light-yellow urine? You're drinking enough. Dark means drink more.",
    },
  },
  {
    id: 's5',
    type: 'sci',
    title: 'Too much, too fast',
    body: 'Drinking far too much water is rare in healthy adults and takes many litres in a short time. It can cause headache, nausea and confusion. Endurance athletes and small children who drink a lot quickly are most at risk.',
    source: 'Mayo Clinic · Better Health · Healthline',
    confidence: 'ok',
    short: {
      big: 'Rare',
      label: 'but real',
      line: 'It takes many litres in a short time. Small, steady sips keep you safe.',
    },
  },
  {
    id: 's6',
    type: 'sci',
    title: 'Water before meals',
    body: 'In one trial, adults aged 55 to 75 on a diet who drank about 500 ml of water 30 minutes before meals lost about 2 kg more over 12 weeks. It is one trial in older adults only.',
    source: 'Dennis and Davy 2010 (Obesity)',
    confidence: 'ok',
    short: {
      big: '500 ml',
      label: '30 min before meals',
      line: 'In one trial, older adults who did this lost about 2 kg more in 12 weeks.',
    },
  },
  {
    id: 's7',
    type: 'sci',
    title: 'Hot days and sick days',
    body: 'You need more water in heat and when you are unwell. On hot days, do not wait to feel thirsty. For diarrhoea, use ORS (oral rehydration solution).',
    source: 'ICMR · CDC · ACSM',
    confidence: 'ok',
    short: {
      big: "Don't wait",
      label: 'for thirst in heat',
      line: 'You need more on hot days and when ill. For diarrhoea, use ORS.',
    },
  },
  {
    id: 's8',
    type: 'sci',
    title: 'Milk hydrates well',
    body: 'In a study of 13 drinks, milk and ORS kept more fluid in the body than plain water over 2 hours. Tea and coffee were about the same as water.',
    source: 'Maughan et al. 2016 (American Journal of Clinical Nutrition)',
    confidence: 'ok',
    short: {
      big: 'Milk ≥ water',
      label: 'for staying hydrated',
      line: 'Milk kept more fluid in the body than water. Tea and coffee were about the same as water.',
    },
  },
  {
    id: 's9',
    type: 'sci',
    title: 'Water and exercise',
    body: 'Start well hydrated, drink before, during and after exercise, and try not to lose more than 2% of your body weight in sweat. For most workouts under an hour, plain water is enough.',
    source: 'ACSM 2007 position statement',
    confidence: 'ok',
    short: {
      big: '< 1 hour?',
      label: 'plain water is enough',
      line: 'Drink before, during and after. Long, very sweaty sessions may need electrolytes.',
    },
  },
  {
    id: 't0',
    type: 'tip',
    title: 'Carry your bottle everywhere',
    body: 'Work, gym, travel. If it is in sight, you sip more.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '🎒',
  },
  {
    id: 't1',
    type: 'tip',
    title: 'A glass with each meal',
    body: 'And one between meals. Easy to remember, easy to keep.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '🍽️',
  },
  {
    id: 't2',
    type: 'tip',
    title: 'Before, during and after exercise',
    body: 'Sip before you start, during breaks and after you finish.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '🏃',
  },
  {
    id: 't3',
    type: 'tip',
    title: 'Drink when you feel thirsty',
    body: 'For healthy adults, thirst is a good guide. Do not ignore it.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '💧',
  },
  {
    id: 't4',
    type: 'tip',
    title: 'Add flavour naturally',
    body: 'Lemon or lime, mint, cucumber or berries. Fruit ice cubes work too.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '🍋',
  },
  {
    id: 't5',
    type: 'tip',
    title: 'Count tea, milk and food',
    body: 'Tea, milk, soups, dal and fruit all add to your water.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '🍵',
  },
  {
    id: 't6',
    type: 'tip',
    title: 'Order water when eating out',
    body: 'It saves money and calories.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '🍴',
  },
  {
    id: 't7',
    type: 'tip',
    title: 'Swap one sugary drink',
    body: 'Replace a cold drink with water, every day.',
    source: 'Mayo Clinic · Healthline · Better Health',
    confidence: 'tip',
    emoji: '🥤',
  },
  {
    id: 'a1',
    type: 'ayu',
    title: 'A little, often',
    body: 'A classical verse says: too much water stops food digesting and too little causes the same problem, so drink water again and again, a little at a time. Modern science agrees: your kidneys handle water best in small amounts through the day.',
    source: 'Classical verse (exact chapter not found) · kidney urine-output study',
    confidence: 'part',
    verse: 'muhur muhur vāri pibed abhūri',
    short: {
      big: 'A little, often',
      label: 'old wisdom, same science',
      line: 'An old verse says: drink again and again, a little at a time. Your kidneys agree.',
    },
    emoji: '💧',
    then: 'Drink again and again, a little at a time.',
    now: 'Kidneys handle small amounts best.',
  },
  {
    id: 'a2',
    type: 'ayu',
    title: 'Before, during or after a meal?',
    body: 'Ashtanga Hridaya says water before a meal makes you thin, during the meal keeps you balanced, and after the meal makes you heavy. Science partly agrees: in one trial, water before meals helped older adults lose weight.',
    source: 'Ashtanga Hridaya, Sutrasthana 5 · Dennis and Davy 2010',
    confidence: 'ok',
    short: {
      big: 'Before · During · After',
      label: 'thin · balanced · heavy',
      line: "Ashtanga Hridaya's rule for water and meals. One modern trial partly agrees.",
    },
    emoji: '🍽️',
    then: 'Before a meal: thin. During: balanced. After: heavy.',
    now: 'Water before meals helped weight loss in one trial.',
  },
];

export const LEARN_TYPES: Record<LearnType, { name: string; blurb: string }> = {
  mf: { name: 'Myth or Fact', blurb: 'Test what you know' },
  sci: { name: 'Science', blurb: 'How water works' },
  tip: { name: 'Tips', blurb: 'Easy daily habits' },
  ayu: { name: 'Ayurveda', blurb: 'Old wisdom, new science' },
};

const BY_ID = new Map(LEARN.map((c) => [c.id, c]));
export const learnCard = (id: string): LearnCard | undefined => BY_ID.get(id);
export const learnOfType = (type: LearnType): LearnCard[] => LEARN.filter((c) => c.type === type);

/**
 * Today's card (mockup lnToday): the kidneys card when you are well behind your plan (catching up in
 * big gulps is the risk), otherwise the first myth or fact you haven't read yet.
 */
export function todaysCard(read: Record<string, boolean>, behind: boolean): LearnCard {
  if (behind) return BY_ID.get('s2')!;
  return LEARN.find((c) => c.type === 'mf' && !read[c.id]) ?? LEARN.find((c) => !read[c.id]) ?? LEARN[0]!;
}
