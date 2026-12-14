import { useState } from 'react';
import MainLayout from './layouts/MainLayout.jsx';
import PageHeader from './components/common/PageHeader.jsx';
import Card from './components/common/Card.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  return (
    <MainLayout activePage={activePage} onNavigate={setActivePage}>
      <PageHeader
        title="Wash2Flush"
        subtitle="Design system and responsive layout ready."
      />
      <Card title="Layout Verification">
        <p>Active page: {activePage}</p>
      </Card>
    </MainLayout>
  );
}
