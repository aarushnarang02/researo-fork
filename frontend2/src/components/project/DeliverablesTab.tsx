import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle,
  Plus,
  Edit3,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  Calendar,
  User,
  Clock,
  Upload,
  Paperclip,
  Play,
  Send,
} from 'lucide-react';
import { API_URL } from '../../constants';

interface Deliverable {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  submittedAt: string | null;
  status: string;
  assignedToId: string;
  assignedToName: string;
  documentId: string | null;
  createdAt: string;
}

interface TeamMember {
  id: string;
  userId?: string;
  fullName?: string;
  companyName?: string;
  name?: string;
  role?: string;
}

interface DeliverablesTabProps {
  project: any;
  currentUser: any;
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'approved', label: 'Approved' },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-gray-100 text-gray-700';
    case 'in_progress':
      return 'bg-blue-100 text-blue-700';
    case 'submitted':
      return 'bg-yellow-100 text-yellow-700';
    case 'approved':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'in_progress':
      return 'In Progress';
    case 'submitted':
      return 'Submitted';
    case 'approved':
      return 'Approved';
    default:
      return status;
  }
};

const getAuthHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token'),
  'Content-Type': 'application/json',
});

const isOverdue = (dueDate: string, status: string) => {
  if (!dueDate || status === 'approved') return false;
  return new Date(dueDate) < new Date();
};

const EMPTY_FORM = {
  title: '',
  description: '',
  dueDate: '',
  assignedToId: '',
  assignedToName: '',
  status: 'pending',
  documentId: '',
};

const DeliverablesTab: React.FC<DeliverablesTabProps> = ({ project, currentUser }) => {
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDel, setEditingDel] = useState<Deliverable | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [submitModal, setSubmitModal] = useState<{ deliverableId: string; title: string } | null>(null);
  const [submitFile, setSubmitFile] = useState<File | null>(null);
  const [submitUploading, setSubmitUploading] = useState(false);

  const isLeader =
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id;
  const canManage = isLeader || currentUser.role === 'admin';

  const fetchDeliverables = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/project/${project.id}/deliverables`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setDeliverables(data);
        setError('');
      } else {
        setError('Failed to load deliverables');
      }
    } catch {
      setError('Failed to load deliverables');
    } finally {
      setLoading(false);
    }
  }, [project.id]);

  const fetchTeamMembers = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/team`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setTeamMembers(data.members || []);
      }
    } catch {
      // Team fetch is non-critical, silently fail
    }
  }, [project.id]);

  useEffect(() => {
    fetchDeliverables();
    fetchTeamMembers();
  }, [fetchDeliverables, fetchTeamMembers]);

  const getMemberName = (member: TeamMember) => {
    return member.fullName || member.companyName || member.name || 'Unknown';
  };

  const openAddModal = () => {
    setEditingDel(null);
    setFormData(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (del: Deliverable) => {
    setEditingDel(del);
    setFormData({
      title: del.title || '',
      description: del.description || '',
      dueDate: del.dueDate ? del.dueDate.split('T')[0] : '',
      assignedToId: del.assignedToId || '',
      assignedToName: del.assignedToName || '',
      status: del.status || 'pending',
      documentId: del.documentId || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDel(null);
    setFormData(EMPTY_FORM);
  };

  const handleAssigneeChange = (memberId: string) => {
    const member = teamMembers.find((m) => m.id === memberId);
    setFormData({
      ...formData,
      assignedToId: member?.userId || memberId,
      assignedToName: member ? getMemberName(member) : '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setSubmitting(true);
    try {
      const body: any = { ...formData };
      // Remove empty documentId
      if (!body.documentId) delete body.documentId;

      const url = editingDel
        ? `${API_URL}/project/${project.id}/deliverables/${editingDel.id}`
        : `${API_URL}/project/${project.id}/deliverables`;

      const res = await fetch(url, {
        method: editingDel ? 'PATCH' : 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await fetchDeliverables();
        closeModal();
      } else {
        setError('Failed to save deliverable');
      }
    } catch {
      setError('Failed to save deliverable');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (delId: string, newStatus: string) => {
    try {
      const body: any = { status: newStatus };
      if (newStatus === 'submitted') {
        body.submittedAt = new Date().toISOString();
      }
      const res = await fetch(`${API_URL}/project/${project.id}/deliverables/${delId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(body),
      });
      if (res.ok) {
        await fetchDeliverables();
      } else {
        setError('Failed to update status');
      }
    } catch {
      setError('Failed to update status');
    }
  };

  const handleDelete = async (delId: string) => {
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/deliverables/${delId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setDeliverables((prev) => prev.filter((d) => d.id !== delId));
        setDeleteConfirmId(null);
      } else {
        setError('Failed to delete deliverable');
      }
    } catch {
      setError('Failed to delete deliverable');
    }
  };

  const handleMemberSubmit = async () => {
    if (!submitModal) return;
    setSubmitUploading(true);
    try {
      let documentId: string | undefined;
      if (submitFile) {
        const formData = new FormData();
        formData.append('file', submitFile);
        formData.append('description', `Deliverable: ${submitModal.title}`);
        formData.append('uploadedById', currentUser.id);
        formData.append('uploadedByType', currentUser.role);
        formData.append('uploadedByName', currentUser.name || '');
        const token = localStorage.getItem('token');
        const docRes = await fetch(`${API_URL}/project/${project.id}/documents`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        if (docRes.ok) {
          const doc = await docRes.json();
          documentId = doc.id;
        }
      }
      const body: any = { status: 'submitted', submittedAt: new Date().toISOString() };
      if (documentId) body.documentId = documentId;
      const res = await fetch(`${API_URL}/project/${project.id}/deliverables/${submitModal.deliverableId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(body),
      });
      if (res.ok) {
        await fetchDeliverables();
        setSubmitModal(null);
        setSubmitFile(null);
      } else {
        setError('Failed to submit deliverable');
      }
    } catch {
      setError('Failed to submit deliverable');
    } finally {
      setSubmitUploading(false);
    }
  };

  // Stats
  const stats = {
    total: deliverables.length,
    pending: deliverables.filter((d) => d.status === 'pending').length,
    in_progress: deliverables.filter((d) => d.status === 'in_progress').length,
    submitted: deliverables.filter((d) => d.status === 'submitted').length,
    approved: deliverables.filter((d) => d.status === 'approved').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 text-red-500 animate-spin" />
        <span className="ml-3 text-gray-600 font-medium">Loading deliverables...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Deliverables</h2>
          <p className="text-sm text-gray-500 mt-1">
            {deliverables.length} deliverable{deliverables.length !== 1 ? 's' : ''} total
          </p>
        </div>
        {canManage && (
          <button
            onClick={openAddModal}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all font-medium shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add Deliverable</span>
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Summary Stats */}
      {deliverables.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-white rounded-xl border border-gray-200 p-3 text-center">
            <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-500 mt-1">Total</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-3 text-center">
            <p className="text-2xl font-semibold text-gray-500">{stats.pending}</p>
            <p className="text-xs text-gray-500 mt-1">Pending</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-3 text-center">
            <p className="text-2xl font-semibold text-blue-600">{stats.in_progress}</p>
            <p className="text-xs text-gray-500 mt-1">In Progress</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-3 text-center">
            <p className="text-2xl font-semibold text-yellow-600">{stats.submitted}</p>
            <p className="text-xs text-gray-500 mt-1">Submitted</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-3 text-center">
            <p className="text-2xl font-semibold text-green-600">{stats.approved}</p>
            <p className="text-xs text-gray-500 mt-1">Approved</p>
          </div>
        </div>
      )}

      {/* Deliverables List */}
      {deliverables.length === 0 ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <CheckCircle className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No deliverables defined yet
          </h3>
          <p className="text-gray-500 text-sm mb-4">
            Define project deliverables, assign team members, and track progress here.
          </p>
          {canManage && (
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all font-medium"
            >
              Add First Deliverable
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {deliverables.map((del) => {
            const overdue = isOverdue(del.dueDate, del.status);

            return (
              <div
                key={del.id}
                className={`bg-white rounded-xl border p-5 hover:shadow-sm transition-shadow ${
                  overdue ? 'border-red-300' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-base font-semibold text-gray-900 truncate">
                        {del.title}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getStatusBadge(
                          del.status
                        )}`}
                      >
                        {getStatusLabel(del.status)}
                      </span>
                      {overdue && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 flex-shrink-0">
                          Overdue
                        </span>
                      )}
                    </div>

                    {del.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {del.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4">
                      {del.assignedToName && (
                        <div className="flex items-center space-x-1.5 text-sm text-gray-600">
                          <User className="h-3.5 w-3.5 text-gray-400" />
                          <span>{del.assignedToName}</span>
                        </div>
                      )}

                      {del.dueDate && (
                        <div
                          className={`flex items-center space-x-1.5 text-sm ${
                            overdue ? 'text-red-600 font-medium' : 'text-gray-600'
                          }`}
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Due: {new Date(del.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}

                      {del.submittedAt && (
                        <div className="flex items-center space-x-1.5 text-sm text-gray-600">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          <span>
                            Submitted: {new Date(del.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
                    {/* Leader controls */}
                    {canManage && (
                      <select
                        value={del.status}
                        onChange={(e) => handleStatusChange(del.id, e.target.value)}
                        className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {canManage && (
                      <button
                        onClick={() => openEditModal(del)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    )}

                    {canManage && (
                      <>
                        {deleteConfirmId === del.id ? (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => handleDelete(del.id)}
                              className="px-2 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(del.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </>
                    )}

                    {/* Assigned member controls */}
                    {!canManage && (
                      del.assignedToId === currentUser.id ||
                      teamMembers.find((m) => m.id === del.assignedToId)?.userId === currentUser.id
                    ) && del.status !== 'approved' && del.status !== 'submitted' && (
                      <>
                        {del.status === 'pending' && (
                          <button
                            onClick={() => handleStatusChange(del.id, 'in_progress')}
                            className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>Start Working</span>
                          </button>
                        )}
                        {del.status === 'in_progress' && (
                          <button
                            onClick={() => { setSubmitFile(null); setSubmitModal({ deliverableId: del.id, title: del.title }); }}
                            className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-xs font-medium rounded-lg transition-colors"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>Submit Work</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Deliverable Modal (for assigned member) */}
      {submitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => !submitUploading && setSubmitModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <button
              onClick={() => !submitUploading && setSubmitModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              disabled={submitUploading}
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <Send className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Submit Deliverable</h3>
                <p className="text-sm text-gray-500 truncate max-w-xs">{submitModal.title}</p>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Attach your work as a file. It will also be saved in the project Documents section.
            </p>

            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-red-400 hover:bg-red-50/30 transition-colors mb-4">
              <input
                type="file"
                className="hidden"
                onChange={(e) => setSubmitFile(e.target.files?.[0] || null)}
                disabled={submitUploading}
              />
              {submitFile ? (
                <div className="flex items-center space-x-2 text-sm text-gray-700">
                  <Paperclip className="h-4 w-4 text-green-600" />
                  <span className="truncate max-w-xs font-medium">{submitFile.name}</span>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-gray-300 mb-2" />
                  <span className="text-sm text-gray-500">Click to attach your work</span>
                  <span className="text-xs text-gray-400 mt-1">Any file type accepted</span>
                </>
              )}
            </label>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleMemberSubmit}
                disabled={submitUploading}
                className="flex-1 flex items-center justify-center space-x-2 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>{submitUploading ? 'Submitting...' : 'Submit'}</span>
              </button>
              <button
                onClick={() => setSubmitModal(null)}
                disabled={submitUploading}
                className="flex-1 py-2.5 border border-gray-300 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={closeModal}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 rounded-t-2xl px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingDel ? 'Edit Deliverable' : 'Add Deliverable'}
              </h3>
              <button
                onClick={closeModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                  placeholder="Deliverable title"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm resize-none"
                  rows={3}
                  placeholder="Describe this deliverable..."
                />
              </div>

              {/* Due Date and Status row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm bg-white"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Assignee */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assign To
                </label>
                {teamMembers.length > 0 ? (
                  <select
                    value={formData.assignedToId}
                    onChange={(e) => handleAssigneeChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm bg-white"
                  >
                    <option value="">-- Select team member --</option>
                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {getMemberName(member)}
                        {member.role ? ` (${member.role})` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div>
                    <input
                      type="text"
                      value={formData.assignedToName}
                      onChange={(e) =>
                        setFormData({ ...formData, assignedToName: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                      placeholder="Assignee name"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      No team members loaded. Enter name manually.
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !formData.title.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingDel ? 'Update' : 'Add'} Deliverable</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliverablesTab;
