import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import EditProjectSection from './EditProjectSection';
import CreateProjectSection from './CreateProjectSection';
import {
  Search,
  Plus,
  Briefcase,
  Clock,
  MapPin,
  DollarSign,
  Users,
  Calendar,
  Filter,
  ChevronDown,
  X,
  Check,
  CheckCircle,
  FileText,
  Send,
  Building2,
  GraduationCap,
  User,
  Tag,
  AlertCircle,
  Eye,
  FolderOpen,
  Trash2,
  Edit,
  Settings,
  Hash
} from 'lucide-react';
import { API_URL } from '../../constants';
import { CONTENT_LIMITS } from '../../constants/contentLimits';
import { sanitizeText, truncate } from '../../utils/sanitize';

interface Project {
  id: string;
  topic?: string;
  content?: string;
  techDescription?: string;
  type: string;
  category: string;
  status: string;
  timeline?: string;
  tags?: string[];
  eligibility?: string;
  duration?: string;
  deadline?: string;
  isFunded?: boolean;
  fundDetails?: string;
  desirable?: string;
  requirements?: string;
  proposalFor?: string;
  createdAt: string;
  // Multi-type collaboration fields
  allowedApplicantTypes?: ('STUDENT' | 'PROFESSOR' | 'BUSINESS')[];
  professorCategory?: string;
  professorSubcategory?: string;
  professor?: {
    id: string;
    fullName: string;
    photoUrl?: string;
    university?: string;
    department?: string;
  };
  business?: {
    id: string;
    companyName: string;
    profileImageUrl?: string;
    industry?: string;
  };
  student?: {
    id: string;
    fullName: string;
    imageUrl?: string;
    university?: string;
  };
  professorApplications?: any[];
  studentApplications?: any[];
  businessApplications?: any[];
  applicationStatus?: string;
  applicationId?: string;
  appliedAt?: string;
}

interface ProjectsSectionProps {
  currentUser: any;
  shouldCreate?: boolean;
  onCreateComplete?: () => void;
  onManage?: (projectId: string) => void;
}

const ProjectsSection: React.FC<ProjectsSectionProps> = ({ currentUser, shouldCreate, onCreateComplete, onManage }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'browse' | 'my-projects'>('browse');
  const [projects, setProjects] = useState<Project[]>([]);
  const [myCreatedProjects, setMyCreatedProjects] = useState<Project[]>([]);
  const [myAppliedProjects, setMyAppliedProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'professor' | 'business' | 'student'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [creatingProject, setCreatingProject] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [appliedProjectIds, setAppliedProjectIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (activeTab === 'browse') {
      fetchAllProjects();
    } else {
      fetchMyProjects();
    }
  }, [activeTab, currentUser]);

  useEffect(() => {
    fetchAppliedProjects();
  }, [currentUser]);

  useEffect(() => {
    if (shouldCreate) {
      setCreatingProject(true);
      if (onCreateComplete) {
        onCreateComplete();
      }
    }
  }, [shouldCreate, onCreateComplete]);

  const fetchAllProjects = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const userRole = localStorage.getItem('userRole');
      if (!token) return;

      // Add userRole query parameter to filter projects
      const url = new URL(`${API_URL}/project`);
      if (userRole) {
        url.searchParams.append('userRole', userRole);
      }

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyProjects = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');
      if (!token || !userId || !userRole) return;

      // Fetch created projects for professors, businesses, and students
      if (userRole === 'professor' || userRole === 'business' || userRole === 'student') {
        const createdResponse = await fetch(`${API_URL}/project/${userRole}/${userId}/projects`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (createdResponse.ok) {
          const createdData = await createdResponse.json();
          setMyCreatedProjects(createdData);
        }
      }

      // Fetch applied projects
      const appliedResponse = await fetch(`${API_URL}/project/applied/${userId}?userType=${userRole}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (appliedResponse.ok) {
        const appliedData = await appliedResponse.json();
        setMyAppliedProjects(appliedData);
      }
    } catch (error) {
      console.error('Error fetching my projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppliedProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');
      if (!token || !userId || !userRole) return;

      const response = await fetch(`${API_URL}/project/applied/${userId}?userType=${userRole}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const appliedIds = new Set(data.map((p: any) => p.id));
        setAppliedProjectIds(appliedIds as Set<string>);
      }
    } catch (error) {
      console.error('Error fetching applied projects:', error);
    }
  };

  const handleApply = (project: Project) => {
    setSelectedProject(project);
    setShowApplyModal(true);
  };

  const handleViewProject = (project: Project) => {
    setSelectedProject(project);
  };

  const getCreatorInfo = (project: Project) => {
    if (project.professor) {
      return {
        name: project.professor.fullName,
        avatar: project.professor.photoUrl,
        subtitle: project.professor.university || project.professor.department || 'Professor',
        type: 'professor'
      };
    }
    if (project.business) {
      return {
        name: project.business.companyName,
        avatar: project.business.profileImageUrl,
        subtitle: project.business.industry || 'Business',
        type: 'business'
      };
    }
    if (project.student) {
      return {
        name: project.student.fullName,
        avatar: project.student.imageUrl,
        subtitle: project.student.university || 'Student',
        type: 'student'
      };
    }
    return { name: 'Unknown', avatar: null, subtitle: '', type: 'unknown' };
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'OPEN':
        return 'bg-green-100 text-green-700';
      case 'ONGOING':
        return 'bg-blue-100 text-blue-700';
      case 'CLOSED':
        return 'bg-gray-100 text-gray-700';
      case 'COMPLETED':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      'PROFESSOR_COLLABORATION': 'Professor Collaboration',
      'STUDENT_OPPORTUNITY': 'Student Opportunity',
      'INDUSTRY_COLLABORATION': 'Industry Collaboration',
      'INTERNSHIP': 'Internship',
      'PHD_POSITION': 'PhD Position',
      'RND_PROJECT': 'R&D Project',
      'PROJECT': 'Project'
    };
    return labels[category] || category;
  };

  const isDeadlinePassed = (deadline?: string) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date();
  };

  const canApply = (project: Project) => {
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole')?.toUpperCase();

    // Can't apply to your own project
    if (project.professor?.id === userId || project.business?.id === userId || project.student?.id === userId) {
      return false;
    }

    // Can't apply if already applied
    if (appliedProjectIds.has(project.id)) {
      return false;
    }

    // Can't apply if deadline passed
    if (isDeadlinePassed(project.deadline)) {
      return false;
    }

    // Can't apply if project is closed or completed
    const status = project.status?.toUpperCase();
    if (status === 'CLOSED' || status === 'COMPLETED') {
      return false;
    }

    // Can't apply if user's role is not in allowedApplicantTypes
    if (project.allowedApplicantTypes && project.allowedApplicantTypes.length > 0 && userRole) {
      if (!project.allowedApplicantTypes.includes(userRole as any)) {
        return false;
      }
    }

    return true;
  };

  const filteredProjects = projects.filter(project => {
    // Search filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery ||
      project.topic?.toLowerCase().includes(searchLower) ||
      project.techDescription?.toLowerCase().includes(searchLower) ||
      project.tags?.some(tag => tag.toLowerCase().includes(searchLower)) ||
      getCreatorInfo(project).name.toLowerCase().includes(searchLower);

    // Type filter
    const matchesType = filterType === 'all' ||
      (filterType === 'professor' && project.professor) ||
      (filterType === 'business' && project.business) ||
      (filterType === 'student' && project.student);

    // Category filter
    const matchesCategory = filterCategory === 'all' || project.category === filterCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  const canCreateProject = currentUser?.role === 'professor' || currentUser?.role === 'business' || currentUser?.role === 'student';

  // Show create mode if creating a project
  if (creatingProject) {
    return (
      <CreateProjectSection
        currentUser={currentUser}
        onBack={() => {
          setCreatingProject(false);
        }}
        onSuccess={() => {
          setCreatingProject(false);
          fetchMyProjects();
          fetchAllProjects();
        }}
      />
    );
  }

  // Show edit mode if editing a project
  if (editingProjectId) {
    return (
      <EditProjectSection
        projectId={editingProjectId}
        onBack={() => {
          setEditingProjectId(null);
          fetchMyProjects();
        }}
        onSuccess={() => {
          setEditingProjectId(null);
          fetchMyProjects();
          fetchAllProjects();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="p-6" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
                <Briefcase className="h-[1.3rem] w-[1.3rem] text-white" />
              </div>
              <div>
                <h2 className="text-[1.38rem] font-cal font-bold text-green-900">Projects</h2>
                <p className="text-[1.09rem] text-green-700/70">Browse and manage project opportunities</p>
              </div>
            </div>
            {canCreateProject && (
              <button
                onClick={() => setCreatingProject(true)}
                className="flex items-center space-x-2 px-5 py-2 text-white rounded-full transition-colors font-medium"
                style={{ background: 'linear-gradient(135deg, #F5A623, #e8941a)' }}
              >
                <Plus className="h-4 w-4" />
                <span>Create Project</span>
              </button>
            )}
          </div>
        </div>
        {/* Tabs */}
        <div className="px-6 py-4 flex items-center gap-3">
          <button
            onClick={() => setActiveTab('browse')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              activeTab === 'browse'
                ? 'bg-green-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Browse Projects</span>
          </button>
          <button
            onClick={() => setActiveTab('my-projects')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              activeTab === 'my-projects'
                ? 'bg-green-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            <span>My Projects</span>
          </button>
        </div>
      </div>

      {/* Content card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      <div className="p-6">
        {activeTab === 'browse' ? (
          <>
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects by topic, tags, or creator..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center space-x-2 px-4 py-3 border rounded-xl transition-colors ${
                  showFilters ? 'border-amber-500 bg-amber-50 text-amber-600' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Filter className="h-5 w-5" />
                <span>Filters</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Filter Options */}
            {showFilters && (
              <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Created By</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    <option value="all">All</option>
                    <option value="professor">Professors</option>
                    <option value="business">Businesses</option>
                    <option value="student">Students</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    <option value="all">All Categories</option>
                    <option value="PROFESSOR_COLLABORATION">Professor Collaboration</option>
                    <option value="STUDENT_OPPORTUNITY">Student Opportunity</option>
                    <option value="INDUSTRY_COLLABORATION">Industry Collaboration</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="PHD_POSITION">PhD Position</option>
                    <option value="RND_PROJECT">R&D Project</option>
                  </select>
                </div>
              </div>
            )}

            {/* Projects List */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse p-4 border border-gray-100 rounded-xl">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-3 bg-gray-200 rounded w-full"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">No projects found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProjects.map((project, index) => {
                  const creator = getCreatorInfo(project);
                  const hasApplied = appliedProjectIds.has(project.id);
                  const deadlinePassed = isDeadlinePassed(project.deadline);

                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: Math.min(index * 0.07, 0.5), ease: 'easeOut' }}
                      className="p-5 border border-gray-100 rounded-2xl hover:border-amber-200 hover:shadow-md transition-all"
                    >
                      {/* Top row: avatar + info */}
                      <div className="flex items-start gap-4">
                        {/* Creator Avatar with gradient ring */}
                        {(() => {
                          const ringGrad = creator.type === 'professor' ? 'from-purple-500 to-purple-700' :
                                           creator.type === 'business' ? 'from-green-500 to-green-700' :
                                           creator.type === 'student' ? 'from-blue-500 to-blue-700' :
                                           'from-amber-500 to-amber-600';
                          return (
                            <div className={`w-14 h-14 rounded-full p-[3px] bg-gradient-to-br ${ringGrad} flex-shrink-0`}>
                              <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                                {creator.avatar ? (
                                  <img src={creator.avatar} alt={creator.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-amber-600 font-semibold text-lg">{creator.name[0]?.toUpperCase()}</span>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        <div className="flex-1 min-w-0">
                          {/* Status dot badge */}
                          {(() => {
                            const sMap: Record<string, { pill: string; dot: string }> = {
                              OPEN: { pill: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
                              ONGOING: { pill: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
                              CLOSED: { pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
                              COMPLETED: { pill: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500' },
                            };
                            const s = sMap[project.status?.toUpperCase()] ?? { pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };
                            return (
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.83rem] font-medium ${s.pill}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                                {project.status}
                              </span>
                            );
                          })()}
                          <h3 className="text-[1.38rem] font-semibold text-gray-900 mt-1 break-words line-clamp-2">
                            {project.topic || 'Untitled Project'}
                          </h3>
                          <p className="text-[1.09rem] text-teal-600">
                            {creator.name} · {creator.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-[1.09rem] text-gray-600 mt-3 break-words" style={{ wordBreak: 'break-word', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden' }}>
                        {truncate(sanitizeText(project.techDescription || project.content || 'No description available'), CONTENT_LIMITS.PROJECT_DESC_DISPLAY)}
                      </p>

                      {/* Tags with Hash icon */}
                      {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {project.tags.slice(0, 4).map((tag, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-[0.83rem]">
                              <Hash className="h-[0.85rem] w-[0.85rem]" />
                              {tag}
                            </span>
                          ))}
                          {project.tags.length > 4 && (
                            <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-lg text-[0.83rem]">
                              +{project.tags.length - 4} more
                            </span>
                          )}
                        </div>
                      )}

                      {/* Meta cards grid */}
                      {(() => {
                        const metaItems = [
                          { icon: <Tag className="h-5 w-5 text-amber-600" />, iconBg: 'bg-amber-100', label: 'Category', value: getCategoryLabel(project.category) },
                          project.duration ? { icon: <Clock className="h-5 w-5 text-purple-600" />, iconBg: 'bg-purple-100', label: 'Duration', value: project.duration } : null,
                          project.deadline ? { icon: <Calendar className="h-5 w-5 text-blue-600" />, iconBg: 'bg-blue-100', label: deadlinePassed ? 'Deadline' : 'Due Date', value: deadlinePassed ? 'Passed' : new Date(project.deadline).toLocaleDateString('en-GB'), valueClass: deadlinePassed ? 'text-amber-600' : 'text-gray-900' } : null,
                          project.isFunded ? { icon: <DollarSign className="h-5 w-5 text-green-600" />, iconBg: 'bg-green-100', label: 'Funding', value: 'Funded', valueClass: 'text-green-600' } : null,
                        ].filter(Boolean) as { icon: React.ReactNode; iconBg: string; label: string; value: string; valueClass?: string }[];
                        const gridCols = metaItems.length === 1 ? 'grid-cols-1' : metaItems.length === 2 ? 'grid-cols-2' : metaItems.length === 3 ? 'grid-cols-3' : 'grid-cols-4';
                        return metaItems.length > 0 ? (
                          <div className={`grid ${gridCols} gap-3 mt-4`}>
                            {metaItems.map((item, i) => (
                              <div key={i} className="flex items-center gap-2.5 p-3 bg-gray-50 rounded-xl">
                                <div className={`w-9 h-9 rounded-xl ${item.iconBg} flex items-center justify-center flex-shrink-0`}>
                                  {item.icon}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-[0.72rem] text-gray-500 font-medium uppercase tracking-wide">{item.label}</p>
                                  <p className={`text-[0.88rem] font-semibold truncate ${item.valueClass || 'text-gray-900'}`}>{item.value}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null;
                      })()}

                      {/* Actions */}
                      <div className="flex items-center gap-3 mt-4">
                        <button
                          onClick={() => handleViewProject(project)}
                          className="flex items-center space-x-1.5 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors text-[0.92rem]"
                        >
                          <Eye className="h-[1.05rem] w-[1.05rem]" />
                          <span>View Details</span>
                        </button>
                        {canApply(project) ? (
                          <button
                            onClick={() => handleApply(project)}
                            className="flex items-center space-x-1.5 px-5 py-2 text-white rounded-full transition-colors text-[0.92rem] font-medium"
                            style={{ background: 'linear-gradient(135deg, #F5A623, #e8941a)' }}
                          >
                            <Send className="h-[1.05rem] w-[1.05rem]" />
                            <span>Apply Now</span>
                          </button>
                        ) : hasApplied ? (
                          <span className="flex items-center space-x-1.5 px-4 py-2 bg-green-100 text-green-700 rounded-full text-[0.92rem] font-medium">
                            <CheckCircle className="h-[1.05rem] w-[1.05rem]" />
                            <span>Applied</span>
                          </span>
                        ) : deadlinePassed ? (
                          <span className="flex items-center space-x-1.5 px-4 py-2 bg-gray-100 text-gray-500 rounded-full text-[0.92rem]">
                            <AlertCircle className="h-[1.05rem] w-[1.05rem]" />
                            <span>Deadline Passed</span>
                          </span>
                        ) : null}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* My Projects Tab */
          <div className="space-y-8">
            {/* Created Projects Section - For professors, businesses, and students */}
            {(currentUser?.role === 'professor' || currentUser?.role === 'business' || currentUser?.role === 'student') && (
              <div>
                <h3 className="text-[1.15rem] font-semibold text-gray-900 mb-4 flex items-center space-x-2 font-cal">
                  <FileText className="h-[1.15rem] w-[1.15rem] text-green-600" />
                  <span>Projects I Created</span>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-600 rounded-full text-[0.85rem]">
                    {myCreatedProjects.length}
                  </span>
                </h3>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="animate-pulse p-4 border border-gray-100 rounded-xl">
                        <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : myCreatedProjects.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-gray-200 rounded-xl">
                    <Briefcase className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">You haven't created any projects yet</p>
                    <button
                      onClick={() => setCreatingProject(true)}
                      className="mt-3 text-amber-600 hover:text-amber-700 font-medium text-sm"
                    >
                      Create your first project
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myCreatedProjects.map((project, index) => (
                      <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: Math.min(index * 0.07, 0.42), ease: 'easeOut' }}
                        className="p-4 border border-gray-100 rounded-xl hover:border-amber-200 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-[1.05rem] text-gray-900">{project.topic || 'Untitled'}</h4>
                            <p className="text-[0.9rem] text-gray-500">
                              {getCategoryLabel(project.category)} • Created {new Date(project.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className={`px-2.5 py-1 rounded-full text-[0.82rem] font-medium ${getStatusColor(project.status)}`}>
                              {project.status}
                            </span>
                            <button
                              onClick={() => handleViewProject(project)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <Eye className="h-[1.15rem] w-[1.15rem]" />
                            </button>
                            <button
                              onClick={() => {
                                if (onManage) onManage(project.id);
                                else navigate(`/projects/manage/${project.id}`);
                              }}
                              className="flex items-center gap-1.5 px-3.5 py-2 bg-green-600 hover:bg-green-700 text-white text-[0.85rem] font-semibold rounded-lg transition-colors"
                            >
                              <FolderOpen className="h-4 w-4" />
                              Enter Workspace
                            </button>
                          </div>
                        </div>
                        {/* Applications count */}
                        <div className="flex items-center space-x-4 mt-3 text-[0.9rem] text-gray-500">
                          <span className="flex items-center space-x-1.5">
                            <Users className="h-[1.05rem] w-[1.05rem]" />
                            <span>
                              {(project.professorApplications?.length || 0) +
                                (project.studentApplications?.length || 0) +
                                (project.businessApplications?.length || 0)} applications
                            </span>
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Applied Projects Section */}
            <div>
              <h3 className="text-[1.15rem] font-semibold text-gray-900 mb-4 flex items-center space-x-2 font-cal">
                <Send className="h-[1.15rem] w-[1.15rem] text-blue-600" />
                <span>Projects I Applied To</span>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full text-[0.85rem]">
                  {myAppliedProjects.length}
                </span>
              </h3>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="animate-pulse p-4 border border-gray-100 rounded-xl">
                      <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : myAppliedProjects.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-gray-200 rounded-xl">
                  <Send className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">You haven't applied to any projects yet</p>
                  <button
                    onClick={() => setActiveTab('browse')}
                    className="mt-3 text-amber-600 hover:text-amber-700 font-medium text-sm"
                  >
                    Browse available projects
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myAppliedProjects.map((project, index) => {
                    const creator = getCreatorInfo(project);
                    const appStatus = project.applicationStatus || 'PENDING';
                    const isAccepted = appStatus === 'ACCEPTED';
                    const isRejected = appStatus === 'REJECTED';
                    const isInReview = appStatus === 'IN_REVIEW';

                    const appStatusConfig: Record<string, { label: string; bg: string; text: string; dot: string }> = {
                      PENDING: { label: 'Application Pending', bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', dot: 'bg-amber-400' },
                      IN_REVIEW: { label: 'Under Review', bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', dot: 'bg-blue-400' },
                      ACCEPTED: { label: 'Accepted', bg: 'bg-green-50 border-green-200', text: 'text-green-700', dot: 'bg-green-400' },
                      REJECTED: { label: 'Not Selected', bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', dot: 'bg-red-400' },
                    };
                    const cfg = appStatusConfig[appStatus] || appStatusConfig.PENDING;

                    return (
                      <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: Math.min(index * 0.07, 0.42), ease: 'easeOut' }}
                        className={`p-4 border rounded-xl transition-all ${isAccepted ? 'border-green-200 bg-green-50/30' : isRejected ? 'border-amber-100 opacity-70' : 'border-gray-100 hover:border-blue-200'}`}
                      >
                        {/* Header row */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 shrink-0">
                              {creator.avatar ? (
                                <img src={creator.avatar} alt={creator.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-blue-100">
                                  <span className="text-blue-600 font-semibold">{creator.name[0]?.toUpperCase()}</span>
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-semibold text-[1.05rem] text-gray-900 truncate">{project.topic || 'Untitled'}</h4>
                              <p className="text-[0.9rem] text-gray-500">{creator.name}</p>
                            </div>
                          </div>
                          {/* Application status badge */}
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[0.82rem] font-medium shrink-0 ${cfg.bg} ${cfg.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                            {cfg.label}
                          </div>
                        </div>

                        {/* Status message */}
                        <div className="mt-3">
                          {isAccepted && (
                            <p className="text-[0.9rem] text-green-700 mb-3">
                              Congratulations! You've been accepted. You can now access the project workspace, upload files, view checkpoints, and collaborate with the team.
                            </p>
                          )}
                          {isInReview && (
                            <p className="text-[0.9rem] text-blue-600 mb-3">
                              Your application is being reviewed by the project team. You'll be notified once a decision is made.
                            </p>
                          )}
                          {!isAccepted && !isInReview && !isRejected && (
                            <p className="text-[0.9rem] text-amber-600 mb-3">
                              Your application is awaiting review. The project team will get back to you soon.
                            </p>
                          )}
                          {isRejected && (
                            <p className="text-[0.9rem] text-amber-600 mb-1">
                              Your application was not selected for this project. Keep exploring other opportunities!
                            </p>
                          )}
                        </div>

                        {/* Applied date + action */}
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[0.82rem] text-gray-400">
                            Applied {project.appliedAt ? new Date(project.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : new Date(project.createdAt).toLocaleDateString()}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewProject(project)}
                              className="text-[0.85rem] text-gray-500 hover:text-gray-700 flex items-center gap-1.5"
                            >
                              <Eye className="h-4 w-4" />
                              Details
                            </button>
                            {isAccepted && (
                              <button
                                onClick={() => navigate(`/dashboard?tab=projects&project=${project.id}`)}
                                className="flex items-center gap-1.5 px-3.5 py-2 bg-green-600 hover:bg-green-700 text-white text-[0.85rem] font-semibold rounded-lg transition-colors"
                              >
                                <FolderOpen className="h-4 w-4" />
                                Enter Workspace
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      </div>

      {/* Apply Project Modal */}
      {showApplyModal && selectedProject && (
        <ApplyProjectModal
          project={selectedProject}
          currentUser={currentUser}
          onClose={() => {
            setShowApplyModal(false);
            setSelectedProject(null);
          }}
          onSuccess={() => {
            setShowApplyModal(false);
            setSelectedProject(null);
            fetchAppliedProjects();
          }}
        />
      )}

      {/* Edit Project Modal */}
      {showEditModal && selectedProject && (
        <EditProjectModal
          project={selectedProject}
          currentUser={currentUser}
          onClose={() => {
            setShowEditModal(false);
            setSelectedProject(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setSelectedProject(null);
            if (activeTab === 'browse') {
              fetchAllProjects();
            } else {
              fetchMyProjects();
            }
          }}
        />
      )}

      {/* Project Details Modal */}
      {selectedProject && !showApplyModal && !showEditModal && (
        <ProjectDetailsModal
          project={selectedProject}
          currentUser={currentUser}
          onClose={() => setSelectedProject(null)}
          onApply={() => {
            setShowApplyModal(true);
          }}
          canApply={canApply(selectedProject)}
          hasApplied={appliedProjectIds.has(selectedProject.id)}
          onDelete={(projectId) => {
            // Refresh project lists after deletion
            if (activeTab === 'browse') {
              fetchAllProjects();
            } else {
              fetchMyProjects();
            }
          }}
          onEdit={() => {
            setEditingProjectId(selectedProject.id);
            setSelectedProject(null);
          }}
          onManage={onManage}
        />
      )}
    </div>
  );
};


// Apply Project Modal Component
interface ApplyProjectModalProps {
  project: Project;
  currentUser: any;
  onClose: () => void;
  onSuccess: () => void;
}

const ApplyProjectModal: React.FC<ApplyProjectModalProps> = ({ project, currentUser, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: currentUser?.fullName || currentUser?.companyName || '',
    email: currentUser?.email || '',
    phoneNumber: '',
    description: '',
    resume: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');

      if (!token || !userId) {
        setError('Not authenticated');
        return;
      }

      const response = await fetch(`${API_URL}/project/${project.id}/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          applicantId: userId,
          applicantType: userRole,
          name: formData.name,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          description: formData.description,
          resume: formData.resume
        })
      });

      if (response.ok) {
        onSuccess();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to submit application');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg">
        {/* Header */}
        <div className="p-6 text-white rounded-t-2xl" style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold font-cal">Apply to Project</h2>
              <p className="text-white/80 text-sm mt-1">{project.topic}</p>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-amber-100 text-amber-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                disabled
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                placeholder="Your phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Why do you want to join? *</label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                placeholder="Describe your interest and qualifications..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resume Link</label>
              <input
                type="url"
                value={formData.resume}
                onChange={(e) => setFormData({ ...formData, resume: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                placeholder="Link to your resume (Google Drive, Dropbox, etc.)"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 text-white rounded-lg transition-colors font-medium disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Edit Project Modal Component
interface EditProjectModalProps {
  project: Project;
  currentUser: any;
  onClose: () => void;
  onSuccess: () => void;
}

const EditProjectModal: React.FC<EditProjectModalProps> = ({ project, currentUser, onClose, onSuccess }) => {
  // Initialize collaboration types from project data
  const initialCollaborationTypes = new Set<'students' | 'professors' | 'industries'>();
  if (project.allowedApplicantTypes?.includes('STUDENT')) initialCollaborationTypes.add('students');
  if (project.allowedApplicantTypes?.includes('PROFESSOR')) initialCollaborationTypes.add('professors');
  if (project.allowedApplicantTypes?.includes('BUSINESS')) initialCollaborationTypes.add('industries');

  // If no types are set (old project), default to all types
  if (initialCollaborationTypes.size === 0) {
    initialCollaborationTypes.add('students');
    initialCollaborationTypes.add('professors');
    initialCollaborationTypes.add('industries');
  }

  const [collaborationTypes, setCollaborationTypes] = useState(initialCollaborationTypes);
  const [activeTypeTab, setActiveTypeTab] = useState<'students' | 'professors' | 'industries'>(
    Array.from(initialCollaborationTypes)[0]
  );
  const [formData, setFormData] = useState({
    topic: project.topic || '',
    techDescription: project.techDescription || '',
    tags: project.tags?.join(', ') || '',
    duration: project.duration || '',
    deadline: project.deadline ? project.deadline.split('T')[0] : '',
    isFunded: project.isFunded || false,
    eligibility: project.eligibility || '',
    desirable: project.desirable || '',
    requirements: project.requirements || '',
    category: project.professorCategory || '',
    subcategory: project.professorSubcategory || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

      const parsedTags = formData.tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 10).map(t => t.slice(0, 50));

      const endpoint = `${API_URL}/project/${project.id}/update`;
      const body: any = {
        allowedApplicantTypes,
        topic: formData.topic,
        techDescription: formData.techDescription,
        tags: parsedTags,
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl my-8">
        <div className="p-6 text-white rounded-t-2xl" style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold font-cal">Edit Project</h2>
              <p className="text-white/80 mt-1">Update your project details</p>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-amber-100 text-amber-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Collaboration Types */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Who can apply? *
              </label>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => toggleCollaborationType('students')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-all ${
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
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-all ${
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
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-all ${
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project Title * <span className="text-gray-400 font-normal">({formData.topic.length}/{CONTENT_LIMITS.PROJECT_TITLE_INPUT})</span></label>
              <input
                type="text"
                required
                maxLength={CONTENT_LIMITS.PROJECT_TITLE_INPUT}
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                placeholder="Enter project title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea
                required
                rows={4}
                value={formData.techDescription}
                onChange={(e) => setFormData({ ...formData, techDescription: e.target.value })}
                maxLength={CONTENT_LIMITS.PROJECT_DESC_INPUT}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                placeholder="Describe your project..."
              />
              <p className="mt-1 text-xs text-gray-400 text-right">{formData.techDescription.length}/{CONTENT_LIMITS.PROJECT_DESC_INPUT}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  placeholder="e.g., 6 months"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                placeholder="e.g., Machine Learning, AI, Research"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isFunded"
                checked={formData.isFunded}
                onChange={(e) => setFormData({ ...formData, isFunded: e.target.checked })}
                className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
              />
              <label htmlFor="isFunded" className="text-sm font-medium text-gray-700">
                This project is funded
              </label>
            </div>

            {/* Type-specific fields - Tabbed Interface */}
            {collaborationTypes.size > 0 && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-base font-semibold text-gray-900 mb-4">Applicant-Specific Requirements</h3>

                {/* Tabs */}
                <div className="border-b border-gray-200 mb-6">
                  <div className="flex space-x-1">
                    {collaborationTypes.has('students') && (
                      <button
                        type="button"
                        onClick={() => setActiveTypeTab('students')}
                        className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
                          activeTypeTab === 'students'
                            ? 'border-amber-500 text-amber-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <GraduationCap className="h-4 w-4" />
                        <span className="font-medium">Students</span>
                      </button>
                    )}
                    {collaborationTypes.has('professors') && (
                      <button
                        type="button"
                        onClick={() => setActiveTypeTab('professors')}
                        className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
                          activeTypeTab === 'professors'
                            ? 'border-purple-500 text-purple-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <User className="h-4 w-4" />
                        <span className="font-medium">Professors</span>
                      </button>
                    )}
                    {collaborationTypes.has('industries') && (
                      <button
                        type="button"
                        onClick={() => setActiveTypeTab('industries')}
                        className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
                          activeTypeTab === 'industries'
                            ? 'border-green-500 text-green-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Building2 className="h-4 w-4" />
                        <span className="font-medium">Industries</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Tab Content */}
                <div className="space-y-4">
                  {activeTypeTab === 'students' && collaborationTypes.has('students') && (
                    <div className="space-y-4 transition-opacity duration-200">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Eligibility Criteria</label>
                        <textarea
                          rows={3}
                          value={formData.eligibility}
                          onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                          placeholder="Specify eligibility requirements for students..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Desirable Skills</label>
                        <textarea
                          rows={3}
                          value={formData.desirable}
                          onChange={(e) => setFormData({ ...formData, desirable: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                          placeholder="List desired skills and qualifications..."
                        />
                      </div>
                    </div>
                  )}

                  {activeTypeTab === 'professors' && collaborationTypes.has('professors') && (
                    <div className="space-y-4 transition-opacity duration-200">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <input
                          type="text"
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                          placeholder="e.g., Computer Science, Physics"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Subcategory</label>
                        <input
                          type="text"
                          value={formData.subcategory}
                          onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                          placeholder="e.g., Machine Learning, Quantum Computing"
                        />
                      </div>
                    </div>
                  )}

                  {activeTypeTab === 'industries' && collaborationTypes.has('industries') && (
                    <div className="space-y-4 transition-opacity duration-200">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Industry Requirements</label>
                        <textarea
                          rows={3}
                          value={formData.requirements}
                          onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                          placeholder="Specify what you're looking for from industry partners..."
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-3 mt-6 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-600 hover:text-gray-900 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 text-white rounded-lg transition-colors font-medium disabled:opacity-50 flex items-center space-x-2"
              style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
            >
              <span>{loading ? 'Updating...' : 'Update Project'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Project Details Modal Component
interface ProjectDetailsModalProps {
  project: Project;
  currentUser: any;
  onClose: () => void;
  onApply: () => void;
  canApply: boolean;
  hasApplied: boolean;
  onDelete?: (projectId: string) => void;
  onEdit?: () => void;
  onManage?: (projectId: string) => void;
}

const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  project,
  currentUser,
  onClose,
  onApply,
  canApply,
  hasApplied,
  onDelete,
  onEdit,
  onManage
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [upcomingMeeting, setUpcomingMeeting] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { 'Authorization': `Bearer ${token}` };
    // Fetch upcoming meetings
    fetch(`${API_URL}/project/${project.id}/meetings`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then((meetings: any[]) => {
        const now = new Date();
        const upcoming = meetings
          .filter(m => new Date(m.meetingDate) >= now)
          .sort((a, b) => new Date(a.meetingDate).getTime() - new Date(b.meetingDate).getTime())[0];
        setUpcomingMeeting(upcoming || null);
      })
      .catch(() => {});
    // Fetch documents
    fetch(`${API_URL}/project/${project.id}/documents`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(setDocuments)
      .catch(() => {});
  }, [project.id]);
  const getCreatorInfo = () => {
    if (project.professor) {
      return {
        name: project.professor.fullName,
        avatar: project.professor.photoUrl,
        subtitle: project.professor.university || project.professor.department || 'Professor',
        type: 'Professor'
      };
    }
    if (project.business) {
      return {
        name: project.business.companyName,
        avatar: project.business.profileImageUrl,
        subtitle: project.business.industry || 'Business',
        type: 'Business'
      };
    }
    if (project.student) {
      return {
        name: project.student.fullName,
        avatar: project.student.imageUrl,
        subtitle: project.student.university || 'Student',
        type: 'Student'
      };
    }
    return { name: 'Unknown', avatar: null, subtitle: '', type: '' };
  };

  const creator = getCreatorInfo();
  const isDeadlinePassed = project.deadline && new Date(project.deadline) < new Date();
  const userRole = currentUser?.role;
  const userId = localStorage.getItem('userId');

  // Check if current user is the creator
  const isCreator = project.professor?.id === userId || project.business?.id === userId || project.student?.id === userId;

  // Check if current user is an accepted team member (enrolled student/professor)
  const isTeamMember = !isCreator && Array.isArray(project.members) && project.members.some((m: any) => m.userId === userId);

  // Debug logging
  console.log('Debug isCreator check:', {
    userId,
    userRole,
    professorId: project.professor?.id,
    businessId: project.business?.id,
    studentId: project.student?.id,
    isCreator
  });

  // Handler for deleting project
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/project/${project.id}/delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Call parent's onDelete callback
        if (onDelete) {
          onDelete(project.id);
        }
        onClose();
      } else {
        alert('Failed to delete project. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('An error occurred while deleting the project.');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  // Helper to check if field should be shown based on user role
  const shouldShowField = (fieldType: 'student' | 'professor' | 'industry') => {
    const allowedTypes = project.allowedApplicantTypes || [];

    // For backward compatibility, if no allowedApplicantTypes, show all fields
    if (allowedTypes.length === 0) return true;

    // Map field types to applicant types
    if (fieldType === 'student' && allowedTypes.includes('STUDENT') && userRole === 'student') return true;
    if (fieldType === 'professor' && allowedTypes.includes('PROFESSOR') && userRole === 'professor') return true;
    if (fieldType === 'industry' && allowedTypes.includes('BUSINESS') && userRole === 'business') return true;

    return false;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 text-white" style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-white/20">
                {creator.avatar ? (
                  <img src={creator.avatar} alt={creator.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-white text-xl font-bold">{creator.name[0]?.toUpperCase()}</span>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-bold break-words" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{sanitizeText(project.topic || 'Untitled Project')}</h2>
                <p className="text-white/80 text-sm">{creator.name} • {creator.type}</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto overflow-x-hidden flex-1 min-h-0">
          {/* Allowed Applicant Types Badges */}
          {project.allowedApplicantTypes && project.allowedApplicantTypes.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-gray-500 mb-2">OPEN TO</h3>
              <div className="flex flex-wrap gap-2">
                {project.allowedApplicantTypes.includes('STUDENT') && (
                  <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium flex items-center space-x-1">
                    <GraduationCap className="h-4 w-4" />
                    <span>Students</span>
                  </span>
                )}
                {project.allowedApplicantTypes.includes('PROFESSOR') && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>Professors</span>
                  </span>
                )}
                {project.allowedApplicantTypes.includes('BUSINESS') && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium flex items-center space-x-1">
                    <Building2 className="h-4 w-4" />
                    <span>Industries</span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Status and Meta */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              project.status === 'OPEN' ? 'bg-green-100 text-green-700' :
              project.status === 'ONGOING' ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {project.status}
            </span>
            {project.isFunded && (
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium flex items-center space-x-1">
                <DollarSign className="h-4 w-4" />
                <span>Funded</span>
              </span>
            )}
            {project.deadline && (
              <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${
                isDeadlinePassed ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'
              }`}>
                <Calendar className="h-4 w-4" />
                <span>{isDeadlinePassed ? 'Deadline passed' : `Due: ${new Date(project.deadline).toLocaleDateString()}`}</span>
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 whitespace-pre-wrap break-words" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
              {sanitizeText(project.content || project.techDescription || 'No description provided.')}
            </p>
          </div>

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, index) => (
                  <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {project.duration && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">Duration</p>
                <p className="text-sm font-medium text-gray-900">{project.duration}</p>
              </div>
            )}
            {project.category && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">Category</p>
                <p className="text-sm font-medium text-gray-900">{project.category.replace(/_/g, ' ')}</p>
              </div>
            )}
          </div>

          {/* Student-specific fields */}
          {shouldShowField('student') && project.eligibility && (
            <div className="mb-6 border-l-4 border-amber-500 pl-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                <GraduationCap className="h-4 w-4 text-amber-600" />
                <span>Eligibility Criteria (For Students)</span>
              </h3>
              <p className="text-gray-600">{project.eligibility}</p>
            </div>
          )}

          {shouldShowField('student') && project.desirable && (
            <div className="mb-6 border-l-4 border-amber-500 pl-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                <GraduationCap className="h-4 w-4 text-amber-600" />
                <span>Desirable Skills (For Students)</span>
              </h3>
              <p className="text-gray-600">{project.desirable}</p>
            </div>
          )}

          {/* Professor-specific fields */}
          {shouldShowField('professor') && (project.professorCategory || project.professorSubcategory) && (
            <div className="mb-6 border-l-4 border-purple-500 pl-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                <User className="h-4 w-4 text-purple-600" />
                <span>Collaboration Area (For Professors)</span>
              </h3>
              {project.professorCategory && <p className="text-gray-600">Category: {project.professorCategory}</p>}
              {project.professorSubcategory && <p className="text-gray-600 mt-1">Subcategory: {project.professorSubcategory}</p>}
            </div>
          )}

          {/* Industry-specific fields */}
          {shouldShowField('industry') && project.requirements && (
            <div className="mb-6 border-l-4 border-green-500 pl-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-green-600" />
                <span>Requirements (For Industries)</span>
              </h3>
              <p className="text-gray-600">{project.requirements}</p>
            </div>
          )}

          {/* Upcoming Meeting */}
          {upcomingMeeting && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span>Upcoming Meeting</span>
              </h3>
              <p className="text-sm font-medium text-gray-800">{upcomingMeeting.title}</p>
              <p className="text-sm text-gray-600 mt-1">{new Date(upcomingMeeting.meetingDate).toLocaleString()}</p>
              {upcomingMeeting.meetingLink && (
                <a
                  href={upcomingMeeting.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 mt-2 text-sm text-blue-600 hover:underline"
                >
                  <span>Join Meeting</span>
                </a>
              )}
            </div>
          )}

          {/* Documents */}
          {documents.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                <FileText className="h-4 w-4 text-gray-600" />
                <span>Documents ({documents.length})</span>
              </h3>
              <div className="space-y-2">
                {documents.map((doc: any) => (
                  <a
                    key={doc.id}
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-sm text-gray-700"
                  >
                    <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <span className="truncate">{doc.fileName}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
          >
            Close
          </button>

          <div className="flex space-x-3">
            {isCreator ? (
              /* Creator actions */
              <>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-2 border border-amber-200 text-amber-600 rounded-lg hover:bg-amber-50 transition-colors font-medium flex items-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>
                <button
                  onClick={() => { if (onEdit) onEdit(); }}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium flex items-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    if (onManage) { onManage(project.id); onClose(); }
                    else window.location.href = `/projects/manage/${project.id}`;
                  }}
                  className="px-4 py-2 text-white rounded-lg transition-colors font-medium flex items-center space-x-2"
                  style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
                >
                  <Settings className="h-4 w-4" />
                  <span>Manage</span>
                </button>
              </>
            ) : isTeamMember ? (
              /* Enrolled team member — can view full project workspace */
              <button
                onClick={() => {
                  if (onManage) { onManage(project.id); onClose(); }
                  else window.location.href = `/projects/manage/${project.id}`;
                }}
                className="px-4 py-2 text-white rounded-lg transition-colors font-medium flex items-center space-x-2"
                style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
              >
                <Settings className="h-4 w-4" />
                <span>View Project Workspace</span>
              </button>
            ) : (
              /* Applicant actions */
              <>
                {canApply ? (
                  <button
                    onClick={onApply}
                    className="px-6 py-2 text-white rounded-lg transition-colors font-medium flex items-center space-x-2"
                    style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
                  >
                    <Send className="h-4 w-4" />
                    <span>Apply Now</span>
                  </button>
                ) : hasApplied ? (
                  <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-medium flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4" />
                    <span>Already Applied</span>
                  </span>
                ) : null}
              </>
            )}
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 rounded-2xl">
            <div className="bg-white rounded-xl p-6 max-w-md mx-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Delete Project?</h3>
                  <p className="text-sm text-gray-600">This action cannot be undone</p>
                </div>
              </div>

              <p className="text-gray-700 mb-6">
                Are you sure you want to delete "<strong>{project.topic}</strong>"? All applications and related data will be permanently removed.
              </p>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-4 py-2 text-white rounded-lg transition-colors font-medium flex items-center space-x-2 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{deleting ? 'Deleting...' : 'Delete Project'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsSection;
export { ProjectDetailsModal };
export type { ProjectDetailsModalProps };
