import { Bonus, Loss, ShelfPoint, Negotiation, Supplier, ShelfPointStatus } from '../types';

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateString;
}

export function calculateDashboardData(
  bonuses: Bonus[],
  losses: Loss[],
  shelfPoints: ShelfPoint[],
  negotiations: Negotiation[],
  suppliers: Supplier[]
) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // Helper para verificar se a data (YYYY-MM-DD) é do mês atual
  const isCurrentMonth = (dateStr: string) => {
    if (!dateStr) return false;
    const [year, month] = dateStr.split('-').map(Number);
    // mês no objeto Date é 0-indexado, mas na string YYYY-MM é 1-indexado
    return year === currentYear && (month - 1) === currentMonth;
  };

  // KPI: Bonificações no Mês
  const totalBonusesMonth = bonuses
    .filter(b => isCurrentMonth(b.negotiationDate))
    .reduce((sum, b) => sum + b.totalValue, 0);

  // KPI: Perdas no Mês
  const totalLossesMonth = losses
    .filter(l => isCurrentMonth(l.date))
    .reduce((sum, l) => sum + l.totalValue, 0);

  // KPI: Contratos de Gôndola Ativos
  const totalActiveShelfPointsValue = shelfPoints
    .filter(sp => sp.status === ShelfPointStatus.ACTIVE)
    .reduce((sum, sp) => sum + sp.agreedValue, 0);

  // KPI: Índice de Poder de Negociação
  // Fórmula: (Total Bonificações + Ganhos de Negociação) / Total de Perdas (Histórico completo)
  const totalBonusesAllTime = bonuses.reduce((sum, b) => sum + b.totalValue, 0);
  const totalNegotiationGainsAllTime = negotiations.reduce((sum, n) => sum + n.totalValueGained, 0);
  const totalLossesAllTime = losses.reduce((sum, l) => sum + l.totalValue, 0);

  let negotiationPowerIndex = 0;
  if (totalLossesAllTime > 0) {
    negotiationPowerIndex = (totalBonusesAllTime + totalNegotiationGainsAllTime) / totalLossesAllTime;
  } else {
    // Se não houver perdas, o índice é "infinito" ou máximo, definimos um valor alto simbólico ou apenas a soma
    negotiationPowerIndex = totalBonusesAllTime + totalNegotiationGainsAllTime > 0 ? 100 : 0;
  }

  // Ranking: Top Fornecedores por Ganhos
  const supplierGains: Record<string, number> = {};
  negotiations.forEach(n => {
    supplierGains[n.supplierId] = (supplierGains[n.supplierId] || 0) + n.totalValueGained;
  });

  const rankedSuppliers = Object.entries(supplierGains)
    .map(([id, gain]) => ({
      name: suppliers.find(s => s.id === id)?.name || 'Desconhecido',
      gain
    }))
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 5);

  return {
    totalBonusesMonth,
    totalLossesMonth,
    totalActiveShelfPointsValue,
    negotiationPowerIndex: negotiationPowerIndex.toFixed(2),
    rankedSuppliers
  };
}

export function calculateChartData(negotiations: Negotiation[], suppliers: Supplier[]) {
  // Line chart for negotiation history (monthly gains)
  const monthlyGainsMap = negotiations.reduce((acc: any, neg: Negotiation) => {
    if (!neg.negotiationDate) return acc;
    // Formato da data esperado YYYY-MM-DD
    const monthYear = neg.negotiationDate.substring(0, 7); // YYYY-MM
    acc[monthYear] = (acc[monthYear] || 0) + neg.totalValueGained;
    return acc;
  }, {});

  const negotiationHistoryData = Object.keys(monthlyGainsMap)
    .sort()
    .map(key => ({
      month: key,
      gains: monthlyGainsMap[key],
    }));

  // Pie chart for supplier participation (by number of negotiations)
  const supplierNegotiationCount = negotiations.reduce((acc: { [key: string]: number }, neg) => {
    acc[neg.supplierId] = (acc[neg.supplierId] || 0) + 1;
    return acc;
  }, {});

  const supplierParticipationData = Object.entries(supplierNegotiationCount)
    .map(([supplierId, count]) => {
      const supplier = suppliers.find(s => s.id === supplierId);
      return {
        name: supplier ? supplier.name : 'Unknown',
        value: count as number, 
      };
    })
    .sort((a, b) => b.value - a.value); // Sort descending

  return { negotiationHistoryData, supplierParticipationData };
}