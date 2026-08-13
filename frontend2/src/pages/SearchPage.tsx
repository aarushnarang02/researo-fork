import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Users, Briefcase, MessageCircle, BookOpen, ArrowLeft } from 'lucide-react';
import { API_URL } from '../constants';

interface SearchResult {
  users: any[];
  projects: any[];
  discussions: any[];
  blogs: any[];
  total: number;
}

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (query) {
      performSearch(query);
    }
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(searchQuery)}&limit=50`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results);
      } else {
        console.error('Search failed:', response.status);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'All', icon: Search },
    { id: 'users', label: 'People', icon: Users },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'discussions', label: 'Discussions', icon: MessageCircle },
    { id: 'blogs', label: 'Blogs', icon: BookOpen }
  ];

  const getFilteredResults = () => {
    if (!searchResults) return null;
    
    if (activeTab === 'all') {
      return searchResults;
    }
    
    return {
      ...searchResults,
      users: activeTab === 'users' ? searchResults.users : [],
      projects: activeTab === 'projects' ? searchResults.projects : [],
      discussions: activeTab === 'discussions' ? searchResults.discussions : [],
      blogs: activeTab === 'blogs' ? searchResults.blogs : []
    };
  };

  const filteredResults = getFilteredResults();

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            to="/dashboard"
            className="inline-flex items-center text-red-600 hover:text-red-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
          
          <h1 className="text-3xl font-semibold text-gray-900">
            Search Results for "{query}"
          </h1>
          {searchResults && (
            <p className="text-gray-600 mt-2">
              Found {searchResults.total} results
            </p>
          )}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const count = searchResults ? 
                (tab.id === 'all' ? searchResults.total :
                 tab.id === 'users' ? searchResults.users.length :
                 tab.id === 'projects' ? searchResults.projects.length :
                 tab.id === 'discussions' ? searchResults.discussions.length :
                 searchResults.blogs.length) : 0;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-red-500 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {count > 0 && (
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
            <p className="mt-4 text-gray-500">Searching...</p>
          </div>
        ) : filteredResults ? (
          <div className="space-y-6">
            {/* Users */}
            {filteredResults.users.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  People ({filteredResults.users.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredResults.users.map((user: any) => (
                    <Link
                      key={user.id}
                      to={`/${user.type}-profile/${user.id}`}
                      className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center overflow-hidden">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-medium">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{user.name}</p>
                        <p className="text-sm text-gray-500 truncate">{user.subtitle}</p>
                        <span className="text-xs text-red-600 capitalize">{user.type}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {filteredResults.projects.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Briefcase className="h-5 w-5 mr-2" />
                  Projects ({filteredResults.projects.length})
                </h2>
                <div className="space-y-4">
                  {filteredResults.projects.map((project: any) => (
                    <div key={project.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-gray-900">{project.title}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          project.status === 'OPEN' ? 'bg-green-100 text-green-800' :
                          project.status === 'ONGOING' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {project.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{project.content}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-red-600">{project.category}</span>
                        {project.author && (
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-gray-300 rounded-full overflow-hidden">
                              {project.author.avatar && (
                                <img src={project.author.avatar} alt={project.author.name} className="w-full h-full object-cover" />
                              )}
                            </div>
                            <span className="text-xs text-gray-500">{project.author.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Discussions */}
            {filteredResults.discussions.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Discussions ({filteredResults.discussions.length})
                </h2>
                <div className="space-y-4">
                  {filteredResults.discussions.map((discussion: any) => (
                    <div key={discussion.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <h3 className="font-medium text-gray-900 mb-2">{discussion.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{discussion.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <span className="text-xs text-purple-600">{discussion.category}</span>
                          <span className="text-xs text-gray-500">{discussion.answerCount} answers</span>
                          <span className="text-xs text-gray-500">{discussion.upvotes} upvotes</span>
                        </div>
                        {discussion.author && (
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">{discussion.author.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Blogs */}
            {filteredResults.blogs.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BookOpen className="h-5 w-5 mr-2" />
                  Blogs ({filteredResults.blogs.length})
                </h2>
                <div className="space-y-4">
                  {filteredResults.blogs.map((blog: any) => (
                    <div key={blog.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <h3 className="font-medium text-gray-900 mb-2">{blog.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{blog.content}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{blog.likes} likes</span>
                        {blog.author && (
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">{blog.author.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {(!filteredResults.users.length && !filteredResults.projects.length && 
              !filteredResults.discussions.length && !filteredResults.blogs.length) && (
              <div className="text-center py-12">
                <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
                <p className="text-gray-500">
                  Try different keywords or check your spelling.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Start searching</h3>
            <p className="text-gray-500">
              Enter a search term to find people, projects, discussions, and more.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;