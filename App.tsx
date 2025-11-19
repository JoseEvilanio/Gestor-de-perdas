import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { UserRole, Supplier, Bonus, BonusProduct, Loss, ShelfPoint, Negotiation, SupplierCategory, BonusType, BonusStatus, LossReason, Responsible, ShelfPointStatus } from './types';
import { generateId } from './utils/data-helpers';

// Module Components
import Dashboard from './modules/Dashboard';
import Suppliers from './modules/Suppliers';
import Bonuses from './modules/Bonuses';
import BonusProducts from './modules/BonusProducts';
import Losses from './modules/Losses';
import ShelfPoints from './modules/ShelfPoints';
import Negotiations from './modules/Negotiations';
import { APP_MODULES } from './constants';

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(UserRole.ADMIN);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // --- Data States (In-memory simulation) ---
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [bonuses, setBonuses] = useState<Bonus[]>([]);
  const [bonusProducts, setBonusProducts] = useState<BonusProduct[]>([]);
  const [losses, setLosses] = useState<Loss[]>([]);
  const [shelfPoints, setShelfPoints] = useState<ShelfPoint[]>([]);
  const [negotiations, setNegotiations] = useState<Negotiation[]>([]);

  // Dummy Data Initialization (runs once on mount)
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const dummySuppliers: Supplier[] = [
      { id: 'sup1', name: 'Fornecedor Alpha', cnpj: '00.000.000/0001-00', contact: 'João Silva', phone: '11987654321', category: SupplierCategory.FOOD, type: 'Indústria', partnershipStartDate: '2020-01-15', status: true, performanceRating: 4 },
      { id: 'sup2', name: 'Fornecedor Beta', cnpj: '00.000.000/0002-00', contact: 'Maria Souza', phone: '11912345678', category: SupplierCategory.BEVERAGE, type: 'Distribuidor', partnershipStartDate: '2019-05-20', status: true, performanceRating: 5 },
      { id: 'sup3', name: 'Fornecedor Gamma', cnpj: '00.000.000/0003-00', contact: 'Carlos Santos', phone: '11999998888', category: SupplierCategory.CLEANING, type: 'Representante', partnershipStartDate: '2021-11-01', status: false, performanceRating: 3 },
    ];
    setSuppliers(dummySuppliers);

    const dummyBonuses: Bonus[] = [
      { id: 'bon1', supplierId: 'sup1', type: BonusType.PRODUCT, totalValue: 500, negotiationDate: today, status: BonusStatus.RECEIVED, observations: '5 caixas de biscoito' },
      { id: 'bon2', supplierId: 'sup2', type: BonusType.DISCOUNT, totalValue: 1500, negotiationDate: '2024-05-10', status: BonusStatus.PENDING },
    ];
    setBonuses(dummyBonuses);

    const dummyBonusProducts: BonusProduct[] = [
      { id: 'bp1', bonusId: 'bon1', productName: 'Biscoito Recheado', quantity: 60, unitValue: 8.33, receiptDate: today },
    ];
    setBonusProducts(dummyBonusProducts);

    const dummyLosses: Loss[] = [
      { id: 'loss1', productName: 'Iogurte Natural', category: SupplierCategory.FOOD, reason: LossReason.EXPIRATION, quantity: 20, totalValue: 120, responsible: Responsible.STORE, date: today },
      { id: 'loss2', productName: 'Refrigerante Cola', category: SupplierCategory.BEVERAGE, reason: LossReason.DAMAGE, quantity: 10, totalValue: 50, responsible: Responsible.TRANSPORT, date: '2024-05-18' },
    ];
    setLosses(dummyLosses);

    const dummyShelfPoints: ShelfPoint[] = [
      { id: 'sp1', supplierId: 'sup1', pointType: 'Ponta de gôndola', agreedValue: 1000, counterpart: 'Desconto em nota', validityStart: '2024-06-01', validityEnd: '2024-08-31', status: ShelfPointStatus.ACTIVE },
      { id: 'sp2', supplierId: 'sup2', pointType: 'Ilha promocional', agreedValue: 800, counterpart: 'Produtos bonificados', validityStart: '2024-01-01', validityEnd: '2024-05-31', status: ShelfPointStatus.EXPIRED },
    ];
    setShelfPoints(dummyShelfPoints);

    const dummyNegotiations: Negotiation[] = [
      { id: 'neg1', supplierId: 'sup1', negotiationDate: '2024-06-05', itemsNegotiated: 'Biscoitos e Bolachas', commercialConditions: '10% de desconto + 5% em produtos', result: 'Acordo fechado', totalValueGained: 2500 },
      { id: 'neg2', supplierId: 'sup2', negotiationDate: '2024-05-20', itemsNegotiated: 'Refrigerantes e Sucos', commercialConditions: 'Prazo estendido para 60 dias', result: 'Proposta aguardando aprovação', totalValueGained: 1800 },
      { id: 'neg3', supplierId: 'sup1', negotiationDate: '2024-05-01', itemsNegotiated: 'Salgadinhos', commercialConditions: '12% de desconto', result: 'Acordo fechado', totalValueGained: 1200 },
    ];
    setNegotiations(dummyNegotiations);
  }, []);

  // --- CRUD Operations (Generic and Module-specific) ---

  const addEntity = useCallback(<T extends { id: string }>(
    entity: Omit<T, 'id'>,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(prev => [...prev, { ...entity, id: generateId() } as unknown as T]);
  }, []);

  const updateEntity = useCallback(<T extends { id: string }>(
    updatedEntity: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(prev => prev.map(e => (e.id === updatedEntity.id ? updatedEntity : e)));
  }, []);

  const deleteEntity = useCallback(<T extends { id: string }>(
    id: string,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(prev => prev.filter(e => e.id !== id));
  }, []);

  // Memoized handlers for each entity type to avoid unnecessary re-renders in child components
  const supplierHandlers = useMemo(() => ({
    add: (s: Omit<Supplier, 'id'>) => addEntity(s, setSuppliers),
    update: (s: Supplier) => updateEntity(s, setSuppliers),
    delete: (id: string) => deleteEntity(id, setSuppliers),
  }), [addEntity, updateEntity, deleteEntity]);

  const bonusHandlers = useMemo(() => ({
    add: (b: Omit<Bonus, 'id'>) => addEntity(b, setBonuses),
    update: (b: Bonus) => updateEntity(b, setBonuses),
    delete: (id: string) => deleteEntity(id, setBonuses),
  }), [addEntity, updateEntity, deleteEntity]);

  const bonusProductHandlers = useMemo(() => ({
    add: (bp: Omit<BonusProduct, 'id'>) => addEntity(bp, setBonusProducts),
    update: (bp: BonusProduct) => updateEntity(bp, setBonusProducts),
    delete: (id: string) => deleteEntity(id, setBonusProducts),
  }), [addEntity, updateEntity, deleteEntity]);

  const lossHandlers = useMemo(() => ({
    add: (l: Omit<Loss, 'id'>) => addEntity(l, setLosses),
    update: (l: Loss) => updateEntity(l, setLosses),
    delete: (id: string) => deleteEntity(id, setLosses),
  }), [addEntity, updateEntity, deleteEntity]);

  const shelfPointHandlers = useMemo(() => ({
    add: (sp: Omit<ShelfPoint, 'id'>) => addEntity(sp, setShelfPoints),
    update: (sp: ShelfPoint) => updateEntity(sp, setShelfPoints),
    delete: (id: string) => deleteEntity(id, setShelfPoints),
  }), [addEntity, updateEntity, deleteEntity]);

  const negotiationHandlers = useMemo(() => ({
    add: (n: Omit<Negotiation, 'id'>) => addEntity(n, setNegotiations),
    update: (n: Negotiation) => updateEntity(n, setNegotiations),
    delete: (id: string) => deleteEntity(id, setNegotiations),
  }), [addEntity, updateEntity, deleteEntity]);


  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  const currentModuleName = APP_MODULES.find(m => m.id === activeModule)?.name || 'Dashboard';

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <Dashboard
            bonuses={bonuses}
            losses={losses}
            shelfPoints={shelfPoints}
            negotiations={negotiations}
            suppliers={suppliers}
            currentUserRole={currentUserRole}
          />
        );
      case 'suppliers':
        return (
          <Suppliers
            suppliers={suppliers}
            onAddSupplier={supplierHandlers.add}
            onUpdateSupplier={supplierHandlers.update}
            onDeleteSupplier={supplierHandlers.delete}
            currentUserRole={currentUserRole}
          />
        );
      case 'bonuses':
        return (
          <Bonuses
            bonuses={bonuses}
            suppliers={suppliers}
            onAddBonus={bonusHandlers.add}
            onUpdateBonus={bonusHandlers.update}
            onDeleteBonus={bonusHandlers.delete}
            currentUserRole={currentUserRole}
          />
        );
      case 'bonus-products':
        return (
          <BonusProducts
            bonusProducts={bonusProducts}
            bonuses={bonuses}
            onAddBonusProduct={bonusProductHandlers.add}
            onUpdateBonusProduct={bonusProductHandlers.update}
            onDeleteBonusProduct={bonusProductHandlers.delete}
            currentUserRole={currentUserRole}
          />
        );
      case 'losses':
        return (
          <Losses
            losses={losses}
            suppliers={suppliers}
            onAddLoss={lossHandlers.add}
            onUpdateLoss={lossHandlers.update}
            onDeleteLoss={lossHandlers.delete}
            currentUserRole={currentUserRole}
          />
        );
      case 'shelf-points':
        return (
          <ShelfPoints
            shelfPoints={shelfPoints}
            suppliers={suppliers}
            onAddShelfPoint={shelfPointHandlers.add}
            onUpdateShelfPoint={shelfPointHandlers.update}
            onDeleteShelfPoint={shelfPointHandlers.delete}
            currentUserRole={currentUserRole}
          />
        );
      case 'negotiations':
        return (
          <Negotiations
            negotiations={negotiations}
            suppliers={suppliers}
            onAddNegotiation={negotiationHandlers.add}
            onUpdateNegotiation={negotiationHandlers.update}
            onDeleteNegotiation={negotiationHandlers.delete}
            currentUserRole={currentUserRole}
          />
        );
      default:
        return <p className="text-center text-slate-600 mt-10">Módulo não encontrado.</p>;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        currentUserRole={currentUserRole}
        onRoleChange={setCurrentUserRole}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header onToggleSidebar={toggleSidebar} title={currentModuleName} />

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto scrollbar-thin">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 hidden lg:block">
                        {currentModuleName}
                    </h1>
                    <p className="text-slate-500 mt-1 hidden lg:block">Gerencie seus dados de forma centralizada.</p>
                </div>
                <div className="hidden lg:block">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                        {currentUserRole}
                    </span>
                </div>
            </div>
            {renderModule()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;