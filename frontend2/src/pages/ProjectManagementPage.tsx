import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileText, Users, MessageSquare, Upload, TrendingUp, DollarSign,
  BookOpen, CheckCircle, Calendar, BarChart3, Settings, ArrowLeft, AlertCircle,
  Hash, Clock, GraduationCap, Building2, User, Briefcase
} from 'lucide-react';
import { API_URL } from '../constants';
import { getCurrentUser } from '../lib/auth';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import OverviewTab from '../components/project/OverviewTab';
import TeamTab from '../components/project/TeamTab';
import DocumentsTab from '../components/project/DocumentsTab';
import ProgressTab from '../components/project/ProgressTab';
import CommunicationsTab from '../components/project/CommunicationsTab';
import BudgetTab from '../components/project/BudgetTab';
import PublicationsTab from '../components/project/PublicationsTab';
import DeliverablesTab from '../components/project/DeliverablesTab';
import ReportsTab from '../components/project/ReportsTab';
import SettingsTab from '../components/project/SettingsTab';

const ProjectManagementPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

  const authUser = getCurrentUser();
  const currentUser = {
    id: authUser?.id || '',
    role: authUser?.role || '',
    name: localStorage.getItem('fullName') || localStorage.getItem('companyName') || 'Unknown',
  };

  const isCreator = project && (
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id ||
    project.professor?.id === currentUser.id ||
    project.business?.id === currentUser.id ||
    project.student?.id === currentUser.id
  );

  useEffect(() => {
    fetchProject();
  }, [projectId]);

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
      } else {
        setError('Project not found');
      }
    } catch (err) {
      setError('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const allTabs = [
    { id: 'overview', label: 'Overview', icon: FileText, memberVisible: true },
    { id: 'team', label: 'Team', icon: Users, memberVisible: true },
    { id: 'documents', label: 'Documents', icon: Upload, memberVisible: true },
    { id: 'progress', label: 'Progress', icon: TrendingUp, memberVisible: true },
    { id: 'communications', label: 'Communications', icon: MessageSquare, memberVisible: true },
    { id: 'budget', label: 'Budget', icon: DollarSign, memberVisible: false },
    { id: 'publications', label: 'Publications', icon: BookOpen, memberVisible: true },
    { id: 'deliverables', label: 'Deliverables', icon: CheckCircle, memberVisible: true },
    { id: 'reports', label: 'Reports', icon: BarChart3, memberVisible: true },
    { id: 'settings', label: 'Settings', icon: Settings, memberVisible: false },
  ];
  const tabs = isCreator ? allTabs : allTabs.filter(t => t.memberVisible);

  const getCreatorInfo = () => {
    if (project?.professor) {
      return {
        name: project.professor.fullName,
        organization: [project.professor.department, project.professor.university].filter(Boolean).join(' at '),
        type: 'professor' as const,
        avatar: project.professor.photoUrl || project.professor.imageUrl || null,
      };
    }
    if (project?.business) {
      return {
        name: project.business.companyName,
        organization: project.business.industry || 'Industry',
        type: 'business' as const,
        avatar: project.business.profileImageUrl || null,
      };
    }
    if (project?.student) {
      return {
        name: project.student.fullName,
        organization: project.student.university || '',
        type: 'student' as const,
        avatar: project.student.imageUrl || null,
      };
    }
    if (project?.user) {
      return {
        name: project.user.fullName || project.user.companyName || 'Unknown',
        organization: project.user.university || project.user.department || project.user.industry || '',
        type: (project.type === 'PROFESSOR_PROJECT' ? 'professor' : project.type === 'BUSINESS_PROJECT' ? 'business' : 'student') as 'professor' | 'business' | 'student',
        avatar: project.user.photoUrl || project.user.imageUrl || project.user.profileImageUrl || null,
      };
    }
    return { name: 'Unknown', organization: '', type: 'student' as const, avatar: null };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading project...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Not Found</h2>
            <p className="text-gray-600 mb-6">{error || 'This project does not exist or you do not have access to it.'}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const creatorInfo = getCreatorInfo();

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab project={project} />;
      case 'team':
        return <TeamTab project={project} currentUser={currentUser} />;
      case 'documents':
        return <DocumentsTab project={project} currentUser={currentUser} />;
      case 'progress':
        return <ProgressTab project={project} currentUser={currentUser} />;
      case 'communications':
        return <CommunicationsTab project={project} currentUser={currentUser} />;
      case 'budget':
        return <BudgetTab project={project} currentUser={currentUser} />;
      case 'publications':
        return <PublicationsTab project={project} currentUser={currentUser} />;
      case 'deliverables':
        return <DeliverablesTab project={project} currentUser={currentUser} />;
      case 'reports':
        return <ReportsTab project={project} currentUser={currentUser} />;
      case 'settings':
        return <SettingsTab project={project} currentUser={currentUser} onProjectUpdate={fetchProject} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span className="font-medium">Back to Dashboard</span>
        </button>

        {/* Project Header */}
        <div className="bg-white rounded-2xl border border-gray-200 mb-6 overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 4px 8px rgba(34,42,53,0.05)' }}>
          {/* Creator row */}
          <div className="px-6 pt-6 pb-4 border-b border-gray-100">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0 flex-1">
                {/* Avatar with gradient ring */}
                {(() => {
                  const ring = creatorInfo.type === 'professor' ? 'linear-gradient(135deg, #c4b5fd, #a78bfa)' :
                               creatorInfo.type === 'business'  ? 'linear-gradient(135deg, #6ee7b7, #34d399)' :
                                                                  'linear-gradient(135deg, #93c5fd, #60a5fa)';
                  const CreatorIcon = creatorInfo.type === 'professor' ? GraduationCap : creatorInfo.type === 'business' ? Building2 : User;
                  return (
                    <>
                      <div className="flex-shrink-0 rounded-full p-[3px]" style={{ background: ring }}>
                        <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100">
                          {creatorInfo.avatar ? (
                            <img src={creatorInfo.avatar} alt={creatorInfo.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600">
                              <span className="text-white font-bold text-[1.13rem]">{creatorInfo.name[0]?.toUpperCase()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="font-bold text-[1.13rem] text-gray-900">{creatorInfo.name}</h3>
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.92rem] font-semibold flex-shrink-0 ${
                            creatorInfo.type === 'professor' ? 'bg-purple-100 text-purple-700' :
                            creatorInfo.type === 'business'  ? 'bg-green-100 text-green-700' :
                                                               'bg-blue-100 text-blue-700'
                          }`}>
                            <CreatorIcon className="h-[1.09rem] w-[1.09rem]" />
                            <span className="capitalize">{creatorInfo.type === 'business' ? 'Industry Partner' : creatorInfo.type}</span>
                          </span>
                        </div>
                        <p className="text-[0.92rem] text-teal-600 mt-0.5 line-clamp-1">{creatorInfo.organization}</p>
                        <p className="text-[0.83rem] text-teal-500 mt-0.5 flex items-center gap-1.5">
                          <Briefcase className="h-[0.95rem] w-[0.95rem] flex-shrink-0" />
                          <span>Posted a new project • {project.createdAt ? new Date(project.createdAt).toLocaleDateString('en-GB') : ''}</span>
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>
              {/* Status + Team Member badge */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {(() => {
                  const sMap: Record<string, { pill: string; dot: string }> = {
                    OPEN:      { pill: 'bg-green-50 text-green-700',   dot: 'bg-green-500' },
                    ONGOING:   { pill: 'bg-blue-50 text-blue-700',     dot: 'bg-blue-500' },
                    CLOSED:    { pill: 'bg-gray-100 text-gray-600',    dot: 'bg-gray-400' },
                    COMPLETED: { pill: 'bg-purple-50 text-purple-700', dot: 'bg-purple-500' },
                  };
                  const s = sMap[project.status?.toUpperCase()] ?? { pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };
                  return (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.92rem] font-bold ${s.pill}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                      {project.status}
                    </span>
                  );
                })()}
                {!isCreator && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.92rem] font-semibold bg-purple-100 text-purple-700">
                    <Users className="h-[1.09rem] w-[1.09rem]" />
                    Team Member
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Project body */}
          <div className="px-6 py-5">
            <h1 className="text-[1.75rem] font-bold text-gray-900 leading-tight mb-3">{project.topic}</h1>
            {project.content && (
              <p className="text-[1.09rem] text-gray-600 line-clamp-3 mb-5">{project.content}</p>
            )}

            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {project.tags.map((tag: string, index: number) => (
                  <span key={index} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-[0.83rem] font-medium">
                    <Hash className="h-[0.85rem] w-[0.85rem]" />
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-[0.78rem] font-medium text-gray-500 uppercase tracking-wide">Duration</p>
                  <p className="text-[0.95rem] text-gray-900 font-semibold">{project.duration || 'Not specified'}</p>
                  {project.deadline && (
                    <p className="text-[0.83rem] text-teal-600">Due: {new Date(project.deadline).toLocaleDateString('en-GB')}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-[0.78rem] font-medium text-gray-500 uppercase tracking-wide">Deadline</p>
                  <p className="text-[0.95rem] text-gray-900 font-semibold">{project.deadline ? new Date(project.deadline).toLocaleDateString('en-GB') : 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-[0.78rem] font-medium text-gray-500 uppercase tracking-wide">Funding</p>
                  <p className={`text-[0.95rem] font-semibold ${project.isFunded ? 'text-green-600' : 'text-gray-900'}`}>{project.isFunded ? 'Funded' : 'Unfunded'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="bg-white rounded-2xl border border-gray-200 mb-6" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 4px 8px rgba(34,42,53,0.05)' }}>
          <div className="px-6 py-4 border-b border-gray-100 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max flex-wrap">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {renderTabContent()}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProjectManagementPage;
