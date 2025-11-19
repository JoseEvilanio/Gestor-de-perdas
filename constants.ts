import { SupplierCategory, BonusType, BonusStatus, LossReason, Responsible, ShelfPointStatus } from './types';

export const SUP_CATEGORIES: SupplierCategory[] = Object.values(SupplierCategory);
export const BONUS_TYPES: BonusType[] = Object.values(BonusType);
export const BONUS_STATUSES: BonusStatus[] = Object.values(BonusStatus);
export const LOSS_REASONS: LossReason[] = Object.values(LossReason);
export const RESPONSIBLES: Responsible[] = Object.values(Responsible);
export const SHELF_POINT_STATUSES: ShelfPointStatus[] = Object.values(ShelfPointStatus);
export const PERFORMANCE_RATINGS: number[] = [1, 2, 3, 4, 5];

export const APP_MODULES = [
  { id: 'dashboard', name: 'Dashboard' },
  { id: 'suppliers', name: 'Fornecedores' },
  { id: 'bonuses', name: 'Bonificações' },
  { id: 'bonus-products', name: 'Produtos Bonificados' },
  { id: 'losses', name: 'Perdas' },
  { id: 'shelf-points', name: 'Pontos de Gôndola' },
  { id: 'negotiations', name: 'Negociações' },
];