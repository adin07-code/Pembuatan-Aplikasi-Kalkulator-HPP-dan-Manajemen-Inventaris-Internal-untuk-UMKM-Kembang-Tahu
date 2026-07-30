import React, { useState, useEffect } from 'react';
import { FileText, TrendingUp, TrendingDown } from 'lucide-react';
import { getProductionLogs, updateProductionLog, formatCurrency } from '../utils/storage';
import type { ProductionLog } from '../utils/storage';

export const ReportManager: React.FC = () => {
  const [logs, setLogs] = useState<ProductionLog[]>([]);

  useEffect(() => {
    // Sort by newest first
    const sortedLogs = getProductionLogs().sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    setLogs(sortedLogs);
  }, []);

  const handleUpdateSold = (id: string, soldPortions: number, soldPricePerPortion: number) => {
    updateProductionLog(id, { soldPortions, soldPricePerPortion });
    setLogs(getProductionLogs().sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ));
  };

  return (
    <div className="animate-slide-up">
      <div className="card">
        <h2 className="card-title">
          <FileText size={20} />
          Laporan & Histori Produksi
        </h2>
        
        {logs.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} />
            <p>Belum ada histori produksi.</p>
          </div>
        ) : (
          <div className="inventory-list">
            {logs.map(log => {
              const date = new Date(log.date).toLocaleDateString('id-ID', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
              });
              
              const revenue = (log.soldPortions || 0) * (log.soldPricePerPortion || 0);
              const profit = revenue - log.totalCost;
              const hasSoldData = log.soldPortions !== undefined && log.soldPricePerPortion !== undefined;

              return (
                <div key={log.id} className="inventory-item" style={{display: 'block'}}>
                  <div style={{borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '0.75rem'}}>
                    <h3 style={{fontSize: '0.875rem', color: 'var(--text-muted)'}}>{date}</h3>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem'}}>
                      <div>
                        <p style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Total Biaya</p>
                        <p style={{fontWeight: 600}}>{formatCurrency(log.totalCost)}</p>
                      </div>
                      <div>
                        <p style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Hasil</p>
                        <p style={{fontWeight: 600}}>{log.portions} porsi</p>
                      </div>
                      <div>
                        <p style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>HPP</p>
                        <p style={{fontWeight: 600}}>{formatCurrency(log.hppPerPortion)}/porsi</p>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '0.5rem'}}>
                    <h4 style={{fontSize: '0.875rem', marginBottom: '0.5rem'}}>Kalkulator Laba Harian</h4>
                    <div style={{display: 'flex', gap: '0.5rem'}}>
                      <div style={{flex: 1}}>
                        <label style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Laku (Porsi)</label>
                        <input 
                          type="number" 
                          className="form-control" 
                          style={{padding: '0.5rem', fontSize: '0.875rem'}}
                          defaultValue={log.soldPortions || ''}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            handleUpdateSold(log.id, val, log.soldPricePerPortion || log.hppPerPortion * 1.5);
                          }}
                        />
                      </div>
                      <div style={{flex: 1}}>
                        <label style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Harga Jual</label>
                        <input 
                          type="number" 
                          className="form-control" 
                          style={{padding: '0.5rem', fontSize: '0.875rem'}}
                          defaultValue={log.soldPricePerPortion || ''}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            handleUpdateSold(log.id, log.soldPortions || 0, val);
                          }}
                        />
                      </div>
                    </div>
                    
                    {hasSoldData && (
                      <div style={{marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', backgroundColor: profit >= 0 ? '#ecfdf5' : '#fef2f2', borderRadius: '0.25rem'}}>
                        <span style={{fontSize: '0.875rem', fontWeight: 500}}>Keuntungan Bersih:</span>
                        <span style={{fontWeight: 700, color: profit >= 0 ? 'var(--success)' : 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem'}}>
                          {profit >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                          {formatCurrency(profit)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
