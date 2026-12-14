import PageHeader from '../components/common/PageHeader.jsx';
import SystemSummaryCard from '../components/dashboard/SystemSummaryCard.jsx';
import ActiveSelectionCard from '../components/dashboard/ActiveSelectionCard.jsx';
import SourceWarningsCard from '../components/dashboard/SourceWarningsCard.jsx';

export default function Dashboard({
  isConnected,
  lastUpdated,
  operationState,
  overallStatus,
  selectedSource,
  selectedDestination,
  masterValveCommand,
  sensors,
  alerts,
  onNavigate,
  isSimulation,
}) {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="System overview, valve command status, and active warnings"
      />
      <div className="w2f-grid w2f-grid--2">
        <SystemSummaryCard
          isConnected={isConnected}
          lastUpdated={lastUpdated}
          operationState={operationState}
          overallStatus={overallStatus}
          isSimulation={isSimulation}
        />
        <ActiveSelectionCard
          isConnected={isConnected}
          selectedSource={selectedSource}
          selectedDestination={selectedDestination}
          masterValveCommand={masterValveCommand}
          isSimulation={isSimulation}
        />
      </div>
      <div style={{ marginTop: '16px' }}>
        <SourceWarningsCard
          isConnected={isConnected}
          sensors={sensors}
          alerts={alerts}
          onNavigate={onNavigate}
          isSimulation={isSimulation}
        />
      </div>
    </div>
  );
}
