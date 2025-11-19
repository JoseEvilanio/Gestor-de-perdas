import React, { useState, useMemo } from 'react';
import { ShelfPoint, ShelfPointStatus, Supplier, UserRole } from '../types';
import Table, { Column } from '../components/Table';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import { SHELF_POINT_STATUSES } from '../constants';
import { formatDate } from '../utils/data-helpers';
import Textarea from '../components/Textarea';

interface ShelfPointsProps {
  shelfPoints: ShelfPoint[];
  suppliers: Supplier[];
  onAddShelfPoint: (shelfPoint: Omit<ShelfPoint, 'id'>) => void;
  onUpdateShelfPoint: (shelfPoint: ShelfPoint) => void;
  onDeleteShelfPoint: (id: string) => void;
  currentUserRole: UserRole;
}

const ShelfPoints: React.FC<ShelfPointsProps> = ({
  shelfPoints,
  suppliers,
  onAddShelfPoint,
  onUpdateShelfPoint,
  onDeleteShelfPoint,
  currentUserRole,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShelfPoint, setEditingShelfPoint] = useState<ShelfPoint | null>(null);
  const [formData, setFormData] = useState<Omit<ShelfPoint, 'id' | 'createdAt' | 'updatedAt'>>({
    supplierId: '',
    pointType: '',
    agreedValue: 0,
    counterpart: '',
    validityStart: '',
    validityEnd: '',
    status: ShelfPointStatus.ACTIVE,
  });

  const canEdit = currentUserRole === UserRole.ADMIN || currentUserRole === UserRole.BUYER;

  const resetForm = () => {
    setFormData({
      supplierId: '',
      pointType: '',
      agreedValue: 0,
      counterpart: '',
      validityStart: '',
      validityEnd: '',
      status: ShelfPointStatus.ACTIVE,
    });
    setEditingShelfPoint(null);
  };

  const openModal = (shelfPoint?: ShelfPoint) => {
    if (shelfPoint) {
      setEditingShelfPoint(shelfPoint);
      setFormData({
        supplierId: shelfPoint.supplierId,
        pointType: shelfPoint.pointType,
        agreedValue: shelfPoint.agreedValue,
        counterpart: shelfPoint.counterpart,
        validityStart: shelfPoint.validityStart,
        validityEnd: shelfPoint.validityEnd,
        status: shelfPoint.status,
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
    if (editingShelfPoint) {
      onUpdateShelfPoint({ ...editingShelfPoint, ...formData });
    } else {
      onAddShelfPoint(formData);
    }
    closeModal();
  };

  const getSupplierName = (supplierId: string) => {
    return suppliers.find(s => s.id === supplierId)?.name || 'Fornecedor Desconhecido';
  };

  const shelfPointColumns: Column<ShelfPoint>[] = useMemo(() => ([
    { key: 'supplierId', header: 'Fornecedor', render: (sp: ShelfPoint) => getSupplierName(sp.supplierId) },
    { key: 'pointType', header: 'Tipo de Ponto' },
    { key: 'agreedValue', header: 'Valor Acordado', render: (sp: ShelfPoint) => `R$ ${sp.agreedValue.toFixed(2)}` },
    { key: 'counterpart', header: 'Contrapartida' },
    { key: 'validityStart', header: 'Início Vigência', render: (sp: ShelfPoint) => formatDate(sp.validityStart) },
    { key: 'validityEnd', header: 'Fim Vigência', render: (sp: ShelfPoint) => formatDate(sp.validityEnd) },
    {
      key: 'status',
      header: 'Status',
      render: (sp: ShelfPoint) => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
          sp.status === ShelfPointStatus.ACTIVE ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {sp.status}
        </span>
      ),
    },
  ]), [suppliers]);

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Pontos de Gôndola</h2>
        {canEdit && (
          <Button onClick={() => openModal()} variant="primary">
            Adicionar Ponto de Gôndola
          </Button>
        )}
      </div>

      <Table<ShelfPoint>
        data={shelfPoints}
        columns={shelfPointColumns}
        onEdit={canEdit ? openModal : undefined}
        onDelete={canEdit ? onDeleteShelfPoint : undefined}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingShelfPoint ? 'Editar Ponto de Gôndola' : 'Adicionar Ponto de Gôndola'}>
        <form onSubmit={handleSubmit}>
          {/* Removed options prop as custom options are provided as children */}
          <Select
            id="supplierId"
            label="Fornecedor Responsável"
            value={formData.supplierId}
            onChange={handleChange}
            required
          >
            {suppliers.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
          <Input id="pointType" label="Tipo de Ponto (Ponta de gôndola, ilha, checkout)" value={formData.pointType} onChange={handleChange} required />
          <Input
            id="agreedValue"
            label="Valor Acordado"
            type="number"
            value={formData.agreedValue}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
          />
          <Textarea id="counterpart" label="Contrapartida (Bonificação, desconto ou produto)" value={formData.counterpart} onChange={handleChange} required />
          <Input
            id="validityStart"
            label="Vigência Início"
            type="date"
            value={formData.validityStart}
            onChange={handleChange}
            required
          />
          <Input
            id="validityEnd"
            label="Vigência Fim"
            type="date"
            value={formData.validityEnd}
            onChange={handleChange}
            required
          />
          <Select
            id="status"
            label="Status"
            options={SHELF_POINT_STATUSES}
            value={formData.status}
            onChange={handleChange}
            required
          />

          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingShelfPoint ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ShelfPoints;