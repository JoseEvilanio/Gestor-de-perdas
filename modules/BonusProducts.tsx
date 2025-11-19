import React, { useState, useMemo } from 'react';
import { BonusProduct, Bonus, UserRole } from '../types';
import Table, { Column } from '../components/Table';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import { formatDate } from '../utils/data-helpers';
import Textarea from '../components/Textarea';

interface BonusProductsProps {
  bonusProducts: BonusProduct[];
  bonuses: Bonus[]; // To link products to a specific bonus
  onAddBonusProduct: (bonusProduct: Omit<BonusProduct, 'id'>) => void;
  onUpdateBonusProduct: (bonusProduct: BonusProduct) => void;
  onDeleteBonusProduct: (id: string) => void;
  currentUserRole: UserRole;
}

const BonusProducts: React.FC<BonusProductsProps> = ({
  bonusProducts,
  bonuses,
  onAddBonusProduct,
  onUpdateBonusProduct,
  onDeleteBonusProduct,
  currentUserRole,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBonusProduct, setEditingBonusProduct] = useState<BonusProduct | null>(null);
  const [formData, setFormData] = useState<Omit<BonusProduct, 'id' | 'createdAt' | 'updatedAt'>>({
    bonusId: '',
    productName: '',
    quantity: 0,
    unitValue: 0,
    receiptDate: '',
  });

  const canEdit = currentUserRole === UserRole.ADMIN || currentUserRole === UserRole.BUYER || currentUserRole === UserRole.STOCKER;

  const resetForm = () => {
    setFormData({
      bonusId: '',
      productName: '',
      quantity: 0,
      unitValue: 0,
      receiptDate: '',
    });
    setEditingBonusProduct(null);
  };

  const openModal = (bonusProduct?: BonusProduct) => {
    if (bonusProduct) {
      setEditingBonusProduct(bonusProduct);
      setFormData({
        bonusId: bonusProduct.bonusId,
        productName: bonusProduct.productName,
        quantity: bonusProduct.quantity,
        unitValue: bonusProduct.unitValue,
        receiptDate: bonusProduct.receiptDate,
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value, type } = e.target;
    setFormData({
      ...formData,
      [id]: type === 'number' ? parseFloat(value) : value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBonusProduct) {
      onUpdateBonusProduct({ ...editingBonusProduct, ...formData });
    } else {
      onAddBonusProduct(formData);
    }
    closeModal();
  };

  const getBonusInfo = (bonusId: string) => {
    const bonus = bonuses.find(b => b.id === bonusId);
    return bonus ? `Bonificação: ${bonus.id} (R$ ${bonus.totalValue.toFixed(2)})` : 'Bonificação Desconhecida';
  };

  const bonusProductColumns: Column<BonusProduct>[] = useMemo(() => ([
    { key: 'bonusId', header: 'Referência Bonificação', render: (bp: BonusProduct) => getBonusInfo(bp.bonusId) },
    { key: 'productName', header: 'Produto' },
    { key: 'quantity', header: 'Quantidade' },
    { key: 'unitValue', header: 'Valor Unitário', render: (bp: BonusProduct) => `R$ ${bp.unitValue.toFixed(2)}` },
    { key: 'totalValue', header: 'Valor Total', render: (bp: BonusProduct) => `R$ ${(bp.quantity * bp.unitValue).toFixed(2)}` },
    { key: 'receiptDate', header: 'Data Recebimento', render: (bp: BonusProduct) => formatDate(bp.receiptDate) },
  ]), [bonuses]);

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Produtos Bonificados</h2>
        {canEdit && (
          <Button onClick={() => openModal()} variant="primary">
            Adicionar Produto Bonificado
          </Button>
        )}
      </div>

      <Table<BonusProduct>
        data={bonusProducts}
        columns={bonusProductColumns}
        onEdit={canEdit ? openModal : undefined}
        onDelete={canEdit ? onDeleteBonusProduct : undefined}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingBonusProduct ? 'Editar Produto Bonificado' : 'Adicionar Produto Bonificado'}>
        <form onSubmit={handleSubmit}>
          {/* Removed options prop as custom options are provided as children */}
          <Select
            id="bonusId"
            label="Bonificação de Referência"
            value={formData.bonusId}
            onChange={handleChange}
            required
          >
            {bonuses.map(b => (
              <option key={b.id} value={b.id}>{`Bonificação ${b.id} (R$ ${b.totalValue.toFixed(2)})`}</option>
            ))}
          </Select>
          <Input id="productName" label="Nome do Produto" value={formData.productName} onChange={handleChange} required />
          <Input
            id="quantity"
            label="Quantidade"
            type="number"
            value={formData.quantity}
            onChange={handleChange}
            min="0"
            required
          />
          <Input
            id="unitValue"
            label="Valor Unitário de Referência"
            type="number"
            value={formData.unitValue}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
          />
          <Input
            id="receiptDate"
            label="Data de Recebimento"
            type="date"
            value={formData.receiptDate}
            onChange={handleChange}
            required
          />

          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingBonusProduct ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BonusProducts;