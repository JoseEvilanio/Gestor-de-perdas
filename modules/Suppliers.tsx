import React, { useState, useMemo } from 'react';
import { Supplier, SupplierCategory, UserRole } from '../types';
import Table, { Column } from '../components/Table';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import { SUP_CATEGORIES, PERFORMANCE_RATINGS } from '../constants';
import Textarea from '../components/Textarea';

interface SuppliersProps {
  suppliers: Supplier[];
  onAddSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  onUpdateSupplier: (supplier: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
  currentUserRole: UserRole;
}

const Suppliers: React.FC<SuppliersProps> = ({
  suppliers,
  onAddSupplier,
  onUpdateSupplier,
  onDeleteSupplier,
  currentUserRole,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>>({
    name: '',
    cnpj: '',
    contact: '',
    phone: '',
    category: SupplierCategory.FOOD,
    type: '',
    partnershipStartDate: '',
    status: true,
    performanceRating: undefined,
    contracts: [],
    notes: '',
  });

  const canEdit = currentUserRole === UserRole.ADMIN || currentUserRole === UserRole.BUYER;

  const resetForm = () => {
    setFormData({
      name: '',
      cnpj: '',
      contact: '',
      phone: '',
      category: SupplierCategory.FOOD,
      type: '',
      partnershipStartDate: '',
      status: true,
      performanceRating: undefined,
      contracts: [],
      notes: '',
    });
    setEditingSupplier(null);
  };

  const openModal = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setFormData({
        name: supplier.name,
        cnpj: supplier.cnpj,
        contact: supplier.contact,
        phone: supplier.phone,
        category: supplier.category,
        type: supplier.type,
        partnershipStartDate: supplier.partnershipStartDate,
        status: supplier.status,
        performanceRating: supplier.performanceRating,
        contracts: supplier.contracts,
        notes: supplier.notes,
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
    if (type === 'checkbox') {
      setFormData({ ...formData, [id]: (e.target as HTMLInputElement).checked });
    } else if (id === 'performanceRating') {
      setFormData({ ...formData, [id]: value ? parseInt(value) : undefined });
    } else {
      setFormData({ ...formData, [id]: value });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSupplier) {
      onUpdateSupplier({ ...editingSupplier, ...formData });
    } else {
      onAddSupplier(formData);
    }
    closeModal();
  };

  const supplierColumns: Column<Supplier>[] = useMemo(() => ([
    { key: 'name', header: 'Nome' },
    { key: 'cnpj', header: 'CNPJ' },
    { key: 'contact', header: 'Contato' },
    { key: 'phone', header: 'Telefone / WhatsApp' },
    { key: 'category', header: 'Categoria' },
    { key: 'type', header: 'Tipo' },
    { key: 'partnershipStartDate', header: 'Início Parceria' },
    {
      key: 'status',
      header: 'Status',
      render: (supplier: Supplier) => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
          supplier.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {supplier.status ? 'Ativo' : 'Inativo'}
        </span>
      ),
    },
    { key: 'performanceRating', header: 'Avaliação', render: (s: Supplier) => s.performanceRating || '-' },
    {
      key: 'contracts',
      header: 'Contratos',
      render: (s: Supplier) => (s.contracts && s.contracts.length > 0 ? `${s.contracts.length} arquivos` : 'Nenhum')
    },
    { key: 'notes', header: 'Observações', render: (s: Supplier) => s.notes ? s.notes.substring(0, 50) + '...' : '-' },
  ]), []);

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Fornecedores</h2>
        {canEdit && (
          <Button onClick={() => openModal()} variant="primary">
            Adicionar Fornecedor
          </Button>
        )}
      </div>

      <Table<Supplier>
        data={suppliers}
        columns={supplierColumns}
        onEdit={canEdit ? openModal : undefined}
        onDelete={canEdit ? onDeleteSupplier : undefined}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingSupplier ? 'Editar Fornecedor' : 'Adicionar Fornecedor'}>
        <form onSubmit={handleSubmit}>
          <Input id="name" label="Nome" value={formData.name} onChange={handleChange} required />
          <Input id="cnpj" label="CNPJ" value={formData.cnpj} onChange={handleChange} required />
          <Input id="contact" label="Contato" value={formData.contact} onChange={handleChange} required />
          <Input id="phone" label="Telefone / WhatsApp" value={formData.phone} onChange={handleChange} required />
          <Select
            id="category"
            label="Categoria"
            options={SUP_CATEGORIES}
            value={formData.category}
            onChange={handleChange}
            required
          />
          <Input id="type" label="Tipo (Indústria, distribuidor, etc.)" value={formData.type} onChange={handleChange} required />
          <Input id="partnershipStartDate" label="Data Início Parceria" type="date" value={formData.partnershipStartDate} onChange={handleChange} required />
          <Select
            id="performanceRating"
            label="Avaliação de Desempenho (1-5)"
            options={PERFORMANCE_RATINGS}
            value={formData.performanceRating || ''}
            onChange={handleChange}
          />
          <div className="mb-4 flex items-center">
            <input
              type="checkbox"
              id="status"
              checked={formData.status}
              onChange={handleChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="status" className="ml-2 block text-sm text-gray-900">
              Ativo
            </label>
          </div>
          <Textarea id="notes" label="Observações" value={formData.notes} onChange={handleChange} />
          {/* Contract upload functionality (simplified/placeholder) */}
          <div className="mb-4">
            <label htmlFor="contracts" className="block text-sm font-medium text-gray-700 mb-1">
              Upload de Contratos (Simulado)
            </label>
            <input
              type="file"
              id="contracts"
              multiple
              onChange={(e) => {
                // In a real app, you'd handle file uploads to storage here
                console.log('Files selected:', e.target.files);
                // For simulation, we'll just store dummy names if files are selected
                if (e.target.files && e.target.files.length > 0) {
                  const fileNames = Array.from(e.target.files).map(f => f.name);
                  setFormData(prev => ({ ...prev, contracts: fileNames }));
                } else {
                  setFormData(prev => ({ ...prev, contracts: [] }));
                }
              }}
              className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
            />
            {formData.contracts && formData.contracts.length > 0 && (
              <p className="mt-2 text-sm text-gray-600">Arquivos selecionados: {formData.contracts.join(', ')}</p>
            )}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingSupplier ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Suppliers;