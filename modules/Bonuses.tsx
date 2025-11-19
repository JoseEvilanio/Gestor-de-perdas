import React, { useState, useMemo } from 'react';
import { Bonus, BonusType, BonusStatus, Supplier, UserRole } from '../types';
import Table, { Column } from '../components/Table';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import { BONUS_TYPES, BONUS_STATUSES } from '../constants';
import Textarea from '../components/Textarea';
import { formatDate } from '../utils/data-helpers';

interface BonusesProps {
  bonuses: Bonus[];
  suppliers: Supplier[];
  onAddBonus: (bonus: Omit<Bonus, 'id'>) => void;
  onUpdateBonus: (bonus: Bonus) => void;
  onDeleteBonus: (id: string) => void;
  currentUserRole: UserRole;
}

const Bonuses: React.FC<BonusesProps> = ({
  bonuses,
  suppliers,
  onAddBonus,
  onUpdateBonus,
  onDeleteBonus,
  currentUserRole,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBonus, setEditingBonus] = useState<Bonus | null>(null);
  const [formData, setFormData] = useState<Omit<Bonus, 'id' | 'createdAt' | 'updatedAt'>>({
    supplierId: '',
    type: BonusType.PRODUCT,
    totalValue: 0,
    negotiationDate: '',
    status: BonusStatus.PENDING,
    observations: '',
  });

  const canEdit = currentUserRole === UserRole.ADMIN || currentUserRole === UserRole.BUYER;

  const resetForm = () => {
    setFormData({
      supplierId: '',
      type: BonusType.PRODUCT,
      totalValue: 0,
      negotiationDate: '',
      status: BonusStatus.PENDING,
      observations: '',
    });
    setEditingBonus(null);
  };

  const openModal = (bonus?: Bonus) => {
    if (bonus) {
      setEditingBonus(bonus);
      setFormData({
        supplierId: bonus.supplierId,
        type: bonus.type,
        totalValue: bonus.totalValue,
        negotiationDate: bonus.negotiationDate,
        status: bonus.status,
        observations: bonus.observations,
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
    if (editingBonus) {
      onUpdateBonus({ ...editingBonus, ...formData });
    } else {
      onAddBonus(formData);
    }
    closeModal();
  };

  const getSupplierName = (supplierId: string) => {
    return suppliers.find(s => s.id === supplierId)?.name || 'Fornecedor Desconhecido';
  };

  const bonusColumns: Column<Bonus>[] = useMemo(() => ([
    { key: 'supplierId', header: 'Fornecedor', render: (bonus: Bonus) => getSupplierName(bonus.supplierId) },
    { key: 'type', header: 'Tipo de Bonificação' },
    { key: 'totalValue', header: 'Valor Total', render: (bonus: Bonus) => `R$ ${bonus.totalValue.toFixed(2)}` },
    { key: 'negotiationDate', header: 'Data Negociação', render: (bonus: Bonus) => formatDate(bonus.negotiationDate) },
    {
      key: 'status',
      header: 'Status',
      render: (bonus: Bonus) => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
          bonus.status === BonusStatus.RECEIVED ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {bonus.status}
        </span>
      ),
    },
    { key: 'observations', header: 'Observações', render: (bonus: Bonus) => bonus.observations || '-' },
  ]), [suppliers]);

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Bonificações</h2>
        {canEdit && (
          <Button onClick={() => openModal()} variant="primary">
            Adicionar Bonificação
          </Button>
        )}
      </div>

      <Table<Bonus>
        data={bonuses}
        columns={bonusColumns}
        onEdit={canEdit ? openModal : undefined}
        onDelete={canEdit ? onDeleteBonus : undefined}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingBonus ? 'Editar Bonificação' : 'Adicionar Bonificação'}>
        <form onSubmit={handleSubmit}>
          {/* Removed options prop and render prop as custom options are provided as children */}
          <Select
            id="supplierId"
            label="Fornecedor"
            value={formData.supplierId}
            onChange={handleChange}
            required
          >
            {suppliers.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
          <Select
            id="type"
            label="Tipo de Bonificação"
            options={BONUS_TYPES}
            value={formData.type}
            onChange={handleChange}
            required
          />
          <Input
            id="totalValue"
            label="Valor Total"
            type="number"
            value={formData.totalValue}
            onChange={handleChange}
            step="0.01"
            required
          />
          <Input
            id="negotiationDate"
            label="Data da Negociação"
            type="date"
            value={formData.negotiationDate}
            onChange={handleChange}
            required
          />
          <Select
            id="status"
            label="Status"
            options={BONUS_STATUSES}
            value={formData.status}
            onChange={handleChange}
            required
          />
          <Textarea id="observations" label="Observações" value={formData.observations} onChange={handleChange} />

          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingBonus ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Bonuses;