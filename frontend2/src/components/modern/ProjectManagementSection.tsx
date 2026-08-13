import React, { useState, useEffect } from 'react';
import {
  FileText,
  Users,
  MessageSquare,
  Upload,
  TrendingUp,
  DollarSign,
  BookOpen,
  CheckCircle,
  Calendar,
  BarChart3,
  Settings,
  ArrowLeft,
  AlertCircle,
  Hash,
  Clock,
  GraduationCap,
  Building2,
  User,
  Briefcase
} from 'lucide-react';
import { API_URL } from '../../constants';
import { getCurrentUser } from '../../lib/auth';
import OverviewTab from '../project/OverviewTab';
import TeamTab from '../project/TeamTab';
import DocumentsTab from '../project/DocumentsTab';
import ProgressTab from '../project/ProgressTab';
import CommunicationsTab from '../project/CommunicationsTab';
import BudgetTab from '../project/BudgetTab';
import PublicationsTab from '../project/PublicationsTab';
import DeliverablesTab from '../project/DeliverablesTab';
import ReportsTab from '../project/ReportsTab';
import SettingsTab from '../project/SettingsTab';

interface Project {
  id: string;
  topic: string;
  content?: string;
  techDescription: string;
  status: string;
  duration: string;
  deadline: string;
  tags: string[];
  isFunded: boolean;
  fundDetails?: string;
  type?: string;
  professorId?: string;
  businessId?: string;
  studentId?: string;
  createdAt: string;
  user?: {
    id: string;
    fullName?: string;
    companyName?: string;
    email?: string;
    university?: string;
    department?: string;
    location?: string;
    industry?: string;
  };
  professor?: {
    id: string;
    fullName: string;
    university: string;
    department: string;
    photoUrl?: string;
    imageUrl?: string;
  };
  business?: {
    id: string;
    companyName: string;
    industry: string;
    profileImageUrl?: string;
  };
  student?: {
    id: string;
    fullName: string;
    university: string;
    imageUrl?: string;
  };
  customFields?: {
    fields: any[];
  };
}

interface ProjectManagementSectionProps {
  projectId: string;
  onBack: () => void;
}

const ProjectManagementSection: React.FC<ProjectManagementSectionProps> = ({ projectId, onBack }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

  const authUser = getCurrentUser();
  const currentUser = {
    id: authUser?.id || '',
    role: authUser?.role || '',
    name: localStorage.getItem('fullName') || localStorage.getItem('companyName') || 'Unknown',
  };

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

  const isCreator = project && (
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id
  );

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
        type: (project.professorId ? 'professor' : project.businessId ? 'business' : 'student') as 'professor' | 'business' | 'student',
        avatar: null,
      };
    }
    return { name: 'Unknown', organization: '', type: 'student' as const, avatar: null };
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-navy-300 p-12" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium ml-4">Loading project...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="bg-white rounded-3xl border border-navy-300 p-12" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-amber-600 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Project Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'This project does not exist or you do not have access to it.'}</p>
          <button
            onClick={onBack}
            className="px-6 py-3 text-white rounded-xl transition-colors font-medium"
            style={{ background: 'linear-gradient(135deg, #12345C, #12345C)' }}
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const creatorInfo = getCreatorInfo();

  return (
    <div className="space-y-6">
      {/* Project Header Card */}
      <div className="bg-white rounded-3xl border border-navy-300 overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="p-6">
          <button
            onClick={onBack}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-5 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            <span className="font-medium">Back to Projects</span>
          </button>

          {(() => {
            const sMap: Record<string, { pill: string; dot: string }> = {
              OPEN:      { pill: 'bg-green-50 text-green-700',   dot: 'bg-green-500' },
              ONGOING:   { pill: 'bg-blue-50 text-blue-700',     dot: 'bg-blue-500' },
              CLOSED:    { pill: 'bg-gray-100 text-gray-600',    dot: 'bg-gray-400' },
              COMPLETED: { pill: 'bg-purple-50 text-purple-700', dot: 'bg-purple-500' },
            };
            const s = sMap[project.status?.toUpperCase()] ?? { pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };
            return (
              <div className="flex items-center gap-3 flex-wrap mb-3">
                <h1 className="text-4xl font-semibold text-gray-900 leading-tight">{project.topic}</h1>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-semibold ${s.pill}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                  {project.status}
                </span>
                {!isCreator && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-semibold bg-purple-100 text-purple-700">
                    <Users className="h-4 w-4" />
                    Team Member
                  </span>
                )}
              </div>
            );
          })()}

          {(project.content || project.techDescription) && (
            <p className="text-lg text-gray-600 line-clamp-3 mb-5">{project.content || project.techDescription}</p>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                <User className="h-5 w-5 text-purple-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Project Lead</p>
                <p className="text-lg font-semibold text-gray-900 truncate">{creatorInfo.name}</p>
                <p className="text-sm text-teal-600 truncate">{creatorInfo.organization}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Duration</p>
                <p className="text-lg font-semibold text-gray-900">{project.duration || 'Not specified'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Due Date</p>
                <p className="text-lg font-semibold text-gray-900">{project.deadline ? new Date(project.deadline).toLocaleDateString('en-GB') : 'Not set'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Funding</p>
                <p className={`text-lg font-semibold ${project.isFunded ? 'text-green-600' : 'text-gray-900'}`}>{project.isFunded ? 'Funded' : 'Unfunded'}</p>
              </div>
            </div>
          </div>

          {project.tags && project.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag, index) => (
                <span key={index} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
                  <Hash className="h-3.5 w-3.5" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs Card */}
      <div className="bg-white rounded-3xl border border-navy-300 overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="px-6 py-4 border-b border-gray-100 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max flex-wrap">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-lg font-semibold whitespace-nowrap transition-colors ${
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
        <div className="p-6">
          {activeTab === 'overview' && <OverviewTab project={project} />}
          {activeTab === 'team' && <TeamTab project={project} currentUser={currentUser} />}
          {activeTab === 'documents' && <DocumentsTab project={project} currentUser={currentUser} />}
          {activeTab === 'progress' && <ProgressTab project={project} currentUser={currentUser} />}
          {activeTab === 'communications' && <CommunicationsTab project={project} currentUser={currentUser} />}
          {activeTab === 'budget' && <BudgetTab project={project} currentUser={currentUser} />}
          {activeTab === 'publications' && <PublicationsTab project={project} currentUser={currentUser} />}
          {activeTab === 'deliverables' && <DeliverablesTab project={project} currentUser={currentUser} />}
          {activeTab === 'reports' && <ReportsTab project={project} currentUser={currentUser} />}
          {activeTab === 'settings' && <SettingsTab project={project} currentUser={currentUser} onProjectUpdate={fetchProject} />}
        </div>
      </div>
    </div>
  );
};

export default ProjectManagementSection;
