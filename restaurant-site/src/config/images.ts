// All images served from /public/images/ → accessible at /images/...
// Photos 1–8: bar/cocktails | Photos 9–23: food/seafood

export const ATMOSPHERE = Array.from({ length: 7 }, (_, i) =>
  `/images/atm/${i + 1}.jpg`
)

export const FOOD = Array.from({ length: 23 }, (_, i) =>
  `/images/food/${i + 1}.jpg`
)

export const IMG = {
  // Hero background
  hero:    '/images/hero/sea.jpg',
  heroBg:  '/images/hero/sea.jpg',

  // Atmosphere polaroids
  atmosphere: ATMOSPHERE,

  // ── Seafood & starters (Menu) ─────────────────────────────
  octopus:   FOOD[8],   // 9  — octopus
  oysters:   FOOD[10],  // 11 — oysters plate
  tuna:      FOOD[19],  // 20 — tartare (close enough)
  shrimp:    FOOD[12],  // 13 — shrimp
  mussels:   FOOD[21],  // 22 — clams/mussels prep
  carpaccio: FOOD[22],  // 23 — seafood salad

  // ── Pasta & risotto (Menu) ────────────────────────────────
  linguine:  FOOD[15],  // 16 — seafood pasta
  nero:      FOOD[11],  // 12 — oysters (dark, seafood)
  risotto:   FOOD[13],  // 14 — shrimp plate
  bottarga:  FOOD[14],  // 15 — elegant dish

  // ── Mains (Menu) ─────────────────────────────────────────
  seabass:   FOOD[16],  // 17 — elegant main
  dorade:    FOOD[17],  // 18 — salad/side
  lobster:   FOOD[9],   // 10 — lobster
  lamb:      FOOD[14],  // 15 — elegant dish

  // ── Desserts (Menu) ──────────────────────────────────────
  lemonTart:  FOOD[18], // 19 — burrata (elegant plate)
  pannaCotta: FOOD[22], // 23 — seafood salad (white plate)
  tiramisu:   FOOD[20], // 21 — tiramisu
  sorbet:     FOOD[17], // 18 — greek salad

  // ── Cocktails (Bar) ───────────────────────────────────────
  cocktailSunset:   FOOD[0],  // 1 — orange cocktail
  cocktailMule:     FOOD[6],  // 7 — aperol from above
  cocktailNegroni:  FOOD[2],  // 3 — aperol spritz
  cocktailMargarita: FOOD[1], // 2 — margarita
  cocktailSangria:  FOOD[3],  // 4 — aperol spritz 2
  cocktailSpritz:   FOOD[2],  // 3 — aperol spritz
  cocktailBlue:     FOOD[7],  // 8 — gin tonic
  cocktailSour:     FOOD[0],  // 1 — orange cocktail

  // ── Wine & Spirits (Bar) ─────────────────────────────────
  wineRose:  FOOD[4],   // 5 — wine girl
  tequila:   FOOD[5],   // 6 — table at sea
  barBg:     FOOD[5],   // 6 — table at sea (dark bg)

  // ── Gallery ───────────────────────────────────────────────
  gallery: [
    ...ATMOSPHERE,
    FOOD[0], FOOD[1], FOOD[5], FOOD[8], FOOD[9],
    FOOD[15], FOOD[18], FOOD[19], FOOD[20],
  ],

  // About page photos
  interior: FOOD[5],   // 6 — table at sea (interior/terrace feel)
  terrace:  FOOD[4],   // 5 — wine girl on terrace

  // Booking / page banners
  bookingBg: '/images/hero/sea.jpg',
}
