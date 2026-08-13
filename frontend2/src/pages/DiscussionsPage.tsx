import { useState, useEffect } from 'react';
import { Search, MessageCircle, ThumbsUp, Clock, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import PageHeader from '../components/shared/PageHeader';
import DiscussionDetailsModal from '../components/discussions/DiscussionDetailsModal';
import { API_URL } from '../constants';

interface Discussion {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  status: 'ANSWERED' | 'UNANSWERED';
  upvotes: number;
  createdAt: string;
  studentName?: string;
  answersCount?: number;
}

const DiscussionsPage = () => {
  const navigate = useNavigate();
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDiscussionId, setSelectedDiscussionId] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const discussionsPerPage = 8; // Show 8 discussions per page
  
  // Categories for filtering
  const categories = ['All', 'Biology', 'Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'Engineering'];

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!localStorage.getItem('token');
  };

  // Handle view details click
  const handleViewDetails = (discussionId: string) => {
    if (!isAuthenticated()) {
      toast.error('Please log in to view discussion details');
      navigate('/login');
      return;
    }
    
    setSelectedDiscussionId(discussionId);
    setIsModalOpen(true);
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDiscussionId(null);
  };

  useEffect(() => {
    fetchDiscussions();
  }, []);

  const fetchDiscussions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/discussion/search`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setDiscussions(data.discussions || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching discussions:', err);
      setError('Failed to fetch discussions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredDiscussions = discussions.filter(discussion => {
    const matchesSearch = discussion.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         discussion.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || selectedCategory === 'All' || 
                           discussion.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredDiscussions.length / discussionsPerPage);
  const currentDiscussions = filteredDiscussions.slice(
    (currentPage - 1) * discussionsPerPage,
    currentPage * discussionsPerPage
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Smooth scroll to top of results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset pagination when search or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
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

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <PageHeader 
          title="Research Discussions"
          subtitle="Engage in meaningful discussions with the research community"
        />

        {/* Search and Filter Section */}
        <section className="py-8 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search discussions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-navy-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent outline-none"
                />
              </div>

              {/* Category Filter */}
              <div className="w-full md:w-auto">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full md:w-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none bg-white"
                >
                  {categories.map(category => (
                    <option key={category} value={category === 'All' ? '' : category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Discussions List */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading discussions...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-danger-600 mb-4">⚠️ {error}</div>
                <button
                  onClick={fetchDiscussions}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Discussions ({filteredDiscussions.length})
                    {filteredDiscussions.length > 0 && (
                      <span className="text-base font-normal text-gray-600 ml-2">
                        Page {currentPage} of {totalPages}
                      </span>
                    )}
                  </h2>
                </div>

                {filteredDiscussions.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageCircle className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No discussions found</h3>
                    <p className="text-gray-500">
                      {searchQuery || selectedCategory 
                        ? 'Try adjusting your search criteria.'
                        : 'Be the first to start a discussion!'
                      }
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-6">
                      {currentDiscussions.map((discussion, index) => (
                        <motion.div
                          key={discussion.id}
                          initial={{ opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: index * 0.06, ease: 'easeOut' }}
                          className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-2">
                              <h3
                                className="text-h3 font-semibold text-ink-900 hover:text-navy-600 cursor-pointer transition-colors"
                                onClick={() => handleViewDetails(discussion.id)}
                              >
                                {discussion.title}
                              </h3>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                discussion.status === 'ANSWERED' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {discussion.status}
                              </span>
                            </div>                              <p className="text-gray-600 mb-4 line-clamp-2">
                                {discussion.description}
                              </p>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-small text-ink-400">
                                <div className="flex items-center gap-1">
                                  <User size={16} />
                                  <span>{discussion.studentName || 'Anonymous'}</span>
                                </div>
                                
                                <div className="flex items-center gap-1">
                                  <Clock size={16} />
                                  <span>{formatTimeAgo(discussion.createdAt)}</span>
                                </div>

                                <div className="flex items-center gap-1">
                                  <ThumbsUp size={16} />
                                  <span>{discussion.upvotes} upvotes</span>
                                </div>

                                <div className="flex items-center gap-1">
                                  <MessageCircle size={16} />
                                  <span>{discussion.answersCount || 0} answers</span>
                                </div>
                              </div>
                            </div>

                            <div className="sm:ml-4 sm:flex-shrink-0">
                              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                                <span className="px-3 py-1 bg-navy-100 text-navy-800 rounded-full text-xs font-medium">
                                  {discussion.category}
                                </span>
                                {discussion.subcategory && (
                                  <span className="px-3 py-1 bg-ink-100 text-ink-600 rounded-full text-xs">
                                    {discussion.subcategory}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Discussion Details Modal */}
      {selectedDiscussionId && (
        <DiscussionDetailsModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          discussionId={selectedDiscussionId}
        />
      )}

      <Footer />
    </div>
  );
};

export default DiscussionsPage;
