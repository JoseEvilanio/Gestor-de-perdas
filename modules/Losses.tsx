import React, { useState, useMemo } from 'react';
import { Loss, LossReason, Responsible, SupplierCategory, Supplier, UserRole } from '../types';
import Table, { Column } from '../components/Table';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import { LOSS_REASONS, RESPONSIBLES, SUP_CATEGORIES } from '../constants';
import { formatDate } from '../utils/data-helpers';
import Textarea from '../components/Textarea';

interface LossesProps {
  losses: Loss[];
  suppliers: Supplier[];
  onAddLoss: (loss: Omit<Loss, 'id'>) => void;
  onUpdateLoss: (loss: Loss) => void;
  onDeleteLoss: (id: string) => void;
  currentUserRole: UserRole;
}

const Losses: React.FC<LossesProps> = ({
  losses,
  suppliers,
  onAddLoss,
  onUpdateLoss,
  onDeleteLoss,
  currentUserRole,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLoss, setEditingLoss] = useState<Loss | null>(null);
  const [formData, setFormData] = useState<Omit<Loss, 'id' | 'createdAt' | 'updatedAt'>>({
    productName: '',
    category: SupplierCategory.FOOD,
    reason: LossReason.EXPIRATION,
    quantity: 0,
    totalValue: 0,
    responsible: Responsible.STORE,
    supplierId: undefined,
    date: '',
  });

  const canEdit = currentUserRole === UserRole.ADMIN || currentUserRole === UserRole.STOCKER;

  const resetForm = () => {
    setFormData({
      productName: '',
      category: SupplierCategory.FOOD,
      reason: LossReason.EXPIRATION,
      quantity: 0,
      totalValue: 0,
      responsible: Responsible.STORE,
      supplierId: undefined,
      date: '',
    });
    setEditingLoss(null);
  };

  const openModal = (loss?: Loss) => {
    if (loss) {
      setEditingLoss(loss);
      setFormData({
        productName: loss.productName,
        category: loss.category,
        reason: loss.reason,
        quantity: loss.quantity,
        totalValue: loss.totalValue,
        responsible: loss.responsible,
        supplierId: loss.supplierId,
        date: loss.date,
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
    const newResponsible = id === 'responsible' ? (value as Responsible) : formData.responsible;

    setFormData({
      ...formData,
      [id]: type === 'number' ? parseFloat(value) : value,
      // Clear supplierId if responsible is not supplier
      supplierId: newResponsible !== Responsible.SUPPLIER ? undefined : formData.supplierId,
      responsible: newResponsible,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingLoss) {
      onUpdateLoss({ ...editingLoss, ...formData });
    } else {
      onAddLoss(formData);
    }
    closeModal();
  };

  const getSupplierName = (supplierId?: string) => {
    return supplierId ? (suppliers.find(s => s.id === supplierId)?.name || 'N/A') : 'N/A';
  };

  const lossColumns: Column<Loss>[] = useMemo(() => ([
    { key: 'productName', header: 'Produto' },
    { key: 'category', header: 'Categoria' },
    { key: 'reason', header: 'Motivo' },
    { key: 'quantity', header: 'Quantidade' },
    { key: 'totalValue', header: 'Prejuízo (R$)', render: (loss: Loss) => `R$ ${loss.totalValue.toFixed(2)}` },
    { key: 'responsible', header: 'Responsável' },
    { key: 'supplierId', header: 'Fornecedor', render: (loss: Loss) => getSupplierName(loss.supplierId) },
    { key: 'date', header: 'Data', render: (loss: Loss) => formatDate(loss.date) },
  ]), [suppliers]);

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Registro de Perdas</h2>
        {canEdit && (
          <Button onClick={() => openModal()} variant="primary">
            Registrar Perda
          </Button>
        )}
      </div>

      <Table<Loss>
        data={losses}
        columns={lossColumns}
        onEdit={canEdit ? openModal : undefined}
        onDelete={canEdit ? onDeleteLoss : undefined}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingLoss ? 'Editar Registro de Perda' : 'Registrar Perda'}>
        <form onSubmit={handleSubmit}>
          <Input id="productName" label="Nome do Produto" value={formData.productName} onChange={handleChange} required />
          <Select
            id="category"
            label="Categoria do Item"
            options={SUP_CATEGORIES}
            value={formData.category}
            onChange={handleChange}
            required
          />
          <Select
            id="reason"
            label="Motivo da Perda"
            options={LOSS_REASONS}
            value={formData.reason}
            onChange={handleChange}
            required
          />
          <Input
            id="quantity"
            label="Quantidade Perdida"
            type="number"
            value={formData.quantity}
            onChange={handleChange}
            min="0"
            required
          />
          <Input
            id="totalValue"
            label="Prejuízo em R$"
            type="number"
            value={formData.totalValue}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
          />
          <Select
            id="responsible"
            label="Responsável"
            options={RESPONSIBLES}
            value={formData.responsible}
            onChange={handleChange}
            required
          />
          {formData.responsible === Responsible.SUPPLIER && (
            <Select
              id="supplierId"
              label="Fornecedor (se aplicável)"
              value={formData.supplierId || ''}
              onChange={handleChange}
              required
            >
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          )}
          <Input
            id="date"
            label="Data do Registro da Perda"
            type="date"
            value={formData.date}
            onChange={handleChange}
            required
          />

          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingLoss ? 'Salvar Alterações' : 'Registrar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Losses;