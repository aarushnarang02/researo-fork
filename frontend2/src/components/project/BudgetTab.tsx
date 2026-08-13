import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Trash2, Edit2, X, Lock, TrendingUp, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { API_URL } from '../../constants';

interface BudgetTabProps {
  project: any;
  currentUser: any;
}

const CATEGORIES = ['equipment', 'travel', 'personnel', 'materials', 'software', 'publications', 'other'];
const COLORS = ['#2F5A8C', '#2F5A8C', '#12B76A', '#D4A017', '#2F5A8C', '#2F5A8C', '#64768B'];

const BudgetTab: React.FC<BudgetTabProps> = ({ project, currentUser }) => {
  const [items, setItems] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState({ category: 'equipment', description: '', amount: '', type: 'planned', date: '' });

  const token = localStorage.getItem('token');
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
  const isLeader = project.professorId === currentUser.id || project.businessId === currentUser.id || project.studentId === currentUser.id;

  useEffect(() => { fetchBudget(); }, []);

  const fetchBudget = async () => {
    setLoading(true);
    try {
      const [itemsRes, summaryRes] = await Promise.all([
        fetch(`${API_URL}/project/${project.id}/budget?userId=${currentUser.id}`, { headers }),
        fetch(`${API_URL}/project/${project.id}/budget/summary?userId=${currentUser.id}`, { headers }),
      ]);

      if (itemsRes.status === 403) {
        setHasAccess(false);
        setLoading(false);
        return;
      }

      if (itemsRes.ok) setItems(await itemsRes.json());
      if (summaryRes.ok) setSummary(await summaryRes.json());
    } catch (error) {
      console.error('Failed to fetch budget:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.description || !form.amount) return;
    try {
      const url = editingItem
        ? `${API_URL}/project/${project.id}/budget/${editingItem.id}`
        : `${API_URL}/project/${project.id}/budget`;
      const method = editingItem ? 'PATCH' : 'POST';
      const body = editingItem
        ? { ...form, amount: parseFloat(form.amount) }
        : { ...form, amount: parseFloat(form.amount), addedById: currentUser.id, addedByName: currentUser.name, requesterId: currentUser.id };

      const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
      if (res.ok) {
        setShowForm(false);
        setEditingItem(null);
        setForm({ category: 'equipment', description: '', amount: '', type: 'planned', date: '' });
        fetchBudget();
      }
    } catch (error) {
      console.error('Failed to save budget item:', error);
    }
  };

  const handleDelete = async (itemId: string) => {
    if (!confirm('Delete this budget entry?')) return;
    try {
      await fetch(`${API_URL}/project/${project.id}/budget/${itemId}`, { method: 'DELETE', headers });
      fetchBudget();
    } catch (error) {
      console.error('Failed to delete budget item:', error);
    }
  };

  const startEdit = (item: any) => {
    setEditingItem(item);
    setForm({
      category: item.category,
      description: item.description,
      amount: item.amount.toString(),
      type: item.type,
      date: item.date ? new Date(item.date).toISOString().split('T')[0] : '',
    });
    setShowForm(true);
  };

  const formatCurrency = (val: number) => `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <Lock className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Budget Access Restricted</h3>
        <p className="text-gray-500">Contact the project leader to gain access to budget information.</p>
      </div>
    );
  }

  const categoryData = summary?.categories
    ? Object.entries(summary.categories).map(([cat, vals]: [string, any]) => ({
        name: cat.charAt(0).toUpperCase() + cat.slice(1),
        planned: vals.planned,
        actual: vals.actual,
      }))
    : [];

  const pieData = summary?.categories
    ? Object.entries(summary.categories)
        .filter(([, vals]: [string, any]) => vals.actual > 0)
        .map(([cat, vals]: [string, any]) => ({
          name: cat.charAt(0).toUpperCase() + cat.slice(1),
          value: vals.actual,
        }))
    : [];

  const utilization = summary && summary.totalPlanned > 0
    ? Math.round((summary.totalActual / summary.totalPlanned) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">Budget & Expenses</h2>
        {isLeader && (
          <button
            onClick={() => { setShowForm(true); setEditingItem(null); setForm({ category: 'equipment', description: '', amount: '', type: 'planned', date: '' }); }}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            <span>Add Entry</span>
          </button>
        )}
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <p className="text-sm text-blue-600 font-medium">Total Planned</p>
            <p className="text-2xl font-semibold text-blue-900">{formatCurrency(summary.totalPlanned)}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 border border-red-100">
            <p className="text-sm text-red-600 font-medium">Total Spent</p>
            <p className="text-2xl font-semibold text-red-900">{formatCurrency(summary.totalActual)}</p>
          </div>
          <div className={`rounded-xl p-4 border ${summary.remaining >= 0 ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
            <p className={`text-sm font-medium ${summary.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>Remaining</p>
            <div className="flex items-center space-x-1">
              {summary.remaining >= 0 ? <TrendingUp className="h-5 w-5 text-green-600" /> : <TrendingDown className="h-5 w-5 text-red-600" />}
              <p className={`text-2xl font-semibold ${summary.remaining >= 0 ? 'text-green-900' : 'text-red-900'}`}>{formatCurrency(Math.abs(summary.remaining))}</p>
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
            <p className="text-sm text-purple-600 font-medium">Utilization</p>
            <p className="text-2xl font-semibold text-purple-900">{utilization}%</p>
            <div className="w-full bg-purple-200 rounded-full h-2 mt-2">
              <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${Math.min(utilization, 100)}%` }}></div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      {(categoryData.length > 0 || pieData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {categoryData.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Planned vs Actual by Category</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(val: number) => formatCurrency(val)} />
                  <Legend />
                  <Bar dataKey="planned" fill="#2F5A8C" name="Planned" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" fill="#2F5A8C" name="Actual" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          {pieData.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatCurrency(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{editingItem ? 'Edit Entry' : 'Add Budget Entry'}</h3>
            <button onClick={() => { setShowForm(false); setEditingItem(null); }} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm">
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
              <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm">
                <option value="planned">Planned</option>
                <option value="actual">Actual</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Budget item description" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button onClick={handleSubmit} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">{editingItem ? 'Update' : 'Add Entry'}</button>
          </div>
        </div>
      )}

      {/* Budget Entries Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Budget Entries</h3>
        </div>
        {items.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No budget entries yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Added By</th>
                  {isLeader && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900 capitalize">{item.category}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{item.description}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatCurrency(item.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${item.type === 'planned' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{item.date ? new Date(item.date).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{item.addedByName || '-'}</td>
                    {isLeader && (
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">
                          <button onClick={() => startEdit(item)} className="text-gray-400 hover:text-blue-600"><Edit2 className="h-4 w-4" /></button>
                          <button onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetTab;
