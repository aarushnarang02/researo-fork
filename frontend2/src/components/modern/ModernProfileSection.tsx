import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Linkedin,
  Github,
  Award,
  BookOpen,
  GraduationCap,
  Building,
  Edit3,
  Save,
  X,
  Briefcase,
  Calendar,
  FileText,
  ArrowLeft,
  UserPlus,
  MessageCircle,
  UserCheck,
  Clock,
  Loader2,
  MessageSquare,
  Heart,
  Camera
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '../../constants';

interface UserData {
  id: string;
  name?: string;
  fullName?: string;
  companyName?: string;
  email: string;
  role: 'student' | 'professor' | 'business';
  photoUrl?: string;
  imageUrl?: string;
  profileImageUrl?: string;
  phoneNumber?: string;
  bio?: string;

  // Student specific
  university?: string;
  course?: string;
  graduationYear?: number;
  linkedinProfile?: string;
  githubProfile?: string;

  // Professor specific
  department?: string;
  title?: string;
  specialization?: string;
  researchInterests?: string;

  // Business specific
  industry?: string;
  companySize?: string;
  website?: string;
}

interface ModernProfileSectionProps {
  currentUser: UserData;
  viewUserId?: string;
  viewUserRole?: 'student' | 'professor' | 'business';
  onBack?: () => void;
}

const ModernProfileSection: React.FC<ModernProfileSectionProps> = ({
  currentUser,
  viewUserId,
  viewUserRole,
  onBack
}) => {
  const [profileData, setProfileData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<UserData | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'pending' | 'connected'>('none');
  const [connectLoading, setConnectLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);

  type ActivityTab = 'projects' | 'posts' | 'discussions';
  const [activeTab, setActiveTab] = useState<ActivityTab>('projects');
  const [activityData, setActivityData] = useState<{ projects: any[]; posts: any[]; discussions: any[] }>({ projects: [], posts: [], discussions: [] });
  const [activityLoading, setActivityLoading] = useState<Record<ActivityTab, boolean>>({ projects: false, posts: false, discussions: false });
  const [activityLoaded, setActivityLoaded] = useState<Record<ActivityTab, boolean>>({ projects: false, posts: false, discussions: false });

  // Determine if viewing own profile or someone else's
  const isOwnProfile = !viewUserId || viewUserId === currentUser.id;

  useEffect(() => {
    fetchProfileData();
    if (!isOwnProfile && viewUserId) {
      checkConnectionStatus();
    }
  }, [currentUser, viewUserId, viewUserRole]);

  useEffect(() => {
    if (!profileData || activityLoaded[activeTab]) return;
    const targetId = viewUserId || localStorage.getItem('userId') || currentUser.id;
    const targetRole = viewUserRole || localStorage.getItem('userRole') as 'student' | 'professor' | 'business' || currentUser.role;
    const tab = activeTab;

    setActivityLoading(prev => ({ ...prev, [tab]: true }));
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    if (tab === 'projects') {
      // Fetch both owned and enrolled projects then deduplicate
      const ownedUrl = `${API_URL}/project/${targetRole}/${targetId}/projects`;
      const enrolledUrl = `${API_URL}/project/enrolled/${targetRole}/${targetId}`;
      Promise.all([
        fetch(ownedUrl, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(enrolledUrl, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
      ]).then(([owned, enrolled]) => {
        const ownedArr = Array.isArray(owned) ? owned : [];
        const enrolledArr = Array.isArray(enrolled) ? enrolled : [];
        const seen = new Set<string>();
        const merged = [...ownedArr, ...enrolledArr].filter(p => {
          if (seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        });
        setActivityData(prev => ({ ...prev, projects: merged }));
        setActivityLoaded(prev => ({ ...prev, projects: true }));
      }).finally(() => setActivityLoading(prev => ({ ...prev, projects: false })));
    } else {
      const url = tab === 'posts'
        ? `${API_URL}/posts/user/${targetRole}/${targetId}/posts`
        : `${API_URL}/posts/user/${targetRole}/${targetId}/discussions`;
      fetch(url, { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          setActivityData(prev => ({ ...prev, [tab]: Array.isArray(data) ? data : [] }));
          setActivityLoaded(prev => ({ ...prev, [tab]: true }));
        })
        .catch(() => {})
        .finally(() => setActivityLoading(prev => ({ ...prev, [tab]: false })));
    }
  }, [activeTab, profileData]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Use viewUserId/viewUserRole if provided, otherwise use current user
      const targetUserId = viewUserId || localStorage.getItem('userId');
      const targetUserRole = viewUserRole || localStorage.getItem('userRole');

      if (!token || !targetUserId || !targetUserRole) return;

      const response = await fetch(`${API_URL}/${targetUserRole}s/${targetUserId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
        setEditedData(data);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkConnectionStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !viewUserId) return;
      const response = await fetch(`${API_URL}/connections/`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!response.ok) return;
      const data = await response.json();
      // Check all connection lists for this user
      const allConnections: any[] = Array.isArray(data) ? data : [
        ...(data?.connections?.students || []),
        ...(data?.connections?.professors || []),
        ...(data?.connections?.businesses || []),
      ];
      const match = allConnections.find((c: any) => c.id === viewUserId || c.userId === viewUserId || c.connectedUserId === viewUserId);
      if (match) {
        setConnectionStatus('connected');
        return;
      }
      // Check pending
      const pendingResponse = await fetch(`${API_URL}/connections/pending`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (pendingResponse.ok) {
        const pendingData = await pendingResponse.json();
        const pendingList: any[] = Array.isArray(pendingData) ? pendingData : (pendingData?.sent || []);
        const pendingMatch = pendingList.find((c: any) => c.id === viewUserId || c.userId === viewUserId || c.connectedUserId === viewUserId);
        if (pendingMatch) setConnectionStatus('pending');
      }
    } catch (err) {
      // ignore
    }
  };

  const handleConnect = async () => {
    if (!viewUserId || !viewUserRole) return;
    setConnectLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/connections/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ targetUserId: viewUserId, targetUserType: viewUserRole.toUpperCase() })
      });
      if (response.ok) {
        setConnectionStatus('pending');
        toast.success('Connection request sent!');
      } else {
        const data = await response.json().catch(() => ({}));
        toast.error(data.message || 'Failed to send request');
      }
    } catch (err) {
      toast.error('Failed to send request');
    } finally {
      setConnectLoading(false);
    }
  };

  const handleMessage = async () => {
    if (!viewUserId || !viewUserRole) return;
    setMessageLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/chat/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          userOneId: currentUser.id,
          userOneType: currentUser.role,
          userTwoId: viewUserId,
          userTwoType: viewUserRole
        })
      });
      if (response.ok) {
        toast.success('Chat ready! Open Messages to continue.');
      } else {
        toast.error('Could not start chat');
      }
    } catch (err) {
      toast.error('Could not start chat');
    } finally {
      setMessageLoading(false);
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileImageFile(file);
    setProfileImagePreview(URL.createObjectURL(file));
  };

  const handleEdit = () => {
    setEditedData({ ...profileData! });
    setProfileImageFile(null);
    setProfileImagePreview(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditedData({ ...profileData! });
    setProfileImageFile(null);
    setProfileImagePreview(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');

      if (!token || !userId || !userRole || !editedData) return;

      const formData = new FormData();
      if (profileImageFile) {
        formData.append('profileImage', profileImageFile);
      }

      const scalarFields: (keyof UserData)[] = ['fullName', 'phoneNumber', 'bio', 'university', 'course',
        'department', 'title', 'industry', 'website', 'linkedinProfile', 'githubProfile', 'companyName'];
      for (const field of scalarFields) {
        const val = editedData[field];
        if (val != null) formData.append(field, String(val));
      }

      const response = await fetch(`${API_URL}/user/${userRole}s/${userId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (response.ok) {
        const updatedData = await response.json();
        setProfileData(updatedData);
        setProfileImageFile(null);
        setProfileImagePreview(null);
        setIsEditing(false);
        toast.success('Profile updated successfully');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Error updating profile');
    }
  };

  const handleInputChange = (field: keyof UserData, value: any) => {
    if (editedData) {
      setEditedData({ ...editedData, [field]: value });
    }
  };

  const getUserDisplayName = () => {
    return profileData?.fullName || profileData?.name || profileData?.companyName || 'User';
  };

  const getUserAvatar = () => {
    return profileData?.photoUrl || profileData?.imageUrl || profileData?.profileImageUrl;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="text-center py-12">
        <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">Unable to load profile</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      <div className="p-6 text-white rounded-3xl" style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            {!isOwnProfile && onBack && (
              <button
                onClick={onBack}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                title="Back to Network"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <User className="h-6 w-6" />
            <h2 className="text-xl font-bold font-cal">{isOwnProfile ? 'My Profile' : 'Profile'}</h2>
          </div>
          {!isOwnProfile && (
            <div className="flex items-center space-x-2">
              {connectionStatus === 'connected' ? (
                <div className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-full text-sm font-medium">
                  <UserCheck className="h-4 w-4" />
                  <span>Connected</span>
                </div>
              ) : connectionStatus === 'pending' ? (
                <div className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-full text-sm font-medium">
                  <Clock className="h-4 w-4" />
                  <span>Request Sent</span>
                </div>
              ) : (
                <button
                  onClick={handleConnect}
                  disabled={connectLoading}
                  className="flex items-center space-x-2 px-4 py-2 bg-white text-purple-700 hover:bg-purple-50 rounded-full transition-colors text-sm font-medium"
                >
                  {connectLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                  <span>Connect</span>
                </button>
              )}
              <button
                onClick={handleMessage}
                disabled={messageLoading}
                className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors text-sm font-medium"
              >
                {messageLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                <span>Message</span>
              </button>
            </div>
          )}
          {isOwnProfile && (
            <div className="flex items-center space-x-2">
              {!isEditing ? (
                <button
                  onClick={handleEdit}
                  className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  <span className="text-sm font-medium">Edit Profile</span>
                </button>
              ) : (
                <>
                  <button
                    onClick={handleCancel}
                    className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                  >
                    <X className="h-4 w-4" />
                    <span className="text-sm font-medium">Cancel</span>
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center space-x-2 px-4 py-2 bg-white text-amber-600 hover:bg-amber-50 rounded-full transition-colors"
                  >
                    <Save className="h-4 w-4" />
                    <span className="text-sm font-medium">Save</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        <p className="text-purple-200 text-sm">
          {isOwnProfile ? 'Manage your profile information and settings' : 'View profile information'}
        </p>
      </div>
      </div>

      {/* Content Card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      <div className="p-6">
        {/* Profile Header */}
        <div className="flex items-start gap-5 mb-8 pb-8 border-b border-gray-100">
          {/* Avatar with gradient ring */}
          <div className="flex-shrink-0">
            <div
              className={`w-28 h-28 rounded-full p-[3px] ${isOwnProfile && isEditing ? 'cursor-pointer' : ''}`}
              style={{
                background: profileData.role === 'professor'
                  ? 'linear-gradient(135deg, #c4b5fd, #a78bfa)'
                  : profileData.role === 'business'
                  ? 'linear-gradient(135deg, #6ee7b7, #34d399)'
                  : 'linear-gradient(135deg, #93c5fd, #60a5fa)'
              }}
              onClick={() => isOwnProfile && isEditing && fileInputRef.current?.click()}
            >
              <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 relative group">
                {(profileImagePreview || getUserAvatar()) ? (
                  <img src={profileImagePreview || getUserAvatar()} alt={getUserDisplayName()} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-700">
                    <span className="text-white font-bold text-[1.5rem]">{getUserDisplayName()[0]?.toUpperCase()}</span>
                  </div>
                )}
                {isOwnProfile && isEditing && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                    <Camera className="h-8 w-8 text-white" />
                  </div>
                )}
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/jpg" className="hidden" onChange={handleImageFileChange} />
          </div>

          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-center gap-2.5 flex-wrap mb-1">
              <h3 className="text-[1.38rem] font-bold text-gray-900 font-cal">{getUserDisplayName()}</h3>
              {(() => {
                const RoleIcon = profileData.role === 'professor' ? GraduationCap : profileData.role === 'business' ? Building : User;
                return (
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.92rem] font-semibold flex-shrink-0 ${
                    profileData.role === 'professor' ? 'bg-purple-100 text-purple-700' :
                    profileData.role === 'business'  ? 'bg-green-100 text-green-700' :
                                                       'bg-blue-100 text-blue-700'
                  }`}>
                    <RoleIcon className="h-[1.09rem] w-[1.09rem]" />
                    <span className="capitalize">{profileData.role}</span>
                  </span>
                );
              })()}
            </div>
            <p className="text-[1.09rem] text-teal-600 mb-3">
              {profileData.role === 'professor'
                ? [profileData.title, profileData.department, profileData.university].filter(Boolean).join(' · ')
                : profileData.role === 'business'
                ? [profileData.companyName, profileData.industry].filter(Boolean).join(' · ')
                : [profileData.course, profileData.university].filter(Boolean).join(' · ')}
            </p>
            {isOwnProfile && isEditing ? (
              <textarea
                value={editedData?.bio || ''}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-[1.09rem]"
                rows={3}
                placeholder="Tell us about yourself..."
              />
            ) : (
              <p className="text-[1.09rem] text-gray-700 leading-relaxed">{profileData.bio || 'No bio added yet'}</p>
            )}
          </div>
        </div>

        {/* Contact Information */}
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-cal">
            <Mail className="h-5 w-5 mr-2 text-purple-600" />
            Contact Information
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
              <Mail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="text-sm font-medium text-gray-900">{profileData.email}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
              <Phone className="h-5 w-5 text-gray-400" />
              <div className="flex-1">
                <p className="text-xs text-gray-500">Phone</p>
                {isOwnProfile && isEditing ? (
                  <input
                    type="text"
                    value={editedData?.phoneNumber || ''}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none"
                    placeholder="Add phone number"
                  />
                ) : (
                  <p className="text-sm font-medium text-gray-900">
                    {profileData.phoneNumber || 'Not provided'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Student Specific Fields */}
        {profileData.role === 'student' && (
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-cal">
              <GraduationCap className="h-5 w-5 mr-2 text-purple-600" />
              Education
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Building className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">University</p>
                  {isOwnProfile && isEditing ? (
                    <input
                      type="text"
                      value={editedData?.university || ''}
                      onChange={(e) => handleInputChange('university', e.target.value)}
                      className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                      placeholder="University name"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.university || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <BookOpen className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Course</p>
                  {isOwnProfile && isEditing ? (
                    <input
                      type="text"
                      value={editedData?.course || ''}
                      onChange={(e) => handleInputChange('course', e.target.value)}
                      className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                      placeholder="Course name"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.course || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Graduation Year</p>
                  {isOwnProfile && isEditing ? (
                    <input
                      type="number"
                      value={editedData?.graduationYear || ''}
                      onChange={(e) => handleInputChange('graduationYear', parseInt(e.target.value))}
                      className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                      placeholder="YYYY"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.graduationYear || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Professor Specific Fields */}
        {profileData.role === 'professor' && (
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-cal">
              <Award className="h-5 w-5 mr-2 text-purple-600" />
              Academic Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Building className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">University</p>
                  {isOwnProfile && isEditing ? (
                    <input
                      type="text"
                      value={editedData?.university || ''}
                      onChange={(e) => handleInputChange('university', e.target.value)}
                      className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                      placeholder="University name"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.university || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Briefcase className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Department</p>
                  {isOwnProfile && isEditing ? (
                    <input
                      type="text"
                      value={editedData?.department || ''}
                      onChange={(e) => handleInputChange('department', e.target.value)}
                      className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                      placeholder="Department name"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.department || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>
              <div className="col-span-2 p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-2">Research Interests</p>
                {isOwnProfile && isEditing ? (
                  <textarea
                    value={editedData?.researchInterests || ''}
                    onChange={(e) => handleInputChange('researchInterests', e.target.value)}
                    className="w-full text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded px-3 py-2 focus:border-amber-500 outline-none"
                    rows={3}
                    placeholder="Describe your research interests"
                  />
                ) : (
                  <p className="text-sm font-medium text-gray-900">
                    {profileData.researchInterests || 'Not provided'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Business Specific Fields */}
        {profileData.role === 'business' && (
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-cal">
              <Building className="h-5 w-5 mr-2 text-purple-600" />
              Company Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Briefcase className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Industry</p>
                  {isOwnProfile && isEditing ? (
                    <input
                      type="text"
                      value={editedData?.industry || ''}
                      onChange={(e) => handleInputChange('industry', e.target.value)}
                      className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                      placeholder="Industry"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.industry || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Globe className="h-5 w-5 text-gray-400" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Website</p>
                  {isOwnProfile && isEditing ? (
                    <input
                      type="text"
                      value={editedData?.website || ''}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                      placeholder="https://company.com"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.website || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Activity Tabs */}
        {!isEditing && (
          <div className="mb-8">
            <h4 className="text-[1.38rem] font-semibold text-gray-900 mb-4 font-cal">Activity</h4>
            <div className="flex items-center gap-2 flex-wrap mb-5">
              {(['projects', 'posts', 'discussions'] as ActivityTab[]).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold capitalize transition-colors ${
                    activeTab === tab
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab === 'projects' && <Briefcase className="w-4 h-4" />}
                  {tab === 'posts' && <FileText className="w-4 h-4" />}
                  {tab === 'discussions' && <MessageSquare className="w-4 h-4" />}
                  {tab}
                </button>
              ))}
            </div>

            {activityLoading[activeTab] ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
              </div>
            ) : activityData[activeTab].length === 0 ? (
              <p className="text-center text-gray-400 py-8 text-[1.09rem]">No {activeTab} yet.</p>
            ) : (
              <div className="space-y-4">
                {activeTab === 'projects' && activityData.projects.map((project: any) => (
                  <div key={project.id} className="border border-gray-200 rounded-2xl p-5 hover:border-purple-200 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h5 className="text-[1.13rem] font-bold text-gray-900 truncate">{project.topic || project.title}</h5>
                        {project.content && (
                          <p className="text-[1.09rem] text-gray-500 mt-1 line-clamp-2">{project.content}</p>
                        )}
                        {project.category && (
                          <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-[0.83rem]">
                            # {project.category.replace(/_/g, ' ').toLowerCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-shrink-0 flex flex-col items-end gap-2">
                        {project.status && (
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.83rem] font-semibold ${
                            project.status === 'OPEN' ? 'bg-green-100 text-green-700' :
                            project.status === 'ONGOING' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              project.status === 'OPEN' ? 'bg-green-500' :
                              project.status === 'ONGOING' ? 'bg-blue-500' :
                              'bg-gray-400'
                            }`} />
                            {project.status.charAt(0) + project.status.slice(1).toLowerCase()}
                          </span>
                        )}
                        {project.deadline && (
                          <span className="flex items-center text-[0.83rem] text-gray-400 gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(project.deadline).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {activeTab === 'posts' && activityData.posts.map((post: any) => (
                  <div key={post.id} className="border border-gray-200 rounded-2xl p-5 hover:border-purple-200 transition-colors">
                    {post.title && <h5 className="text-[1.13rem] font-bold text-gray-900 mb-1">{post.title}</h5>}
                    {post.content && <p className="text-[1.09rem] text-gray-600 line-clamp-3">{post.content}</p>}
                    <div className="flex items-center gap-4 mt-3 text-[0.83rem] text-gray-400">
                      <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{post.likesCount ?? post.likes ?? 0}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{post.commentsCount ?? 0}</span>
                      {post.createdAt && <span>{new Date(post.createdAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                ))}

                {activeTab === 'discussions' && activityData.discussions.map((d: any) => (
                  <div key={d.id} className="border border-gray-200 rounded-2xl p-5 hover:border-purple-200 transition-colors">
                    {d.title && <h5 className="text-[1.13rem] font-bold text-gray-900 mb-1">{d.title}</h5>}
                    {d.content && <p className="text-[1.09rem] text-gray-600 line-clamp-2">{d.content}</p>}
                    <div className="flex items-center gap-4 mt-3 text-[0.83rem] text-gray-400">
                      <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{d.likesCount ?? d.likes ?? 0}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{d.commentsCount ?? 0} replies</span>
                      {d.createdAt && <span>{new Date(d.createdAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Social Links */}
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center font-cal">
            <Globe className="h-5 w-5 mr-2 text-purple-600" />
            Social Links
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(profileData.role === 'student' || profileData.role === 'professor') && (
              <>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <Linkedin className="h-5 w-5 text-gray-400" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">LinkedIn</p>
                    {isOwnProfile && isEditing ? (
                      <input
                        type="text"
                        value={editedData?.linkedinProfile || ''}
                        onChange={(e) => handleInputChange('linkedinProfile', e.target.value)}
                        className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                        placeholder="LinkedIn URL"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">
                        {profileData.linkedinProfile || 'Not provided'}
                      </p>
                    )}
                  </div>
                </div>
                {profileData.role === 'student' && (
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <Github className="h-5 w-5 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">GitHub</p>
                      {isOwnProfile && isEditing ? (
                        <input
                          type="text"
                          value={editedData?.githubProfile || ''}
                          onChange={(e) => handleInputChange('githubProfile', e.target.value)}
                          className="text-sm font-medium text-gray-900 bg-transparent border-b border-gray-300 focus:border-amber-500 outline-none w-full"
                          placeholder="GitHub URL"
                        />
                      ) : (
                        <p className="text-sm font-medium text-gray-900">
                          {profileData.githubProfile || 'Not provided'}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      </div>
    </motion.div>
  );
};

export default ModernProfileSection;
