import { useState } from 'react';
import { Briefcase, Plus, GraduationCap, User, Building2, ArrowRight } from 'lucide-react';

interface ModernCreateProjectProps {
  currentUser: any;
  onCreateClick?: () => void;
}

const ModernCreateProject: React.FC<ModernCreateProjectProps> = ({ currentUser, onCreateClick }) => {
  const [showQuickCreate, setShowQuickCreate] = useState(false);

  const canCreateProject = currentUser?.role === 'professor' || currentUser?.role === 'business';

  if (!canCreateProject) {
    return null;
  }

  return (
    <div className="bg-white rounded-3xl border border-navy-300 overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      <div className="p-6">
        <div className="flex items-center space-x-4">
          {/* User Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center flex-shrink-0 shadow-sm">
            {currentUser?.photoUrl || currentUser?.profileImageUrl || currentUser?.imageUrl ? (
              <img
                src={currentUser.photoUrl || currentUser.profileImageUrl || currentUser.imageUrl}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-semibold text-lg">
                {(currentUser?.fullName || currentUser?.companyName || 'U').charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Create Project Button */}
          <button
            onClick={onCreateClick}
            className="flex-1 text-left px-5 py-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all border border-gray-200 group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Briefcase className="h-5 w-5 text-gray-400 group-hover:text-amber-600 transition-colors" />
                <span className="text-gray-500 group-hover:text-gray-700 transition-colors">
                  Start a new research project...
                </span>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-amber-600 transition-colors" />
            </div>
          </button>
        </div>

        {/* Quick Action Buttons */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Looking to collaborate with:</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={onCreateClick}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all text-sm font-medium"
              >
                <GraduationCap className="h-4 w-4" />
                <span>Students</span>
              </button>
              <button
                onClick={onCreateClick}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition-all text-sm font-medium"
              >
                <User className="h-4 w-4" />
                <span>Professors</span>
              </button>
              <button
                onClick={onCreateClick}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-all text-sm font-medium"
              >
                <Building2 className="h-4 w-4" />
                <span>Industries</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernCreateProject;
