import { Suspense, lazy, useState } from 'react';
import { AppProvider, useAppState } from './context/AppContext.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import AlertBanner from './components/common/AlertBanner.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SourceMonitoring from './pages/SourceMonitoring.jsx';
import SystemOperation from './pages/SystemOperation.jsx';
import AlertsSafety from './pages/AlertsSafety.jsx';
import Maintenance from './pages/Maintenance.jsx';
import { formatTimestamp } from './utils/formatters.js';

const IS_SIMULATION = import.meta.env.VITE_USE_SIMULATION === 'true';

const SimulationPanel = IS_SIMULATION
  ? lazy(() => import('./components/common/SimulationPanel.jsx'))
  : null;

function DashboardShell() {
  const [activePage, setActivePage] = useState('dashboard');
  const app = useAppState();

  const activeAlertCount = app.alerts.filter((a) => a.active).length;

  const globalBanners = (
    <>
      {!app.isConnected && (
        <AlertBanner
          tone="fault"
          icon="offline"
          title="ESP32 Offline — Controller Unreachable"
          message={`Last successful update: ${formatTimestamp(
            app.lastUpdated
          )}. Stale readings are hidden and Start is disabled. Retrying automatically...`}
        />
      )}
      {app.isConnected && app.emergencyStop && (
        <AlertBanner
          tone="fault"
          icon="stop"
          title="Emergency Stop Active"
          message="The physical emergency stop is engaged on the hardware. Operation is blocked until released physically."
        />
      )}
    </>
  );

  const renderPage = () => {
    switch (activePage) {
      case 'sources':
        return (
          <SourceMonitoring
            isConnected={app.isConnected}
            sensors={app.sensors}
            selectedSource={app.selectedSource}
            pretreatmentConfirmed={app.pretreatmentConfirmed}
            onSelectSource={(id) => {
              app.selectSource(id);
              setActivePage('operation');
            }}
            isSimulation={app.isSimulation}
          />
        );
      case 'operation':
        return (
          <SystemOperation
            isConnected={app.isConnected}
            operationState={app.operationState}
            sensors={app.sensors}
            selectedSource={app.selectedSource}
            selectedDestination={app.selectedDestination}
            checklist={app.checklist}
            masterValveCommand={app.masterValveCommand}
            operationMessage={app.operationMessage}
            onSelectSource={app.selectSource}
            onSelectDestination={app.selectDestination}
            onToggleChecklist={app.toggleChecklistItem}
            onRequestStart={app.requestStart}
            onRequestStop={app.requestStop}
            onResetOperation={app.resetOperation}
            isSimulation={app.isSimulation}
          />
        );
      case 'alerts':
        return (
          <AlertsSafety alerts={app.alerts} isSimulation={app.isSimulation} />
        );
      case 'maintenance':
        return <Maintenance />;
      case 'dashboard':
      default:
        return (
          <Dashboard
            isConnected={app.isConnected}
            lastUpdated={app.lastUpdated}
            operationState={app.operationState}
            overallStatus={app.overallStatus}
            selectedSource={app.selectedSource}
            selectedDestination={app.selectedDestination}
            masterValveCommand={app.masterValveCommand}
            sensors={app.sensors}
            alerts={app.alerts}
            onNavigate={setActivePage}
            isSimulation={app.isSimulation}
          />
        );
    }
  };

  const simulationPanelNode =
    IS_SIMULATION && SimulationPanel ? (
      <Suspense fallback={null}>
        <SimulationPanel onScenarioApplied={() => app.pollNow()} />
      </Suspense>
    ) : null;

  return (
    <MainLayout
      activePage={activePage}
      onNavigate={setActivePage}
      isConnected={app.isConnected}
      isSimulation={app.isSimulation}
      activeAlertCount={activeAlertCount}
      globalBanners={globalBanners}
      simulationPanel={simulationPanelNode}
    >
      {renderPage()}
    </MainLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DashboardShell />
    </AppProvider>
  );
}
