// Saudi Aramco Contract Price (CP) for propane - monthly, USD/MT
// Source: Public DOE Philippines LPG Monitor and industry reports
// This is the Asian benchmark price that RIPET and Ferndale exports compete against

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

// Conversion: propane 1 MT = 507.4 gallons
// So CP in $/MT / 507.4 = $/gallon equivalent
export const MT_TO_GAL = 507.4;

// Estimated shipping cost RIPET -> Japan: ~$40-55/MT depending on VLGC rates
export const RIPET_FREIGHT_MT = 47;

// Estimated shipping cost Ferndale -> Japan: ~$35-50/MT
export const FERNDALE_FREIGHT_MT = 42;
