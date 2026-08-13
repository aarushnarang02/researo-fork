import React, { useState, useEffect, useCallback } from 'react';
import {
  Video,
  Plus,
  Clock,
  Calendar,
  Link2,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  AlertCircle,
  FileText,
  Users,
  X,
  Loader2,
  ExternalLink,
  StickyNote,
  User
} from 'lucide-react';
import { API_URL } from '../../constants';

interface CommunicationsTabProps {
  project: any;
  currentUser: { id: string; role: string; name: string };
}

interface Meeting {
  id: string;
  title: string;
  description?: string;
  meetingDate: string;
  meetingLink?: string;
  duration?: number;
  notes?: string;
  createdById: string;
  createdByName: string;
  actionItems?: ActionItem[];
  createdAt: string;
}

interface ActionItem {
  id: string;
  title: string;
  status: string;
  dueDate?: string;
  assignedToId?: string;
  assignedToName?: string;
  meetingId?: string;
  meeting?: { title: string; meetingDate: string };
  createdAt: string;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  type: string;
}

const authHeaders = () => ({
  'Authorization': 'Bearer ' + localStorage.getItem('token'),
  'Content-Type': 'application/json'
});

const CommunicationsTab: React.FC<CommunicationsTabProps> = ({ project, currentUser }) => {
  const [activeSection, setActiveSection] = useState<'meetings' | 'action-items'>('meetings');
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Meeting form state
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [meetingFormData, setMeetingFormData] = useState({
    title: '',
    description: '',
    meetingDate: '',
    meetingLink: '',
    duration: 60
  });
  const [meetingSubmitting, setMeetingSubmitting] = useState(false);

  // Action item form state
  const [showActionForm, setShowActionForm] = useState(false);
  const [actionFormData, setActionFormData] = useState({
    title: '',
    assignedToId: '',
    assignedToName: '',
    assignedToType: '',
    dueDate: '',
    meetingId: ''
  });
  const [actionSubmitting, setActionSubmitting] = useState(false);

  // Notes editing state
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesText, setNotesText] = useState('');

  // Expanded meetings state
  const [expandedMeetings, setExpandedMeetings] = useState<Set<string>>(new Set());

  const isLeader =
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id;

  const fetchMeetings = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/meetings`, {
        headers: authHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setMeetings(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Failed to fetch meetings:', err);
    }
  }, [project.id]);

  const fetchActionItems = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/action-items`, {
        headers: authHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setActionItems(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Failed to fetch action items:', err);
    }
  }, [project.id]);

  const fetchTeam = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/team`, {
        headers: authHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setTeamMembers(data.members || []);
      }
    } catch (err) {
      console.error('Failed to fetch team:', err);
    }
  }, [project.id]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchMeetings(), fetchActionItems(), fetchTeam()]);
      setLoading(false);
    };
    loadData();
  }, [fetchMeetings, fetchActionItems, fetchTeam]);

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingFormData.title.trim() || !meetingFormData.meetingDate) return;

    setMeetingSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/meetings`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          title: meetingFormData.title,
          description: meetingFormData.description,
          meetingDate: meetingFormData.meetingDate,
          meetingLink: meetingFormData.meetingLink,
          duration: meetingFormData.duration,
          createdById: currentUser.id,
          createdByName: currentUser.name
        })
      });

      if (response.ok) {
        setMeetingFormData({ title: '', description: '', meetingDate: '', meetingLink: '', duration: 60 });
        setShowMeetingForm(false);
        await fetchMeetings();
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to create meeting');
      }
    } catch (err) {
      setError('Failed to create meeting');
    } finally {
      setMeetingSubmitting(false);
    }
  };

  const handleDeleteMeeting = async (meetingId: string) => {
    if (!confirm('Are you sure you want to delete this meeting?')) return;

    try {
      const response = await fetch(`${API_URL}/project/${project.id}/meetings/${meetingId}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      if (response.ok) {
        await fetchMeetings();
      }
    } catch (err) {
      setError('Failed to delete meeting');
    }
  };

  const handleSaveNotes = async (meetingId: string) => {
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/meetings/${meetingId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ notes: notesText })
      });
      if (response.ok) {
        setEditingNotesId(null);
        setNotesText('');
        await fetchMeetings();
      }
    } catch (err) {
      setError('Failed to save notes');
    }
  };

  const handleCreateActionItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionFormData.title.trim()) return;

    setActionSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/action-items`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          title: actionFormData.title,
          meetingId: actionFormData.meetingId || undefined,
          assignedToId: actionFormData.assignedToId || undefined,
          assignedToType: actionFormData.assignedToType || undefined,
          assignedToName: actionFormData.assignedToName || undefined,
          dueDate: actionFormData.dueDate || undefined
        })
      });

      if (response.ok) {
        setActionFormData({ title: '', assignedToId: '', assignedToName: '', assignedToType: '', dueDate: '', meetingId: '' });
        setShowActionForm(false);
        await fetchActionItems();
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to create action item');
      }
    } catch (err) {
      setError('Failed to create action item');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleToggleActionStatus = async (item: ActionItem) => {
    const newStatus = item.status === 'completed' ? 'pending' : 'completed';
    try {
      const response = await fetch(`${API_URL}/project/${project.id}/action-items/${item.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        await fetchActionItems();
      }
    } catch (err) {
      setError('Failed to update action item');
    }
  };

  const toggleExpandMeeting = (meetingId: string) => {
    setExpandedMeetings(prev => {
      const next = new Set(prev);
      if (next.has(meetingId)) {
        next.delete(meetingId);
      } else {
        next.add(meetingId);
      }
      return next;
    });
  };

  const handleAssigneeChange = (memberId: string) => {
    const member = teamMembers.find(m => m.id === memberId);
    setActionFormData(prev => ({
      ...prev,
      assignedToId: memberId,
      assignedToName: member?.name || '',
      assignedToType: member?.type || ''
    }));
  };

  const now = new Date();
  const upcomingMeetings = meetings
    .filter(m => new Date(m.meetingDate) > now)
    .sort((a, b) => new Date(a.meetingDate).getTime() - new Date(b.meetingDate).getTime());
  const pastMeetings = meetings
    .filter(m => new Date(m.meetingDate) <= now)
    .sort((a, b) => new Date(b.meetingDate).getTime() - new Date(a.meetingDate).getTime());

  // Group action items by assignee
  const groupedActionItems = actionItems.reduce<Record<string, ActionItem[]>>((acc, item) => {
    const key = item.assignedToName || 'Unassigned';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const isOverdue = (item: ActionItem) => {
    return item.dueDate && new Date(item.dueDate) < now && item.status !== 'completed';
  };

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-red-500 mr-3" />
        <span className="text-gray-600 font-medium">Loading communications...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <span className="text-danger-700 text-sm">{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-danger-400 hover:text-danger-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex space-x-1 bg-gray-100 rounded-xl p-1">
        <button
          onClick={() => setActiveSection('meetings')}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeSection === 'meetings'
              ? 'bg-white text-red-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Video className="h-4 w-4" />
          <span>Meetings</span>
          {meetings.length > 0 && (
            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
              activeSection === 'meetings' ? 'bg-red-100 text-red-600' : 'bg-gray-200 text-gray-600'
            }`}>
              {meetings.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSection('action-items')}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeSection === 'action-items'
              ? 'bg-white text-red-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Action Items</span>
          {actionItems.length > 0 && (
            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
              activeSection === 'action-items' ? 'bg-red-100 text-red-600' : 'bg-gray-200 text-gray-600'
            }`}>
              {actionItems.filter(i => i.status !== 'completed').length}
            </span>
          )}
        </button>
      </div>

      {/* Meetings Section */}
      {activeSection === 'meetings' && (
        <div className="space-y-6">
          {/* Schedule Meeting Button */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Meetings</h3>
            <button
              onClick={() => setShowMeetingForm(!showMeetingForm)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all text-sm font-medium shadow-sm"
            >
              {showMeetingForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{showMeetingForm ? 'Cancel' : 'Schedule Meeting'}</span>
            </button>
          </div>

          {/* Meeting Form */}
          {showMeetingForm && (
            <form onSubmit={handleCreateMeeting} className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-4">
              <h4 className="font-semibold text-gray-900">New Meeting</h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={meetingFormData.title}
                  onChange={e => setMeetingFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Sprint Planning"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={meetingFormData.description}
                  onChange={e => setMeetingFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Meeting agenda or description..."
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time *</label>
                  <input
                    type="datetime-local"
                    value={meetingFormData.meetingDate}
                    onChange={e => setMeetingFormData(prev => ({ ...prev, meetingDate: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                  <input
                    type="number"
                    value={meetingFormData.duration}
                    onChange={e => setMeetingFormData(prev => ({ ...prev, duration: parseInt(e.target.value) || 60 }))}
                    min={15}
                    step={15}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center space-x-1">
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Google Meet / Meeting Link</span>
                  </span>
                </label>
                <input
                  type="url"
                  value={meetingFormData.meetingLink}
                  onChange={e => setMeetingFormData(prev => ({ ...prev, meetingLink: e.target.value }))}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMeetingForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={meetingSubmitting}
                  className="flex items-center space-x-2 px-5 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all text-sm font-medium disabled:opacity-50"
                >
                  {meetingSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{meetingSubmitting ? 'Scheduling...' : 'Schedule Meeting'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Upcoming Meetings */}
          {upcomingMeetings.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Upcoming</h4>
              {upcomingMeetings.map(meeting => (
                <MeetingCard
                  key={meeting.id}
                  meeting={meeting}
                  isPast={false}
                  isLeader={isLeader}
                  isExpanded={expandedMeetings.has(meeting.id)}
                  onToggleExpand={() => toggleExpandMeeting(meeting.id)}
                  onDelete={() => handleDeleteMeeting(meeting.id)}
                  editingNotesId={editingNotesId}
                  notesText={notesText}
                  onStartEditNotes={(id, notes) => { setEditingNotesId(id); setNotesText(notes || ''); }}
                  onCancelEditNotes={() => { setEditingNotesId(null); setNotesText(''); }}
                  onSaveNotes={handleSaveNotes}
                  onNotesChange={setNotesText}
                  formatDateTime={formatDateTime}
                />
              ))}
            </div>
          )}

          {/* Past Meetings */}
          {pastMeetings.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Past Meetings</h4>
              {pastMeetings.map(meeting => (
                <MeetingCard
                  key={meeting.id}
                  meeting={meeting}
                  isPast={true}
                  isLeader={isLeader}
                  isExpanded={expandedMeetings.has(meeting.id)}
                  onToggleExpand={() => toggleExpandMeeting(meeting.id)}
                  onDelete={() => handleDeleteMeeting(meeting.id)}
                  editingNotesId={editingNotesId}
                  notesText={notesText}
                  onStartEditNotes={(id, notes) => { setEditingNotesId(id); setNotesText(notes || ''); }}
                  onCancelEditNotes={() => { setEditingNotesId(null); setNotesText(''); }}
                  onSaveNotes={handleSaveNotes}
                  onNotesChange={setNotesText}
                  formatDateTime={formatDateTime}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {meetings.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <Video className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No meetings scheduled</h3>
              <p className="text-gray-500 text-sm mb-4">Schedule your first team meeting to get started.</p>
              <button
                onClick={() => setShowMeetingForm(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                <span>Schedule Meeting</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Action Items Section */}
      {activeSection === 'action-items' && (
        <div className="space-y-6">
          {/* Add Action Item Button */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Action Items</h3>
            <button
              onClick={() => setShowActionForm(!showActionForm)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all text-sm font-medium shadow-sm"
            >
              {showActionForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{showActionForm ? 'Cancel' : 'Add Action Item'}</span>
            </button>
          </div>

          {/* Action Item Form */}
          {showActionForm && (
            <form onSubmit={handleCreateActionItem} className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-4">
              <h4 className="font-semibold text-gray-900">New Action Item</h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={actionFormData.title}
                  onChange={e => setActionFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Review literature survey"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                  <select
                    value={actionFormData.assignedToId}
                    onChange={e => handleAssigneeChange(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm bg-white"
                  >
                    <option value="">Select team member...</option>
                    {teamMembers.map(member => (
                      <option key={member.id} value={member.id}>
                        {member.name} ({member.role || member.type})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={actionFormData.dueDate}
                    onChange={e => setActionFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Linked Meeting (optional)</label>
                <select
                  value={actionFormData.meetingId}
                  onChange={e => setActionFormData(prev => ({ ...prev, meetingId: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm bg-white"
                >
                  <option value="">No linked meeting</option>
                  {meetings.map(meeting => (
                    <option key={meeting.id} value={meeting.id}>
                      {meeting.title} ({formatDate(meeting.meetingDate)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowActionForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionSubmitting}
                  className="flex items-center space-x-2 px-5 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all text-sm font-medium disabled:opacity-50"
                >
                  {actionSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{actionSubmitting ? 'Adding...' : 'Add Action Item'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Grouped Action Items */}
          {Object.keys(groupedActionItems).length > 0 ? (
            <div className="space-y-6">
              {Object.entries(groupedActionItems).map(([assigneeName, items]) => (
                <div key={assigneeName} className="space-y-2">
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-7 h-7 bg-red-100 rounded-full flex items-center justify-center">
                      <User className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    <h4 className="text-sm font-semibold text-gray-700">{assigneeName}</h4>
                    <span className="text-xs text-gray-400">
                      {items.filter(i => i.status === 'completed').length}/{items.length} completed
                    </span>
                  </div>

                  <div className="space-y-2 pl-9">
                    {items.map(item => (
                      <div
                        key={item.id}
                        className={`flex items-start space-x-3 p-3 rounded-xl border transition-all ${
                          isOverdue(item)
                            ? 'bg-red-50 border-red-200'
                            : item.status === 'completed'
                            ? 'bg-green-50 border-green-200'
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <button
                          onClick={() => handleToggleActionStatus(item)}
                          className="mt-0.5 flex-shrink-0"
                        >
                          {item.status === 'completed' ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          ) : (
                            <Circle className="h-5 w-5 text-gray-300 hover:text-red-400 transition-colors" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${
                            item.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-900'
                          }`}>
                            {item.title}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            {item.dueDate && (
                              <span className={`inline-flex items-center space-x-1 text-xs ${
                                isOverdue(item) ? 'text-red-600 font-medium' : 'text-gray-500'
                              }`}>
                                <Calendar className="h-3 w-3" />
                                <span>{isOverdue(item) ? 'Overdue: ' : 'Due: '}{formatDate(item.dueDate)}</span>
                              </span>
                            )}
                            {item.meeting && (
                              <span className="inline-flex items-center space-x-1 text-xs text-gray-500">
                                <FileText className="h-3 w-3" />
                                <span>{item.meeting.title}</span>
                              </span>
                            )}
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                              item.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : isOverdue(item)
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {item.status === 'completed' ? 'Completed' : isOverdue(item) ? 'Overdue' : 'Pending'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <CheckCircle2 className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No action items yet</h3>
              <p className="text-gray-500 text-sm mb-4">Create action items to track tasks from your meetings.</p>
              <button
                onClick={() => setShowActionForm(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                <span>Add Action Item</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ==============================
   Meeting Card Sub-Component
   ============================== */

interface MeetingCardProps {
  meeting: Meeting;
  isPast: boolean;
  isLeader: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onDelete: () => void;
  editingNotesId: string | null;
  notesText: string;
  onStartEditNotes: (id: string, notes: string | undefined) => void;
  onCancelEditNotes: () => void;
  onSaveNotes: (meetingId: string) => void;
  onNotesChange: (text: string) => void;
  formatDateTime: (dateStr: string) => string;
}

const MeetingCard: React.FC<MeetingCardProps> = ({
  meeting,
  isPast,
  isLeader,
  isExpanded,
  onToggleExpand,
  onDelete,
  editingNotesId,
  notesText,
  onStartEditNotes,
  onCancelEditNotes,
  onSaveNotes,
  onNotesChange,
  formatDateTime
}) => {
  return (
    <div className={`border rounded-2xl overflow-hidden transition-all ${
      isPast ? 'border-gray-200 bg-gray-50' : 'border-gray-200 bg-white hover:shadow-md'
    }`}>
      {/* Card Header */}
      <div className={`px-5 py-4 ${isPast ? 'bg-gray-100' : 'bg-white'}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className={`font-semibold ${isPast ? 'text-gray-500' : 'text-gray-900'}`}>
                {meeting.title}
              </h4>
              {isPast && (
                <span className="px-2 py-0.5 bg-gray-200 text-gray-500 text-xs rounded-full font-medium">Past</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <span className="inline-flex items-center space-x-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>{formatDateTime(meeting.meetingDate)}</span>
              </span>
              {meeting.duration && (
                <span className="inline-flex items-center space-x-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{meeting.duration} min</span>
                </span>
              )}
              <span className="inline-flex items-center space-x-1 text-xs text-gray-400">
                <Users className="h-3 w-3" />
                <span>by {meeting.createdByName}</span>
              </span>
            </div>

            {meeting.description && (
              <p className={`text-sm mt-2 ${isPast ? 'text-gray-400' : 'text-gray-600'}`}>
                {meeting.description}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-2 ml-3 flex-shrink-0">
            {meeting.meetingLink && !isPast && (
              <a
                href={meeting.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                <Video className="h-3.5 w-3.5" />
                <span>Join Meeting</span>
              </a>
            )}
            {meeting.meetingLink && isPast && (
              <a
                href={meeting.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1 text-gray-400 hover:text-gray-600 text-sm"
                title="Meeting link"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {isLeader && (
              <button
                onClick={onDelete}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete meeting"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Notes Section (primarily for past meetings) */}
      {isPast && (
        <>
          <button
            onClick={onToggleExpand}
            className="w-full flex items-center justify-between px-5 py-2 border-t border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors text-sm text-gray-500"
          >
            <span className="inline-flex items-center space-x-1.5">
              <StickyNote className="h-3.5 w-3.5" />
              <span>{meeting.notes ? 'Meeting Notes' : 'Add Notes'}</span>
            </span>
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {isExpanded && (
            <div className="px-5 py-4 border-t border-gray-200 bg-white">
              {editingNotesId === meeting.id ? (
                <div className="space-y-3">
                  <textarea
                    value={notesText}
                    onChange={e => onNotesChange(e.target.value)}
                    rows={5}
                    placeholder="Add meeting notes..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm resize-none"
                    autoFocus
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={onCancelEditNotes}
                      className="px-3 py-1.5 text-gray-600 hover:text-gray-800 text-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => onSaveNotes(meeting.id)}
                      className="px-4 py-1.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg text-sm font-medium hover:from-red-600 hover:to-red-700"
                    >
                      Save Notes
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  {meeting.notes ? (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{meeting.notes}</p>
                      <button
                        onClick={() => onStartEditNotes(meeting.id, meeting.notes)}
                        className="text-sm text-red-500 hover:text-red-600 font-medium"
                      >
                        Edit Notes
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onStartEditNotes(meeting.id, '')}
                      className="text-sm text-red-500 hover:text-red-600 font-medium"
                    >
                      + Add Notes
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Action Items linked to this meeting */}
      {meeting.actionItems && meeting.actionItems.length > 0 && (
        <div className="px-5 py-3 border-t border-gray-200 bg-gray-50">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Action Items</p>
          <div className="space-y-1">
            {meeting.actionItems.map(item => (
              <div key={item.id} className="flex items-center space-x-2 text-sm">
                {item.status === 'completed' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-gray-300 flex-shrink-0" />
                )}
                <span className={item.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-700'}>
                  {item.title}
                </span>
                {item.assignedToName && (
                  <span className="text-xs text-gray-400">- {item.assignedToName}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunicationsTab;
