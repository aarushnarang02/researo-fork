import React, { useState, useEffect } from 'react';
import { X, Users, Search, Plus, Check } from 'lucide-react';
import { API_URL } from '../../constants';

interface CreateGroupModalProps {
  currentUser: any;
  onClose: () => void;
  onGroupCreated: (group: any) => void;
}

interface Connection {
  id: string;
  name: string;
  email: string;
  type: 'student' | 'professor' | 'business';
  imageUrl?: string;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ 
  currentUser, 
  onClose, 
  onGroupCreated 
}) => {
  const [step, setStep] = useState(1);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<Connection[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (step === 2) {
      fetchConnections();
    }
  }, [step]);

  const fetchConnections = async () => {
    try {
      setLoading(true);
      // Fetch user's connections - you'll need to implement this endpoint
      const response = await fetch(
        `${API_URL}/connections/${currentUser.id}?userType=${currentUser.role}`
      );
      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
      }
    } catch (error) {
      console.error('Failed to fetch connections:', error);
      // Mock data for now
      setConnections([
        {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          type: 'student',
          imageUrl: undefined
        },
        {
          id: '2',
          name: 'Tech Corp',
          email: 'contact@techcorp.com',
          type: 'business',
          imageUrl: undefined
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredConnections = connections.filter(connection =>
    connection.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    connection.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleUserSelection = (user: Connection) => {
    setSelectedUsers(prev => {
      const exists = prev.find(u => u.id === user.id);
      if (exists) {
        return prev.filter(u => u.id !== user.id);
      } else {
        return [...prev, user];
      }
    });
  };

  const createGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) {
      return;
    }

    try {
      setCreating(true);
      
      const participantIds = [
        // Include creator
        {
          userId: currentUser.id,
          userType: currentUser.role
        },
        // Include selected users
        ...selectedUsers.map(user => ({
          userId: user.id,
          userType: user.type
        }))
      ];

      const response = await fetch(`${API_URL}/chat/rooms/group`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: groupName,
          description: groupDescription,
          participantIds,
          createdById: currentUser.id,
          createdByType: currentUser.role
        }),
      });

      if (response.ok) {
        const group = await response.json();
        onGroupCreated(group);
      }
    } catch (error) {
      console.error('Failed to create group:', error);
    } finally {
      setCreating(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Group Name *
        </label>
        <input
          type="text"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          placeholder="Enter group name..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          maxLength={50}
        />
        <p className="text-xs text-gray-500 mt-1">{groupName.length}/50</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          value={groupDescription}
          onChange={(e) => setGroupDescription(e.target.value)}
          placeholder="What's this group about?"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
          rows={3}
          maxLength={200}
        />
        <p className="text-xs text-gray-500 mt-1">{groupDescription.length}/200</p>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => setStep(2)}
          disabled={!groupName.trim()}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Members ({selectedUsers.length} selected)
        </label>
        
        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search connections..."
            className="w-full pl-10 pr-4 py-2 border border-navy-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-600 text-sm"
          />
        </div>

        {/* Selected users */}
        {selectedUsers.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-gray-500 mb-2">Selected Members:</p>
            <div className="flex flex-wrap gap-2">
              {selectedUsers.map(user => (
                <div
                  key={user.id}
                  className="flex items-center space-x-2 bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm"
                >
                  <span>{user.name}</span>
                  <button
                    onClick={() => toggleUserSelection(user)}
                    className="hover:bg-red-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Connections list */}
        <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600"></div>
            </div>
          ) : filteredConnections.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No connections found</p>
            </div>
          ) : (
            filteredConnections.map(connection => {
              const isSelected = selectedUsers.find(u => u.id === connection.id);
              
              return (
                <div
                  key={connection.id}
                  onClick={() => toggleUserSelection(connection)}
                  className={`flex items-center space-x-3 p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0 ${
                    isSelected ? 'bg-red-50' : ''
                  }`}
                >
                  <div className="relative">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                      {connection.imageUrl ? (
                        <img
                          src={connection.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-medium text-gray-600">
                          {connection.name[0]?.toUpperCase()}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {connection.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {connection.type} • {connection.email}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={() => setStep(1)}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          Back
        </button>
        
        <div className="space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={createGroup}
            disabled={selectedUsers.length === 0 || creating}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {creating && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
            <span>{creating ? 'Creating...' : 'Create Group'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Create Group</h2>
            <p className="text-sm text-gray-500">
              Step {step} of 2 - {step === 1 ? 'Group Details' : 'Add Members'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {step === 1 ? renderStep1() : renderStep2()}
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;