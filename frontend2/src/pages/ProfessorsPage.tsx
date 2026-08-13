import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import PageHeader from '../components/shared/PageHeader';
import ProfessorProfileModal from '../components/professors/ProfessorProfileModal';
import { API_URL } from '../constants';

// Define the Professor interface
interface Professor {
  id: string;
  fullName: string;
  title?: string;
  department?: string;
  university?: string;
  location?: string;
  photoUrl?: string;
  email?: string;
  website?: string;
  degree?: string;
  position?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Helper function to fetch professors from the API
async function searchProfessors(query?: string) {
  try {
    const searchParams = new URLSearchParams();
    if (query) {
      searchParams.append('query', query);
    }

    const res = await fetch(
      `${API_URL}/professors/search?${searchParams.toString()}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    return await res.json();
  } catch (error) {
    console.error("Error searching professors:", error);
    throw new Error(
      "Failed to search professors. Please check the server connection and try again."
    );
  }
}

// Professor Card Component
const ProfessorCard: React.FC<{
  professor: Professor;
  onViewProfile: (professorId: string) => void;
  index?: number;
}> = ({ professor, onViewProfile, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: 'easeOut' }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden"
    >
      <div className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            {professor.photoUrl ? (
              <img
                src={professor.photoUrl}
                alt={professor.fullName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-2xl font-semibold text-red-600">
                {professor.fullName?.charAt(0) || 'P'}
              </span>
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-1">
              {professor.fullName}
            </h3>
            {professor.title && (
              <p className="text-red-600 font-medium">{professor.title}</p>
            )}
          </div>
        </div>
        
        <div className="space-y-2 text-sm text-gray-600">
          {professor.department && (
            <p><span className="font-medium">Department:</span> {professor.department}</p>
          )}
          {professor.university && (
            <p><span className="font-medium">University:</span> {professor.university}</p>
          )}
          {professor.location && (
            <p><span className="font-medium">Location:</span> {professor.location}</p>
          )}
          {professor.degree && (
            <p><span className="font-medium">Degree:</span> {professor.degree}</p>
          )}
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-100">
          <button 
            onClick={() => onViewProfile(professor.id)}
            className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors duration-300"
          >
            View Profile
          </button>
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
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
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
        {getVisiblePages().map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={typeof page !== 'number'}
            className={`px-3 py-2 text-sm font-medium rounded-lg ${
              page === currentPage
                ? 'text-white bg-red-600 border border-red-600'
                : typeof page === 'number'
                ? 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                : 'text-gray-400 cursor-default'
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

// Main ProfessorsPage component
const ProfessorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProfessorId, setSelectedProfessorId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const professorsPerPage = 9;

  // Calculate pagination values
  const totalPages = Math.ceil(professors.length / professorsPerPage);
  const startIndex = (currentPage - 1) * professorsPerPage;
  const endIndex = startIndex + professorsPerPage;
  const currentProfessors = professors.slice(startIndex, endIndex);

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!localStorage.getItem('token');
  };

  // Handle view profile click
  const handleViewProfile = (professorId: string) => {
    if (!isAuthenticated()) {
      toast.error('Please log in to view professor profiles');
      navigate('/login');
      return;
    }
    
    setSelectedProfessorId(professorId);
    setIsModalOpen(true);
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProfessorId(null);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Debounce utility function
  const debounce = (func: Function, wait: number) => {
    let timeout: number;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  // Function to fetch professors data
  const fetchProfessors = async (query: string) => {
    try {
      setLoading(true);
      const data = await searchProfessors(query);
      setProfessors(data);
      setCurrentPage(1); // Reset to first page when search changes
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // Create debounced version of fetchProfessors
  const debouncedFetch = debounce(fetchProfessors, 500);

  // Effect hook to trigger search when query changes
  useEffect(() => {
    debouncedFetch(searchQuery);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      {/* Hero Section */}
      <PageHeader 
        title="Associated Faculty"
        subtitle="Connect with world-class experts and explore their impactful contributions to Science and Technology"
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search Section */}
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                className="w-full pl-10 pr-4 py-3 border border-navy-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent outline-none bg-white"
                placeholder="Search professors by name, designation, department, university, or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            <span className="ml-3 text-gray-600">Loading professors...</span>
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
                Faculty/Scientists ({professors.length})
              </h2>
              {totalPages > 1 && (
                <p className="text-gray-600 mt-2">
                  Showing {startIndex + 1}-{Math.min(endIndex, professors.length)} of {professors.length} results
                </p>
              )}
            </div>
            
            {professors.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  No professors found matching your search criteria.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentProfessors.map((professor, index) => (
                    <ProfessorCard
                      key={professor.id}
                      professor={professor}
                      onViewProfile={handleViewProfile}
                      index={index}
                    />
                  ))}
                </div>
                
                {/* Pagination */}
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

      {/* Professor Profile Modal */}
      {selectedProfessorId && (
        <ProfessorProfileModal
          professorId={selectedProfessorId}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      )}

      <Footer />
    </div>
  );
};

export default ProfessorsPage;