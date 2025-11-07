"use client";

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCategoryById } from '@/lib/taskCategories';

interface EmbeddedFile {
  _id?: string;
  filename: string;
  contentType?: string;
  size?: number;
}

interface Task {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in-progress' | 'submitted' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  submissionFiles?: EmbeddedFile[]; // Embedded files
}

interface TaskCardProps {
  task: Task;
  onUpdated?: () => void; // callback to refresh parent list
}

export default function TaskCard({ task, onUpdated }: TaskCardProps) {
  const category = getCategoryById(task.category);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();
  const [localStatus, setLocalStatus] = useState<Task['status']>(task.status);
  const [localHasSubmission, setLocalHasSubmission] = useState<boolean>(Array.isArray(task.submissionFiles) && task.submissionFiles.length > 0);
  const isCompleted = localStatus === 'completed';

  const triggerFilePicker = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError(null);
    if (!isCompleted) {
      fileInputRef.current?.click();
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setError(null);
      const files = e.target.files;
      if (!files || files.length === 0) return;

      setUploading(true);
      const form = new FormData();
      for (let i = 0; i < files.length; i++) {
        form.append('files', files[i]);
      }

      const res = await fetch(`/api/tasks/${task._id}/upload`, {
        method: 'POST',
        body: form
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Upload failed');
      }
  const d = await res.json().catch(() => ({}));
  const count = typeof d?.count === 'number' ? files.length : files.length;
  const verb = localHasSubmission ? 'Updated' : 'Uploaded';
  setSuccess(`${verb} ${count} file${count === 1 ? '' : 's'} successfully`);
  // immediate optimistic UI update
  setLocalHasSubmission(true);
  if (localStatus !== 'completed') setLocalStatus('submitted');
      setTimeout(() => setSuccess(null), 3000);
  // ask parent to refresh data
  onUpdated?.();
  // best-effort refresh for server components
  router.refresh();
      e.target.value = '';
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div 
      className="group relative backdrop-blur-3xl rounded-3xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] transition-all duration-300 ease-in-out overflow-hidden cursor-pointer h-full flex flex-col border-2"
      style={{
        background: 'rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.2)',
        borderImage: 'linear-gradient(135deg, rgb(167, 139, 250), rgb(59, 130, 246), rgb(236, 72, 153)) 1',
      }}
    >
      {/* Glass shine effect */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/60 via-white/10 to-transparent opacity-60 pointer-events-none"></div>
      
      {/* Hover glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-100/40 via-blue-100/30 to-pink-100/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="text-3xl text-purple-500 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 flex-shrink-0">
              {category?.icon || '📋'}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-lg md:text-xl text-gray-900 group-hover:text-purple-600 transition-colors truncate">{task.title}</h3>
              <p className="text-xs font-medium text-gray-500 truncate">{category?.name || 'Uncategorized'}</p>
            </div>
          </div>
          <span className={`flex-shrink-0 ml-2 rounded-full px-3 py-1 text-xs font-semibold uppercase shadow-md transform group-hover:scale-105 transition-transform duration-300 whitespace-nowrap ${
            localStatus === 'completed' ? 'bg-gradient-to-r from-green-400 to-emerald-400 text-white' :
            localStatus === 'submitted' ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white' :
            localStatus === 'in-progress' ? 'bg-gradient-to-r from-blue-400 to-cyan-400 text-white' :
            'bg-gradient-to-r from-yellow-400 to-orange-400 text-white'
          }`}>
            {localStatus.replace('-', ' ')}
          </span>
        </div>

        <p className="text-gray-600 leading-relaxed line-clamp-2 mb-4 flex-shrink-0">{task.description}</p>

        <div className="flex flex-col gap-3 mb-4 flex-shrink-0">
          <div className="flex gap-3 text-xs flex-wrap">
            <span className="rounded-lg border border-gray-200 px-2 py-0.5 flex items-center gap-1 bg-gradient-to-r from-gray-50 to-gray-100">
              <span className={`w-2.5 h-2.5 rounded-full shadow-sm bg-gradient-to-r ${
                task.priority === 'high' ? 'from-red-500 to-rose-500' :
                task.priority === 'medium' ? 'from-orange-500 to-yellow-500' :
                'from-green-500 to-emerald-500'
              }`}></span>
              <span className="text-gray-700 font-semibold capitalize">{task.priority}</span>
            </span>
            {task.dueDate && (
              <span className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 px-2 py-1 rounded-lg flex items-center gap-1">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-gray-700 font-medium">{new Date(task.dueDate).toLocaleDateString()}</span>
              </span>
            )}
          </div>

          {/* Inline Upload Button */}
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.pptx,.xlsx"
              onChange={handleFilesSelected}
              className="hidden"
            />
            <button
              type="button"
              onClick={triggerFilePicker}
              disabled={uploading || isCompleted}
              className={`w-full rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 ${
                isCompleted 
                  ? 'bg-gradient-to-r from-gray-300 to-gray-400 cursor-not-allowed' 
                  : uploading 
                  ? 'bg-gradient-to-r from-purple-400 to-pink-400 animate-pulse'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
              }`}
              title={isCompleted ? 'Task completed' : (localHasSubmission ? 'Update submission' : 'Upload submission')}
            >
              <svg className={`w-4 h-4 ${uploading ? 'animate-bounce' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              {isCompleted ? 'Completed' : (uploading ? 'Uploading…' : (localHasSubmission ? 'Update' : 'Upload'))}
            </button>
          </div>
        </div>

        {/* Uploaded files list */}
        {Array.isArray(task.submissionFiles) && task.submissionFiles.length > 0 && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-100 mt-auto">
            <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              Submitted Files:
            </p>
            <ul className="space-y-2">
              {task.submissionFiles.map((f: any, idx) => {
                const isObj = typeof f === 'object' && f !== null;
                const id = isObj && f._id ? String(f._id) : undefined;
                const key = id ? id : `${task._id}-legacy-${idx}`;
                const filename = isObj ? f.filename : String(f).split('/').pop() || `file-${idx+1}`;
                const href = id ? `/api/tasks/${task._id}/files/${id}` : (typeof f === 'string' ? f : '#');
                const sizeLabel = isObj && f.size ? `${(f.size/1024).toFixed(1)} KB` : '';
                return (
                  <li key={key} className="bg-white/70 backdrop-blur rounded-lg p-2 border border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between gap-2">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-700 hover:text-purple-800 font-medium hover:underline truncate flex-1 flex items-center gap-2"
                      title={filename}
                    >
                      <svg className="w-4 h-4 flex-shrink-0 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <span className="truncate">{filename}</span>
                    </a>
                    {sizeLabel && <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-lg font-medium flex-shrink-0">{sizeLabel}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {error && (
          <div className="bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-2 animate-fade-in-up mt-auto">
            <svg className="w-5 h-5 text-red-700 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-red-700 font-semibold">{error}</p>
          </div>
        )}
        {success && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-3 flex items-center gap-2 animate-fade-in-up mt-auto">
            <svg className="w-5 h-5 text-green-700 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-green-700 font-semibold">{success}</p>
          </div>
        )}
      </div>
    </div>
  );
}
