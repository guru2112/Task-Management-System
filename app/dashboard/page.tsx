'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CategoryCard from '@/components/CategoryCard';
import TaskCard from '@/components/TaskCard';
import CreateTaskModal from '@/components/CreateTaskModal';
import { taskCategories } from '@/lib/taskCategories';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  provider: string;
  avatar?: string;
  emailVerified: boolean;
  createdAt: string;
}

interface Task {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in-progress' | 'submitted' | 'completed';
  priority: 'low' | 'medium' | 'high';
  submissionFiles?: { _id: string; filename: string; contentType: string; size: number }[];
  assignedTo: User;
  createdBy: { name: string; email: string };
  dueDate?: string;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'tasks'>('tasks');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [adminStatusFilter, setAdminStatusFilter] = useState<'all' | 'pending' | 'in-progress' | 'submitted' | 'completed'>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    category: '',
    assignedTo: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: ''
  });

  // Fetch tasks for the current user (or all, if admin)
  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch tasks');
      setTasks(data.tasks || []);
    } catch (err: any) {
      console.error('Fetch tasks error:', err);
      setError(err.message || 'Failed to fetch tasks');
    }
  };

  // Create a task (admin only)
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(taskForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create task');
      setShowTaskModal(false);
      // Reset but keep selected category if set
      setTaskForm({ title: '', description: '', category: selectedCategory || '', assignedTo: '', priority: 'medium', dueDate: '' });
      await fetchTasks();
    } catch (err: any) {
      console.error('Create task error:', err);
      setError(err.message || 'Failed to create task');
    }
  };

  // Delete a task (admin only)
  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
  const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete task');
      await fetchTasks();
    } catch (err: any) {
      console.error('Delete task error:', err);
      setError(err.message || 'Failed to delete task');
    }
  };

  // Update status (admin quick actions)
  const updateTaskStatus = async (
    taskId: string,
    status: 'pending' | 'in-progress' | 'submitted' | 'completed'
  ) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update task');
      await fetchTasks();
    } catch (err: any) {
      console.error('Update status error:', err);
      setError(err.message || 'Failed to update task');
    }
  };

  // Derived data helpers
  const getCategoryTaskCount = (categoryId: string) =>
    tasks.filter((t) => t.category === categoryId).length;

  const filteredTasks: Task[] = selectedCategory
    ? tasks.filter((t) => t.category === selectedCategory)
    : tasks;

  const adminFilteredTasks: Task[] = selectedCategory
    ? tasks
        .filter((t) => t.category === selectedCategory)
        .filter((t) => (adminStatusFilter === 'all' ? true : t.status === adminStatusFilter))
        .filter((t) => {
          if (!dateFrom && !dateTo) return true;
          const created = new Date(t.createdAt).getTime();
          const fromOk = dateFrom ? created >= new Date(dateFrom).getTime() : true;
          const toOk = dateTo ? created <= new Date(dateTo).getTime() : true;
          return fromOk && toOk;
        })
    : tasks;

  // Stats for CreateTaskModal filtering
  const userStats: Record<string, { pending: number; inProgress: number; submitted: number; completed: number }> =
    tasks.reduce((acc, t) => {
      const assigned = (t as any).assignedTo;
      const userId = typeof assigned === 'string' ? assigned : (assigned?._id || assigned?.id);
      if (!userId) return acc;
      if (!acc[userId]) acc[userId] = { pending: 0, inProgress: 0, submitted: 0, completed: 0 };
      if (t.status === 'pending') acc[userId].pending += 1;
      else if (t.status === 'in-progress') acc[userId].inProgress += 1;
      else if (t.status === 'submitted') acc[userId].submitted += 1;
      else if (t.status === 'completed') acc[userId].completed += 1;
      return acc;
    }, {} as Record<string, { pending: number; inProgress: number; submitted: number; completed: number }>);

  useEffect(() => {
    checkUserRoleAndFetchData();
  }, []);

  // Silence benign media AbortError from rapid navigation/auth redirects
  // (Removed noisy global unhandled rejection suppression - keep console clean)

  const checkUserRoleAndFetchData = async () => {
    try {
      // Check user role using the /api/auth/me endpoint
  const authResponse = await fetch('/api/auth/me', { credentials: 'include' });
  const authData = await authResponse.json();

      if (!authResponse.ok || !authData.user) {
        // User is not authenticated, redirect to login
        router.push('/login');
        return;
      }

  let finalUser = authData.user;

      // If name/email/avatar missing, fetch a full profile
      if ((!finalUser.name || !finalUser.email || !finalUser.avatar) && finalUser.id) {
        try {
          const profileRes = await fetch(`/api/users/${finalUser.id}`, { credentials: 'include' });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            if (profileData?.user) {
              finalUser = { ...finalUser, ...profileData.user };
            }
          }
        } catch (e) {
          // ignore secondary fetch error; base auth data is already set
        }
      }

      // Set enriched user
      setCurrentUser(finalUser);
      // TEMP debug (remove after confirming on UI)
      if (finalUser?.name) {
        console.log('[dashboard] currentUser set ->', finalUser.name, finalUser.email);
      } else {
        console.log('[dashboard] currentUser missing name/email after fetch');
      }
      setIsAdmin(finalUser.role === 'admin');

      // If admin, fetch users list
      if (authData.user.role === 'admin') {
  const usersResponse = await fetch('/api/users', { credentials: 'include' });
        const usersData = await usersResponse.json();
        if (usersResponse.ok) {
          setUsers(usersData.users);
        }
      }

      // Fetch tasks after successful authentication
      await fetchTasks();
    } catch (err: any) {
      console.error('Error checking user role:', err);
      // Redirect to login on error
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Call logout API to clear cookies properly
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Force redirect and prevent back navigation
      router.push('/login');
      router.refresh();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center relative overflow-hidden">
        {/* Animated mesh gradient background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-200/30 via-transparent to-transparent"></div>
          <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-yellow-200/30 via-transparent to-transparent"></div>
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-orange-300 rounded-full mix-blend-overlay filter blur-3xl opacity-30 animate-float"></div>
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-300 rounded-full mix-blend-overlay filter blur-3xl opacity-30 animate-float" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-yellow-200 rounded-full mix-blend-overlay filter blur-3xl opacity-20 animate-pulse"></div>
        </div>

        {/* Glass loading card */}
        <div className="text-center relative z-10 animate-scale-in">
          <div 
            className="backdrop-blur-3xl rounded-3xl p-12 shadow-2xl border border-amber-100"
            style={{
              background: 'rgba(255, 247, 237, 0.7)',
              boxShadow: '0 8px 32px 0 rgba(234, 88, 12, 0.15)',
            }}
          >
            <div className="relative inline-block mb-6">
              <div className="animate-spin rounded-full h-20 w-20 border-4 border-orange-200 border-t-orange-500 mx-auto shadow-2xl"></div>
              <div className="absolute inset-0 animate-ping rounded-full h-20 w-20 border-4 border-amber-200 opacity-20"></div>
              <div className="absolute inset-0 rounded-full h-20 w-20 bg-gradient-to-tr from-orange-400 to-yellow-300 opacity-20 blur-xl"></div>
            </div>
            <h2 className="text-orange-700 text-2xl font-bold mb-2 animate-pulse">Loading Dashboard</h2>
            <p className="text-orange-600 font-medium">Preparing your workspace...</p>
            <div className="mt-6 flex justify-center gap-2">
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Regular user dashboard
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 relative overflow-hidden">
        {/* Animated mesh gradient background (same as admin) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-200/30 via-transparent to-transparent"></div>
          <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-yellow-200/30 via-transparent to-transparent"></div>
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-orange-300 rounded-full mix-blend-overlay filter blur-3xl opacity-30 animate-float"></div>
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-300 rounded-full mix-blend-overlay filter blur-3xl opacity-30 animate-float" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-yellow-200 rounded-full mix-blend-overlay filter blur-3xl opacity-20 animate-pulse"></div>
        </div>

        {/* Glass morphism navbar (same as admin) */}
        <div className="sticky top-0 z-50 backdrop-blur-2xl border-b border-white/50 shadow-2xl" style={{
          background: 'rgba(255, 255, 255, 0.8)',
          boxShadow: '0 8px 32px 0 rgba(249, 115, 22, 0.15)',
        }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-5">
              {/* Welcome Message with icon animation */}
              <div className="flex items-center gap-4">
                {/* Removed logo, only welcome message remains */}
                <div>
                  <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 mb-1">
                    Welcome back! 👋
                  </h1>
                  <p className="text-orange-600 text-sm">Manage and track your assigned tasks</p>
                </div>
              </div>

              {/* User Profile Section (dynamic) */}
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block min-w-[160px]">
                  {!currentUser && (
                    <div className="animate-pulse space-y-1">
                      <div className="h-4 bg-orange-200 rounded w-24" />
                      <div className="h-3 bg-amber-100 rounded w-32" />
                    </div>
                  )}
                  {currentUser && (
                    <>
                      <p className="text-sm font-semibold text-gray-900 truncate" title={currentUser.name}>{currentUser.name}</p>
                      <p className="text-xs text-gray-500 truncate" title={currentUser.email}>{currentUser.email}</p>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {!currentUser && (
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-200 to-yellow-200 animate-pulse" />
                  )}
                  {currentUser?.avatar && (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name || 'User avatar'}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 rounded-full object-cover shadow-lg ring-2 ring-orange-200"
                    />
                  )}
                  {currentUser && !currentUser.avatar && currentUser.name && (
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center shadow-lg ring-2 ring-orange-200">
                      <span className="text-white font-bold text-lg">{currentUser.name.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-xl font-semibold hover:from-red-600 hover:to-rose-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300 text-sm"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
          {/* Category View */}
          {!selectedCategory ? (
            <div>
              {/* Modern Stats Cards for User Dashboard */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {/* Total Tasks Card */}
                <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-orange-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
                  style={{
                    background: 'rgba(255, 255, 255, 0.7)',
                    boxShadow: '0 8px 32px 0 rgba(249, 115, 22, 0.2)',
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">All Time</span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-900">{tasks.length}</h3>
                    <p className="text-gray-600 text-[11px] font-medium">Total Tasks</p>
                  </div>
                </div>

                {/* Assigned Tasks Card */}
                <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-amber-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
                  style={{
                    background: 'rgba(255, 255, 255, 0.7)',
                    boxShadow: '0 8px 32px 0 rgba(245, 158, 11, 0.2)',
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Active</span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-900">{tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length}</h3>
                    <p className="text-gray-600 text-[11px] font-medium">Assigned Tasks</p>
                  </div>
                </div>

                {/* Submitted Tasks Card */}
                <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-yellow-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
                  style={{
                    background: 'rgba(255, 255, 255, 0.7)',
                    boxShadow: '0 8px 32px 0 rgba(234, 179, 8, 0.2)',
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-700 flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">Submitted</span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-900">{tasks.filter(t => t.status === 'submitted').length}</h3>
                    <p className="text-gray-600 text-[11px] font-medium">Submitted Tasks</p>
                  </div>
                </div>

                {/* Completed Card */}
                <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-green-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
                  style={{
                    background: 'rgba(255, 255, 255, 0.7)',
                    boxShadow: '0 8px 32px 0 rgba(34, 197, 94, 0.2)',
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-green-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Done</span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-900">{tasks.filter(t => t.status === 'completed').length}</h3>
                    <p className="text-gray-600 text-[11px] font-medium">Completed</p>
                  </div>
                </div>
              </div>

              {/* Category Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {taskCategories.map(category => {
                  const count = getCategoryTaskCount(category.id);
                  return (
                    <CategoryCard
                      key={category.id}
                      category={category}
                      taskCount={count}
                      onClick={() => setSelectedCategory(category.id)}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <button
                onClick={() => setSelectedCategory(null)}
                className="mb-6 text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-2 group transition-colors"
              >
                <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to categories
              </button>
              
              <div className="mb-6 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-6 border border-orange-100">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {taskCategories.find(c => c.id === selectedCategory)?.name}
                </h2>
                <p className="text-gray-600 text-lg">
                  {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'} in this category
                </p>
              </div>

              {/* Task List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTasks.length === 0 ? (
                  <div className="col-span-full text-center py-16 border-2 border-dashed border-orange-200 rounded-2xl bg-gradient-to-br from-orange-50/50 to-amber-50/50">
                    <svg className="w-16 h-16 text-orange-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-500 text-lg font-medium">
                      No tasks in this category yet
                    </p>
                  </div>
                ) : (
                  filteredTasks.map(task => (
                    <TaskCard 
                      key={task._id} 
                      task={task}
                    />
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Admin dashboard with tabs
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 relative overflow-hidden">
      {/* Advanced animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Mesh gradient overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-200/30 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-200/30 via-transparent to-transparent"></div>
        
        {/* Animated orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-amber-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float" style={{ animationDelay: '4s' }}></div>
        
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,.05)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]"></div>
      </div>

      {/* Glass morphism navbar */}
      <div className="sticky top-0 z-50 backdrop-blur-2xl border-b border-white/50 shadow-2xl" style={{
        background: 'rgba(255, 255, 255, 0.8)',
        boxShadow: '0 8px 32px 0 rgba(249, 115, 22, 0.15)',
      }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-5">
            {/* Welcome Message with icon animation */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 p-0.5 shadow-lg">
                  <div className="h-full w-full rounded-2xl bg-white flex items-center justify-center">
                    <span className="text-2xl">⚡</span>
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 h-4 w-4 bg-green-400 rounded-full border-2 border-white animate-pulse shadow-md"></div>
              </div>
              <div>
                <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 mb-1">
                  {currentUser?.name ? `Welcome back, ${currentUser.name}! 👋` : 'Welcome back! 👋'}
                </h1>
                <p className="text-gray-600 text-sm font-medium">
                  {isAdmin ? 'Manage your workspace with superpowers' : 'Track and manage your tasks efficiently'}
                </p>
              </div>
            </div>

            {/* User Profile Section */}
            <div className="flex items-center gap-4">
              <div className="text-right block min-w-[200px]">
                {!currentUser && (
                  <div className="animate-pulse space-y-1">
                    <div className="h-4 bg-orange-100 rounded w-24"></div>
                    <div className="h-3 bg-orange-50 rounded w-32"></div>
                  </div>
                )}
                {currentUser && (
                  <>
                    <p className="text-sm font-bold text-gray-900 truncate" title={currentUser.name}>{currentUser.name}</p>
                    <p className="text-xs text-gray-500 truncate" title={currentUser.email}>{currentUser.email}</p>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="relative group">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full opacity-60 group-hover:opacity-100 blur transition duration-300"></div>
                      {!currentUser && (
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-200 to-amber-300 animate-pulse" />
                      )}
                      {currentUser?.avatar && (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name || 'User avatar'}
                          className="relative h-12 w-12 rounded-full object-cover shadow-xl cursor-pointer transform group-hover:scale-110 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      {currentUser && !currentUser.avatar && currentUser.name && (
                        <div className="relative h-12 w-12 rounded-full bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 flex items-center justify-center shadow-xl cursor-pointer transform group-hover:scale-110 transition-transform duration-300">
                          <span className="text-white font-bold text-lg">{currentUser.name.charAt(0).toUpperCase()}</span>
                        </div>
                      )}
                </div>
                <button
                  onClick={handleLogout}
                  className="relative px-5 py-2.5 rounded-xl font-bold text-white text-sm overflow-hidden group transform hover:scale-105 transition-transform duration-300"
                  style={{
                    background: 'linear-gradient(135deg, #ef4444, #ec4899)',
                    boxShadow: '0 4px 15px 0 rgba(236, 72, 153, 0.4)',
                  }}
                >
                  <span className="relative z-10">Logout</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Modern Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Tasks Card */}
          <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-orange-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
            style={{
              background: 'rgba(255, 255, 255, 0.7)',
              boxShadow: '0 8px 32px 0 rgba(249, 115, 22, 0.2)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-orange-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-1.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center shadow-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">All Time</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900">{tasks.length}</h3>
              <p className="text-gray-600 text-[11px] font-medium">Total Tasks</p>
            </div>
          </div>

          {/* Pending Tasks Card */}
          <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-amber-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
            style={{
              background: 'rgba(255, 255, 255, 0.7)',
              boxShadow: '0 8px 32px 0 rgba(245, 158, 11, 0.2)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-1.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Active</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900">{tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length}</h3>
              <p className="text-gray-600 text-[11px] font-medium">Assigned Tasks</p>
            </div>
          </div>

          {/* In Progress Card */}
          <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-yellow-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
            style={{
              background: 'rgba(255, 255, 255, 0.7)',
              boxShadow: '0 8px 32px 0 rgba(234, 179, 8, 0.2)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-1.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-700 flex items-center justify-center shadow-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">Running</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900">{tasks.filter(t => t.status === 'submitted').length}</h3>
              <p className="text-gray-600 text-[11px] font-medium">Submitted Tasks</p>
            </div>
          </div>

          {/* Completed Card */}
          <div className="group relative backdrop-blur-2xl rounded-xl p-3 border border-green-200 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
            style={{
              background: 'rgba(255, 255, 255, 0.7)',
              boxShadow: '0 8px 32px 0 rgba(34, 197, 94, 0.2)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-green-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-1.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center shadow-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Done</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900">{tasks.filter(t => t.status === 'completed').length}</h3>
              <p className="text-gray-600 text-[11px] font-medium">Completed</p>
            </div>
          </div>
        </div>

        {/* Modern Tabs with glass effect */}
        <div className="backdrop-blur-xl rounded-2xl border border-white/50 mb-8 p-2 shadow-lg" style={{
          background: 'rgba(255, 255, 255, 0.6)',
        }}>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`flex-1 py-3 px-6 rounded-xl font-bold transition-all duration-300 relative overflow-hidden ${
                activeTab === 'tasks'
                  ? 'text-white shadow-lg'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              {activeTab === 'tasks' && (
                <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-amber-600 animate-scale-in"></div>
              )}
              <span className="relative z-10 flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Tasks
              </span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 py-3 px-6 rounded-xl font-bold transition-all duration-300 relative overflow-hidden ${
                activeTab === 'users'
                  ? 'text-white shadow-lg'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              {activeTab === 'users' && (
                <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-amber-600 animate-scale-in"></div>
              )}
              <span className="relative z-10 flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                Users
              </span>
            </button>
          </div>
        </div>

          {/* Tasks Tab */}
          {activeTab === 'tasks' && (
            <div>
              {/* If no category selected, show category grid */}
              {!selectedCategory ? (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Task Categories</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {taskCategories.map((category) => {
                      const count = getCategoryTaskCount(category.id);
                      return (
                        <div key={category.id} className="relative group">
                          <CategoryCard
                            category={category}
                            taskCount={count}
                            onClick={() => setSelectedCategory(category.id)}
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setTaskForm({ ...taskForm, category: category.id });
                              setShowTaskModal(true);
                            }}
                            className="absolute top-4 right-4 px-4 py-2 text-sm bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300 opacity-0 group-hover:opacity-100"
                          >
                            + Create Task
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className="mb-6 text-purple-600 hover:text-purple-700 font-semibold flex items-center gap-2 group transition-colors"
                  >
                    <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to categories
                  </button>

                  <div className="flex flex-wrap items-end justify-between gap-4 mb-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900 mb-1">
                        {taskCategories.find((c) => c.id === selectedCategory)?.name}
                      </h2>
                      <p className="text-gray-600 text-lg">
                        {adminFilteredTasks.length} task{adminFilteredTasks.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                        <select
                          value={adminStatusFilter}
                          onChange={(e) => setAdminStatusFilter(e.target.value as any)}
                          className="px-4 py-2.5 border-2 border-purple-200 rounded-xl bg-white text-sm font-medium focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-500 transition-all"
                        >
                          <option value="all">All Status</option>
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="submitted">Submitted</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">From Date</label>
                        <input
                          type="date"
                          value={dateFrom}
                          onChange={(e) => setDateFrom(e.target.value)}
                          className="px-4 py-2.5 border-2 border-purple-200 rounded-xl bg-white text-sm font-medium focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-500 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">To Date</label>
                        <input
                          type="date"
                          value={dateTo}
                          onChange={(e) => setDateTo(e.target.value)}
                          className="px-4 py-2.5 border-2 border-purple-200 rounded-xl bg-white text-sm font-medium focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-500 transition-all"
                        />
                      </div>
                      <button
                        onClick={() => {
                          setTaskForm({ ...taskForm, category: selectedCategory || '' });
                          setShowTaskModal(true);
                        }}
                        className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create Task
                      </button>
                    </div>
                  </div>

                  {/* Task List for selected category with filters */}
                  <div className="space-y-4">
                    {adminFilteredTasks.length === 0 ? (
                      <div className="text-center py-16 border-2 border-dashed border-purple-200 rounded-2xl bg-gradient-to-br from-purple-50/50 to-blue-50/50">
                        <svg className="w-16 h-16 text-purple-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-gray-500 text-lg font-medium">No tasks match the current filters.</p>
                      </div>
                    ) : (
                      adminFilteredTasks.map((task) => (
                        <div key={task._id} className="bg-white border-2 border-purple-100 rounded-2xl p-6 hover:border-purple-300 hover:shadow-lg transition-all duration-300 card-hover">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-gray-900 mb-2">{task.title}</h3>
                              <div className="flex flex-wrap items-center gap-3 text-sm">
                                <span className="flex items-center gap-1 text-gray-600">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                  <strong>Assigned to:</strong> {task.assignedTo?.name || 'N/A'}
                                </span>
                                <span className="flex items-center gap-1 text-gray-500">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                  </svg>
                                  {task.assignedTo?.email || 'N/A'}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                                <span className={`px-3 py-1 rounded-full font-semibold ${
                                  task.priority === 'high' ? 'bg-gradient-to-r from-red-100 to-rose-100 text-red-700' :
                                  task.priority === 'medium' ? 'bg-gradient-to-r from-yellow-100 to-orange-100 text-orange-700' :
                                  'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700'
                                }`}>
                                  {task.priority.toUpperCase()} Priority
                                </span>
                                {task.dueDate && (
                                  <span className="flex items-center gap-1 text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    Due: {new Date(task.dueDate).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2 items-center">
                              <span
                                className={`px-4 py-2 text-sm font-bold rounded-xl shadow-sm ${
                                  task.status === 'completed'
                                    ? 'bg-gradient-to-r from-green-400 to-emerald-400 text-white'
                                    : task.status === 'submitted'
                                    ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white'
                                    : task.status === 'in-progress'
                                    ? 'bg-gradient-to-r from-blue-400 to-cyan-400 text-white'
                                    : 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white'
                                }`}
                              >
                                {task.status.replace('-', ' ').toUpperCase()}
                              </span>
                              <button
                                onClick={() => handleDeleteTask(task._id)}
                                className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-500 text-white text-sm rounded-xl hover:from-red-600 hover:to-rose-600 font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          <p className="text-gray-600 mb-4 leading-relaxed">{task.description}</p>
                          {Array.isArray(task.submissionFiles) && task.submissionFiles.length > 0 && (
                            <div className="mb-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-100">
                              <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                </svg>
                                Submission Files:
                              </p>
                              <ul className="space-y-1">
                                {task.submissionFiles.map((f, idx) => {
                                  const isObj = typeof f === 'object' && f !== null;
                                  const key = isObj && f._id ? f._id.toString() : `${task._id}-legacy-${idx}`;
                                  const filename = isObj ? (f as any).filename : String(f).split('/').pop() || `file-${idx+1}`;
                                  const href = isObj && (f as any)._id ? `/api/tasks/${task._id}/files/${(f as any)._id}` : (typeof f === 'string' ? f : '#');
                                  return (
                                    <li key={key}>
                                      <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-purple-600 hover:text-purple-700 font-medium hover:underline flex items-center gap-1"
                                      >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                        </svg>
                                        {filename}
                                      </a>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          )}
                          <div className="flex gap-3">
                            <button
                              onClick={() => updateTaskStatus(task._id, 'in-progress')}
                              className="px-4 py-2 text-sm rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold hover:from-blue-600 hover:to-cyan-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
                            >
                              Mark In Progress
                            </button>
                            <button
                              onClick={() => updateTaskStatus(task._id, 'completed')}
                              className="px-4 py-2 text-sm rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold hover:from-green-600 hover:to-emerald-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
                            >
                              Mark Completed
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2">
                <svg className="w-7 h-7 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                All Users ({users.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map(user => {
                  const stats = userStats[user.id] || { pending: 0, inProgress: 0, submitted: 0, completed: 0 };
                  return (
                    <div key={user.id} className="bg-white border-2 border-purple-100 rounded-2xl p-6 hover:border-purple-300 hover:shadow-xl transition-all duration-300 card-hover group">
                      <div className="flex items-center mb-4">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} className="h-14 w-14 rounded-full shadow-lg ring-2 ring-purple-200" />
                        ) : (
                          <div className="h-14 w-14 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-xl">{user.name.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                        <div className="ml-4">
                          <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors text-lg">{user.name}</h3>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 text-xs mb-2">
                        <span className={`px-3 py-1.5 rounded-full font-bold shadow-sm ${
                          user.role === 'admin'
                            ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white'
                            : 'bg-gradient-to-r from-blue-400 to-cyan-400 text-white'
                        }`}>
                          {user.role.toUpperCase()}
                        </span>
                        <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 font-semibold">
                          {user.provider}
                        </span>
                      </div>
                      {/* Per-user task stats */}
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-yellow-100 to-orange-100 text-orange-700 font-semibold">
                          Assigned: {stats.pending + stats.inProgress}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 font-semibold">
                          Submitted: {stats.submitted}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 font-semibold">
                          Completed: {stats.completed}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
      </div>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onSubmit={handleCreateTask}
        taskForm={taskForm}
        setTaskForm={setTaskForm}
        users={users}
        userStats={userStats}
      />

      {/* Task submission handled inline in TaskCard now */}
    </div>
  );
}
