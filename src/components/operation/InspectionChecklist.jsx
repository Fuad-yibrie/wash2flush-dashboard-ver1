import Card from '../common/Card.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { CHECKLIST_ITEMS } from '../../utils/constants.js';

export default function InspectionChecklist({
  checklist,
  onToggleItem,
  disabled = false,
}) {
  const confirmedCount = CHECKLIST_ITEMS.filter((item) => Boolean(checklist[item.id])).length;
  const allConfirmed = confirmedCount === CHECKLIST_ITEMS.length;

  return (
    <Card
      title="Step 2 & 4: Owner Inspection Checklist"
      subtitle="Confirm each physical check and manual valve position"
      headerRight={
        <StatusBadge tone={allConfirmed ? 'ok' : 'warning'}>
          {confirmedCount} of {CHECKLIST_ITEMS.length} confirmed
        </StatusBadge>
      }
    >
      <div className="w2f-stack">
        <p className="w2f-note" style={{ margin: 0 }}>
          Checking an item records owner confirmation. It does not electronically verify the
          physical condition.
        </p>

        {CHECKLIST_ITEMS.map((item) => {
          const checked = Boolean(checklist[item.id]);
          return (
            <label
              key={item.id}
              className={`w2f-checklist-item ${
                checked ? 'w2f-checklist-item--checked' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => onToggleItem(item.id)}
              />
              <div>
                <div style={{ fontWeight: 600 }}>{item.label}</div>
                <div style={{ fontSize: '13px', color: 'var(--color-muted)' }}>
                  {item.description}
                </div>
              </div>
            </label>
          );
        })}
      </div>
    </Card>
  );
}
