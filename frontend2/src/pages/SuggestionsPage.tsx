import { useState, useEffect } from 'react';
import { Users, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_URL } from '../constants';

interface SuggestedConnection {
  id: string;
  name: string;
  title: string;
  avatar?: string;
  mutualConnections: number;
  role: string;
  reason?: string;
  matchType?: string;
}

const SuggestionsPage = () => {
  const [suggestions, setSuggestions] = useState<SuggestedConnection[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchAllSuggestions = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`${API_URL}/suggestions/connections`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setSuggestions(data.suggestions || []);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllSuggestions();
  }, []);

  const handleConnect = async (targetUserId: string, targetUserRole: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/suggestions/connect`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          targetUserId,
          targetUserRole
        })
      });

      if (response.ok) {
        setSuggestions(prev => 
          prev.filter(conn => conn.id !== targetUserId)
        );
      }
    } catch (error) {
      console.error('Error connecting:', error);
    }
  };

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            to="/connections"
            className="inline-flex items-center text-red-600 hover:text-red-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Network
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">People You May Know</h1>
          <p className="text-gray-600 mt-2">
            Discover relevant connections based on your academic and professional background
          </p>
        </div>

        {/* Suggestions Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : suggestions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suggestions.map((person) => (
              <div key={person.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center overflow-hidden">
                    {person.avatar ? (
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-lg font-medium">
                        {person.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-medium text-gray-900 truncate">
                      {person.name}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {person.title}
                    </p>
                    {person.reason && (
                      <p className="text-sm text-red-600 mt-1">
                        {person.reason}
                      </p>
                    )}
                  </div>
                </div>
                
                <button 
                  onClick={() => handleConnect(person.id, person.role)}
                  className="w-full px-4 py-2 text-sm font-medium text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No suggestions available</h3>
            <p className="text-gray-500">
              We couldn't find any relevant connections at this time. Check back later!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuggestionsPage;