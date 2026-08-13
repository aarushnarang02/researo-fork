import React, { useState, useEffect } from 'react';
import { GraduationCap, User, Building2, CheckCircle, ArrowLeft, Loader, Save, Edit } from 'lucide-react';
import { API_URL } from '../../constants';
import { CONTENT_LIMITS } from '../../constants/contentLimits';
import CustomFieldsManager, { CustomField } from './CustomFieldsManager';

interface EditProjectSectionProps {
  projectId: string;
  onBack: () => void;
  onSuccess: () => void;
}

interface Project {
  id: string;
  topic?: string;
  techDescription?: string;
  tags?: string[];
  duration?: string;
  deadline?: string;
  isFunded?: boolean;
  allowedApplicantTypes?: ('STUDENT' | 'PROFESSOR' | 'BUSINESS')[];
  eligibility?: string;
  desirable?: string;
  professorCategory?: string;
  professorSubcategory?: string;
  requirements?: string;
  customFields?: {
    fields: CustomField[];
  };
}

const EditProjectSection: React.FC<EditProjectSectionProps> = ({ projectId, onBack, onSuccess }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loadingProject, setLoadingProject] = useState(true);
  const [collaborationTypes, setCollaborationTypes] = useState<Set<'students' | 'professors' | 'industries'>>(new Set(['students']));
  const [activeTypeTab, setActiveTypeTab] = useState<'students' | 'professors' | 'industries'>('students');
  const [formData, setFormData] = useState({
    topic: '',
    techDescription: '',
    tags: '',
    duration: '',
    deadline: '',
    isFunded: false,
    eligibility: '',
    desirable: '',
    requirements: '',
    category: '',
    subcategory: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  // Fetch project data
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/project/${projectId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setProject(data);

          // Initialize collaboration types from project data
          const initialCollaborationTypes = new Set<'students' | 'professors' | 'industries'>();
          if (data.allowedApplicantTypes?.includes('STUDENT')) initialCollaborationTypes.add('students');
          if (data.allowedApplicantTypes?.includes('PROFESSOR')) initialCollaborationTypes.add('professors');
          if (data.allowedApplicantTypes?.includes('BUSINESS')) initialCollaborationTypes.add('industries');

          // If no types are set (old project), default to all types
          if (initialCollaborationTypes.size === 0) {
            initialCollaborationTypes.add('students');
            initialCollaborationTypes.add('professors');
            initialCollaborationTypes.add('industries');
          }

          setCollaborationTypes(initialCollaborationTypes);
          setActiveTypeTab(Array.from(initialCollaborationTypes)[0]);

          // Pre-populate form data
          setFormData({
            topic: data.topic || '',
            techDescription: data.techDescription || '',
            tags: data.tags?.join(', ') || '',
            duration: data.duration || '',
            deadline: data.deadline ? data.deadline.split('T')[0] : '',
            isFunded: data.isFunded || false,
            eligibility: data.eligibility || '',
            desirable: data.desirable || '',
            requirements: data.requirements || '',
            category: data.professorCategory || '',
            subcategory: data.professorSubcategory || ''
          });

          // Load custom fields if they exist
          if (data.customFields && data.customFields.fields) {
            setCustomFields(data.customFields.fields);
          }
        } else {
          setError('Project not found');
        }
      } catch (err) {
        setError('Failed to load project');
      } finally {
        setLoadingProject(false);
      }
    };

    if (projectId) {
      fetchProject();
    }
  }, [projectId]);

  const toggleCollaborationType = (type: 'students' | 'professors' | 'industries') => {
    const newTypes = new Set(collaborationTypes);
    if (newTypes.has(type)) {
      if (newTypes.size > 1) {
        newTypes.delete(type);
        if (activeTypeTab === type) {
          const remainingTypes = Array.from(newTypes);
          setActiveTypeTab(remainingTypes[0]);
        }
      }
    } else {
      newTypes.add(type);
      setActiveTypeTab(type);
    }
    setCollaborationTypes(newTypes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        setError('Not authenticated');
        return;
      }

      const allowedApplicantTypes = Array.from(collaborationTypes).map(type => {
        if (type === 'students') return 'STUDENT';
        if (type === 'professors') return 'PROFESSOR';
        if (type === 'industries') return 'BUSINESS';
        return 'STUDENT';
      });

      const endpoint = `${API_URL}/project/${projectId}/update`;
      const body: any = {
        allowedApplicantTypes,
        topic: formData.topic,
        techDescription: formData.techDescription,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        duration: formData.duration,
        deadline: formData.deadline,
        isFunded: formData.isFunded,
      };

      if (collaborationTypes.has('students')) {
        body.eligibility = formData.eligibility;
        body.desirable = formData.desirable;
      }

      if (collaborationTypes.has('professors')) {
        body.professorCategory = formData.category;
        body.professorSubcategory = formData.subcategory;
      }

      if (collaborationTypes.has('industries')) {
        body.requirements = formData.requirements;
      }

      // Add custom fields if any
      if (customFields.length > 0) {
        body.customFields = {
          fields: customFields
        };
      }

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        onSuccess();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to update project');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingProject) {
    return (
      <div className="bg-white rounded-3xl border border-navy-300 p-12">
        <div className="flex items-center justify-center">
          <Loader className="h-8 w-8 animate-spin text-amber-600" />
        </div>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="bg-white rounded-3xl border border-navy-300 p-12">
        <div className="text-center">
          <p className="text-amber-600 text-lg mb-4">{error}</p>
          <button
            onClick={onBack}
            className="text-amber-600 hover:text-amber-700 font-medium"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-navy-300 overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      {/* Header */}
      <div className="px-8 py-6 border-b border-green-100" style={{ background: 'linear-gradient(135deg, #ECFDF3, #D1FADF)' }}>
        <button
          onClick={onBack}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span className="font-medium">Back to Projects</span>
        </button>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #12B76A, #15803d)' }}>
            <Edit className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-display text-gray-900">Edit Project</h1>
            <p className="text-gray-600 mt-1">Update your project details</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div className="p-8 space-y-8">
          {error && (
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl">
              {error}
            </div>
          )}

          {/* Collaboration Types */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Who can apply? *
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => toggleCollaborationType('students')}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl border-2 transition-all ${
                  collaborationTypes.has('students')
                    ? 'border-amber-500 bg-amber-50 text-amber-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <GraduationCap className="h-5 w-5" />
                <span className="font-medium">Students</span>
                {collaborationTypes.has('students') && <CheckCircle className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => toggleCollaborationType('professors')}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl border-2 transition-all ${
                  collaborationTypes.has('professors')
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <User className="h-5 w-5" />
                <span className="font-medium">Professors</span>
                {collaborationTypes.has('professors') && <CheckCircle className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => toggleCollaborationType('industries')}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl border-2 transition-all ${
                  collaborationTypes.has('industries')
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Building2 className="h-5 w-5" />
                <span className="font-medium">Industries</span>
                {collaborationTypes.has('industries') && <CheckCircle className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Basic Information */}
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900 pb-2 border-b">Basic Information</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Project Title * <span className="text-gray-400 font-normal">({formData.topic.length}/{CONTENT_LIMITS.PROJECT_TITLE_INPUT})</span></label>
              <input
                type="text"
                required
                maxLength={CONTENT_LIMITS.PROJECT_TITLE_INPUT}
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="Enter project title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description * <span className="text-gray-400 font-normal">({formData.techDescription.length}/{CONTENT_LIMITS.PROJECT_DESC_INPUT})</span>
              </label>
              <textarea
                required
                rows={6}
                maxLength={CONTENT_LIMITS.PROJECT_DESC_INPUT}
                value={formData.techDescription}
                onChange={(e) => setFormData({ ...formData, techDescription: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="Describe your project in detail..."
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="e.g., 6 months"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deadline</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="e.g., Machine Learning, AI, Research"
              />
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="isFunded"
                checked={formData.isFunded}
                onChange={(e) => setFormData({ ...formData, isFunded: e.target.checked })}
                className="w-5 h-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
              />
              <label htmlFor="isFunded" className="text-sm font-medium text-gray-700">
                This project is funded
              </label>
            </div>

            {/* Custom Fields for Basic Information */}
            <div className="pt-4 border-t border-gray-200">
              <CustomFieldsManager
                fields={customFields}
                onChange={setCustomFields}
                availablePlacements={['global']}
                section="basic"
              />
            </div>
          </div>

          {/* Type-specific fields - Tabbed Interface */}
          {collaborationTypes.size > 0 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 pb-2 border-b">Applicant-Specific Requirements</h2>

              {/* Tabs */}
              <div className="border-b border-gray-200">
                <div className="flex space-x-1">
                  {collaborationTypes.has('students') && (
                    <button
                      type="button"
                      onClick={() => setActiveTypeTab('students')}
                      className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-medium transition-colors ${
                        activeTypeTab === 'students'
                          ? 'border-amber-500 text-amber-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <GraduationCap className="h-5 w-5" />
                      <span>Students</span>
                    </button>
                  )}
                  {collaborationTypes.has('professors') && (
                    <button
                      type="button"
                      onClick={() => setActiveTypeTab('professors')}
                      className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-medium transition-colors ${
                        activeTypeTab === 'professors'
                          ? 'border-purple-500 text-purple-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <User className="h-5 w-5" />
                      <span>Professors</span>
                    </button>
                  )}
                  {collaborationTypes.has('industries') && (
                    <button
                      type="button"
                      onClick={() => setActiveTypeTab('industries')}
                      className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-medium transition-colors ${
                        activeTypeTab === 'industries'
                          ? 'border-green-500 text-green-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Building2 className="h-5 w-5" />
                      <span>Industries</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Tab Content */}
              <div className="space-y-6">
                {activeTypeTab === 'students' && collaborationTypes.has('students') && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Eligibility Criteria</label>
                      <textarea
                        rows={4}
                        value={formData.eligibility}
                        onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        placeholder="Specify eligibility requirements for students..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Desirable Skills</label>
                      <textarea
                        rows={4}
                        value={formData.desirable}
                        onChange={(e) => setFormData({ ...formData, desirable: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        placeholder="List desired skills and qualifications..."
                      />
                    </div>
                  </div>
                )}

                {activeTypeTab === 'professors' && collaborationTypes.has('professors') && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Computer Science, Physics"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subcategory</label>
                      <input
                        type="text"
                        value={formData.subcategory}
                        onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Machine Learning, Quantum Computing"
                      />
                    </div>
                  </div>
                )}

                {activeTypeTab === 'industries' && collaborationTypes.has('industries') && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Industry Requirements</label>
                      <textarea
                        rows={4}
                        value={formData.requirements}
                        onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Specify what you're looking for from industry partners..."
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Custom Fields for Applicant-Specific Requirements */}
              <div className="pt-4 border-t border-gray-200">
                <CustomFieldsManager
                  fields={customFields}
                  onChange={setCustomFields}
                  availablePlacements={[
                    'global',
                    ...(collaborationTypes.has('students') ? ['students' as const] : []),
                    ...(collaborationTypes.has('professors') ? ['professors' as const] : []),
                    ...(collaborationTypes.has('industries') ? ['industries' as const] : [])
                  ]}
                  section="applicant-specific"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-gray-50 border-t flex justify-end space-x-4">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 text-white rounded-xl transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2" style={{ background: 'linear-gradient(135deg, #12345C, #12345C)' }}
          >
            <Save className="h-5 w-5" />
            <span>{loading ? 'Updating...' : 'Update Project'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProjectSection;
