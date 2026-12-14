import PageHeader from '../components/common/PageHeader.jsx';
import Card from '../components/common/Card.jsx';
import { MAINTENANCE_SECTIONS } from '../utils/maintenanceContent.js';

export default function Maintenance() {
  return (
    <div>
      <PageHeader
        title="Maintenance & Information"
        subtitle="Inspection checklists, operating instructions, and prototype limitations"
      />
      <div className="w2f-grid w2f-grid--2">
        {MAINTENANCE_SECTIONS.map((section) => (
          <Card key={section.id} title={section.title} subtitle={section.subtitle}>
            <ul style={{ paddingLeft: '18px', margin: 0 }}>
              {section.items.map((item, idx) => (
                <li key={idx} style={{ marginBottom: '8px', fontSize: '14px' }}>
                  {item}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
