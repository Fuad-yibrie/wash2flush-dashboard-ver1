import { useState } from 'react';
import Card from './Card.jsx';
import Button from './Button.jsx';
import StatusBadge from './StatusBadge.jsx';
import {
  getSimulationScenario,
  setSimulationScenario,
} from '../../services/simulationService.js';

const SCENARIOS = [
  { id: 'normal', label: 'Normal Readings' },
  { id: 'source_full', label: 'Source FULL' },
  { id: 'source_low', label: 'Source LOW' },
  { id: 'emergency_stop', label: 'Emergency Stop' },
  { id: 'offline', label: 'ESP32 Offline' },
  { id: 'rejected_start', label: 'Rejected Start' },
  { id: 'successful_completion', label: 'Successful Completion' },
  { id: 'invalid_sensor', label: 'Invalid Sensor Combination' },
  { id: 'mid_run_interruption', label: 'Interruption Mid-Run' },
];

export default function SimulationPanel({ onScenarioApplied }) {
  const [activeScenario, setActiveScenario] = useState(getSimulationScenario);

  const handleSelect = (id) => {
    setSimulationScenario(id);
    setActiveScenario(id);
    if (onScenarioApplied) {
      onScenarioApplied(id);
    }
  };

  return (
    <div style={{ marginTop: '24px' }}>
      <Card
        title="Developer Simulation Panel"
        subtitle="Only included when VITE_USE_SIMULATION=true"
        headerRight={<StatusBadge tone="sim">SIMULATION DATA</StatusBadge>}
      >
        <div className="w2f-row-actions">
          {SCENARIOS.map((sc) => (
            <Button
              key={sc.id}
              variant={activeScenario === sc.id ? 'primary' : 'ghost'}
              onClick={() => handleSelect(sc.id)}
            >
              {sc.label}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}
