import PageHeader from '../components/common/PageHeader.jsx';
import SourceCard from '../components/sources/SourceCard.jsx';
import { SOURCES } from '../utils/constants.js';

export default function SourceMonitoring({
  isConnected,
  sensors,
  selectedSource,
  pretreatmentConfirmed,
  onSelectSource,
  isSimulation,
}) {
  return (
    <div>
      <PageHeader
        title="Source Monitoring"
        subtitle="Float switch readings, level states, and owner-confirmed pretreatment status"
      />
      <div className="w2f-grid w2f-grid--3">
        {SOURCES.map((source) => (
          <SourceCard
            key={source.id}
            source={source}
            reading={sensors[source.id]}
            isConnected={isConnected}
            isSelected={selectedSource === source.id}
            inspectionConfirmed={Boolean(pretreatmentConfirmed?.[source.id])}
            onSelect={onSelectSource}
            isSimulation={isSimulation}
          />
        ))}
      </div>
    </div>
  );
}
