'use client';

import { useState } from 'react';
import { taskCategories } from '@/lib/taskCategories';

interface User {
  id: string;
  name: string;
  email: string;
}

interface TaskFormData {
  title: string;
  description: string;
  category: string;
  assignedTo: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
}

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  taskForm: TaskFormData;
  setTaskForm: (form: TaskFormData) => void;
  users: User[];
  userStats?: Record<string, { pending: number; inProgress: number; submitted: number; completed: number }>;
}

export default function CreateTaskModal({
  isOpen,
  onClose,
  onSubmit,
  taskForm,
  setTaskForm,
  users,
  userStats = {}
}: CreateTaskModalProps) {
  if (!isOpen) return null;

  const [userFilter, setUserFilter] = useState<'all' | 'has-pending' | 'has-completed'>('all');

  const filteredUsers = users.filter((u) => {
    const stats = userStats[u.id] || { pending: 0, inProgress: 0, submitted: 0, completed: 0 };
    if (userFilter === 'has-pending') return (stats.pending + stats.inProgress + stats.submitted) > 0;
    if (userFilter === 'has-completed') return stats.completed > 0;
    return true;
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in-up">
      <div className="glass-effect rounded-3xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto shadow-2xl border border-white/50 animate-scale-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create New Task
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-purple-100 transition-colors"
          >
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Title
            </label>
            <input
              type="text"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl bg-white text-gray-900 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all"
              required
              placeholder="Enter task title"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category
            </label>
            <select
              value={taskForm.category}
              onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl bg-white text-gray-900 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all"
              required
            >
              <option value="">Select a category</option>
              {taskCategories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl bg-white text-gray-900 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all resize-none"
              rows={4}
              required
              placeholder="Describe the task in detail"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Assign To
            </label>
            <div className="flex items-center gap-3 mb-3 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-100">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <span className="text-xs font-medium text-gray-700">Filter users:</span>
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value as any)}
                className="px-3 py-1.5 border-2 border-purple-200 rounded-lg bg-white text-xs font-medium focus:ring-2 focus:ring-purple-100 outline-none"
              >
                <option value="all">All</option>
                <option value="has-pending">Has Pending/In Progress/Submitted</option>
                <option value="has-completed">Has Completed</option>
              </select>
            </div>
            <select
              value={taskForm.assignedTo}
              onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl bg-white text-gray-900 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all"
              required
            >
              <option value="">Select a user</option>
              {filteredUsers.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={taskForm.priority}
              onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as any })}
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl bg-white text-gray-900 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all"
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Due Date (Optional)
            </label>
            <input
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl bg-white text-gray-900 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              ✨ Create Task
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-xl hover:from-gray-200 hover:to-gray-300 transition-all font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
