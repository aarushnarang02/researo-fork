import { useState } from 'react';
import { Search, Users, Briefcase, MessageCircle, FileText, Eye, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

interface SearchResult {
  id: string;
  name?: string;
  title?: string;
  subtitle?: string;
  content?: string;
  description?: string;
  type?: string;
  category?: string;
  avatar?: string;
}

interface SearchResultsSectionProps {
  searchQuery: string;
  searchResults: {
    users?: SearchResult[];
    projects?: SearchResult[];
    discussions?: SearchResult[];
    blogs?: SearchResult[];
    total: number;
  };
  onViewProfile?: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
}

const SearchResultsSection: React.FC<SearchResultsSectionProps> = ({
  searchQuery,
  searchResults,
  onViewProfile
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'all' | 'people' | 'projects' | 'discussions' | 'blogs'>('all');

  const getFilteredResults = () => {
    switch (activeTab) {
      case 'people':
        return { users: searchResults.users || [], total: searchResults.users?.length || 0 };
      case 'projects':
        return { projects: searchResults.projects || [], total: searchResults.projects?.length || 0 };
      case 'discussions':
        return { discussions: searchResults.discussions || [], total: searchResults.discussions?.length || 0 };
      case 'blogs':
        return { blogs: searchResults.blogs || [], total: searchResults.blogs?.length || 0 };
      default:
        return searchResults;
    }
  };

  const filteredResults = getFilteredResults();

  const handleUserClick = (user: SearchResult) => {
    if (onViewProfile && user.id && user.type) {
      onViewProfile(user.id, user.type as 'student' | 'professor' | 'business');
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-navy-300 overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      {/* Header */}
      <div className="p-6 text-white" style={{ background: 'linear-gradient(135deg, #12345C, #12345C)' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Search className="h-6 w-6" />
            <h2 className="text-xl font-semibold font-display">Search Results</h2>
          </div>
        </div>
        <p className="text-red-100 text-sm">
          {searchResults.total} results found for "{searchQuery}"
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex px-6">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'all'
                ? 'border-amber-500 text-amber-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            All ({searchResults.total})
          </button>
          {searchResults.users && searchResults.users.length > 0 && (
            <button
              onClick={() => setActiveTab('people')}
              className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'people'
                  ? 'border-amber-500 text-amber-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              People ({searchResults.users.length})
            </button>
          )}
          {searchResults.projects && searchResults.projects.length > 0 && (
            <button
              onClick={() => setActiveTab('projects')}
              className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'projects'
                  ? 'border-amber-500 text-amber-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Projects ({searchResults.projects.length})
            </button>
          )}
          {searchResults.discussions && searchResults.discussions.length > 0 && (
            <button
              onClick={() => setActiveTab('discussions')}
              className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'discussions'
                  ? 'border-amber-500 text-amber-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Discussions ({searchResults.discussions.length})
            </button>
          )}
        </div>
      </div>

      {/* Results List */}
      <div className="p-6 max-h-[calc(100vh-300px)] overflow-y-auto">
        <div className="space-y-6">
          {/* People Results */}
          {(activeTab === 'all' || activeTab === 'people') && filteredResults.users && filteredResults.users.length > 0 && (
            <div>
              {activeTab === 'all' && (
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-display">
                  <Users className="h-5 w-5 mr-2 text-amber-600" />
                  People
                </h3>
              )}
              <div className="grid grid-cols-1 gap-4">
                {filteredResults.users.map((user) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center overflow-hidden">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-medium">
                            {user.name?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-600">{user.subtitle}</p>
                        <span className="text-xs text-amber-600 capitalize font-medium">{user.type}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleUserClick(user)}
                      className="p-2.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all duration-200"
                      title="View Profile"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Projects Results */}
          {(activeTab === 'all' || activeTab === 'projects') && filteredResults.projects && filteredResults.projects.length > 0 && (
            <div>
              {activeTab === 'all' && (
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-display">
                  <Briefcase className="h-5 w-5 mr-2 text-green-600" />
                  Projects
                </h3>
              )}
              <div className="grid grid-cols-1 gap-4">
                {filteredResults.projects.map((project) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{project.title}</p>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{project.content}</p>
                        <span className="text-xs text-green-600 font-medium mt-2 inline-block">{project.category}</span>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Discussions Results */}
          {(activeTab === 'all' || activeTab === 'discussions') && filteredResults.discussions && filteredResults.discussions.length > 0 && (
            <div>
              {activeTab === 'all' && (
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-display">
                  <MessageCircle className="h-5 w-5 mr-2 text-purple-600" />
                  Discussions
                </h3>
              )}
              <div className="grid grid-cols-1 gap-4">
                {filteredResults.discussions.map((discussion) => (
                  <motion.div
                    key={discussion.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => navigate(`/discussions/${discussion.id}`)}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{discussion.title}</p>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{discussion.description}</p>
                        <span className="text-xs text-purple-600 font-medium mt-2 inline-block">{discussion.category}</span>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {filteredResults.total === 0 && (
            <div className="text-center py-12">
              <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResultsSection;
