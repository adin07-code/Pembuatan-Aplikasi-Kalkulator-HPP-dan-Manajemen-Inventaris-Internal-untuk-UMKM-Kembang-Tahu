import React, { useState, useEffect } from 'react';
import { Calculator, Save, CheckCircle } from 'lucide-react';
import { 
  getInventory, formatCurrency, deductInventory, 
  getRecipes, saveRecipe, saveProductionLog 
} from '../utils/storage';
import type { Recipe } from '../utils/storage';

export const HPPCalculator: React.FC = () => {
  const [inventory, setInventory] = useState(getInventory());
  const [recipes, setRecipes] = useState<Recipe[]>(getRecipes());
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('');
  
  const [kedelaiUsed, setKedelaiUsed] = useState<string>('10');
  const [gulaUsed, setGulaUsed] = useState<string>('2');
  const [jaheUsed, setJaheUsed] = useState<string>('0.5');
  const [gdlUsed, setGdlUsed] = useState<string>('50');
  const [tapiokaUsed, setTapiokaUsed] = useState<string>('1');
  
  const [operationalCost, setOperationalCost] = useState<string>('50000');
  const [portions, setPortions] = useState<string>('100');

  const getPrice = (name: string) => inventory.find(i => i.name === name)?.pricePerUnit || 0;

  useEffect(() => {
    setInventory(getInventory());
    setRecipes(getRecipes());
  }, []);

  const handleRecipeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedRecipeId(id);
    if (id) {
      const recipe = recipes.find(r => r.id === id);
      if (recipe) {
        setKedelaiUsed(recipe.kedelai);
        setGulaUsed(recipe.gula);
        setJaheUsed(recipe.jahe);
        setTapiokaUsed(recipe.tapioka);
        setGdlUsed(recipe.gdl);
        setOperationalCost(recipe.operational);
        setPortions(recipe.portions);
      }
    }
  };

  const handleSaveRecipe = () => {
    const name = prompt('Masukkan nama resep (contoh: Resep 100 Porsi):');
    if (!name) return;
    const newRecipe: Recipe = {
      id: Date.now().toString(),
      name,
      kedelai: kedelaiUsed,
      gula: gulaUsed,
      jahe: jaheUsed,
      tapioka: tapiokaUsed,
      gdl: gdlUsed,
      operational: operationalCost,
      portions: portions
    };
    saveRecipe(newRecipe);
    setRecipes(getRecipes());
    setSelectedRecipeId(newRecipe.id);
    alert('Resep berhasil disimpan!');
  };

  const kedelaiCost = (Number(kedelaiUsed) || 0) * getPrice('Kedelai');
  const gulaCost = (Number(gulaUsed) || 0) * getPrice('Gula Merah');
  const jaheCost = (Number(jaheUsed) || 0) * getPrice('Jahe');
  const gdlCost = (Number(gdlUsed) || 0) * getPrice('Batu Tahu (GDL)');
  const tapiokaCost = (Number(tapiokaUsed) || 0) * getPrice('Tepung Tapioka');
  
  const totalMaterialCost = kedelaiCost + gulaCost + jaheCost + gdlCost + tapiokaCost;
  const totalCost = totalMaterialCost + (Number(operationalCost) || 0);
  const hppPerPortion = portions && Number(portions) > 0 ? totalCost / Number(portions) : 0;
  
  const suggestedPrice = hppPerPortion * 1.5;

  const handleFinishProduction = () => {
    if (!window.confirm('Anda yakin ingin memotong stok bahan baku ini dari inventaris?')) {
      return;
    }
    
    deductInventory([
      { name: 'Kedelai', amount: Number(kedelaiUsed) || 0 },
      { name: 'Gula Merah', amount: Number(gulaUsed) || 0 },
      { name: 'Jahe', amount: Number(jaheUsed) || 0 },
      { name: 'Tepung Tapioka', amount: Number(tapiokaUsed) || 0 },
      { name: 'Batu Tahu (GDL)', amount: Number(gdlUsed) || 0 }
    ]);
    
    saveProductionLog({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      hppPerPortion,
      totalCost,
      portions: Number(portions) || 0
    });
    
    alert('Stok berhasil dipotong dan histori produksi disimpan!');
    setInventory(getInventory());
  };

  return (
    <div className="animate-slide-up">
      <div className="card">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
          <h2 className="card-title" style={{marginBottom: 0}}>
            <Calculator size={20} />
            Kalkulator HPP
          </h2>
        </div>
        
        <div className="form-group" style={{display: 'flex', gap: '0.5rem', marginBottom: '1.5rem'}}>
          <select 
            className="form-control" 
            value={selectedRecipeId} 
            onChange={handleRecipeChange}
            style={{flex: 1}}
          >
            <option value="">-- Pilih Resep (Opsional) --</option>
            {recipes.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <button className="btn-icon" style={{backgroundColor: '#e2e8f0', width: '3rem'}} onClick={handleSaveRecipe} title="Simpan sebagai Resep">
            <Save size={16} />
          </button>
        </div>

        <div className="form-group">
          <label>Kedelai yang Dipakai (kg)</label>
          <div className="input-wrapper">
            <input 
              type="number" 
              className="form-control"
              value={kedelaiUsed}
              onChange={(e) => setKedelaiUsed(e.target.value)}
              placeholder="Contoh: 10"
            />
          </div>
          <small style={{color: '#64748b', fontSize: '0.75rem'}}>Biaya: {formatCurrency(kedelaiCost)}</small>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Gula Merah (kg)</label>
            <input 
              type="number" 
              className="form-control"
              value={gulaUsed}
              onChange={(e) => setGulaUsed(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Jahe (kg)</label>
            <input 
              type="number" 
              className="form-control"
              value={jaheUsed}
              onChange={(e) => setJaheUsed(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Tepung Tapioka (kg)</label>
            <input 
              type="number" 
              className="form-control"
              value={tapiokaUsed}
              onChange={(e) => setTapiokaUsed(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Batu Tahu / GDL (gram)</label>
            <input 
              type="number" 
              className="form-control"
              value={gdlUsed}
              onChange={(e) => setGdlUsed(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group" style={{marginTop: '0.5rem'}}>
          <label>Biaya Operasional (Gas, Air, Tenaga)</label>
          <div className="input-wrapper">
            <span className="input-prefix">Rp</span>
            <input 
              type="number" 
              className="form-control input-with-prefix"
              value={operationalCost}
              onChange={(e) => setOperationalCost(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Estimasi Hasil (Porsi/Mangkuk)</label>
          <input 
            type="number" 
            className="form-control"
            value={portions}
            onChange={(e) => setPortions(e.target.value)}
          />
        </div>
        
        <div className="result-box">
          <div className="result-label">HPP per Porsi</div>
          <div className="result-value">{formatCurrency(hppPerPortion)}</div>
          
          <div className="result-secondary" style={{marginBottom: '1.5rem'}}>
            <div className="result-secondary-item">
              <span className="result-secondary-label">Total Biaya</span>
              <span className="result-secondary-value">{formatCurrency(totalCost)}</span>
            </div>
            <div className="result-secondary-item">
              <span className="result-secondary-label">Saran Jual (+50%)</span>
              <span className="result-secondary-value" style={{color: '#10b981'}}>{formatCurrency(suggestedPrice)}</span>
            </div>
          </div>
          
          <button className="btn btn-success" onClick={handleFinishProduction}>
            <CheckCircle size={18} />
            Selesai & Potong Stok
          </button>
        </div>
      </div>
    </div>
  );
};
