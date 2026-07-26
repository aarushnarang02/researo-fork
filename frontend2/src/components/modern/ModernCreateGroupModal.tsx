import React, { useState, useEffect } from 'react';
import { X, Users, Plus, Search, Check } from 'lucide-react';
import { API_URL } from '../../constants';

interface ModernCreateGroupModalProps {
  currentUser: any;
  onClose: () => void;
  onGroupCreated: (group: any) => void;
}

const ModernCreateGroupModal: React.FC<ModernCreateGroupModalProps> = ({
  currentUser,
  onClose,
  onGroupCreated
}) => {
  const [step, setStep] = useState<'details' | 'members'>('details');
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [fetchingUsers, setFetchingUsers] = useState(false);

  useEffect(() => {
    fetchAvailableUsers();
  }, []);

  const fetchAvailableUsers = async () => {
    try {
      setFetchingUsers(true);
      const response = await fetch(
        `${API_URL}/chat/users/${currentUser.id}/available?userType=${currentUser.role}`
      );
      if (response.ok) {
        const data = await response.json();
        const users = Array.isArray(data) ? data : data.users || [];
        setAvailableUsers(users);
      }
    } catch (error) {
      console.error('Failed to fetch available users:', error);
    } finally {
      setFetchingUsers(false);
    }
  };

  const toggleMember = (user: any) => {
    setSelectedMembers(prev => {
      const exists = prev.find(m => m.id === user.id);
      if (exists) {
        return prev.filter(m => m.id !== user.id);
      }
      return [...prev, user];
    });
  };

  const handleCreate = async () => {
    if (!groupName.trim() || selectedMembers.length === 0) return;

    setLoading(true);
    try {
      const participantIds = [
        { userId: currentUser.id, userType: currentUser.role },
        ...selectedMembers.map(member => ({
          userId: member.id,
          userType: (member.type || member.role || 'student').toLowerCase()
        }))
      ];

      const response = await fetch(`${API_URL}/chat/rooms/group`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: groupName.trim(),
          description: description.trim() || undefined,
          createdById: currentUser.id,
          createdByType: currentUser.role,
          participantIds
        })
      });

      if (response.ok) {
        const data = await response.json();
        onGroupCreated(data);
      } else {
        const err = await response.json();
        console.error('Failed to create group:', err);
      }
    } catch (error) {
      console.error('Failed to create group:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = availableUsers.filter(user => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      user.name?.toLowerCase().includes(q) ||
      user.fullName?.toLowerCase().includes(q) ||
      user.companyName?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q)
    );
  });

  const getUserName = (user: any) => user.name || user.fullName || user.companyName || 'Unknown';
  const getUserAvatar = (user: any) => user.avatar || user.imageUrl || user.photoUrl || user.profileImageUrl;
  const getUserRole = (user: any) => {
    const role = (user.type || user.role || '').toLowerCase();
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Create Group</h2>
              <p className="text-xs text-gray-500">
                {step === 'details' ? 'Step 1: Group details' : `Step 2: Add members (${selectedMembers.length} selected)`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {step === 'details' ? (
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group Name *
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Enter group name..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What's this group about?"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {/* Selected members chips */}
              {selectedMembers.length > 0 && (
                <div className="flex flex-wrap gap-2 pb-3 border-b border-gray-100">
                  {selectedMembers.map(member => (
                    <span
                      key={member.id}
                      className="inline-flex items-center space-x-1 bg-amber-50 text-amber-700 text-xs px-2.5 py-1.5 rounded-full"
                    >
                      <span>{getUserName(member)}</span>
                      <button
                        onClick={() => toggleMember(member)}
                        className="ml-1 hover:text-amber-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search connections..."
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
                />
              </div>

              {/* User list */}
              <div className="max-h-60 overflow-y-auto">
                {fetchingUsers ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-500"></div>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    {searchQuery ? 'No matching connections' : 'No connections available'}
                  </div>
                ) : (
                  filteredUsers.map(user => {
                    const isSelected = selectedMembers.some(m => m.id === user.id);
                    const avatar = getUserAvatar(user);
                    return (
                      <div
                        key={user.id}
                        onClick={() => toggleMember(user)}
                        className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          isSelected ? 'bg-amber-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                          {avatar ? (
                            <img src={avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-sm font-medium text-gray-600">
                              {getUserName(user)[0]?.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {getUserName(user)}
                          </p>
                          <p className="text-xs text-gray-500">{getUserRole(user)}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? 'bg-amber-500 border-amber-500' : 'border-gray-300'
                        }`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          {step === 'members' ? (
            <button
              onClick={() => setStep('details')}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Back
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
          )}

          {step === 'details' ? (
            <button
              onClick={() => setStep('members')}
              disabled={!groupName.trim()}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next: Add Members
            </button>
          ) : (
            <button
              onClick={handleCreate}
              disabled={selectedMembers.length === 0 || loading}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{loading ? 'Creating...' : `Create Group (${selectedMembers.length + 1} members)`}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModernCreateGroupModal;
