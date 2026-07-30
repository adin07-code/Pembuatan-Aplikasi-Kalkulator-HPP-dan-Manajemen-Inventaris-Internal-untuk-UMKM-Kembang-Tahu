import React, { useState, useEffect } from 'react';
import { Plus, Minus, Package, Save, AlertTriangle } from 'lucide-react';
import { getInventory, saveInventory, formatCurrency } from '../utils/storage';
import type { InventoryItem } from '../utils/storage';

export const InventoryManager: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [tempAmount, setTempAmount] = useState<string>('');

  useEffect(() => {
    setInventory(getInventory());
  }, []);

  const submitUpdate = () => {
    if (!editingItem || !tempAmount || isNaN(Number(tempAmount))) return;
    
    const amount = Number(tempAmount);
    const updatedInventory = inventory.map(item => {
      if (item.id === editingItem.id) {
        return { ...item, amount: amount };
      }
      return item;
    });
    
    setInventory(updatedInventory);
    saveInventory(updatedInventory);
    setIsModalOpen(false);
  };

  // Simple direct adjustments
  const adjustAmount = (id: string, delta: number) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        const newAmount = Math.max(0, item.amount + delta);
        return { ...item, amount: newAmount };
      }
      return item;
    });
    setInventory(updated);
    saveInventory(updated);
  };

  const updatePrice = (id: string, newPrice: number) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        return { ...item, pricePerUnit: newPrice };
      }
      return item;
    });
    setInventory(updated);
    saveInventory(updated);
  }

  return (
    <div className="animate-slide-up">
      <div className="card">
        <h2 className="card-title">
          <Package size={20} />
          Stok Bahan Baku
        </h2>
        
        <div className="inventory-list">
          {inventory.map(item => {
            const isLowStock = (item.unit === 'kg' && item.amount < 5) || (item.unit === 'gram' && item.amount < 500);
            return (
            <div key={item.id} className={`inventory-item ${isLowStock ? 'low-stock' : ''}`} style={isLowStock ? {borderColor: 'var(--danger)', backgroundColor: '#fef2f2'} : {}}>
              <div className="inventory-info">
                <h3 style={{display: 'flex', alignItems: 'center', gap: '0.25rem'}}>
                  {item.name}
                  {isLowStock && <AlertTriangle size={16} color="var(--danger)" />}
                </h3>
                <p>Harga: {formatCurrency(item.pricePerUnit)} / {item.unit}</p>
                <div style={{marginTop: '0.5rem', display: 'flex', gap: '0.5rem'}}>
                   <button 
                     onClick={() => {
                        const newPrice = prompt(`Update harga ${item.name} per ${item.unit}:`, item.pricePerUnit.toString());
                        if(newPrice && !isNaN(Number(newPrice))) {
                          updatePrice(item.id, Number(newPrice));
                        }
                     }}
                     style={{fontSize: '0.75rem', padding: '0.25rem 0.5rem', background: '#fef3c7', border: '1px solid #f59e0b', color: '#d97706', borderRadius: '4px', cursor: 'pointer'}}
                   >
                     Update Harga
                   </button>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <div className="inventory-stock">
                  <span className="amount">{item.amount}</span>
                  <span className="unit">{item.unit}</span>
                </div>
                <div className="inventory-actions">
                  <button className="btn-icon subtract" onClick={() => adjustAmount(item.id, -1)}>
                    <Minus size={16} />
                  </button>
                  <button className="btn-icon add" onClick={() => adjustAmount(item.id, 1)}>
                    <Plus size={16} />
                  </button>
                  <button 
                    className="btn-icon" 
                    style={{backgroundColor: '#e2e8f0'}}
                    onClick={() => {
                      setEditingItem(item);
                      setTempAmount(item.amount.toString());
                      setIsModalOpen(true);
                    }}
                  >
                    <Save size={16} />
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      {isModalOpen && editingItem && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Edit Stok {editingItem.name}</h3>
            
            <div className="form-group">
              <label>Jumlah Stok ({editingItem.unit})</label>
              <input 
                type="number" 
                className="form-control"
                value={tempAmount}
                onChange={(e) => setTempAmount(e.target.value)}
                autoFocus
              />
            </div>

            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>
                Batal
              </button>
              <button className="btn btn-primary" onClick={submitUpdate}>
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
