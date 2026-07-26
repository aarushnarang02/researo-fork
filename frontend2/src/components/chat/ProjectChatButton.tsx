import React from 'react';
import { MessageCircle, Users } from 'lucide-react';
import { API_URL } from '../../constants';
import { getCurrentUser } from '../../lib/auth';
import toast from 'react-hot-toast';

interface ProjectChatButtonProps {
  project: any;
  onChatCreated?: (chatRoom: any) => void;
  className?: string;
}

const ProjectChatButton: React.FC<ProjectChatButtonProps> = ({ 
  project, 
  onChatCreated,
  className = ""
}) => {
  const currentUser = getCurrentUser();

  const createProjectChat = async () => {
    if (!currentUser || !project?.id) {
      toast.error('Unable to create chat');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/chat/rooms/project`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: project.id,
          createdById: currentUser.id,
          createdByType: currentUser.role,
        }),
      });

      if (response.ok) {
        const chatRoom = await response.json();
        toast.success('Project chat created!');
        onChatCreated?.(chatRoom);
      } else {
        toast.error('Failed to create project chat');
      }
    } catch (error) {
      console.error('Failed to create project chat:', error);
      toast.error('Failed to create project chat');
    }
  };

  // Check if user is part of the project
  const isProjectMember = currentUser && (
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id
  );

  if (!isProjectMember) {
    return null;
  }

  return (
    <button
      onClick={createProjectChat}
      className={`flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors ${className}`}
      title="Create/Join Project Chat"
    >
      <MessageCircle className="w-4 h-4" />
      <span>Project Chat</span>
      <Users className="w-4 h-4" />
    </button>
  );
};

export default ProjectChatButton;