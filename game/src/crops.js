// Petalbrook Garden — crop catalogue.
// One job: describe every plantable crop — its name, look, schedule, season
// affinity and payoff — so the rest of the game never hard-codes a crop.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

/**
 * A crop's whole identity: how many days it needs when watered, which season
 * hurries it, what a seed costs and what a ripe harvest sells for, and the
 * palette its five drawn stages use. Growth is a 0..1 progress; the drawn
 * stage is floor(progress * 4), so every crop shows seed, sprout, growing,
 * budding and mature.
 */
export const CROPS = [
  {
    id: 'sunpetal',
    name: 'Sunpetal',
    plural: 'Sunpetals',
    daysToGrow: 2,
    favouredSeason: 'Spring',
    seedCost: 3,
    harvestValue: 8,
    leaf: '#3f9e4d',
    stem: '#2e7d32',
    bloom: '#ffd23f',
    fruit: '#ff9f1c',
    blurb: 'Quick and sunny; the first flower of Spring.',
  },
  {
    id: 'embercarrot',
    name: 'Ember Carrot',
    plural: 'Ember Carrots',
    daysToGrow: 3,
    favouredSeason: 'Summer',
    seedCost: 4,
    harvestValue: 12,
    leaf: '#43a047',
    stem: '#2e7d32',
    bloom: '#ff7043',
    fruit: '#e65100',
    blurb: 'Slow roots, sweet payoff; loves the long Summer sun.',
  },
  {
    id: 'moonberry',
    name: 'Moonberry',
    plural: 'Moonberries',
    daysToGrow: 3,
    favouredSeason: 'Autumn',
    seedCost: 6,
    harvestValue: 18,
    leaf: '#5e35b1',
    stem: '#4527a0',
    bloom: '#b388ff',
    fruit: '#7c4dff',
    blurb: 'Violet berries that ripen as the nights lengthen.',
  },
  {
    id: 'starmelon',
    name: 'Star Melon',
    plural: 'Star Melons',
    daysToGrow: 5,
    favouredSeason: 'Summer',
    seedCost: 10,
    harvestValue: 30,
    leaf: '#2e7d32',
    stem: '#1b5e20',
    bloom: '#aeea00',
    fruit: '#76ff03',
    blurb: 'The long bet: five days of water for the biggest basket.',
  },
  {
    id: 'frostturnip',
    name: 'Frost Turnip',
    plural: 'Frost Turnips',
    daysToGrow: 2,
    favouredSeason: 'Winter',
    seedCost: 3,
    harvestValue: 9,
    leaf: '#80cbc4',
    stem: '#4db6ac',
    bloom: '#e0f2f1',
    fruit: '#ffffff',
    blurb: 'Pale and hardy; the only crop that hurries in the cold.',
  },
];

/** Look a crop up by id; unknown ids fall back to the first crop. */
export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? CROPS[0];
}

/**
 * Growth gained in one watered day. A crop in its favoured season grows half
 * again as fast; in any other season it grows at its plain rate, so the choice
 * is always what to plant now versus what the season rewards.
 */
export function dailyGrowth(crop, season) {
  const base = 1 / crop.daysToGrow;
  return season === crop.favouredSeason ? base * 1.5 : base;
}

/** Drawn stage 0..4 from 0..1 growth progress. */
export function growthStage(progress) {
  if (progress >= 1) return 4;
  if (progress <= 0) return 0;
  return Math.min(3, Math.floor(progress * 4));
}
