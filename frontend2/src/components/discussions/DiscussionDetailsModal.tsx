import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, ThumbsUp, Clock, User, CheckCircle, AlertCircle } from 'lucide-react';
import { API_URL } from '../../constants';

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
  student?: {
    id: string;
    fullName: string;
    email: string;
    major?: string;
    university?: string;
  };
  answers?: {
    id: string;
    content: string;
    createdAt: string;
    upvotes: number;
    professor?: {
      id: string;
      fullName: string;
      department?: string;
    };
  }[];
}

interface DiscussionDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  discussionId: string;
}

const DiscussionDetailsModal: React.FC<DiscussionDetailsModalProps> = ({
  isOpen,
  onClose,
  discussionId
}) => {
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && discussionId) {
      fetchDiscussionDetails();
    }
  }, [isOpen, discussionId]);

  const fetchDiscussionDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_URL}/discussion/${discussionId}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setDiscussion(data);
    } catch (err) {
      console.error('Error fetching discussion details:', err);
      setError('Failed to fetch discussion details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={onClose}
          >
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-gray-800">Discussion Details</h2>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {loading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading discussion...</span>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <div className="text-danger-600 mb-4">⚠️ {error}</div>
                    <button
                      onClick={fetchDiscussionDetails}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                ) : discussion ? (
                  <div className="space-y-6">
                    {/* Discussion Header */}
                    <div>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h1 className="text-3xl font-semibold text-gray-900 mb-4">
                            {discussion.title}
                          </h1>
                          
                          <div className="flex items-center space-x-4 mb-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                              discussion.status === 'ANSWERED' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {discussion.status === 'ANSWERED' ? (
                                <CheckCircle className="w-4 h-4 mr-1" />
                              ) : (
                                <AlertCircle className="w-4 h-4 mr-1" />
                              )}
                              {discussion.status}
                            </span>
                            
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                              {discussion.category}
                            </span>
                            
                            {discussion.subcategory && (
                              <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                                {discussion.subcategory}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
                            <div className="flex items-center space-x-1">
                              <User className="w-4 h-4" />
                              <span>Asked by {discussion.studentName || discussion.student?.fullName || 'Anonymous'}</span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{formatTimeAgo(discussion.createdAt)}</span>
                            </div>

                            <div className="flex items-center space-x-1">
                              <ThumbsUp className="w-4 h-4" />
                              <span>{discussion.upvotes} upvotes</span>
                            </div>

                            <div className="flex items-center space-x-1">
                              <MessageCircle className="w-4 h-4" />
                              <span>{discussion.answersCount || discussion.answers?.length || 0} answers</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Discussion Content */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Question</h3>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {discussion.description}
                      </p>
                    </div>

                    {/* Student Information */}
                    {discussion.student && (
                      <div className="bg-blue-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <User className="w-5 h-5 mr-2" />
                          Asked by
                        </h3>
                        
                        <div className="space-y-2">
                          <p><span className="font-medium">Student:</span> {discussion.student.fullName}</p>
                          {discussion.student.major && (
                            <p><span className="font-medium">Major:</span> {discussion.student.major}</p>
                          )}
                          {discussion.student.university && (
                            <p><span className="font-medium">University:</span> {discussion.student.university}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Answers Section */}
                    {discussion.answers && discussion.answers.length > 0 && (
                      <div>
                        <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                          <MessageCircle className="w-6 h-6 mr-2" />
                          Answers ({discussion.answers.length})
                        </h3>
                        
                        <div className="space-y-6">
                          {discussion.answers.map((answer) => (
                            <div key={answer.id} className="border border-gray-200 rounded-lg p-6">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5 text-blue-600" />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-900">
                                      {answer.professor?.fullName || 'Anonymous Professor'}
                                    </p>
                                    {answer.professor?.department && (
                                      <p className="text-sm text-gray-600">{answer.professor.department}</p>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                  <div className="flex items-center space-x-1">
                                    <Clock className="w-4 h-4" />
                                    <span>{formatDate(answer.createdAt)}</span>
                                  </div>
                                  
                                  <div className="flex items-center space-x-1">
                                    <ThumbsUp className="w-4 h-4" />
                                    <span>{answer.upvotes}</span>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="prose prose-gray max-w-none">
                                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                  {answer.content}
                                </p>
                              </div>

                              {/* Answer Actions */}
                              <div className="mt-4 pt-4 border-t border-gray-100 flex space-x-4">
                                <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
                                  <ThumbsUp className="w-4 h-4" />
                                  <span>Upvote</span>
                                </button>
                                <button className="text-gray-600 hover:text-gray-700 transition-colors">
                                  Reply
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No Answers State */}
                    {(!discussion.answers || discussion.answers.length === 0) && (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <MessageCircle className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">No answers yet</h3>
                        <p className="text-gray-500 mb-6">
                          Be the first to answer this question and help the community!
                        </p>
                        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          Write an Answer
                        </button>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex space-x-4 pt-6 border-t border-gray-200">
                      <button className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                        <ThumbsUp className="w-5 h-5" />
                        <span>Upvote Question</span>
                      </button>
                      
                      <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                        Share
                      </button>
                      
                      <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                        Save
                      </button>
                    </div>

                    {/* Posted Date */}
                    <div className="text-sm text-gray-500 pt-4 border-t border-gray-200">
                      Question posted on {formatDate(discussion.createdAt)}
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DiscussionDetailsModal;