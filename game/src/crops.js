// Crop catalogue and the season wheel for Sunnypatch Valley.
// Every crop pays off on its own schedule: fast cheap carrots, slow rich
// pumpkins, and sunflowers in between. A crop planted in its favourite
// season grows one extra stage per watered day and sells for +50%.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = 30;

export const CROPS = {
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    icon: '🥕',
    seedCost: 2,
    sellPrice: 10,
    growDays: 2,
    season: 'Spring',
    blurb: 'Fast & cheap — 2 days to harvest',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    icon: '🍅',
    seedCost: 4,
    sellPrice: 18,
    growDays: 3,
    season: 'Spring',
    blurb: 'Steady earner — 3 days to harvest',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    icon: '🌻',
    seedCost: 5,
    sellPrice: 24,
    growDays: 4,
    season: 'Summer',
    blurb: 'Tall & sunny — 4 days to harvest',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    icon: '🎃',
    seedCost: 8,
    sellPrice: 35,
    growDays: 5,
    season: 'Autumn',
    blurb: 'Slow but rich — 5 days to harvest',
  },
};

export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'pumpkin'];

/** True when the crop is in its favourite season right now. */
export function isInSeason(crop, seasonName) {
  return crop.season === seasonName;
}

/** Sell price with the in-season +50% bonus applied. */
export function sellPriceOf(crop, seasonName) {
  return isInSeason(crop, seasonName)
    ? Math.round(crop.sellPrice * 1.5)
    : crop.sellPrice;
}

/** Stages a watered crop advances in one night (2 when in season). */
export function growthPerNight(crop, seasonName) {
  return isInSeason(crop, seasonName) ? 2 : 1;
}
