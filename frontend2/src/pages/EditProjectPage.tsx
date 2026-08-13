import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GraduationCap, User, Building2, CheckCircle, ArrowLeft, Loader } from 'lucide-react';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import { API_URL } from '../constants';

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
}

const EditProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();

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

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        navigate('/dashboard');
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
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <Loader className="h-8 w-8 animate-spin text-red-600" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-danger-600 text-lg">{error}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="mt-4 text-red-600 hover:text-red-700 font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back
          </button>
          <h1 className="text-3xl font-semibold text-gray-900">Edit Project</h1>
          <p className="text-gray-600 mt-2">Update your project details</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md">
          <div className="p-8 space-y-8">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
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
                  className={`flex items-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all ${
                    collaborationTypes.has('students')
                      ? 'border-red-500 bg-red-50 text-red-700'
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
                  className={`flex items-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all ${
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
                  className={`flex items-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all ${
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
              <h2 className="text-xl font-semibold text-gray-900 pb-2 border-b">Basic Information</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Title *</label>
                <input
                  type="text"
                  required
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Enter project title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <textarea
                  required
                  rows={6}
                  value={formData.techDescription}
                  onChange={(e) => setFormData({ ...formData, techDescription: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="e.g., 6 months"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Deadline</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="e.g., Machine Learning, AI, Research"
                />
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="isFunded"
                  checked={formData.isFunded}
                  onChange={(e) => setFormData({ ...formData, isFunded: e.target.checked })}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <label htmlFor="isFunded" className="text-sm font-medium text-gray-700">
                  This project is funded
                </label>
              </div>
            </div>

            {/* Type-specific fields - Tabbed Interface */}
            {collaborationTypes.size > 0 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 pb-2 border-b">Applicant-Specific Requirements</h2>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                  <div className="flex space-x-1">
                    {collaborationTypes.has('students') && (
                      <button
                        type="button"
                        onClick={() => setActiveTypeTab('students')}
                        className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-medium transition-colors ${
                          activeTypeTab === 'students'
                            ? 'border-red-500 text-red-600'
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
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          placeholder="Specify eligibility requirements for students..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Desirable Skills</label>
                        <textarea
                          rows={4}
                          value={formData.desirable}
                          onChange={(e) => setFormData({ ...formData, desirable: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          placeholder="e.g., Computer Science, Physics"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Subcategory</label>
                        <input
                          type="text"
                          value={formData.subcategory}
                          onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Specify what you're looking for from industry partners..."
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-8 py-6 bg-gray-50 border-t flex justify-end space-x-4 rounded-b-xl">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Update Project'}
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default EditProjectPage;
