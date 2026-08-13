import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Link2,
  ChevronDown,
  ChevronUp,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { API_URL } from '../../constants';

interface Publication {
  id: string;
  title: string;
  authors: string;
  venue: string;
  doi: string;
  url: string;
  publishDate: string;
  status: string;
  abstract: string;
  addedById: string;
  createdAt: string;
}

interface PublicationsTabProps {
  project: any;
  currentUser: any;
}

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'published', label: 'Published' },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'draft':
      return 'bg-gray-100 text-gray-700';
    case 'submitted':
      return 'bg-yellow-100 text-yellow-700';
    case 'under_review':
      return 'bg-blue-100 text-blue-700';
    case 'published':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'draft':
      return 'Draft';
    case 'submitted':
      return 'Submitted';
    case 'under_review':
      return 'Under Review';
    case 'published':
      return 'Published';
    default:
      return status;
  }
};

const getAuthHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token'),
  'Content-Type': 'application/json',
});

const EMPTY_FORM = {
  title: '',
  authors: '',
  venue: '',
  doi: '',
  url: '',
  publishDate: '',
  status: 'draft',
  abstract: '',
};

const PublicationsTab: React.FC<PublicationsTabProps> = ({ project, currentUser }) => {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPub, setEditingPub] = useState<Publication | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [expandedAbstracts, setExpandedAbstracts] = useState<Set<string>>(new Set());
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const isLeader =
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id;
  const canManage = isLeader || currentUser.role === 'admin';

  const fetchPublications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/project/${project.id}/publications`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setPublications(data);
        setError('');
      } else {
        setError('Failed to load publications');
      }
    } catch {
      setError('Failed to load publications');
    } finally {
      setLoading(false);
    }
  }, [project.id]);

  useEffect(() => {
    fetchPublications();
  }, [fetchPublications]);

  const openAddModal = () => {
    setEditingPub(null);
    setFormData(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (pub: Publication) => {
    setEditingPub(pub);
    setFormData({
      title: pub.title || '',
      authors: pub.authors || '',
      venue: pub.venue || '',
      doi: pub.doi || '',
      url: pub.url || '',
      publishDate: pub.publishDate ? pub.publishDate.split('T')[0] : '',
      status: pub.status || 'draft',
      abstract: pub.abstract || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPub(null);
    setFormData(EMPTY_FORM);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setSubmitting(true);
    try {
      const body = editingPub
        ? { ...formData }
        : { ...formData, addedById: currentUser.id };

      const url = editingPub
        ? `${API_URL}/project/${project.id}/publications/${editingPub.id}`
        : `${API_URL}/project/${project.id}/publications`;

      const res = await fetch(url, {
        method: editingPub ? 'PATCH' : 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await fetchPublications();
        closeModal();
      } else {
        setError('Failed to save publication');
      }
    } catch {
      setError('Failed to save publication');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (pubId: string) => {
    try {
      const res = await fetch(`${API_URL}/project/${project.id}/publications/${pubId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setPublications((prev) => prev.filter((p) => p.id !== pubId));
        setDeleteConfirmId(null);
      } else {
        setError('Failed to delete publication');
      }
    } catch {
      setError('Failed to delete publication');
    }
  };

  const toggleAbstract = (pubId: string) => {
    setExpandedAbstracts((prev) => {
      const next = new Set(prev);
      if (next.has(pubId)) {
        next.delete(pubId);
      } else {
        next.add(pubId);
      }
      return next;
    });
  };

  // Stats
  const statusCounts = publications.reduce(
    (acc, pub) => {
      acc[pub.status] = (acc[pub.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 text-red-500 animate-spin" />
        <span className="ml-3 text-gray-600 font-medium">Loading publications...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Publications</h2>
          <p className="text-sm text-gray-500 mt-1">
            {publications.length} publication{publications.length !== 1 ? 's' : ''} total
          </p>
        </div>
        {canManage && (
          <button
            onClick={openAddModal}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all font-medium shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add Publication</span>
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

      {/* Stats */}
      {publications.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {STATUS_OPTIONS.map((s) => (
            <div
              key={s.value}
              className="bg-white rounded-xl border border-gray-200 p-3 text-center"
            >
              <p className="text-2xl font-semibold text-gray-900">
                {statusCounts[s.value] || 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Publications List */}
      {publications.length === 0 ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <BookOpen className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No publications yet</h3>
          <p className="text-gray-500 text-sm mb-4">
            Track research papers, conference submissions, and published work here.
          </p>
          {canManage && (
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all font-medium"
            >
              Add First Publication
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {publications.map((pub) => (
            <div
              key={pub.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-base font-semibold text-gray-900 truncate">
                      {pub.title}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getStatusBadge(
                        pub.status
                      )}`}
                    >
                      {getStatusLabel(pub.status)}
                    </span>
                  </div>

                  {pub.authors && (
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-medium text-gray-700">Authors:</span> {pub.authors}
                    </p>
                  )}

                  {pub.venue && (
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-medium text-gray-700">Venue:</span> {pub.venue}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    {pub.publishDate && (
                      <span className="text-xs text-gray-500">
                        Published: {new Date(pub.publishDate).toLocaleDateString()}
                      </span>
                    )}

                    {pub.doi && (
                      <a
                        href={
                          pub.doi.startsWith('http')
                            ? pub.doi
                            : `https://doi.org/${pub.doi}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs text-red-600 hover:text-red-700 font-medium"
                      >
                        <Link2 className="h-3 w-3" />
                        <span>DOI: {pub.doi}</span>
                      </a>
                    )}

                    {pub.url && (
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs text-red-600 hover:text-red-700 font-medium"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>View Link</span>
                      </a>
                    )}
                  </div>

                  {/* Abstract toggle */}
                  {pub.abstract && (
                    <div className="mt-3">
                      <button
                        onClick={() => toggleAbstract(pub.id)}
                        className="inline-flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700 font-medium"
                      >
                        {expandedAbstracts.has(pub.id) ? (
                          <>
                            <ChevronUp className="h-3 w-3" />
                            <span>Hide Abstract</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3" />
                            <span>Show Abstract</span>
                          </>
                        )}
                      </button>
                      {expandedAbstracts.has(pub.id) && (
                        <p className="mt-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-3 leading-relaxed">
                          {pub.abstract}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                {canManage && (
                  <div className="flex items-center space-x-1 ml-4 flex-shrink-0">
                    <button
                      onClick={() => openEditModal(pub)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    {deleteConfirmId === pub.id ? (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleDelete(pub.id)}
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
                        onClick={() => setDeleteConfirmId(pub.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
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
                {editingPub ? 'Edit Publication' : 'Add Publication'}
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
                  placeholder="Publication title"
                  required
                />
              </div>

              {/* Authors */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Authors
                </label>
                <input
                  type="text"
                  value={formData.authors}
                  onChange={(e) => setFormData({ ...formData, authors: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                  placeholder="e.g. Smith J., Doe A., Lee K."
                />
              </div>

              {/* Venue */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Venue / Conference
                </label>
                <input
                  type="text"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                  placeholder="e.g. IEEE CVPR 2025"
                />
              </div>

              {/* DOI and URL row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    DOI
                  </label>
                  <input
                    type="text"
                    value={formData.doi}
                    onChange={(e) => setFormData({ ...formData, doi: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                    placeholder="10.1000/xyz123"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL
                  </label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                    placeholder="https://..."
                  />
                </div>
              </div>

              {/* Publish Date and Status row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={formData.publishDate}
                    onChange={(e) =>
                      setFormData({ ...formData, publishDate: e.target.value })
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
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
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

              {/* Abstract */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Abstract
                </label>
                <textarea
                  value={formData.abstract}
                  onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm resize-none"
                  rows={4}
                  placeholder="Enter abstract..."
                />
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
                  <span>{editingPub ? 'Update' : 'Add'} Publication</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicationsTab;
