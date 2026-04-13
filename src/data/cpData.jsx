// Saudi Aramco Contract Price (CP) - monthly, USD/MT
// Source: Public DOE Philippines LPG Monitor and industry reports

export const ARAMCO_CP_PROPANE = [
  { date: '2024-01-01', value: 625 },
  { date: '2024-02-01', value: 790 },
  { date: '2024-03-01', value: 665 },
  { date: '2024-04-01', value: 596 },
  { date: '2024-05-01', value: 580 },
  { date: '2024-06-01', value: 570 },
  { date: '2024-07-01', value: 575 },
  { date: '2024-08-01', value: 520 },
  { date: '2024-09-01', value: 530 },
  { date: '2024-10-01', value: 495 },
  { date: '2024-11-01', value: 475 },
  { date: '2024-12-01', value: 495 },
  { date: '2025-01-01', value: 525 },
  { date: '2025-02-01', value: 790 },
  { date: '2025-03-01', value: 640 },
  { date: '2025-04-01', value: 596 },
  { date: '2025-05-01', value: 560 },
  { date: '2025-06-01', value: 555 },
  { date: '2025-07-01', value: 575 },
  { date: '2025-08-01', value: 520 },
  { date: '2025-09-01', value: 510 },
  { date: '2025-10-01', value: 495 },
  { date: '2025-11-01', value: 475 },
  { date: '2025-12-01', value: 495 },
  { date: '2026-01-01', value: 525 },
  { date: '2026-02-01', value: 540 },
  { date: '2026-03-01', value: 530 },
  { date: '2026-04-01', value: 520 },
];

// Butane CP typically trades at a small discount or premium to propane
// Based on public Aramco announcements - Jan 2026: $520/MT, Apr 2026: $510/MT
export const ARAMCO_CP_BUTANE = [
  { date: '2024-01-01', value: 615 },
  { date: '2024-02-01', value: 790 },
  { date: '2024-03-01', value: 650 },
  { date: '2024-04-01', value: 580 },
  { date: '2024-05-01', value: 565 },
  { date: '2024-06-01', value: 560 },
  { date: '2024-07-01', value: 545 },
  { date: '2024-08-01', value: 490 },
  { date: '2024-09-01', value: 510 },
  { date: '2024-10-01', value: 475 },
  { date: '2024-11-01', value: 455 },
  { date: '2024-12-01', value: 485 },
  { date: '2025-01-01', value: 520 },
  { date: '2025-02-01', value: 790 },
  { date: '2025-03-01', value: 625 },
  { date: '2025-04-01', value: 578 },
  { date: '2025-05-01', value: 545 },
  { date: '2025-06-01', value: 540 },
  { date: '2025-07-01', value: 545 },
  { date: '2025-08-01', value: 490 },
  { date: '2025-09-01', value: 495 },
  { date: '2025-10-01', value: 475 },
  { date: '2025-11-01', value: 455 },
  { date: '2025-12-01', value: 485 },
  { date: '2026-01-01', value: 520 },
  { date: '2026-02-01', value: 530 },
  { date: '2026-03-01', value: 520 },
  { date: '2026-04-01', value: 510 },
];

// AECO-Henry Hub historical basis differential (USD/MMBtu)
// AECO = Henry Hub - this differential
// Source: AER ST-98, industry reports
export const AECO_HH_BASIS = [
  { date: '2024-01-01', value: 1.10 },
  { date: '2024-02-01', value: 1.20 },
  { date: '2024-03-01', value: 1.30 },
  { date: '2024-04-01', value: 1.25 },
  { date: '2024-05-01', value: 1.15 },
  { date: '2024-06-01', value: 1.20 },
  { date: '2024-07-01', value: 1.10 },
  { date: '2024-08-01', value: 1.05 },
  { date: '2024-09-01', value: 1.15 },
  { date: '2024-10-01', value: 1.20 },
  { date: '2024-11-01', value: 1.25 },
  { date: '2024-12-01', value: 1.29 },
  { date: '2025-01-01', value: 1.80 },
  { date: '2025-02-01', value: 2.00 },
  { date: '2025-03-01', value: 1.90 },
  { date: '2025-04-01', value: 1.85 },
  { date: '2025-05-01', value: 1.75 },
  { date: '2025-06-01', value: 1.70 },
  { date: '2025-07-01', value: 1.65 },
  { date: '2025-08-01', value: 1.60 },
  { date: '2025-09-01', value: 1.55 },
  { date: '2025-10-01', value: 1.50 },
  { date: '2025-11-01', value: 1.45 },
  { date: '2025-12-01', value: 1.40 },
  { date: '2026-01-01', value: 1.35 },
  { date: '2026-02-01', value: 1.30 },
  { date: '2026-03-01', value: 1.25 },
  { date: '2026-04-01', value: 1.20 },
];

// Propane: 1 MT = 507.4 gallons
// Butane: 1 MT = 412.4 gallons
export const PROPANE_MT_TO_GAL = 507.4;
export const BUTANE_MT_TO_GAL = 412.4;
export const MT_TO_GAL = 507.4; // kept for backward compat

// Estimated freight RIPET -> Japan
export const RIPET_FREIGHT_MT = 47;
export const FERNDALE_FREIGHT_MT = 42;
