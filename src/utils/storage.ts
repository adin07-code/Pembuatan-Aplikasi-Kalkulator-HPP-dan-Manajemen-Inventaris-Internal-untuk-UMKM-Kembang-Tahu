export interface InventoryItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  pricePerUnit: number;
}

export interface Recipe {
  id: string;
  name: string;
  kedelai: string;
  gula: string;
  jahe: string;
  tapioka: string;
  gdl: string;
  operational: string;
  portions: string;
}

export interface ProductionLog {
  id: string;
  date: string;
  hppPerPortion: number;
  totalCost: number;
  portions: number;
  soldPortions?: number;
  soldPricePerPortion?: number;
}

const INVENTORY_KEY = 'kembang_tahu_inventory';
const RECIPE_KEY = 'kembang_tahu_recipes';
const LOGS_KEY = 'kembang_tahu_logs';

const defaultInventory: InventoryItem[] = [
  { id: '1', name: 'Kedelai', amount: 50, unit: 'kg', pricePerUnit: 12000 },
  { id: '2', name: 'Gula Merah', amount: 10, unit: 'kg', pricePerUnit: 15000 },
  { id: '3', name: 'Jahe', amount: 5, unit: 'kg', pricePerUnit: 20000 },
  { id: '4', name: 'Tepung Tapioka', amount: 5, unit: 'kg', pricePerUnit: 10000 },
  { id: '5', name: 'Batu Tahu (GDL)', amount: 1000, unit: 'gram', pricePerUnit: 150 },
];

export const getInventory = (): InventoryItem[] => {
  const data = localStorage.getItem(INVENTORY_KEY);
  if (!data) {
    saveInventory(defaultInventory);
    return defaultInventory;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return defaultInventory;
  }
};

export const saveInventory = (inventory: InventoryItem[]) => {
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(inventory));
};

export const deductInventory = (usages: { name: string, amount: number }[]) => {
  const inventory = getInventory();
  const updated = inventory.map(item => {
    const usage = usages.find(u => u.name === item.name);
    if (usage) {
      return { ...item, amount: Math.max(0, item.amount - usage.amount) };
    }
    return item;
  });
  saveInventory(updated);
};

export const getRecipes = (): Recipe[] => {
  const data = localStorage.getItem(RECIPE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRecipe = (recipe: Recipe) => {
  const recipes = getRecipes();
  recipes.push(recipe);
  localStorage.setItem(RECIPE_KEY, JSON.stringify(recipes));
};

export const deleteRecipe = (id: string) => {
  const recipes = getRecipes();
  localStorage.setItem(RECIPE_KEY, JSON.stringify(recipes.filter(r => r.id !== id)));
};

export const getProductionLogs = (): ProductionLog[] => {
  const data = localStorage.getItem(LOGS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveProductionLog = (log: ProductionLog) => {
  const logs = getProductionLogs();
  logs.push(log);
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
};

export const updateProductionLog = (id: string, updates: Partial<ProductionLog>) => {
  const logs = getProductionLogs();
  const updated = logs.map(log => 
    log.id === id ? { ...log, ...updates } : log
  );
  localStorage.setItem(LOGS_KEY, JSON.stringify(updated));
};

export const updateInventoryItem = (id: string, updates: Partial<InventoryItem>) => {
  const inventory = getInventory();
  const updated = inventory.map(item => 
    item.id === id ? { ...item, ...updates } : item
  );
  saveInventory(updated);
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};
