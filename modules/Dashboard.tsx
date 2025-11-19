import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Bonus, Loss, ShelfPoint, Negotiation, Supplier, UserRole } from '../types';
import { calculateDashboardData, calculateChartData } from '../utils/data-helpers';

interface DashboardProps {
  bonuses: Bonus[];
  losses: Loss[];
  shelfPoints: ShelfPoint[];
  negotiations: Negotiation[];
  suppliers: Supplier[];
  currentUserRole: UserRole;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Dashboard: React.FC<DashboardProps> = ({ bonuses, losses, shelfPoints, negotiations, suppliers, currentUserRole }) => {

  const hasAccess = currentUserRole === UserRole.ADMIN || currentUserRole === UserRole.BUYER;
  if (!hasAccess) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
        <div className="bg-red-50 p-4 rounded-full mb-4">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-red-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Acesso Restrito</h2>
        <p className="text-slate-500 max-w-md">Você não tem permissão para visualizar os indicadores estratégicos deste Dashboard. Contate o administrador.</p>
      </div>
    );
  }

  const dashboardData = useMemo(() => {
    return calculateDashboardData(bonuses, losses, shelfPoints, negotiations, suppliers);
  }, [bonuses, losses, shelfPoints, negotiations, suppliers]);

  const { negotiationHistoryData, supplierParticipationData } = useMemo(() => {
    return calculateChartData(negotiations, suppliers);
  }, [negotiations, suppliers]);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Bonificações */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between hover:shadow-md transition-shadow duration-200">
          <div>
            <p className="text-sm font-medium text-slate-500">Bonificações (Mês)</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">R$ {dashboardData.totalBonusesMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="p-3 bg-indigo-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6 text-indigo-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.794 3.391c.917-.267 1.905-.487 2.896-.647M2.25 18.75V7.236A2.25 2.25 0 0 1 4.485 5.006l4.56-2.28a1.125 1.125 0 0 1 1.079 0l4.56 2.28c.452.227.84.536 1.164.928M2.25 18.75V21h19.5V7.236A2.25 2.25 0 0 0 19.515 5.006l-4.56-2.28a1.125 1.125 0 0 0-1.079 0l-4.56 2.28a2.25 2.25 0 0 0-1.164 2.128M12.75 6.75H7.5V18h12" />
            </svg>
          </div>
        </div>

        {/* Card 2: Perdas */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between hover:shadow-md transition-shadow duration-200">
          <div>
            <p className="text-sm font-medium text-slate-500">Perdas (Mês)</p>
            <p className="text-2xl font-bold text-red-600 mt-1">R$ {dashboardData.totalLossesMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="p-3 bg-red-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6 text-red-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.731 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
          </div>
        </div>

        {/* Card 3: Gôndola */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between hover:shadow-md transition-shadow duration-200">
          <div>
            <p className="text-sm font-medium text-slate-500">Contratos Gôndola Ativos</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">R$ {dashboardData.totalActiveShelfPointsValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6 text-emerald-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 0 0 2.25-2.25V10.5M6 15.75V18a2.25 2.25 0 0 0-2.25-2.25V10.5m5.25 5.25H9M6 10.5H18M7.5 7.5h9M18 10.5H6m1.5 4.5H16.5m-10.5 0h6" />
            </svg>
          </div>
        </div>

        {/* Card 4: Índice de Poder */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between hover:shadow-md transition-shadow duration-200">
          <div>
            <p className="text-sm font-medium text-slate-500">Poder de Negociação</p>
            <p className="text-2xl font-bold text-purple-600 mt-1">{dashboardData.negotiationPowerIndex}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-purple-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart: Histórico */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-800 mb-6">Histórico de Ganhos por Negociação</h3>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={negotiationHistoryData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Ganhos']}
              />
              <Line 
                type="monotone" 
                dataKey="gains" 
                stroke="#6366f1" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} 
                activeDot={{ r: 6, fill: '#6366f1' }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Chart: Pie */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-base font-semibold text-slate-800 mb-4">Participação em Negociações</h3>
          <div className="h-[320px] flex flex-col justify-center">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                <Pie
                    data={supplierParticipationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                >
                    {supplierParticipationData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                    ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '12px', color: '#475569'}} />
                </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ranking Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
             <h3 className="text-base font-semibold text-slate-800">Top Fornecedores por Ganhos</h3>
        </div>
        <div className="p-0">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                    <tr>
                        <th className="px-6 py-3 font-medium">Ranking</th>
                        <th className="px-6 py-3 font-medium">Fornecedor</th>
                        <th className="px-6 py-3 font-medium text-right">Total Ganho</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {dashboardData.rankedSuppliers.length === 0 ? (
                         <tr>
                            <td colSpan={3} className="px-6 py-4 text-center text-slate-500">Nenhum dado disponível</td>
                         </tr>
                    ) : (
                        dashboardData.rankedSuppliers.map((sup, index) => (
                            <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 text-slate-500 font-medium">#{index + 1}</td>
                                <td className="px-6 py-4 text-slate-800 font-medium">{sup.name}</td>
                                <td className="px-6 py-4 text-right text-emerald-600 font-semibold">R$ {sup.gain.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;