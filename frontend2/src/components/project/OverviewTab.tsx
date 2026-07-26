import React from 'react';
import {
  FileText,
  Clock,
  Calendar,
  DollarSign,
  GraduationCap,
  ClipboardList,
  Star,
  Tag,
  Users,
} from 'lucide-react';

interface OverviewTabProps {
  project: any;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ project }) => {
  const formatDate = (dateString: string | Date) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCategory = (category: string) => {
    if (!category) return '';
    return category
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const formatApplicantType = (type: string) => {
    if (!type) return '';
    return type
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Description Section */}
      {project.content && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <FileText className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900">Description</h3>
          </div>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {project.content}
          </p>
        </div>
      )}

      {/* Technical Description Section */}
      {project.techDescription && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <ClipboardList className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900">Technical Description</h3>
          </div>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {project.techDescription}
          </p>
        </div>
      )}

      {/* Key Details Grid */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-5">Key Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Eligibility */}
          {project.eligibility && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-red-500" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">Eligibility</p>
                <p className="text-sm text-gray-900 mt-0.5">{project.eligibility}</p>
              </div>
            </div>
          )}

          {/* Requirements */}
          {project.requirements && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <ClipboardList className="h-5 w-5 text-red-500" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">Requirements</p>
                <p className="text-sm text-gray-900 mt-0.5">{project.requirements}</p>
              </div>
            </div>
          )}

          {/* Desirable Skills */}
          {project.desirable && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <Star className="h-5 w-5 text-red-500" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">Desirable Skills</p>
                <p className="text-sm text-gray-900 mt-0.5">{project.desirable}</p>
              </div>
            </div>
          )}

          {/* Duration */}
          {project.duration && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-red-500" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">Duration</p>
                <p className="text-sm text-gray-900 mt-0.5">{project.duration}</p>
              </div>
            </div>
          )}

          {/* Deadline */}
          {project.deadline && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <Calendar className="h-5 w-5 text-red-500" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">Deadline</p>
                <p className="text-sm text-gray-900 mt-0.5">{formatDate(project.deadline)}</p>
              </div>
            </div>
          )}

          {/* Funding Details */}
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-red-500" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-500">Funding</p>
              <p className="text-sm text-gray-900 mt-0.5">
                {project.isFunded ? 'Funded' : 'Not Funded'}
              </p>
              {project.fundDetails && (
                <p className="text-xs text-gray-600 mt-1">{project.fundDetails}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category & Applicant Types */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
          {/* Project Category */}
          {project.category && (
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Tag className="h-5 w-5 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900">Project Category</h3>
              </div>
              <span className="inline-flex items-center px-3 py-1.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full text-sm font-medium">
                {formatCategory(project.category)}
              </span>
            </div>
          )}

          {/* Allowed Applicant Types */}
          {project.allowedApplicantTypes && project.allowedApplicantTypes.length > 0 && (
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Users className="h-5 w-5 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900">Allowed Applicant Types</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.allowedApplicantTypes.map((type: string, index: number) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm font-medium border border-red-100"
                  >
                    {formatApplicantType(type)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tags */}
      {project.tags && project.tags.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Tag className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900">Tags</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.tags
              .filter((tag: string) => tag && tag.trim())
              .map((tag: string, index: number) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Custom Fields */}
      {project.customFields?.fields && project.customFields.fields.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.customFields.fields.map((field: any, index: number) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-500 mb-1">{field.label || field.name}</p>
                <p className="text-sm text-gray-900">{field.value || 'N/A'}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewTab;
