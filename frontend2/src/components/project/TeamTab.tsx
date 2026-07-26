import React, { useState, useEffect } from 'react';
import {
  Users,
  Mail,
  Building,
  Crown,
  Shield,
  UserCircle,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  Eye,
  ExternalLink,
  Loader2,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { API_URL } from '../../constants';

interface TeamTabProps {
  project: any;
  currentUser: any;
}

interface TeamMember {
  id: string;
  projectId: string;
  userId: string;
  userType: string;
  role: string;
  canViewBudget: boolean;
  joinedAt: string;
  fullName: string;
  avatar?: string;
  email?: string;
  organization?: string;
  isLeader: boolean;
}

interface Application {
  id: string;
  projectId: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  description: string;
  resume?: string;
  createdAt: string;
  status: string;
  // These differ by type but we normalize them
  professorId?: string;
  studentId?: string;
  businessId?: string;
}

interface NormalizedApplication extends Application {
  applicationType: 'professor' | 'student' | 'business';
}

const TeamTab: React.FC<TeamTabProps> = ({ project, currentUser }) => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [applications, setApplications] = useState<NormalizedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedApplications, setExpandedApplications] = useState<Set<string>>(new Set());
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const isLeader =
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id;

  const getAuthHeaders = () => ({
    Authorization: 'Bearer ' + localStorage.getItem('token'),
    'Content-Type': 'application/json',
  });

  useEffect(() => {
    fetchTeamData();
  }, [project.id]);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_URL}/project/${project.id}/team`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch team data');
      }

      const data = await response.json();

      // Set members, sorted: leaders first, then admins, then the rest
      const rolePriority: Record<string, number> = {
        leader: 0,
        admin: 1,
        researcher: 2,
        developer: 3,
        member: 4,
      };
      const sortedMembers = [...(data.members || [])].sort((a: TeamMember, b: TeamMember) => {
        if (a.isLeader && !b.isLeader) return -1;
        if (!a.isLeader && b.isLeader) return 1;
        const aPriority = rolePriority[a.role] ?? 99;
        const bPriority = rolePriority[b.role] ?? 99;
        return aPriority - bPriority;
      });
      setMembers(sortedMembers);

      // Normalize applications: combine all 3 arrays and tag with type
      const allApps: NormalizedApplication[] = [];
      if (data.applications?.professor) {
        data.applications.professor.forEach((app: Application) =>
          allApps.push({ ...app, applicationType: 'professor' })
        );
      }
      if (data.applications?.student) {
        data.applications.student.forEach((app: Application) =>
          allApps.push({ ...app, applicationType: 'student' })
        );
      }
      if (data.applications?.business) {
        data.applications.business.forEach((app: Application) =>
          allApps.push({ ...app, applicationType: 'business' })
        );
      }
      setApplications(allApps);
    } catch (err) {
      console.error('Error fetching team data:', err);
      setError('Failed to load team data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (applicationId: string, applicationType: string) => {
    setActionLoading(applicationId + '-review');
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/review`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ applicationId, applicationType }),
      });
      if (response.ok) {
        await fetchTeamData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to set application to review');
      }
    } catch (err) {
      console.error('Error reviewing application:', err);
      alert('Failed to set application to review');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAccept = async (applicationId: string, applicationType: string) => {
    setActionLoading(applicationId + '-accept');
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/assign`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ applicationId, applicationType }),
      });
      if (response.ok) {
        await fetchTeamData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to accept application');
      }
    } catch (err) {
      console.error('Error accepting application:', err);
      alert('Failed to accept application');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (applicationId: string, applicationType: string) => {
    if (!confirm('Are you sure you want to reject this application?')) return;
    setActionLoading(applicationId + '-reject');
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/reject`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ applicationId, applicationType }),
      });
      if (response.ok) {
        await fetchTeamData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to reject application');
      }
    } catch (err) {
      console.error('Error rejecting application:', err);
      alert('Failed to reject application');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/team/${memberId}/role`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole, requesterId: currentUser.id }),
      });
      if (response.ok) {
        await fetchTeamData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update role');
      }
    } catch (err) {
      console.error('Error updating role:', err);
      alert('Failed to update role');
    }
  };

  const handleToggleBudgetAccess = async (memberId: string) => {
    try {
      const response = await fetch(
        `${API_URL}/project/${project.id}/team/${memberId}/budget-access`,
        {
          method: 'PATCH',
          headers: getAuthHeaders(),
          body: JSON.stringify({ requesterId: currentUser.id }),
        }
      );
      if (response.ok) {
        await fetchTeamData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to toggle budget access');
      }
    } catch (err) {
      console.error('Error toggling budget access:', err);
      alert('Failed to toggle budget access');
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Are you sure you want to remove ${memberName} from the team?`)) return;
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/team/${memberId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ requesterId: currentUser.id }),
      });
      if (response.ok) {
        await fetchTeamData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to remove member');
      }
    } catch (err) {
      console.error('Error removing member:', err);
      alert('Failed to remove member');
    }
  };

  const toggleApplicationExpand = (appId: string) => {
    setExpandedApplications((prev) => {
      const next = new Set(prev);
      if (next.has(appId)) {
        next.delete(appId);
      } else {
        next.add(appId);
      }
      return next;
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'IN_REVIEW':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'ACCEPTED':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getRoleBadge = (role: string, memberIsLeader: boolean) => {
    if (memberIsLeader) {
      return 'bg-amber-100 text-amber-700 border-amber-200';
    }
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getRoleIcon = (role: string, memberIsLeader: boolean) => {
    if (memberIsLeader) return <Crown className="h-3.5 w-3.5" />;
    if (role === 'admin') return <Shield className="h-3.5 w-3.5" />;
    return <UserCircle className="h-3.5 w-3.5" />;
  };

  const getRoleLabel = (role: string, memberIsLeader: boolean) => {
    if (memberIsLeader) return 'Leader';
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const getInitials = (name: string) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Filter for non-accepted applications (the ones that need attention)
  const pendingOrReviewApps = applications.filter(
    (app) => app.status === 'PENDING' || app.status === 'IN_REVIEW'
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 text-red-500 animate-spin" />
        <span className="ml-3 text-gray-600 font-medium">Loading team data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-3" />
        <p className="text-gray-700 font-medium mb-4">{error}</p>
        <button
          onClick={fetchTeamData}
          className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Applications Section */}
      {pendingOrReviewApps.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-semibold text-gray-900">Applications</h3>
              <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                {pendingOrReviewApps.length}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {pendingOrReviewApps.map((app) => {
              const isExpanded = expandedApplications.has(app.id);
              return (
                <div
                  key={app.id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-1">
                        <h4 className="text-sm font-semibold text-gray-900 truncate">
                          {app.name}
                        </h4>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(
                            app.status
                          )}`}
                        >
                          {app.status === 'IN_REVIEW' ? 'In Review' : app.status}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                          {app.applicationType.charAt(0).toUpperCase() +
                            app.applicationType.slice(1)}
                        </span>
                      </div>

                      {app.email && (
                        <div className="flex items-center text-sm text-gray-500 mb-2">
                          <Mail className="h-3.5 w-3.5 mr-1.5 flex-shrink-0" />
                          <span className="truncate">{app.email}</span>
                        </div>
                      )}

                      {/* Description - expandable */}
                      {app.description && (
                        <div className="mt-2">
                          <p
                            className={`text-sm text-gray-600 ${
                              !isExpanded ? 'line-clamp-2' : ''
                            }`}
                          >
                            {app.description}
                          </p>
                          {app.description.length > 150 && (
                            <button
                              onClick={() => toggleApplicationExpand(app.id)}
                              className="text-xs text-red-600 hover:text-red-700 font-medium mt-1 flex items-center"
                            >
                              {isExpanded ? (
                                <>
                                  Show less <ChevronUp className="h-3 w-3 ml-0.5" />
                                </>
                              ) : (
                                <>
                                  Show more <ChevronDown className="h-3 w-3 ml-0.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Resume link */}
                      {app.resume && (
                        <a
                          href={app.resume}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs text-red-600 hover:text-red-700 font-medium mt-2"
                        >
                          <ExternalLink className="h-3.5 w-3.5 mr-1" />
                          View Resume
                        </a>
                      )}

                      <p className="text-xs text-gray-400 mt-2">
                        Applied {formatDate(app.createdAt)}
                      </p>
                    </div>

                    {/* Action buttons (leader only) */}
                    {isLeader && app.status !== 'ACCEPTED' && (
                      <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
                        {app.status === 'PENDING' && (
                          <button
                            onClick={() => handleReview(app.id, app.applicationType)}
                            disabled={actionLoading === app.id + '-review'}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                          >
                            {actionLoading === app.id + '-review' ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5 mr-1" />
                                Review
                              </>
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => handleAccept(app.id, app.applicationType)}
                          disabled={actionLoading === app.id + '-accept'}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50"
                        >
                          {actionLoading === app.id + '-accept' ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <>
                              <Check className="h-3.5 w-3.5 mr-1" />
                              Accept
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleReject(app.id, app.applicationType)}
                          disabled={actionLoading === app.id + '-reject'}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          {actionLoading === app.id + '-reject' ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <>
                              <X className="h-3.5 w-3.5 mr-1" />
                              Reject
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Team Members Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
            <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
              {members.length}
            </span>
          </div>
        </div>

        {members.length === 0 ? (
          <div className="text-center py-10">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No team members yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Team members will appear here once applications are accepted.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-gray-300 transition-colors"
              >
                <div className="flex items-center space-x-4 min-w-0 flex-1">
                  {/* Avatar */}
                  {member.avatar ? (
                    <img
                      src={member.avatar}
                      alt={member.fullName}
                      className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                      {getInitials(member.fullName)}
                    </div>
                  )}

                  {/* Info */}
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {member.fullName}
                      </span>
                      <span
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getRoleBadge(
                          member.role,
                          member.isLeader
                        )}`}
                      >
                        {getRoleIcon(member.role, member.isLeader)}
                        <span>{getRoleLabel(member.role, member.isLeader)}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-3 mt-0.5">
                      {member.email && (
                        <span className="text-xs text-gray-500 flex items-center truncate">
                          <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                          {member.email}
                        </span>
                      )}
                      {member.organization && (
                        <span className="text-xs text-gray-500 flex items-center truncate">
                          <Building className="h-3 w-3 mr-1 flex-shrink-0" />
                          {member.organization}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Joined {formatDate(member.joinedAt)}
                    </p>
                  </div>
                </div>

                {/* Leader Controls */}
                {isLeader && !member.isLeader && (
                  <div className="flex items-center space-x-3 ml-4 flex-shrink-0">
                    {/* Role Dropdown */}
                    <select
                      value={member.role}
                      onChange={(e) => handleRoleChange(member.id, e.target.value)}
                      className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 text-gray-700 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="leader">Leader</option>
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                      <option value="researcher">Researcher</option>
                      <option value="developer">Developer</option>
                    </select>

                    {/* Budget Access Toggle */}
                    <button
                      onClick={() => handleToggleBudgetAccess(member.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 ${
                        member.canViewBudget ? 'bg-red-500' : 'bg-gray-300'
                      }`}
                      title={
                        member.canViewBudget
                          ? 'Budget access enabled - click to disable'
                          : 'Budget access disabled - click to enable'
                      }
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow ${
                          member.canViewBudget ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="text-xs text-gray-500 whitespace-nowrap">Budget</span>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemoveMember(member.id, member.fullName)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title={`Remove ${member.fullName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamTab;
