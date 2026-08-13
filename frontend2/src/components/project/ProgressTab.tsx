import React, { useState, useEffect, useCallback } from 'react';
import {
  Target,
  Plus,
  ChevronDown,
  ChevronRight,
  Edit3,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Loader2,
  X,
  Calendar,
  Flag,
  User,
  ListTodo,
  TrendingUp,
  BarChart3,
  Upload,
  Paperclip,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { API_URL } from '../../constants';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string; // todo, in_progress, completed
  priority: string; // low, medium, high
  assignedToId?: string;
  assignedToType?: string;
  assignedToName?: string;
  dueDate?: string;
  milestoneId: string;
}

interface Milestone {
  id: string;
  title: string;
  description?: string;
  status: string; // pending, in_progress, completed, overdue
  targetDate?: string;
  progress: number;
  tasks: Task[];
}

interface ProgressData {
  overallProgress: number;
  milestones: { total: number; completed: number };
  tasks: { total: number; completed: number; inProgress: number; todo: number };
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  type: string;
}

interface ProgressTabProps {
  project: any;
  currentUser: any;
}

const ProgressTab: React.FC<ProgressTabProps> = ({ project, currentUser }) => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // UI State
  const [expandedMilestones, setExpandedMilestones] = useState<Set<string>>(new Set());
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<string | null>(null);
  const [showTaskForm, setShowTaskForm] = useState<string | null>(null); // milestoneId
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string; id: string } | null>(null);
  const [artifactModal, setArtifactModal] = useState<{ taskId: string; taskTitle: string } | null>(null);
  const [artifactFile, setArtifactFile] = useState<File | null>(null);
  const [artifactUploading, setArtifactUploading] = useState(false);

  // Form State
  const [milestoneForm, setMilestoneForm] = useState({ title: '', description: '', targetDate: '' });
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedToId: '',
    assignedToType: '',
    assignedToName: '',
    priority: 'medium',
    dueDate: ''
  });

  const isLeader =
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id;

  const authHeaders = {
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  };

  useEffect(() => {
    fetchAll();
  }, [project.id]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchMilestones(), fetchProgress(), fetchTeam()]);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchMilestones = async () => {
    const response = await fetch(`${API_URL}/project/${project.id}/milestones`, {
      headers: authHeaders
    });
    if (response.ok) {
      const data = await response.json();
      setMilestones(data);
    }
  };

  const fetchProgress = async () => {
    const response = await fetch(`${API_URL}/project/${project.id}/progress`, {
      headers: authHeaders
    });
    if (response.ok) {
      const data = await response.json();
      setProgressData(data);
    }
  };

  const fetchTeam = async () => {
    const response = await fetch(`${API_URL}/project/${project.id}/team`, {
      headers: authHeaders
    });
    if (response.ok) {
      const data = await response.json();
      setTeamMembers(data.members || []);
    }
  };

  // Milestone CRUD
  const handleCreateMilestone = async () => {
    if (!milestoneForm.title.trim()) return;
    setError('');

    try {
      const response = await fetch(`${API_URL}/project/${project.id}/milestones`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: milestoneForm.title,
          description: milestoneForm.description,
          targetDate: milestoneForm.targetDate || undefined
        })
      });

      if (response.ok) {
        setMilestoneForm({ title: '', description: '', targetDate: '' });
        setShowMilestoneForm(false);
        await Promise.all([fetchMilestones(), fetchProgress()]);
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.message || 'Failed to create milestone');
      }
    } catch (err) {
      setError('Failed to create milestone');
    }
  };

  const handleUpdateMilestone = async (milestoneId: string, updates: Partial<Milestone>) => {
    setError('');
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/milestones/${milestoneId}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify(updates)
      });

      if (response.ok) {
        setEditingMilestone(null);
        await Promise.all([fetchMilestones(), fetchProgress()]);
      } else {
        setError('Failed to update milestone');
      }
    } catch (err) {
      setError('Failed to update milestone');
    }
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/milestones/${milestoneId}`, {
        method: 'DELETE',
        headers: authHeaders
      });

      if (response.ok) {
        setDeleteConfirm(null);
        await Promise.all([fetchMilestones(), fetchProgress()]);
      } else {
        setError('Failed to delete milestone');
      }
    } catch (err) {
      setError('Failed to delete milestone');
    }
  };

  // Task CRUD
  const handleCreateTask = async (milestoneId: string) => {
    if (!taskForm.title.trim()) return;
    setError('');

    try {
      const response = await fetch(`${API_URL}/project/${project.id}/tasks`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description,
          milestoneId,
          assignedToId: taskForm.assignedToId || undefined,
          assignedToType: taskForm.assignedToType || undefined,
          assignedToName: taskForm.assignedToName || undefined,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate || undefined
        })
      });

      if (response.ok) {
        setTaskForm({
          title: '',
          description: '',
          assignedToId: '',
          assignedToType: '',
          assignedToName: '',
          priority: 'medium',
          dueDate: ''
        });
        setShowTaskForm(null);
        await Promise.all([fetchMilestones(), fetchProgress()]);
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.message || 'Failed to create task');
      }
    } catch (err) {
      setError('Failed to create task');
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    setError('');
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify(updates)
      });

      if (response.ok) {
        await Promise.all([fetchMilestones(), fetchProgress()]);
      } else {
        setError('Failed to update task');
      }
    } catch (err) {
      setError('Failed to update task');
    }
  };

  const handleCompleteTaskRequest = (taskId: string, taskTitle: string) => {
    setArtifactFile(null);
    setArtifactModal({ taskId, taskTitle });
  };

  const handleArtifactUploadAndComplete = async (skipFile = false) => {
    if (!artifactModal) return;
    setArtifactUploading(true);
    try {
      if (!skipFile && artifactFile) {
        const formData = new FormData();
        formData.append('file', artifactFile);
        formData.append('description', `Task Artifact: ${artifactModal.taskTitle}`);
        formData.append('uploadedById', currentUser.id);
        formData.append('uploadedByType', (currentUser.role || 'student').toLowerCase());
        formData.append('uploadedByName', currentUser.name || currentUser.fullName || currentUser.email || 'Unknown');
        const token = localStorage.getItem('token');
        await fetch(`${API_URL}/project/${project.id}/documents`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
      }
      await handleUpdateTask(artifactModal.taskId, { status: 'completed' });
      setArtifactModal(null);
      setArtifactFile(null);
    } catch {
      setError('Failed to complete task');
    } finally {
      setArtifactUploading(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: authHeaders
      });

      if (response.ok) {
        setDeleteConfirm(null);
        await Promise.all([fetchMilestones(), fetchProgress()]);
      } else {
        setError('Failed to delete task');
      }
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  const cycleTaskStatus = (currentStatus: string): string => {
    switch (currentStatus) {
      case 'todo': return 'in_progress';
      case 'in_progress': return 'completed';
      case 'completed': return 'todo';
      default: return 'todo';
    }
  };

  const toggleMilestoneExpanded = (id: string) => {
    setExpandedMilestones((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleTeamMemberSelect = (memberId: string) => {
    const member = teamMembers.find((m) => m.id === memberId);
    if (member) {
      setTaskForm((prev) => ({
        ...prev,
        assignedToId: member.id,
        assignedToType: member.type,
        assignedToName: member.name
      }));
    } else {
      setTaskForm((prev) => ({
        ...prev,
        assignedToId: '',
        assignedToType: '',
        assignedToName: ''
      }));
    }
  };

  // Status helpers
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-700';
      case 'in_progress':
        return 'bg-blue-100 text-blue-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'overdue':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'overdue': return 'Overdue';
      case 'todo': return 'To Do';
      default: return status;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getTaskStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'in_progress':
        return <Clock className="h-5 w-5 text-blue-500" />;
      default:
        return <Circle className="h-5 w-5 text-gray-400" />;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Chart data
  const pieData = progressData
    ? [
        { name: 'Completed', value: progressData.tasks.completed, color: '#12B76A' },
        { name: 'In Progress', value: progressData.tasks.inProgress, color: '#2F5A8C' },
        { name: 'To Do', value: progressData.tasks.todo, color: '#DCE7F3' }
      ].filter((d) => d.value > 0)
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 text-red-500 animate-spin" />
        <span className="ml-3 text-gray-600 font-medium">Loading progress...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Artifact Upload Modal */}
      {artifactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => !artifactUploading && setArtifactModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <button
              onClick={() => !artifactUploading && setArtifactModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              disabled={artifactUploading}
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Complete Task</h3>
                <p className="text-sm text-gray-500 truncate max-w-xs">{artifactModal.taskTitle}</p>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Upload an artifact to document your work. This will be saved in the project Documents section.
            </p>

            {/* File Upload Area */}
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-red-400 hover:bg-red-50/30 transition-colors mb-4">
              <input
                type="file"
                className="hidden"
                onChange={(e) => setArtifactFile(e.target.files?.[0] || null)}
                disabled={artifactUploading}
              />
              {artifactFile ? (
                <div className="flex items-center space-x-2 text-sm text-gray-700">
                  <Paperclip className="h-4 w-4 text-green-600" />
                  <span className="truncate max-w-xs font-medium">{artifactFile.name}</span>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-gray-300 mb-2" />
                  <span className="text-sm text-gray-500">Click to select file</span>
                  <span className="text-xs text-gray-400 mt-1">Any file type accepted</span>
                </>
              )}
            </label>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => handleArtifactUploadAndComplete(false)}
                disabled={!artifactFile || artifactUploading}
                className="flex-1 flex items-center justify-center space-x-2 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {artifactUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                <span>{artifactUploading ? 'Uploading...' : 'Upload & Complete'}</span>
              </button>
              <button
                onClick={() => handleArtifactUploadAndComplete(true)}
                disabled={artifactUploading}
                className="flex-1 py-2.5 border border-gray-300 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Complete without file
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-danger-700 text-sm">{error}</p>
          <button onClick={() => setError('')} className="ml-auto text-danger-400 hover:text-danger-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Progress Overview */}
      <div className="bg-white rounded-2xl shadow-none border-0 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
          <TrendingUp className="h-5 w-5 text-red-500 mr-2" />
          Progress Overview
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Circular Progress / Pie Chart */}
          <div className="flex flex-col items-center justify-center">
            {pieData.length > 0 ? (
              <div className="w-48 h-48 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      dataKey="value"
                      strokeWidth={2}
                      stroke="#fff"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => [`${value} tasks`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold text-gray-900">
                    {progressData?.overallProgress ?? 0}%
                  </span>
                  <span className="text-xs text-gray-500">Complete</span>
                </div>
              </div>
            ) : (
              <div className="w-48 h-48 flex flex-col items-center justify-center">
                <div className="relative w-36 h-36">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60" cy="60" r="50"
                      stroke="#DCE7F3"
                      strokeWidth="10"
                      fill="none"
                    />
                    <circle
                      cx="60" cy="60" r="50"
                      stroke="url(#progressGradient)"
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={`${(progressData?.overallProgress ?? 0) * 3.14} 314`}
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#2F5A8C" />
                        <stop offset="100%" stopColor="#12345C" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-semibold text-gray-900">
                      {progressData?.overallProgress ?? 0}%
                    </span>
                    <span className="text-xs text-gray-500">Complete</span>
                  </div>
                </div>
              </div>
            )}

            {/* Legend */}
            {pieData.length > 0 && (
              <div className="flex items-center space-x-4 mt-3">
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center space-x-1.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-xs text-gray-600">{entry.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <Target className="h-5 w-5 text-red-600" />
              </div>
              <p className="text-2xl font-semibold text-gray-900">
                {progressData?.milestones.total ?? 0}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Total Milestones</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <p className="text-2xl font-semibold text-gray-900">
                {progressData?.milestones.completed ?? 0}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Completed Milestones</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <ListTodo className="h-5 w-5 text-blue-600" />
              </div>
              <p className="text-2xl font-semibold text-gray-900">
                {progressData?.tasks.total ?? 0}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Total Tasks</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <p className="text-2xl font-semibold text-gray-900">
                {progressData?.tasks.completed ?? 0}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Completed Tasks</p>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones Section */}
      <div className="bg-white rounded-2xl shadow-none border-0 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Target className="h-5 w-5 text-red-500 mr-2" />
            Milestones
          </h3>

          {isLeader && (
            <button
              onClick={() => {
                setShowMilestoneForm(true);
                setMilestoneForm({ title: '', description: '', targetDate: '' });
              }}
              className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Add Milestone</span>
            </button>
          )}
        </div>

        {/* Add Milestone Form */}
        {showMilestoneForm && (
          <div className="mb-6 bg-gray-50 rounded-xl p-5 border border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">New Milestone</h4>
            <div className="space-y-3">
              <input
                type="text"
                value={milestoneForm.title}
                onChange={(e) => setMilestoneForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Milestone title"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <textarea
                value={milestoneForm.description}
                onChange={(e) => setMilestoneForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Description (optional)"
                rows={2}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
              />
              <input
                type="date"
                value={milestoneForm.targetDate}
                onChange={(e) => setMilestoneForm((prev) => ({ ...prev, targetDate: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <div className="flex items-center space-x-3 pt-1">
                <button
                  onClick={handleCreateMilestone}
                  disabled={!milestoneForm.title.trim()}
                  className="px-5 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Milestone
                </button>
                <button
                  onClick={() => setShowMilestoneForm(false)}
                  className="px-5 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Milestones List */}
        {milestones.length === 0 ? (
          <div className="text-center py-12">
            <Target className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No milestones yet</p>
            <p className="text-gray-400 text-sm mt-1">
              {isLeader
                ? 'Create your first milestone to start tracking progress'
                : 'No milestones have been created for this project yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {milestones.map((milestone) => (
              <MilestoneCard
                key={milestone.id}
                milestone={milestone}
                isExpanded={expandedMilestones.has(milestone.id)}
                onToggleExpand={() => toggleMilestoneExpanded(milestone.id)}
                isLeader={isLeader}
                isEditing={editingMilestone === milestone.id}
                onStartEdit={() => {
                  setEditingMilestone(milestone.id);
                  setMilestoneForm({
                    title: milestone.title,
                    description: milestone.description || '',
                    targetDate: milestone.targetDate
                      ? new Date(milestone.targetDate).toISOString().split('T')[0]
                      : ''
                  });
                }}
                onCancelEdit={() => setEditingMilestone(null)}
                editForm={milestoneForm}
                onEditFormChange={setMilestoneForm}
                onUpdate={(updates) => handleUpdateMilestone(milestone.id, updates)}
                onDelete={() => setDeleteConfirm({ type: 'milestone', id: milestone.id })}
                deleteConfirm={deleteConfirm}
                onConfirmDelete={() => handleDeleteMilestone(milestone.id)}
                onCancelDelete={() => setDeleteConfirm(null)}
                showTaskForm={showTaskForm === milestone.id}
                onToggleTaskForm={() =>
                  setShowTaskForm(showTaskForm === milestone.id ? null : milestone.id)
                }
                taskForm={taskForm}
                onTaskFormChange={setTaskForm}
                onCreateTask={() => handleCreateTask(milestone.id)}
                onUpdateTask={handleUpdateTask}
                onCompleteTask={handleCompleteTaskRequest}
                onDeleteTask={(taskId) => setDeleteConfirm({ type: 'task', id: taskId })}
                onConfirmDeleteTask={(taskId) => handleDeleteTask(taskId)}
                teamMembers={teamMembers}
                onTeamMemberSelect={handleTeamMemberSelect}
                cycleTaskStatus={cycleTaskStatus}
                getStatusBadge={getStatusBadge}
                getStatusLabel={getStatusLabel}
                getPriorityBadge={getPriorityBadge}
                getTaskStatusIcon={getTaskStatusIcon}
                formatDate={formatDate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Milestone Card Sub-component
interface MilestoneCardProps {
  milestone: Milestone;
  isExpanded: boolean;
  onToggleExpand: () => void;
  isLeader: boolean;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  editForm: { title: string; description: string; targetDate: string };
  onEditFormChange: (form: { title: string; description: string; targetDate: string }) => void;
  onUpdate: (updates: Partial<Milestone>) => void;
  onDelete: () => void;
  deleteConfirm: { type: string; id: string } | null;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  showTaskForm: boolean;
  onToggleTaskForm: () => void;
  taskForm: {
    title: string;
    description: string;
    assignedToId: string;
    assignedToType: string;
    assignedToName: string;
    priority: string;
    dueDate: string;
  };
  onTaskFormChange: (form: any) => void;
  onCreateTask: () => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onCompleteTask: (taskId: string, taskTitle: string) => void;
  onDeleteTask: (taskId: string) => void;
  onConfirmDeleteTask: (taskId: string) => void;
  teamMembers: TeamMember[];
  onTeamMemberSelect: (memberId: string) => void;
  cycleTaskStatus: (status: string) => string;
  getStatusBadge: (status: string) => string;
  getStatusLabel: (status: string) => string;
  getPriorityBadge: (priority: string) => string;
  getTaskStatusIcon: (status: string) => React.ReactNode;
  formatDate: (dateStr: string) => string;
}

const MilestoneCard: React.FC<MilestoneCardProps> = ({
  milestone,
  isExpanded,
  onToggleExpand,
  isLeader,
  isEditing,
  onStartEdit,
  onCancelEdit,
  editForm,
  onEditFormChange,
  onUpdate,
  onDelete,
  deleteConfirm,
  onConfirmDelete,
  onCancelDelete,
  showTaskForm,
  onToggleTaskForm,
  taskForm,
  onTaskFormChange,
  onCreateTask,
  onUpdateTask,
  onCompleteTask,
  onDeleteTask,
  onConfirmDeleteTask,
  teamMembers,
  onTeamMemberSelect,
  cycleTaskStatus,
  getStatusBadge,
  getStatusLabel,
  getPriorityBadge,
  getTaskStatusIcon,
  formatDate
}) => {

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden hover:border-gray-200 transition-all">
      {/* Milestone Header */}
      <div className="p-4">
        {isEditing ? (
          // Edit form
          <div className="space-y-3">
            <input
              type="text"
              value={editForm.title}
              onChange={(e) => onEditFormChange({ ...editForm, title: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <textarea
              value={editForm.description}
              onChange={(e) => onEditFormChange({ ...editForm, description: e.target.value })}
              placeholder="Description"
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
            />
            <input
              type="date"
              value={editForm.targetDate}
              onChange={(e) => onEditFormChange({ ...editForm, targetDate: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <div className="flex items-center space-x-3">
              <button
                onClick={() =>
                  onUpdate({
                    title: editForm.title,
                    description: editForm.description,
                    targetDate: editForm.targetDate || undefined
                  })
                }
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all"
              >
                Save
              </button>
              <button
                onClick={onCancelEdit}
                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          // Display
          <div>
            <div className="flex items-start justify-between">
              <div
                className="flex items-start space-x-3 flex-1 cursor-pointer"
                onClick={onToggleExpand}
              >
                <div className="mt-0.5">
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <h4 className="text-sm font-semibold text-gray-900">{milestone.title}</h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                        milestone.status
                      )}`}
                    >
                      {getStatusLabel(milestone.status)}
                    </span>
                    {milestone.tasks && (
                      <span className="text-xs text-gray-500">
                        {milestone.tasks.filter((t) => t.status === 'completed').length}/
                        {milestone.tasks.length} tasks
                      </span>
                    )}
                  </div>
                  {milestone.description && (
                    <p className="text-xs text-gray-600 mt-1">{milestone.description}</p>
                  )}
                  {milestone.targetDate && (
                    <div className="flex items-center space-x-1 mt-1.5 text-xs text-gray-500">
                      <Calendar className="h-3 w-3" />
                      <span>Target: {formatDate(milestone.targetDate)}</span>
                    </div>
                  )}
                </div>
              </div>

              {isLeader && (
                <div className="flex items-center space-x-1 ml-3">
                  <button
                    onClick={onStartEdit}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit milestone"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>

                  {deleteConfirm?.type === 'milestone' && deleteConfirm?.id === milestone.id ? (
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={onConfirmDelete}
                        className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600"
                      >
                        Delete
                      </button>
                      <button
                        onClick={onCancelDelete}
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={onDelete}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete milestone"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Progress Bar — auto-calculated from task completion */}
            <div className="mt-3 ml-8">
              {(() => {
                const total = milestone.tasks?.length || 0;
                const done = milestone.tasks?.filter(t => t.status === 'completed').length || 0;
                const pct = total > 0 ? Math.round((done / total) * 100) : milestone.progress;
                return (
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-600 w-10 text-right">{pct}%</span>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Tasks Section (expanded) */}
      {isExpanded && !isEditing && (
        <div className="border-t border-gray-100 bg-gray-50/50 p-4">
          <div className="flex items-center justify-between mb-3">
            <h5 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Tasks</h5>
            {isLeader && (
              <button
                onClick={onToggleTaskForm}
                className="flex items-center space-x-1 text-xs text-red-600 hover:text-red-700 font-medium"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </button>
            )}
          </div>

          {/* Add Task Form */}
          {showTaskForm && (
            <div className="mb-4 bg-white rounded-xl p-4 border border-gray-200">
              <div className="space-y-3">
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => onTaskFormChange({ ...taskForm, title: e.target.value })}
                  placeholder="Task title"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <textarea
                  value={taskForm.description}
                  onChange={(e) => onTaskFormChange({ ...taskForm, description: e.target.value })}
                  placeholder="Description (optional)"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={taskForm.assignedToId}
                    onChange={(e) => onTeamMemberSelect(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white"
                  >
                    <option value="">Assign to...</option>
                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => onTaskFormChange({ ...taskForm, priority: e.target.value })}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => onTaskFormChange({ ...taskForm, dueDate: e.target.value })}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={onCreateTask}
                    disabled={!taskForm.title.trim()}
                    className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Task
                  </button>
                  <button
                    onClick={onToggleTaskForm}
                    className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Task List */}
          {milestone.tasks && milestone.tasks.length > 0 ? (
            <div className="space-y-2">
              {milestone.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center space-x-3 bg-white rounded-lg p-3 border border-gray-100 hover:border-gray-200 transition-all group"
                >
                  {/* Status Toggle */}
                  <button
                    onClick={() => {
                      const nextStatus = cycleTaskStatus(task.status);
                      if (nextStatus === 'completed') {
                        onCompleteTask(task.id, task.title);
                      } else {
                        onUpdateTask(task.id, { status: nextStatus });
                      }
                    }}
                    className="flex-shrink-0"
                    title={`Click to change status (currently: ${getStatusLabel(task.status)})`}
                  >
                    {getTaskStatusIcon(task.status)}
                  </button>

                  {/* Task Info */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        task.status === 'completed'
                          ? 'text-gray-400 line-through'
                          : 'text-gray-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center space-x-2 mt-0.5 flex-wrap gap-y-1">
                      {task.assignedToName && (
                        <span className="flex items-center text-xs text-gray-500">
                          <User className="h-3 w-3 mr-0.5" />
                          {task.assignedToName}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className="flex items-center text-xs text-gray-500">
                          <Calendar className="h-3 w-3 mr-0.5" />
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Priority Badge */}
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getPriorityBadge(
                      task.priority
                    )}`}
                  >
                    {task.priority}
                  </span>

                  {/* Delete (leader) */}
                  {isLeader && (
                    <>
                      {deleteConfirm?.type === 'task' && deleteConfirm?.id === task.id ? (
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          <button
                            onClick={() => onConfirmDeleteTask(task.id)}
                            className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600"
                          >
                            Delete
                          </button>
                          <button
                            onClick={onCancelDelete}
                            className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
                          title="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 text-center py-4">
              No tasks for this milestone yet
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProgressTab;
