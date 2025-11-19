// Enums
export enum SupplierCategory {
  FOOD = 'Alimento',
  BEVERAGE = 'Bebida',
  CLEANING = 'Limpeza',
  HYGIENE = 'Higiene',
  ELECTRONICS = 'Eletrônicos',
  PERISHABLES = 'Perecíveis',
  FROZEN = 'Congelados',
  OTHERS = 'Outros',
}

export enum BonusType {
  PRODUCT = 'Produto',
  DISCOUNT = 'Desconto em Nota',
  CREDIT = 'Crédito',
  OTHER = 'Outro',
}

export enum BonusStatus {
  PENDING = 'Pendente',
  RECEIVED = 'Recebido',
}

export enum LossReason {
  EXPIRATION = 'Vencimento',
  DAMAGE = 'Avaria',
  THEFT = 'Furto',
  INVENTORY_DIFFERENCE = 'Diferença de Inventário',
  OTHER = 'Outro',
}

export enum Responsible {
  SUPPLIER = 'Fornecedor',
  STORE = 'Loja',
  TRANSPORT = 'Transporte',
}

export enum ShelfPointStatus {
  ACTIVE = 'Ativo',
  EXPIRED = 'Expirado',
}

export enum UserRole {
  ADMIN = 'Administrador',
  BUYER = 'Comprador / Gerente de Categoria',
  STOCKER = 'Estoquista',
  SUPPLIER_REP = 'Representante de Fornecedor',
}

// Interfaces
export interface BaseEntity {
  id: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Supplier extends BaseEntity {
  name: string;
  cnpj: string;
  contact: string;
  phone: string;
  category: SupplierCategory;
  type: string; // Indústria, distribuidor, representante
  partnershipStartDate: string; // Date string (YYYY-MM-DD)
  status: boolean; // Ativo/Inativo
  performanceRating?: number; // 1 to 5
  contracts?: string[]; // Array of file URLs/names
  notes?: string;
}

export interface Bonus extends BaseEntity {
  supplierId: string;
  type: BonusType;
  totalValue: number;
  negotiationDate: string; // Date string (YYYY-MM-DD)
  status: BonusStatus;
  observations?: string;
}

export interface BonusProduct extends BaseEntity {
  bonusId: string;
  productName: string;
  quantity: number;
  unitValue: number;
  receiptDate: string; // Date string (YYYY-MM-DD)
}

export interface Loss extends BaseEntity {
  productName: string;
  category: SupplierCategory; // Category of the lost item
  reason: LossReason;
  quantity: number;
  totalValue: number;
  responsible: Responsible;
  supplierId?: string; // Optional, if responsible is 'Fornecedor'
  date: string; // Date string (YYYY-MM-DD)
}

export interface ShelfPoint extends BaseEntity {
  supplierId: string;
  pointType: string; // Ponta de gôndola, ilha, checkout
  agreedValue: number;
  counterpart: string; // Bonificação, desconto ou produto
  validityStart: string; // Date string (YYYY-MM-DD)
  validityEnd: string; // Date string (YYYY-MM-DD)
  status: ShelfPointStatus;
}

export interface Negotiation extends BaseEntity {
  supplierId: string;
  negotiationDate: string; // Date string (YYYY-MM-DD)
  itemsNegotiated: string;
  commercialConditions: string;
  result: string;
  totalValueGained: number;
  notes?: string;
}

export interface User extends BaseEntity {
  username: string;
  role: UserRole;
}
