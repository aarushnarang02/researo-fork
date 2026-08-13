import React, { useState, useEffect } from 'react';
import { Save, Trash2, AlertTriangle, Shield, ToggleLeft, ToggleRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../constants';

interface SettingsTabProps {
  project: any;
  currentUser: any;
  onProjectUpdate: () => void;
}

const SettingsTab: React.FC<SettingsTabProps> = ({ project, currentUser, onProjectUpdate }) => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const [generalForm, setGeneralForm] = useState({
    topic: project.topic || '',
    content: project.content || '',
    tags: (project.tags || []).join(', '),
    duration: project.duration || '',
    deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
  });

  const [fundingForm, setFundingForm] = useState({
    isFunded: project.isFunded || false,
    fundDetails: project.fundDetails || '',
  });

  const [statusForm, setStatusForm] = useState(project.status || 'OPEN');

  const token = localStorage.getItem('token');
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
  const isLeader = project.professorId === currentUser.id || project.businessId === currentUser.id || project.studentId === currentUser.id;

  useEffect(() => {
    if (isLeader) fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/team`, { headers });
      if (res.ok) {
        const data = await res.json();
        setMembers(data.members || []);
      }
    } catch (error) {
      console.error('Failed to fetch members:', error);
    }
  };

  const saveGeneral = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/update`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          topic: generalForm.topic,
          content: generalForm.content,
          techDescription: generalForm.content,
          tags: generalForm.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
          duration: generalForm.duration,
          deadline: generalForm.deadline || null,
        }),
      });
      if (res.ok) onProjectUpdate();
    } catch (error) {
      console.error('Failed to save:', error);
    } finally {
      setSaving(false);
    }
  };

  const saveFunding = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/update`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ isFunded: fundingForm.isFunded, fundDetails: fundingForm.fundDetails }),
      });
      if (res.ok) onProjectUpdate();
    } catch (error) {
      console.error('Failed to save:', error);
    } finally {
      setSaving(false);
    }
  };

  const saveStatus = async () => {
    if (statusForm === 'CLOSED' && !confirm('Are you sure you want to close this project? This cannot be easily undone.')) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/update`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: statusForm }),
      });
      if (res.ok) onProjectUpdate();
    } catch (error) {
      console.error('Failed to save:', error);
    } finally {
      setSaving(false);
    }
  };

  const toggleBudgetAccess = async (memberId: string) => {
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/team/${memberId}/budget-access`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ requesterId: currentUser.id }),
      });
      if (res.ok) {
        setMembers(prev => prev.map(m => m.id === memberId ? { ...m, canViewBudget: !m.canViewBudget } : m));
      }
    } catch (error) {
      console.error('Failed to toggle budget access:', error);
    }
  };

  const handleDeleteProject = async () => {
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/delete`, { method: 'DELETE', headers });
      if (res.ok) navigate('/dashboard');
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  };

  if (!isLeader) {
    return (
      <div className="text-center py-16">
        <Shield className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Restricted</h3>
        <p className="text-gray-500">Only the project leader can access settings.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-semibold text-gray-900">Project Settings</h2>

      {/* General Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">General Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project Title</label>
            <input type="text" value={generalForm.topic} onChange={e => setGeneralForm({ ...generalForm, topic: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={4} value={generalForm.content} onChange={e => setGeneralForm({ ...generalForm, content: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
              <input type="text" value={generalForm.tags} onChange={e => setGeneralForm({ ...generalForm, tags: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
              <input type="text" value={generalForm.duration} onChange={e => setGeneralForm({ ...generalForm, duration: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
              <input type="date" value={generalForm.deadline} onChange={e => setGeneralForm({ ...generalForm, deadline: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
            </div>
          </div>
          <div className="flex justify-end">
            <button onClick={saveGeneral} disabled={saving} className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm font-medium">
              <Save className="h-4 w-4" /><span>Save Changes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Funding Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Funding</h3>
        <div className="space-y-4">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input type="checkbox" checked={fundingForm.isFunded} onChange={e => setFundingForm({ ...fundingForm, isFunded: e.target.checked })}
              className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500" />
            <span className="text-sm font-medium text-gray-700">This project is funded</span>
          </label>
          {fundingForm.isFunded && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Funding Details</label>
              <textarea rows={3} value={fundingForm.fundDetails} onChange={e => setFundingForm({ ...fundingForm, fundDetails: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm" />
            </div>
          )}
          <div className="flex justify-end">
            <button onClick={saveFunding} disabled={saving} className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm font-medium">
              <Save className="h-4 w-4" /><span>Save</span>
            </button>
          </div>
        </div>
      </div>

      {/* Project Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Status</h3>
        <div className="flex items-center space-x-4">
          {['OPEN', 'ONGOING', 'CLOSED'].map(status => (
            <button
              key={status}
              onClick={() => setStatusForm(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                statusForm === status
                  ? status === 'OPEN' ? 'bg-green-100 text-green-700 border-green-300'
                    : status === 'ONGOING' ? 'bg-blue-100 text-blue-700 border-blue-300'
                    : 'bg-gray-100 text-gray-700 border-gray-300'
                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {status}
            </button>
          ))}
          <button onClick={saveStatus} disabled={saving || statusForm === project.status}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm font-medium">
            Update Status
          </button>
        </div>
      </div>

      {/* Budget Permissions */}
      {members.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Visibility</h3>
          <p className="text-sm text-gray-500 mb-4">Control which team members can view budget information.</p>
          <div className="space-y-3">
            {members.filter(m => !m.isLeader).map(member => (
              <div key={member.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-gray-900">{member.fullName}</p>
                  <p className="text-xs text-gray-500 capitalize">{member.role}</p>
                </div>
                <button onClick={() => toggleBudgetAccess(member.id)} className="text-gray-400 hover:text-gray-600">
                  {member.canViewBudget
                    ? <ToggleRight className="h-8 w-8 text-green-500" />
                    : <ToggleLeft className="h-8 w-8 text-gray-300" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Danger Zone */}
      <div className="bg-white rounded-xl border-2 border-red-200 p-6">
        <h3 className="text-lg font-semibold text-red-600 mb-2 flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5" /><span>Danger Zone</span>
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          This action cannot be undone. All project data including documents, milestones, budget entries, and publications will be permanently deleted.
        </p>
        {!showDeleteConfirm ? (
          <button onClick={() => setShowDeleteConfirm(true)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">
            <span className="flex items-center space-x-2"><Trash2 className="h-4 w-4" /><span>Delete Project</span></span>
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-700">Type <strong>{project.topic}</strong> to confirm:</p>
            <input type="text" value={deleteConfirmText} onChange={e => setDeleteConfirmText(e.target.value)}
              placeholder="Type project name to confirm"
              className="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 text-sm" />
            <div className="flex items-center space-x-3">
              <button onClick={handleDeleteProject} disabled={deleteConfirmText !== project.topic}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm font-medium">
                Permanently Delete
              </button>
              <button onClick={() => { setShowDeleteConfirm(false); setDeleteConfirmText(''); }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm font-medium">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsTab;
