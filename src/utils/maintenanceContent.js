export const MAINTENANCE_SECTIONS = [
  {
    id: 'filter-cleaning',
    title: 'Filter Cleaning',
    subtitle: 'Routine physical inspection and cleaning of pretreatment and main filters',
    items: [
      'Ensure the system is IDLE and the physical emergency stop or power switch is safe before opening any filter housing.',
      'Remove coarse debris, hair, lint, and sediment from the pretreatment screen and wash with clean water.',
      'Inspect filter media for tearing, clogging, or bypassing before reinstalling.',
      'Recommended cleaning interval: [To be confirmed with hardware team].',
      'Replacement filter specification / mesh size: [To be confirmed with hardware team].',
    ],
  },
  {
    id: 'pretreatment-inspection',
    title: 'Source Pretreatment Inspection',
    subtitle: 'Owner checks required before selecting a greywater source',
    items: [
      'Bathroom source: check for soap scum buildup, hair trap blockage, and unusual odor.',
      'Laundry source: check lint trap and verify no bleach/harsh chemical slug was recently discharged.',
      'Vehicle washing source: check for oil/grease sheen, heavy grit, or detergent foam; do not treat heavily oil-contaminated water.',
      'Confirm the source container lid and overflow path are unobstructed.',
    ],
  },
  {
    id: 'pipe-valve-checklist',
    title: 'Pipe & Valve Checklist',
    subtitle: 'Manual valves are not electronically verified',
    items: [
      'Inspect visible hoses, joints, and clamps for drips or loose fittings.',
      'Confirm the manual source valve for the chosen tank is open and other source valves are closed as required by your piping layout.',
      'Confirm the intended manual destination valve is open before requesting Start.',
      'Note: The dashboard records your confirmation only; it cannot detect manual valve positions.',
    ],
  },
  {
    id: 'maintenance-guidance',
    title: 'Maintenance Guidance',
    subtitle: 'Periodic care for float switches and prototype hardware',
    items: [
      'Periodically inspect float switches for stuck floats, biofilm, or tangled debris.',
      'If a source shows SENSOR_FAULT (both high and low switches active), inspect wiring and float movement.',
      'Float switch wiring logic (normally open vs normally closed): [To be confirmed with hardware team].',
      'Pump maintenance and priming procedure: [To be confirmed with hardware team].',
    ],
  },
  {
    id: 'operating-instructions',
    title: 'Operating Instructions',
    subtitle: 'Safe step-by-step workflow',
    items: [
      '1. Connect your phone or laptop to the Wash2Flush local Wi-Fi network.',
      '2. Check Dashboard and Source Monitoring to verify ESP32 connection and tank level states.',
      '3. Open System Operation, choose a valid source (not LOW or SENSOR_FAULT), and choose a destination.',
      '4. Physically inspect the source, pretreatment screen, pipes, and manual valves, then tick all 6 owner confirmations.',
      '5. Click Request Start and wait for the ESP32 to report STARTING and RUNNING.',
      '6. Use Request Stop at any time to halt via software, or press the physical Emergency Stop button for immediate hardware cutoff.',
    ],
  },
  {
    id: 'technical-limitations',
    title: 'Technical Information & Limitations',
    subtitle: 'Known prototype boundaries and unconfirmed specifications',
    items: [
      'Water quality disclaimer: Treated water is for non-potable reuse (e.g., toilet flushing) only. This dashboard does NOT certify water quality.',
      'Safety architecture: The ESP32 enforces hardware safety limits independently of this web interface.',
      'Unmonitored aspects: Destination tank levels, flow rate, water turbidity/quality, and manual valve positions are not electronically measured.',
      'Controller model & pinout: [To be confirmed with hardware team].',
      'Pump power rating & max continuous runtime: [To be confirmed with hardware team].',
      'Wi-Fi AP SSID / IP configuration details: [To be confirmed with hardware team].',
    ],
  },
];
