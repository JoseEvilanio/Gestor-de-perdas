import React, { useState, useMemo } from 'react';
import { Negotiation, Supplier, UserRole } from '../types';
import Table, { Column } from '../components/Table';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import { formatDate } from '../utils/data-helpers';
import Textarea from '../components/Textarea';

interface NegotiationsProps {
  negotiations: Negotiation[];
  suppliers: Supplier[];
  onAddNegotiation: (negotiation: Omit<Negotiation, 'id'>) => void;
  onUpdateNegotiation: (negotiation: Negotiation) => void;
  onDeleteNegotiation: (id: string) => void;
  currentUserRole: UserRole;
}

const Negotiations: React.FC<NegotiationsProps> = ({
  negotiations,
  suppliers,
  onAddNegotiation,
  onUpdateNegotiation,
  onDeleteNegotiation,
  currentUserRole,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNegotiation, setEditingNegotiation] = useState<Negotiation | null>(null);
  const [formData, setFormData] = useState<Omit<Negotiation, 'id' | 'createdAt' | 'updatedAt'>>({
    supplierId: '',
    negotiationDate: '',
    itemsNegotiated: '',
    commercialConditions: '',
    result: '',
    totalValueGained: 0,
    notes: '',
  });

  const canEdit = currentUserRole === UserRole.ADMIN || currentUserRole === UserRole.BUYER;

  const resetForm = () => {
    setFormData({
      supplierId: '',
      negotiationDate: '',
      itemsNegotiated: '',
      commercialConditions: '',
      result: '',
      totalValueGained: 0,
      notes: '',
    });
    setEditingNegotiation(null);
  };

  const openModal = (negotiation?: Negotiation) => {
    if (negotiation) {
      setEditingNegotiation(negotiation);
      setFormData({
        supplierId: negotiation.supplierId,
        negotiationDate: negotiation.negotiationDate,
        itemsNegotiated: negotiation.itemsNegotiated,
        commercialConditions: negotiation.commercialConditions,
        result: negotiation.result,
        totalValueGained: negotiation.totalValueGained,
        notes: negotiation.notes,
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
    if (editingNegotiation) {
      onUpdateNegotiation({ ...editingNegotiation, ...formData });
    } else {
      onAddNegotiation(formData);
    }
    closeModal();
  };

  const getSupplierName = (supplierId: string) => {
    return suppliers.find(s => s.id === supplierId)?.name || 'Fornecedor Desconhecido';
  };

  const negotiationColumns: Column<Negotiation>[] = useMemo(() => ([
    { key: 'supplierId', header: 'Fornecedor', render: (neg: Negotiation) => getSupplierName(neg.supplierId) },
    { key: 'negotiationDate', header: 'Data Negociação', render: (neg: Negotiation) => formatDate(neg.negotiationDate) },
    { key: 'itemsNegotiated', header: 'Itens Negociados' },
    { key: 'commercialConditions', header: 'Condições Comerciais' },
    { key: 'result', header: 'Resultado' },
    { key: 'totalValueGained', header: 'Valor Total Ganho (R$)', render: (neg: Negotiation) => `R$ ${neg.totalValueGained.toFixed(2)}` },
    { key: 'notes', header: 'Observações', render: (neg: Negotiation) => neg.notes ? neg.notes.substring(0, 50) + '...' : '-' },
  ]), [suppliers]);

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Negociações</h2>
        {canEdit && (
          <Button onClick={() => openModal()} variant="primary">
            Adicionar Negociação
          </Button>
        )}
      </div>

      <Table<Negotiation>
        data={negotiations}
        columns={negotiationColumns}
        onEdit={canEdit ? openModal : undefined}
        onDelete={canEdit ? onDeleteNegotiation : undefined}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingNegotiation ? 'Editar Negociação' : 'Adicionar Negociação'}>
        <form onSubmit={handleSubmit}>
          {/* Removed options prop as custom options are provided as children */}
          <Select
            id="supplierId"
            label="Fornecedor Participante"
            value={formData.supplierId}
            onChange={handleChange}
            required
          >
            {suppliers.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
          <Input
            id="negotiationDate"
            label="Data da Reunião"
            type="date"
            value={formData.negotiationDate}
            onChange={handleChange}
            required
          />
          <Textarea id="itemsNegotiated" label="Itens e Volumes Negociados" value={formData.itemsNegotiated} onChange={handleChange} required />
          <Textarea id="commercialConditions" label="Condições Comerciais (Descontos, prazos, bonificações)" value={formData.commercialConditions} onChange={handleChange} required />
          <Textarea id="result" label="Resumo da Negociação" value={formData.result} onChange={handleChange} required />
          <Input
            id="totalValueGained"
            label="Estimativa de Benefício Obtido (R$)"
            type="number"
            value={formData.totalValueGained}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
          />
          <Textarea id="notes" label="Observações" value={formData.notes} onChange={handleChange} />

          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingNegotiation ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Negotiations;