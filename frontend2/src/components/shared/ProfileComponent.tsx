import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Globe, Linkedin, Github, Award, BookOpen, GraduationCap, Building, Edit3, Save, X, Briefcase, MessageSquare, FileText, Calendar, Heart, MessageCircle, Camera, ExternalLink } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ChatUserButton from '../chat/ChatUserButton';
import { API_URL } from '../../constants';

interface ProfileData {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  bio?: string;
  location?: string;
  profileImage?: string;
  role: 'student' | 'professor' | 'business';
  
  // Student specific
  university?: string;
  major?: string;
  graduationYear?: number;
  linkedinProfile?: string;
  githubProfile?: string;
  
  // Professor specific
  department?: string;
  position?: string;
  specialization?: string;
  qualifications?: string;
  experience?: string;
  achievements?: string;
  researchInterests?: string;
  publications?: string;
  projects?: string;
  scholarProfile?: string;
  
  // Business specific
  companyName?: string;
  industry?: string;
  companySize?: string;
  website?: string;
}

interface ProfileComponentProps {
  profileId?: string;
  mode?: 'view' | 'edit';
  userRole?: 'student' | 'professor' | 'business'; // Explicitly specify the role
  initialData?: ProfileData;
  onSave?: (data: ProfileData) => void;
  onCancel?: () => void;
}

const ProfileComponent: React.FC<ProfileComponentProps> = ({ 
  profileId, 
  mode = 'view',
  userRole,
  initialData, 
  onSave, 
  onCancel 
}) => {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<ProfileData | null>(initialData || null);
  const [isEditing, setIsEditing] = useState(mode === 'edit');
  const [loading, setLoading] = useState(!initialData);
  const [editedData, setEditedData] = useState<ProfileData | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  type ActivityTab = 'projects' | 'posts' | 'discussions';
  const [activeTab, setActiveTab] = useState<ActivityTab>('projects');
  const [activityData, setActivityData] = useState<{ projects: any[]; posts: any[]; discussions: any[] }>({ projects: [], posts: [], discussions: [] });
  const [activityLoading, setActivityLoading] = useState<Record<ActivityTab, boolean>>({ projects: false, posts: false, discussions: false });
  const [activityLoaded, setActivityLoaded] = useState<Record<ActivityTab, boolean>>({ projects: false, posts: false, discussions: false });

  // Check if current user can edit this profile
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const canEdit = currentUser.id === profileId || mode === 'edit';

  useEffect(() => {
    if (!initialData && profileId) {
      fetchProfileData();
    }
  }, [profileId, initialData]);

  // Debug effect to track profileData changes
  useEffect(() => {
    // If we're in edit mode and profileData is loaded, initialize editedData
    if (mode === 'edit' && profileData && !editedData) {
      setEditedData({ ...profileData });
    }
  }, [profileData, mode, editedData]);

  useEffect(() => {
    if (!profileData || !profileId || activityLoaded[activeTab]) return;
    const role = (profileData.role as 'student' | 'professor' | 'business') || userRole || 'student';
    const tab = activeTab;

    setActivityLoading(prev => ({ ...prev, [tab]: true }));
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    if (tab === 'projects') {
      const ownedUrl = `${API_URL}/project/${role}/${profileId}/projects`;
      const enrolledUrl = `${API_URL}/project/enrolled/${role}/${profileId}`;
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
        ? `${API_URL}/posts/user/${role}/${profileId}/posts`
        : `${API_URL}/posts/user/${role}/${profileId}/discussions`;
      fetch(url, { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          setActivityData(prev => ({ ...prev, [tab]: Array.isArray(data) ? data : [] }));
          setActivityLoaded(prev => ({ ...prev, [tab]: true }));
        })
        .catch(() => {})
        .finally(() => setActivityLoading(prev => ({ ...prev, [tab]: false })));
    }
  }, [activeTab, profileData, profileId]);

  const detectUserRole = (user: any): 'student' | 'professor' | 'business' => {
    // If userRole is explicitly provided, use it
    if (userRole) {
      return userRole;
    }
    
    // If user has role property, use it
    if (user.role) {
      return user.role;
    }
    
    // Check email domain or name patterns first (most reliable)
    if (user.email) {
      if (user.email.includes('professor') || user.fullName?.toLowerCase().includes('professor')) {
        return 'professor';
      }
      if (user.email.includes('student') || user.fullName?.toLowerCase().includes('student')) {
        return 'student';
      }
      if (user.email.includes('business') || user.fullName?.toLowerCase().includes('business')) {
        return 'business';
      }
    }
    
    // Try to detect from user properties
    if (user.university || user.course || user.major || user.graduationYear) {
      return 'student';
    }
    
    if (user.department || user.position || user.specialization || user.qualifications || user.title) {
      return 'professor';
    }
    
    if (user.companyName || user.industry || user.companySize) {
      return 'business';
    }
    
    // Default fallback - check if we can determine from the ID by testing endpoints
    // For professor@researo.com, default to professor
    if (user.email && user.email === 'professor@researo.com') {
      return 'professor';
    }
    
    // Default to student if we can't determine
    return 'student';
  };

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      let endpoint = '';
      
      // Use the provided userRole, or try to detect from current user data
      const roleToUse = detectUserRole(currentUser);
      
      switch (roleToUse) {
        case 'professor':
          endpoint = `${API_URL}/professors/${profileId}`;
          break;
        case 'student':
          endpoint = `${API_URL}/students/${profileId}`;
          break;
        case 'business':
          endpoint = `${API_URL}/businesss/${profileId}`;
          break;
        default:
          endpoint = `${API_URL}/students/${profileId}`;
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(endpoint, {
        headers
      });

      if (response.ok) {
        const data = await response.json();
        
        // Map the API response to our expected format
        const mappedData = {
          ...data,
          role: roleToUse,
          phone: data.phoneNumber || data.phone,
          profileImage: data.photoUrl || data.profileImage,
          // Keep arrays as arrays for proper rendering, with fallbacks for empty data
          researchInterests: Array.isArray(data.researchInterests) ? data.researchInterests : [],
          achievements: Array.isArray(data.achievements) 
            ? data.achievements.filter((item: any) => item && (item.description || item.title)) 
            : [],
          projects: Array.isArray(data.projects) ? data.projects : [],
          positions: Array.isArray(data.positions) ? data.positions : [],
          tags: Array.isArray(data.tags) ? data.tags : [],
          blogs: Array.isArray(data.blogs) ? data.blogs : [],
          webinars: Array.isArray(data.webinars) ? data.webinars : [],
          // Map any other fields that might have different names
        };
        
        setProfileData(mappedData);
      } else {
        const errorText = await response.text();
        
        if (response.status === 401) {
          toast.error('Please log in to view profiles');
        } else if (response.status === 404) {
          toast.error('Profile not found');
        } else {
          toast.error(`Failed to load profile data: ${response.statusText}`);
        }
      }
    } catch (error) {
      toast.error('Error loading profile');
    } finally {
      setLoading(false);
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

  const handleSave = async () => {
    if (!editedData) return;

    try {
      const token = localStorage.getItem('token');
      const roleToUse = profileData?.role || detectUserRole(currentUser);

      let endpoint = '';
      switch (roleToUse) {
        case 'professor':
          endpoint = `${API_URL}/user/professors/${profileId}`;
          break;
        case 'student':
          endpoint = `${API_URL}/user/students/${profileId}`;
          break;
        case 'business':
          endpoint = `${API_URL}/user/businesss/${profileId}`;
          break;
      }

      const formData = new FormData();
      if (profileImageFile) {
        formData.append('profileImage', profileImageFile);
      }

      // Append scalar fields
      const scalarFields = ['fullName', 'phoneNumber', 'phone', 'location', 'bio', 'university',
        'course', 'experience', 'title', 'degree', 'department', 'position', 'website',
        'googleScholar', 'companyName', 'industry', 'description'] as const;
      for (const field of scalarFields) {
        const val = (editedData as any)[field];
        if (val != null) formData.append(field === 'phone' ? 'phoneNumber' : field, String(val));
      }

      // Append array fields as JSON strings
      const arrayFields = ['education', 'achievements', 'skills', 'positions', 'researchInterests', 'tags'] as const;
      for (const field of arrayFields) {
        const val = (editedData as any)[field];
        if (val != null) formData.append(field, JSON.stringify(val));
      }

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (response.ok) {
        const updatedData = await response.json();
        const mappedData = {
          ...updatedData,
          role: roleToUse,
          phone: updatedData.phoneNumber || updatedData.phone,
          profileImage: updatedData.photoUrl || updatedData.imageUrl || updatedData.profileImageUrl || updatedData.profileImage,
        };
        setProfileData(mappedData);
        setProfileImageFile(null);
        setProfileImagePreview(null);
        setIsEditing(false);
        toast.success('Profile updated successfully');
        if (onSave) onSave(mappedData);
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      toast.error('Error updating profile');
    }
  };

  const handleCancel = () => {
    setEditedData(null);
    setProfileImageFile(null);
    setProfileImagePreview(null);
    setIsEditing(false);
    if (onCancel) onCancel();
  };

  const updateEditedData = (field: keyof ProfileData, value: any) => {
    if (editedData) {
      setEditedData({ ...editedData, [field]: value });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const displayData = isEditing && editedData ? editedData : profileData;

  if (!displayData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Profile not found</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden"
    >
      {/* Header Section */}
      <div className="p-6 border-b" style={{
        background: displayData.role === 'professor'
          ? 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%)'
          : displayData.role === 'business'
          ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
          : 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
        borderColor: displayData.role === 'professor' ? '#e9d5ff' : displayData.role === 'business' ? '#bbf7d0' : '#bfdbfe'
      }}>
        <div className="flex items-start gap-5">
          {/* Profile Image */}
          <div className="flex-shrink-0">
            <div
              className={`w-24 h-24 rounded-full p-[3px] ${isEditing ? 'cursor-pointer' : ''}`}
              style={{
                background: displayData.role === 'professor'
                  ? 'linear-gradient(135deg, #c4b5fd, #a78bfa)'
                  : displayData.role === 'business'
                  ? 'linear-gradient(135deg, #6ee7b7, #34d399)'
                  : 'linear-gradient(135deg, #93c5fd, #60a5fa)'
              }}
              onClick={() => isEditing && fileInputRef.current?.click()}
            >
              <div className="w-full h-full rounded-full overflow-hidden relative group">
                {(profileImagePreview || displayData.profileImage) ? (
                  <img
                    src={profileImagePreview || displayData.profileImage}
                    alt={displayData.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-red-500 to-purple-600 flex items-center justify-center">
                    <User className="w-12 h-12 text-white" />
                  </div>
                )}
                {isEditing && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                    <Camera className="w-7 h-7 text-white" />
                  </div>
                )}
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              className="hidden"
              onChange={handleImageFileChange}
            />
          </div>
          
          {/* Profile Info */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap mb-1">
                  {isEditing ? (
                    <input
                      type="text"
                      value={displayData.fullName}
                      onChange={(e) => updateEditedData('fullName', e.target.value)}
                      className="text-[1.38rem] font-bold text-gray-900 bg-transparent border-b-2 border-red-500 focus:outline-none"
                    />
                  ) : (
                    <h1 className="text-[1.38rem] font-bold text-gray-900">{displayData.fullName || displayData.companyName}</h1>
                  )}
                  {(() => {
                    const RoleIcon = displayData.role === 'professor' ? GraduationCap : displayData.role === 'business' ? Building : User;
                    return (
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.92rem] font-semibold flex-shrink-0 ${
                        displayData.role === 'professor' ? 'bg-purple-100 text-purple-700' :
                        displayData.role === 'business'  ? 'bg-green-100 text-green-700' :
                                                           'bg-blue-100 text-blue-700'
                      }`}>
                        <RoleIcon className="h-[1.09rem] w-[1.09rem]" />
                        <span className="capitalize">{displayData.role}</span>
                      </span>
                    );
                  })()}
                </div>

                {displayData.role === 'professor' && displayData.position && (
                  <p className="text-[1.09rem] text-teal-600 mt-0.5">
                    {isEditing ? (
                      <input
                        type="text"
                        value={displayData.position}
                        onChange={(e) => updateEditedData('position', e.target.value)}
                        className="bg-transparent border-b border-teal-300 focus:outline-none focus:border-teal-500 w-full"
                      />
                    ) : (
                      displayData.position
                    )}
                  </p>
                )}
              </div>

              {canEdit && (
                <div className="flex gap-2 flex-shrink-0">
                  {!isEditing ? (
                    <button
                      onClick={handleEdit}
                      className="flex items-center gap-2 text-white px-4 py-2 rounded-full text-[0.92rem] font-semibold transition-colors"
                      style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit Profile</span>
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={handleSave}
                        className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-[0.92rem] font-semibold transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save</span>
                      </button>
                      <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-full text-[0.92rem] font-semibold transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Chat Button - Show only when viewing others' profiles */}
              {!canEdit && profileData && (
                <ChatUserButton
                  targetUser={{
                    id: profileData.id,
                    type: profileData.role,
                    name: profileData.fullName || profileData.companyName
                  }}
                />
              )}
            </div>
            
            {/* Quick Info Grid */}
            <div className="grid grid-cols-2 gap-4 text-[0.92rem] text-teal-600">
              {displayData.role === 'professor' && (
                <>
                  {displayData.department && (
                    <div className="flex items-center space-x-2">
                      <GraduationCap className="w-4 h-4 text-gray-400" />
                      <span><strong>Department:</strong> {displayData.department}</span>
                    </div>
                  )}
                  {displayData.university && (
                    <div className="flex items-center space-x-2">
                      <Building className="w-4 h-4 text-gray-400" />
                      <span><strong>University:</strong> {displayData.university}</span>
                    </div>
                  )}
                  {displayData.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span><strong>Location:</strong> {displayData.location}</span>
                    </div>
                  )}
                  {displayData.qualifications && (
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4 text-gray-400" />
                      <span><strong>Degree:</strong> {displayData.qualifications}</span>
                    </div>
                  )}
                </>
              )}
              
              {displayData.role === 'student' && (
                <>
                  {displayData.university && (
                    <div className="flex items-center space-x-2">
                      <Building className="w-4 h-4 text-gray-400" />
                      <span><strong>University:</strong> {displayData.university}</span>
                    </div>
                  )}
                  {displayData.major && (
                    <div className="flex items-center space-x-2">
                      <GraduationCap className="w-4 h-4 text-gray-400" />
                      <span><strong>Major:</strong> {displayData.major}</span>
                    </div>
                  )}
                  {displayData.graduationYear && (
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4 text-gray-400" />
                      <span><strong>Graduation:</strong> {displayData.graduationYear}</span>
                    </div>
                  )}
                  {displayData.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span><strong>Location:</strong> {displayData.location}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6 space-y-8">
        {/* About Section */}
        {displayData.bio && (
          <section>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">About</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              {isEditing ? (
                <textarea
                  value={displayData.bio}
                  onChange={(e) => updateEditedData('bio', e.target.value)}
                  rows={4}
                  className="w-full border-none bg-transparent resize-none focus:outline-none text-gray-700"
                />
              ) : (
                <p className="text-gray-700 leading-relaxed">{displayData.bio}</p>
              )}
            </div>
          </section>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Contact Information */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Mail className="w-5 h-5 mr-2 text-red-600" />
              Contact Information
            </h3>
            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-red-600" />
                <a href={`mailto:${displayData.email}`} className="text-red-600 hover:underline">
                  {displayData.email}
                </a>
              </div>
              
              {displayData.phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="w-4 h-4 text-red-600" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={displayData.phone}
                      onChange={(e) => updateEditedData('phone', e.target.value)}
                      className="border border-gray-300 rounded px-2 py-1 flex-1 text-sm"
                    />
                  ) : (
                    <span className="text-gray-700">{displayData.phone}</span>
                  )}
                </div>
              )}
              
              {displayData.website && (
                <div className="flex items-center space-x-3">
                  <Globe className="w-4 h-4 text-red-600" />
                  <a 
                    href={displayData.website} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-red-600 hover:underline"
                  >
                    Website
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* Professional Details */}
          {displayData.role === 'professor' && (
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Professional Details</h3>
              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
                {displayData.position && (
                  <div>
                    <span className="font-medium text-red-600">Positions:</span>
                    <div className="mt-1 text-gray-700 text-sm">
                      <div>• {displayData.position}</div>
                      {displayData.specialization && <div>• {displayData.specialization}</div>}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Research Interests */}
        {displayData.role === 'professor' && displayData.researchInterests && (
          <section>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Research Interests</h3>
            <div className="bg-red-50 rounded-lg p-4">
              {isEditing ? (
                <textarea
                  value={displayData.researchInterests}
                  onChange={(e) => updateEditedData('researchInterests', e.target.value)}
                  rows={3}
                  className="w-full border-none bg-transparent resize-none focus:outline-none text-gray-700"
                />
              ) : (
                <div className="text-gray-700">
                  {Array.isArray(displayData.researchInterests) ? (
                    displayData.researchInterests.map((interest, index) => (
                      <div key={index} className="mb-3 p-3 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">{interest.title}</h4>
                        <p className="text-gray-700 text-sm">{interest.description}</p>
                      </div>
                    ))
                  ) : (
                    <p>{displayData.researchInterests}</p>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Achievements */}
        {displayData.achievements && (
          <section>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="space-y-2">
                {isEditing ? (
                  <textarea
                    value={displayData.achievements}
                    onChange={(e) => updateEditedData('achievements', e.target.value)}
                    rows={3}
                    className="w-full border-none bg-transparent resize-none focus:outline-none text-gray-700"
                  />
                ) : (
                  Array.isArray(displayData.achievements) ? (
                    displayData.achievements
                      .filter(achievement => achievement && (achievement.description?.trim() || achievement.title?.trim()))
                      .map((achievement, index) => (
                        <div key={achievement.id || index} className="flex items-start space-x-2">
                          <Award className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700 text-sm">
                            {achievement.description?.trim() || achievement.title?.trim() || achievement}
                          </span>
                        </div>
                      ))
                  ) : displayData.achievements && typeof displayData.achievements === 'string' ? (
                    displayData.achievements.split('\n').map((achievement, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <Award className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{achievement}</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-gray-500 text-sm">No achievements listed</span>
                  )
                )}
              </div>
            </div>
          </section>
        )}

        {/* Social Links */}
        {(displayData.linkedinProfile || displayData.githubProfile || displayData.scholarProfile) && (
          <section>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Links</h3>
            <div className="flex space-x-4">
              {displayData.linkedinProfile && (
                <a
                  href={displayData.linkedinProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                  <span>LinkedIn</span>
                </a>
              )}
              {displayData.githubProfile && (
                <a
                  href={displayData.githubProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
              {displayData.scholarProfile && (
                <a
                  href={displayData.scholarProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Google Scholar</span>
                </a>
              )}
            </div>
          </section>
        )}

        {/* Role-specific Sections */}
        {displayData.role === 'professor' && (
          <>
            <section>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <GraduationCap className="w-5 h-5 mr-2 text-red-600" />
                Academic Information
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {displayData.department && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Department</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={displayData.department}
                        onChange={(e) => updateEditedData('department', e.target.value)}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <p className="text-gray-800">{displayData.department}</p>
                    )}
                  </div>
                )}
                {displayData.position && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Position</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={displayData.position}
                        onChange={(e) => updateEditedData('position', e.target.value)}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <p className="text-gray-800">{displayData.position}</p>
                    )}
                  </div>
                )}
                {displayData.specialization && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Specialization</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={displayData.specialization}
                        onChange={(e) => updateEditedData('specialization', e.target.value)}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <p className="text-gray-800">{displayData.specialization}</p>
                    )}
                  </div>
                )}
                {displayData.qualifications && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Qualifications</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={displayData.qualifications}
                        onChange={(e) => updateEditedData('qualifications', e.target.value)}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <p className="text-gray-800">{displayData.qualifications}</p>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Research & Publications */}
            {(displayData.researchInterests || displayData.publications) && (
              <section>
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-red-600" />
                  Research & Publications
                </h2>
                {displayData.researchInterests && (
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-600">Research Interests</label>
                    {isEditing ? (
                      <textarea
                        value={displayData.researchInterests}
                        onChange={(e) => updateEditedData('researchInterests', e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <div className="text-gray-800 mt-1">
                        {Array.isArray(displayData.researchInterests) ? (
                          displayData.researchInterests.map((interest, index) => (
                            <div key={index} className="mb-3 p-3 bg-gray-50 rounded-lg">
                              <h4 className="font-medium text-gray-900 mb-2">{interest.title}</h4>
                              <p className="text-gray-700 text-sm">{interest.description}</p>
                            </div>
                          ))
                        ) : (
                          <p>{displayData.researchInterests}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {displayData.publications && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Publications</label>
                    {isEditing ? (
                      <textarea
                        value={displayData.publications}
                        onChange={(e) => updateEditedData('publications', e.target.value)}
                        rows={4}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <p className="text-gray-800 mt-1">{displayData.publications}</p>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Achievements & Experience */}
            {(displayData.achievements || displayData.experience) && (
              <section>
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <Award className="w-5 h-5 mr-2 text-red-600" />
                  Experience & Achievements
                </h2>
                {displayData.experience && (
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-600">Experience</label>
                    {isEditing ? (
                      <textarea
                        value={displayData.experience}
                        onChange={(e) => updateEditedData('experience', e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <p className="text-gray-800 mt-1">{displayData.experience}</p>
                    )}
                  </div>
                )}
                {displayData.achievements && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Achievements</label>
                    {isEditing ? (
                      <textarea
                        value={displayData.achievements}
                        onChange={(e) => updateEditedData('achievements', e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                      />
                    ) : (
                      <div className="text-gray-800 mt-1">
                        {Array.isArray(displayData.achievements) ? (
                          displayData.achievements
                            .filter(achievement => achievement && (achievement.description?.trim() || achievement.title?.trim()))
                            .map((achievement, index) => (
                              <div key={achievement.id || index} className="flex items-start space-x-2">
                                <Award className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700 text-sm">
                                  {achievement.description?.trim() || achievement.title?.trim() || achievement}
                                </span>
                              </div>
                            ))
                        ) : displayData.achievements && typeof displayData.achievements === 'string' ? (
                          displayData.achievements.split('\n').map((achievement, index) => (
                            <div key={index} className="flex items-start space-x-2">
                              <Award className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700 text-sm">{achievement}</span>
                            </div>
                          ))
                        ) : (
                          <span className="text-gray-500 text-sm">No achievements listed</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {/* Student specific sections */}
        {displayData.role === 'student' && (
          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <GraduationCap className="w-5 h-5 mr-2 text-red-600" />
              Academic Information
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {displayData.university && (
                <div>
                  <label className="text-sm font-medium text-gray-600">University</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={displayData.university}
                      onChange={(e) => updateEditedData('university', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                    />
                  ) : (
                    <p className="text-gray-800">{displayData.university}</p>
                  )}
                </div>
              )}
              {displayData.major && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Major</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={displayData.major}
                      onChange={(e) => updateEditedData('major', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                    />
                  ) : (
                    <p className="text-gray-800">{displayData.major}</p>
                  )}
                </div>
              )}
              {displayData.graduationYear && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Graduation Year</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={displayData.graduationYear}
                      onChange={(e) => updateEditedData('graduationYear', parseInt(e.target.value))}
                      className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                    />
                  ) : (
                    <p className="text-gray-800">{displayData.graduationYear}</p>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Business specific sections */}
        {displayData.role === 'business' && (
          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <Building className="w-5 h-5 mr-2 text-red-600" />
              Company Information
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {displayData.companyName && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Company Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={displayData.companyName}
                      onChange={(e) => updateEditedData('companyName', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                    />
                  ) : (
                    <p className="text-gray-800">{displayData.companyName}</p>
                  )}
                </div>
              )}
              {displayData.industry && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Industry</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={displayData.industry}
                      onChange={(e) => updateEditedData('industry', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                    />
                  ) : (
                    <p className="text-gray-800">{displayData.industry}</p>
                  )}
                </div>
              )}
              {displayData.companySize && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Company Size</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={displayData.companySize}
                      onChange={(e) => updateEditedData('companySize', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                    />
                  ) : (
                    <p className="text-gray-800">{displayData.companySize}</p>
                  )}
                </div>
              )}
              {displayData.website && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Website</label>
                  {isEditing ? (
                    <input
                      type="url"
                      value={displayData.website}
                      onChange={(e) => updateEditedData('website', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 mt-1"
                    />
                  ) : (
                    <a 
                      href={displayData.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-red-600 hover:text-red-800 flex items-center"
                    >
                      <Globe className="w-4 h-4 mr-1" />
                      {displayData.website}
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Activity Tabs: Projects, Posts, Discussions */}
        {!isEditing && profileId && (
          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Activity</h2>
            {/* Tab bar */}
            <div className="flex items-center gap-2 mb-5 flex-wrap">
              {(['projects', 'posts', 'discussions'] as ActivityTab[]).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold capitalize transition-colors ${
                    activeTab === tab
                      ? 'bg-red-600 text-white shadow-sm'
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

            {/* Tab content */}
            {activityLoading[activeTab] ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600" />
              </div>
            ) : activityData[activeTab].length === 0 ? (
              <p className="text-center text-gray-400 py-8 text-sm">No {activeTab} yet.</p>
            ) : (
              <div className="space-y-3">
                {activeTab === 'projects' && activityData.projects.map((project: any) => (
                  <div
                    key={project.id}
                    className="border border-gray-200 rounded-2xl p-5 hover:border-red-200 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => navigate(`/dashboard?tab=projects&project=${project.id}`)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <h4 className="text-[1.09rem] font-semibold text-gray-900 truncate">{project.topic || project.title}</h4>
                          <ExternalLink className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        </div>
                        {project.category && (
                          <span className="inline-block text-[0.83rem] bg-red-50 text-red-600 px-2.5 py-0.5 rounded-full font-medium mt-0.5">{project.category.replace(/_/g, ' ')}</span>
                        )}
                        {project.content && (
                          <p className="text-[0.92rem] text-gray-500 mt-2 line-clamp-2">{project.content}</p>
                        )}
                      </div>
                      <div className="flex-shrink-0 flex flex-col items-end gap-1.5">
                        {project.status && (
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.83rem] font-semibold ${
                            project.status === 'OPEN' ? 'bg-green-50 text-green-700' :
                            project.status === 'ONGOING' ? 'bg-blue-50 text-blue-700' :
                            project.status === 'COMPLETED' ? 'bg-purple-50 text-purple-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              project.status === 'OPEN' ? 'bg-green-500' :
                              project.status === 'ONGOING' ? 'bg-blue-500' :
                              project.status === 'COMPLETED' ? 'bg-purple-500' :
                              'bg-gray-400'
                            }`} />
                            {project.status}
                          </span>
                        )}
                        {project.deadline && (
                          <span className="flex items-center text-[0.83rem] text-gray-400 gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(project.deadline).toLocaleDateString('en-GB')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {activeTab === 'posts' && activityData.posts.map((post: any) => (
                  <div
                    key={post.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-red-200 hover:bg-red-50/30 transition-colors cursor-pointer"
                    onClick={() => navigate('/dashboard?tab=home')}
                  >
                    {post.title && (
                      <div className="flex items-center gap-1 mb-1">
                        <h4 className="font-medium text-gray-900">{post.title}</h4>
                        <ExternalLink className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      </div>
                    )}
                    {post.content && <p className="text-sm text-gray-600 line-clamp-3">{post.content}</p>}
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{post.likesCount ?? post.likes ?? 0}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{post.commentsCount ?? 0}</span>
                      {post.createdAt && <span>{new Date(post.createdAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                ))}

                {activeTab === 'discussions' && activityData.discussions.map((d: any) => (
                  <div
                    key={d.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-red-200 hover:bg-red-50/30 transition-colors cursor-pointer"
                    onClick={() => navigate('/discussions')}
                  >
                    {d.title && (
                      <div className="flex items-center gap-1 mb-1">
                        <h4 className="font-medium text-gray-900">{d.title}</h4>
                        <ExternalLink className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      </div>
                    )}
                    {d.content && <p className="text-sm text-gray-600 line-clamp-2">{d.content}</p>}
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{d.likesCount ?? d.likes ?? 0}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{d.commentsCount ?? 0} replies</span>
                      {d.createdAt && <span>{new Date(d.createdAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Social Links */}
        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Globe className="w-5 h-5 mr-2 text-red-600" />
            Social Links
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {displayData.linkedinProfile && (
              <div className="flex items-center space-x-3">
                <Linkedin className="w-4 h-4 text-red-600" />
                {isEditing ? (
                  <input
                    type="url"
                    value={displayData.linkedinProfile}
                    onChange={(e) => updateEditedData('linkedinProfile', e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 flex-1"
                  />
                ) : (
                  <a 
                    href={displayData.linkedinProfile} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-red-600 hover:text-red-800"
                  >
                    LinkedIn Profile
                  </a>
                )}
              </div>
            )}
            {displayData.githubProfile && (
              <div className="flex items-center space-x-3">
                <Github className="w-4 h-4 text-gray-700" />
                {isEditing ? (
                  <input
                    type="url"
                    value={displayData.githubProfile}
                    onChange={(e) => updateEditedData('githubProfile', e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 flex-1"
                  />
                ) : (
                  <a 
                    href={displayData.githubProfile} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-gray-700 hover:text-gray-900"
                  >
                    GitHub Profile
                  </a>
                )}
              </div>
            )}
            {displayData.scholarProfile && (
              <div className="flex items-center space-x-3">
                <BookOpen className="w-4 h-4 text-green-600" />
                {isEditing ? (
                  <input
                    type="url"
                    value={displayData.scholarProfile}
                    onChange={(e) => updateEditedData('scholarProfile', e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 flex-1"
                  />
                ) : (
                  <a 
                    href={displayData.scholarProfile} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-green-600 hover:text-green-800"
                  >
                    Google Scholar
                  </a>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </motion.div>
  );
};

export default ProfileComponent;