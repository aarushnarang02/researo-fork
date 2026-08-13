import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Tag, User, Building, Clock, DollarSign, FileText, CheckCircle, XCircle } from 'lucide-react';
import { API_URL } from '../../constants';

interface Project {
  id: string;
  topic: string;
  content: string;
  type: string;
  category: string;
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
    university?: string;
  };
  business?: {
    id: string;
    companyName: string;
    email: string;
    location?: string;
  };
  student?: {
    id: string;
    fullName: string;
    email: string;
    major?: string;
    university?: string;
  };
  createdAt: string | Date;
}

interface ProjectDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  isOpen,
  onClose,
  projectId
}) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && projectId) {
      fetchProjectDetails();
    }
  }, [isOpen, projectId]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_URL}/project/${projectId}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProject(data);
    } catch (err) {
      console.error('Error fetching project details:', err);
      setError('Failed to fetch project details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-green-100 text-green-800 border-green-200';
      case 'ONGOING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CLOSED': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <CheckCircle className="w-4 h-4" />;
      case 'ONGOING': return <Clock className="w-4 h-4" />;
      case 'CLOSED': return <XCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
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
                <h2 className="text-2xl font-semibold text-gray-800">Project Details</h2>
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
                    <span className="ml-3 text-gray-600">Loading project details...</span>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <div className="text-danger-600 mb-4">⚠️ {error}</div>
                    <button
                      onClick={fetchProjectDetails}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                ) : project ? (
                  <div className="space-y-6">
                    {/* Project Header */}
                    <div>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
                            {project.topic}
                          </h1>
                          <div className="flex items-center space-x-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(project.status)}`}>
                              {getStatusIcon(project.status)}
                              <span className="ml-2">{project.status}</span>
                            </span>
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                              {project.type.replace('_', ' ')}
                            </span>
                            <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                              {project.category.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 leading-relaxed">
                        {project.content}
                      </p>
                    </div>

                    {/* Project Owner Information */}
                    {(project.professor || project.business || project.student) && (
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          {project.professor && <User className="w-5 h-5 mr-2" />}
                          {project.business && <Building className="w-5 h-5 mr-2" />}
                          {project.student && <User className="w-5 h-5 mr-2" />}
                          Project Owner
                        </h3>
                        
                        {project.professor && (
                          <div className="space-y-2">
                            <p><span className="font-medium">Professor:</span> {project.professor.fullName}</p>
                            <p><span className="font-medium">Email:</span> {project.professor.email}</p>
                            {project.professor.department && (
                              <p><span className="font-medium">Department:</span> {project.professor.department}</p>
                            )}
                            {project.professor.university && (
                              <p><span className="font-medium">University:</span> {project.professor.university}</p>
                            )}
                          </div>
                        )}

                        {project.business && (
                          <div className="space-y-2">
                            <p><span className="font-medium">Company:</span> {project.business.companyName}</p>
                            <p><span className="font-medium">Email:</span> {project.business.email}</p>
                            {project.business.location && (
                              <p><span className="font-medium">Location:</span> {project.business.location}</p>
                            )}
                          </div>
                        )}

                        {project.student && (
                          <div className="space-y-2">
                            <p><span className="font-medium">Student:</span> {project.student.fullName}</p>
                            <p><span className="font-medium">Email:</span> {project.student.email}</p>
                            {project.student.major && (
                              <p><span className="font-medium">Major:</span> {project.student.major}</p>
                            )}
                            {project.student.university && (
                              <p><span className="font-medium">University:</span> {project.student.university}</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Project Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Timeline and Dates */}
                      <div className="space-y-4">
                        {project.deadline && (
                          <div className="flex items-start space-x-3">
                            <Calendar className="w-5 h-5 text-red-500 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-gray-900">Deadline</h4>
                              <p className="text-gray-600">{formatDate(project.deadline)}</p>
                            </div>
                          </div>
                        )}

                        {project.duration && (
                          <div className="flex items-start space-x-3">
                            <Clock className="w-5 h-5 text-blue-500 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-gray-900">Duration</h4>
                              <p className="text-gray-600">{project.duration}</p>
                            </div>
                          </div>
                        )}

                        {project.timeline && (
                          <div className="flex items-start space-x-3">
                            <Calendar className="w-5 h-5 text-green-500 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-gray-900">Timeline</h4>
                              <p className="text-gray-600">{project.timeline}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Funding and Details */}
                      <div className="space-y-4">
                        {project.isFunded !== undefined && (
                          <div className="flex items-start space-x-3">
                            <DollarSign className={`w-5 h-5 mt-0.5 ${project.isFunded ? 'text-green-500' : 'text-gray-400'}`} />
                            <div>
                              <h4 className="font-medium text-gray-900">Funding Status</h4>
                              <p className="text-gray-600">{project.isFunded ? 'Funded' : 'Not Funded'}</p>
                              {project.fundDetails && (
                                <p className="text-sm text-gray-500 mt-1">{project.fundDetails}</p>
                              )}
                            </div>
                          </div>
                        )}

                        {project.proposalFor && (
                          <div className="flex items-start space-x-3">
                            <FileText className="w-5 h-5 text-purple-500 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-gray-900">Proposal For</h4>
                              <p className="text-gray-600">{project.proposalFor}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Information */}
                    {(project.eligibility || project.requirements || project.techDescription || project.desirable) && (
                      <div className="space-y-6">
                        {project.eligibility && (
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Eligibility Criteria</h3>
                            <p className="text-gray-700 leading-relaxed">{project.eligibility}</p>
                          </div>
                        )}

                        {project.requirements && (
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
                            <p className="text-gray-700 leading-relaxed">{project.requirements}</p>
                          </div>
                        )}

                        {project.techDescription && (
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Technical Description</h3>
                            <p className="text-gray-700 leading-relaxed">{project.techDescription}</p>
                          </div>
                        )}

                        {project.desirable && (
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Desirable Skills</h3>
                            <p className="text-gray-700 leading-relaxed">{project.desirable}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tags */}
                    {project.tags && project.tags.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <Tag className="w-5 h-5 mr-2" />
                          Tags
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {project.tags.filter(tag => tag && tag.trim()).map((tag, index) => (
                            <span
                              key={`${tag}-${index}`}
                              className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    {project.status === 'OPEN' && (
                      <div className="flex space-x-4 pt-6 border-t border-gray-200">
                        <button className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                          Apply for Project
                        </button>
                        <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                          Save for Later
                        </button>
                      </div>
                    )}

                    {/* Created Date */}
                    <div className="text-sm text-gray-500 pt-4 border-t border-gray-200">
                      Project created on {formatDate(project.createdAt)}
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

export default ProjectDetailsModal;