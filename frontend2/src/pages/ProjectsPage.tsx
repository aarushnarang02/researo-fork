import React, { useState, useEffect } from 'react';
import { Search, Calendar, Tag, User, Building, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import PageHeader from '../components/shared/PageHeader';
import ProjectDetailsModal from '../components/projects/ProjectDetailsModal';
import { API_URL } from '../constants';

// Enums and interfaces
enum ProjectType {
  BUSINESS_PROJECT = "BUSINESS_PROJECT",
  PROFESSOR_PROJECT = "PROFESSOR_PROJECT",
  STUDENT_PROPOSAL = "STUDENT_PROPOSAL",
}

enum ProposalCategory {
  INTERNSHIP = "INTERNSHIP",
  PHD_POSITION = "PHD_POSITION",
  PROFESSOR_COLLABORATION = "PROFESSOR_COLLABORATION",
  STUDENT_OPPORTUNITY = "STUDENT_OPPORTUNITY",
  INDUSTRY_COLLABORATION = "INDUSTRY_COLLABORATION",
  RND_PROJECT = "RND_PROJECT",
  PROJECT = "PROJECT"
}

interface Project {
  id: string;
  topic: string;
  content: string;
  type: ProjectType;
  category: ProposalCategory;
  status: "OPEN" | "ONGOING" | "CLOSED";
  professorId?: string;
  studentId?: string;
  businessId?: string;
  tags: string[];
  eligibility?: string;
  timeline?: string;
  deadline?: string;
  duration?: string;
  proposalFor?: string;
  isFunded?: boolean;
  fundDetails?: string;
  desirable?: string;
  techDescription?: string;
  requirements?: string;
  professor?: {
    id: string;
    fullName: string;
    email: string;
    department?: string;
  };
  business?: {
    id: string;
    companyName: string;
  };
  student?: {
    id: string;
    fullName: string;
    major?: string;
  };
  createdAt: string | Date;
}

// Project Card Component
const ProjectCard: React.FC<{
  project: Project;
  onViewDetails: (projectId: string) => void;
  index?: number;
}> = ({ project, onViewDetails, index = 0 }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-green-100 text-green-800';
      case 'ONGOING': return 'bg-yellow-100 text-yellow-800';
      case 'CLOSED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: ProjectType) => {
    switch (type) {
      case ProjectType.PROFESSOR_PROJECT: return <User className="w-4 h-4" />;
      case ProjectType.BUSINESS_PROJECT: return <Building className="w-4 h-4" />;
      case ProjectType.STUDENT_PROPOSAL: return <User className="w-4 h-4" />;
      default: return <Tag className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: 'easeOut' }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden h-full"
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-2">
            {getTypeIcon(project.type)}
            <span className="text-sm font-medium text-red-600">
              {project.type.replace('_', ' ')}
            </span>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
            {project.status}
          </span>
        </div>

        <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
          {project.topic}
        </h3>

        <p className="text-gray-600 mb-4 line-clamp-3">
          {project.content}
        </p>

        {/* Project Details */}
        <div className="space-y-2 text-sm text-gray-600 mb-4">
          {project.professor && (
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span>{project.professor.fullName}</span>
              {project.professor.department && (
                <span className="text-gray-400">• {project.professor.department}</span>
              )}
            </div>
          )}
          
          {project.business && (
            <div className="flex items-center space-x-2">
              <Building className="w-4 h-4" />
              <span>{project.business.companyName}</span>
            </div>
          )}

          {project.deadline && (
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Deadline: {new Date(project.deadline).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {project.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="px-2 py-1 bg-red-50 text-red-700 rounded text-xs">
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-50 text-gray-700 rounded text-xs">
                +{project.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        <div className="flex space-x-2">
          <button 
            onClick={() => onViewDetails(project.id)}
            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors duration-300"
          >
            View Details
          </button>
          {project.status === 'OPEN' && (
            <button className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors duration-300">
              Apply
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Pagination Component
const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  const getPageNumbers = () => {
    const pages = [];
    const showEllipsis = totalPages > 7;

    if (!showEllipsis) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Smart pagination with ellipsis
      if (currentPage <= 4) {
        // Show: 1 2 3 4 5 ... totalPages
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        // Show: 1 ... (totalPages-4) (totalPages-3) (totalPages-2) (totalPages-1) totalPages
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Show: 1 ... (currentPage-1) currentPage (currentPage+1) ... totalPages
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center space-x-2 mt-8">
      {/* Previous Button */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-4 h-4 mr-1" />
        Previous
      </button>

      {/* Page Numbers */}
      <div className="flex space-x-1">
        {getPageNumbers().map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={page === '...'}
            className={`px-3 py-2 text-sm font-medium rounded-lg ${
              page === currentPage
                ? 'bg-red-600 text-white'
                : page === '...'
                ? 'text-gray-400 cursor-default'
                : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {page}
          </button>
        ))}
      </div>

      {/* Next Button */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
        <ChevronRight className="w-4 h-4 ml-1" />
      </button>
    </div>
  );
};

// Main ProjectsPage component
const ProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [activeCategory, setActiveCategory] = useState<ProposalCategory | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 9;
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const currentProjects = filteredProjects.slice(
    (currentPage - 1) * projectsPerPage,
    currentPage * projectsPerPage
  );

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!localStorage.getItem('token');
  };

  // Handle view details click
  const handleViewDetails = (projectId: string) => {
    if (!isAuthenticated()) {
      toast.error('Please log in to view project details');
      navigate('/login');
      return;
    }
    
    setSelectedProjectId(projectId);
    setIsModalOpen(true);
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProjectId(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Smooth scroll to top of results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fetch projects based on active tab
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setCurrentPage(1); // Reset pagination when changing tabs

        let url = `${API_URL}/project`;

        if (activeTab !== "all") {
          const projectType = activeTab === "professors"
            ? ProjectType.PROFESSOR_PROJECT
            : activeTab === "industry"
            ? ProjectType.BUSINESS_PROJECT
            : ProjectType.STUDENT_PROPOSAL;
          url += `?type=${projectType}`;
        }

        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setProjects(data);
        setError(null);
      } catch (err) {
        setError((err as Error).message);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [activeTab]);

  // Filter projects based on search and category
  useEffect(() => {
    let filtered = projects;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(project =>
        project.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Filter by category
    if (activeCategory) {
      filtered = filtered.filter(project => project.category === activeCategory);
    }

    setFilteredProjects(filtered);
    setCurrentPage(1); // Reset pagination when filters change
  }, [projects, searchQuery, activeCategory]);

  const tabs = [
    { id: 'all', label: 'All', icon: <Layers className="w-4 h-4" /> },
    { id: 'professors', label: 'Professor Projects', icon: <User className="w-4 h-4" /> },
    { id: 'industry', label: 'Industry Projects', icon: <Building className="w-4 h-4" /> },
    { id: 'students', label: 'Student Proposals', icon: <User className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      {/* Hero Section */}
      <PageHeader 
        title="Research Projects"
        subtitle="Discover and collaborate on cutting-edge research projects across various domains"
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Tabs */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-wrap gap-1 bg-white p-1 rounded-lg shadow-sm">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setActiveCategory(null);
                }}
                whileTap={{ scale: 0.96 }}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-colors relative ${
                  activeTab === tab.id
                    ? 'bg-red-600 text-white'
                    : 'text-gray-600 hover:text-red-600'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              className="w-full pl-10 pr-4 py-3 border border-navy-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent outline-none bg-white"
              placeholder="Search projects by title, description, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                !activeCategory
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-red-50'
              }`}
            >
              All Categories
            </button>
            {Object.values(ProposalCategory).map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === category
                    ? 'bg-red-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-red-50'
                }`}
              >
                {category.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            <span className="ml-3 text-gray-600">Loading projects...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-8">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Results Section */}
        {!loading && !error && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">
                {tabs.find(tab => tab.id === activeTab)?.label} ({filteredProjects.length})
                {filteredProjects.length > 0 && (
                  <span className="text-base font-normal text-gray-600 ml-2">
                    Page {currentPage} of {totalPages}
                  </span>
                )}
              </h2>
            </div>
            
            {filteredProjects.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  No projects found matching your criteria.
                </p>
              </div>
            ) : (
              <>
                <AnimatePresence mode="wait">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" key={activeTab + currentPage}>
                  {currentProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onViewDetails={handleViewDetails}
                      index={index}
                    />
                  ))}
                </div>
                </AnimatePresence>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </>
        )}
      </div>

      {/* Project Details Modal */}
      {selectedProjectId && (
        <ProjectDetailsModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          projectId={selectedProjectId}
        />
      )}

      <Footer />
    </div>
  );
};

export default ProjectsPage;