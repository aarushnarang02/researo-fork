import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  Target,
  DollarSign,
  BarChart3,
  Loader2,
  AlertCircle,
  Package,
  Download,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { API_URL } from '../../constants';

interface ReportsTabProps {
  project: any;
  currentUser: any;
}

interface ProgressData {
  overallProgress: number;
  milestones: { total: number; completed: number };
  tasks: { total: number; completed: number; inProgress: number; todo: number };
}

interface BudgetData {
  totalPlanned: number;
  totalActual: number;
  remaining: number;
  categories: any[];
}

const ReportsTab: React.FC<ReportsTabProps> = ({ project, currentUser }) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [teamData, setTeamData] = useState<any>(null);
  const [budgetData, setBudgetData] = useState<BudgetData | null>(null);
  const [budgetRestricted, setBudgetRestricted] = useState(false);
  const [milestonesData, setMilestonesData] = useState<any[]>([]);
  const [deliverablesData, setDeliverablesData] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const authHeaders = {
    Authorization: 'Bearer ' + localStorage.getItem('token'),
    'Content-Type': 'application/json',
  };

  useEffect(() => {
    fetchAllData();
  }, [project.id]);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [progressRes, teamRes, budgetRes, milestonesRes, deliverablesRes] =
        await Promise.allSettled([
          fetch(`${API_URL}/project/${project.id}/progress`, { headers: authHeaders }),
          fetch(`${API_URL}/project/${project.id}/team`, { headers: authHeaders }),
          fetch(`${API_URL}/project/${project.id}/budget/summary?userId=${currentUser.id}`, {
            headers: authHeaders,
          }),
          fetch(`${API_URL}/project/${project.id}/milestones`, { headers: authHeaders }),
          fetch(`${API_URL}/project/${project.id}/deliverables`, { headers: authHeaders }),
        ]);

      if (progressRes.status === 'fulfilled' && progressRes.value.ok) {
        const data = await progressRes.value.json();
        setProgressData(data);
      }

      if (teamRes.status === 'fulfilled' && teamRes.value.ok) {
        const data = await teamRes.value.json();
        setTeamData(data);
      }

      if (budgetRes.status === 'fulfilled') {
        if (budgetRes.value.ok) {
          const data = await budgetRes.value.json();
          setBudgetData(data);
        } else if (budgetRes.value.status === 403) {
          setBudgetRestricted(true);
        }
      } else {
        setBudgetRestricted(true);
      }

      if (milestonesRes.status === 'fulfilled' && milestonesRes.value.ok) {
        const data = await milestonesRes.value.json();
        setMilestonesData(Array.isArray(data) ? data : data.milestones || []);
      }

      if (deliverablesRes.status === 'fulfilled' && deliverablesRes.value.ok) {
        const data = await deliverablesRes.value.json();
        setDeliverablesData(Array.isArray(data) ? data : data.deliverables || []);
      }
    } catch (err) {
      setError('Failed to load report data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    const reportEl = reportRef.current;
    if (!reportEl) return;

    const style = document.createElement('style');
    style.id = '__report-print-style';
    style.textContent = `
      @media print {
        body * { visibility: hidden !important; }
        #__report-print-root,
        #__report-print-root * { visibility: visible !important; }
        #__report-print-root {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          width: 100% !important;
        }
      }
    `;

    const wrapper = document.createElement('div');
    wrapper.id = '__report-print-root';
    wrapper.innerHTML = reportEl.innerHTML;

    document.head.appendChild(style);
    document.body.appendChild(wrapper);

    const originalTitle = document.title;
    document.title = `Project Report - ${project.topic || 'Untitled'}`;

    window.print();

    document.title = originalTitle;
    document.head.removeChild(style);
    document.body.removeChild(wrapper);
  };

  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getProgressColor = (progress: number) => {
    if (progress < 30) return 'bg-red-500';
    if (progress <= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getProgressTextColor = (progress: number) => {
    if (progress < 30) return 'text-red-600';
    if (progress <= 70) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { bg: string; text: string; label: string }> = {
      OPEN: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Open' },
      ONGOING: { bg: 'bg-green-100', text: 'text-green-700', label: 'Ongoing' },
      CLOSED: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Closed' },
      COMPLETED: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Completed' },
    };
    const s = statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-600', label: status };
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${s.bg} ${s.text}`}>
        {s.label}
      </span>
    );
  };

  const TASK_COLORS = ['#B9C4D0', '#2F5A8C', '#12B76A'];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="h-10 w-10 text-red-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Generating project report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <AlertCircle className="h-10 w-10 text-red-400 mx-auto mb-4" />
          <p className="text-gray-700 font-medium mb-2">Report Generation Failed</p>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={fetchAllData}
            className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const taskPieData = progressData
    ? [
        { name: 'To Do', value: progressData.tasks.todo },
        { name: 'In Progress', value: progressData.tasks.inProgress },
        { name: 'Completed', value: progressData.tasks.completed },
      ].filter((d) => d.value > 0)
    : [];

  const milestoneBarData = milestonesData.map((m: any) => ({
    name: m.title?.length > 15 ? m.title.substring(0, 15) + '...' : m.title || 'Untitled',
    progress: m.progress ?? 0,
    status: m.status,
  }));

  const getMilestoneBarColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return '#12B76A';
      case 'IN_PROGRESS':
        return '#2F5A8C';
      case 'OVERDUE':
        return '#2F5A8C';
      default:
        return '#B9C4D0';
    }
  };

  const budgetBarData = budgetData?.categories
    ? Object.entries(budgetData.categories).map(([name, vals]: [string, any]) => ({
        name,
        planned: vals.planned ?? 0,
        actual: vals.actual ?? 0,
      }))
    : [];

  return (
    <div ref={reportRef} className="space-y-6">
      {/* Report Header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <FileText className="h-6 w-6 text-red-500" />
              <h2 className="text-xl font-semibold text-gray-900">Project Report</h2>
            </div>
            <h3 className="text-lg text-gray-700 mb-1">{project.topic || project.title}</h3>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Calendar className="h-4 w-4" />
              <span>Generated on {formatDate(new Date())}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {getStatusBadge(project.status)}
            <button
              onClick={handleExportPDF}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all shadow-sm print:hidden"
            >
              <Download className="h-4 w-4" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress Overview Section */}
      {progressData && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Target className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900">Progress Overview</h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Progress bar and stats */}
            <div className="space-y-6">
              {/* Overall Progress Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                  <span className={`text-lg font-semibold ${getProgressTextColor(progressData.overallProgress)}`}>
                    {progressData.overallProgress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all duration-500 ${getProgressColor(progressData.overallProgress)}`}
                    style={{ width: `${Math.min(progressData.overallProgress, 100)}%` }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-gray-500">Milestones</span>
                  </div>
                  <p className="text-xl font-semibold text-gray-900">
                    {progressData.milestones.completed}
                    <span className="text-sm font-normal text-gray-400">
                      /{progressData.milestones.total}
                    </span>
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-1">
                    <CheckCircle className="h-4 w-4 text-blue-500" />
                    <span className="text-sm text-gray-500">Tasks</span>
                  </div>
                  <p className="text-xl font-semibold text-gray-900">
                    {progressData.tasks.completed}
                    <span className="text-sm font-normal text-gray-400">
                      /{progressData.tasks.total}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Task Distribution Pie Chart */}
            <div>
              <p className="text-sm font-medium text-gray-600 mb-2 text-center">Task Distribution</p>
              {taskPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={taskPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {taskPieData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={TASK_COLORS[index % TASK_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[220px] text-gray-400 text-sm">
                  No task data available
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Milestone Timeline */}
      {milestonesData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-6">
            <BarChart3 className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900">Milestone Timeline</h3>
          </div>

          {milestoneBarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={milestoneBarData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF1F5" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} label={{ value: 'Progress %', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Progress']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #DCE7F3' }}
                />
                <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
                  {milestoneBarData.map((entry: any, index: number) => (
                    <Cell key={`milestone-${index}`} fill={getMilestoneBarColor(entry.status)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-8">No milestone data to display</p>
          )}
        </div>
      )}

      {/* Team Summary */}
      {teamData && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Users className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900">Team Summary</h3>
          </div>

          <p className="text-sm text-gray-500 mb-4">
            {teamData.members?.length || 0} team member{(teamData.members?.length || 0) !== 1 ? 's' : ''}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {teamData.members?.map((member: any, index: number) => (
              <div
                key={member.id || index}
                className="flex items-center space-x-3 bg-gray-50 rounded-xl p-3"
              >
                <div className="flex-shrink-0 w-9 h-9 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center overflow-hidden">
                  {member.avatar ? (
                    <img src={member.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-sm font-medium">
                      {(member.fullName || member.name || member.username || 'U').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {member.fullName || member.name || member.username || 'Unknown'}
                  </p>
                  <p className="text-xs text-gray-500 truncate capitalize">
                    {member.isLeader ? 'Project Lead' : member.role || member.userType || 'Member'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Budget Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center space-x-2 mb-6">
          <DollarSign className="h-5 w-5 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900">Budget Summary</h3>
        </div>

        {budgetRestricted ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <AlertCircle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Budget data restricted</p>
              <p className="text-gray-400 text-xs mt-1">You do not have permission to view budget information.</p>
            </div>
          </div>
        ) : budgetData ? (
          <div className="space-y-6">
            {/* Budget Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Total Planned</p>
                <p className="text-xl font-semibold text-gray-900">
                  ${budgetData.totalPlanned?.toLocaleString() ?? '0'}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Total Actual</p>
                <p className="text-xl font-semibold text-gray-900">
                  ${budgetData.totalActual?.toLocaleString() ?? '0'}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Remaining</p>
                <p className={`text-xl font-semibold ${(budgetData.remaining ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${budgetData.remaining?.toLocaleString() ?? '0'}
                </p>
              </div>
            </div>

            {/* Budget Category Chart */}
            {budgetBarData.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-600 mb-3">Category Breakdown</p>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={budgetBarData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EDF1F5" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #DCE7F3' }}
                    />
                    <Legend />
                    <Bar dataKey="planned" name="Planned" fill="#2F5A8C" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" name="Actual" fill="#2F5A8C" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <p className="text-gray-400 text-sm">No budget data available</p>
          </div>
        )}
      </div>

      {/* Deliverables Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Package className="h-5 w-5 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900">Deliverables Summary</h3>
        </div>

        {deliverablesData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Title</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Due Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Assignee</th>
                </tr>
              </thead>
              <tbody>
                {deliverablesData.map((deliverable: any, index: number) => {
                  const statusStyles: Record<string, string> = {
                    COMPLETED: 'bg-green-100 text-green-700',
                    IN_PROGRESS: 'bg-blue-100 text-blue-700',
                    PENDING: 'bg-yellow-100 text-yellow-700',
                    OVERDUE: 'bg-red-100 text-red-700',
                  };
                  const statusClass =
                    statusStyles[deliverable.status] || 'bg-gray-100 text-gray-600';

                  return (
                    <tr
                      key={deliverable.id || index}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-gray-900 font-medium">
                        {deliverable.title || 'Untitled'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClass}`}
                        >
                          {(deliverable.status || 'PENDING').replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {formatDate(deliverable.dueDate || deliverable.deadline)}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {deliverable.assignedToName ||
                          deliverable.assignee?.name ||
                          deliverable.assigneeName ||
                          'Unassigned'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Package className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No deliverables found</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsTab;
