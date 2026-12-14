import Card from '../common/Card.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

function getSeverityTone(category) {
  switch (category) {
    case 'FAULT':
      return 'fault';
    case 'WARNING':
      return 'warning';
    case 'INFO':
    default:
      return 'neutral';
  }
}

export default function AlertCard({ alert }) {
  const tone = getSeverityTone(alert.category);

  return (
    <Card
      title={alert.title}
      subtitle={`Category: ${alert.category} · First seen: ${formatTimestamp(
        alert.firstSeen
      )}`}
      headerRight={
        <div className="w2f-row-actions">
          <StatusBadge tone={tone}>{alert.category}</StatusBadge>
          <StatusBadge tone={alert.active ? 'fault' : 'ok'}>
            {alert.active ? 'ACTIVE' : 'CLEARED'}
          </StatusBadge>
        </div>
      }
    >
      <div className="w2f-stack">
        <div>
          <strong>Meaning: </strong>
          <span>{alert.meaning}</span>
        </div>
        <div>
          <strong>What you should do: </strong>
          <span>{alert.action}</span>
        </div>
      </div>
    </Card>
  );
}
