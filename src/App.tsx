import { useState } from 'react';
import { HPPCalculator } from './components/HPPCalculator';
import { InventoryManager } from './components/InventoryManager';
import { ReportManager } from './components/ReportManager';
import { Calculator, Package, FileText } from 'lucide-react';

type Tab = 'calculator' | 'inventory' | 'reports';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('calculator');

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>UMKM Kembang Tahu</h1>
        <p>Manajemen HPP & Stok Bahan Baku</p>
      </header>

      <main className="main-content">
        {activeTab === 'calculator' && <HPPCalculator />}
        {activeTab === 'inventory' && <InventoryManager />}
        {activeTab === 'reports' && <ReportManager />}
      </main>

      <nav className="bottom-nav">
        <button 
          className={`nav-item ${activeTab === 'calculator' ? 'active' : ''}`}
          onClick={() => setActiveTab('calculator')}
        >
          <Calculator />
          <span>Kalkulator</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          <Package />
          <span>Inventaris</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <FileText />
          <span>Laporan</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
