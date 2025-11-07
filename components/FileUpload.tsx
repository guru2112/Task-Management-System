'use client';

import { useState } from 'react';

interface FileUploadProps {
  taskId: string;
  currentFiles?: string[];
  onUploadComplete: (fileUrls: string[]) => void;
}

export default function FileUpload({
  taskId,
  currentFiles = [],
  onUploadComplete
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>(currentFiles);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Legacy normalization removed: files are embedded binary objects now.
  // Display filename only; no external/legacy URL rewriting.
  const toDisplayName = (value: string, index: number): string => {
    if (!value) return `file-${index + 1}`;
    try {
      const parts = value.split('/');
      return decodeURIComponent(parts[parts.length - 1]) || `file-${index + 1}`;
    } catch {
      return `file-${index + 1}`;
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setError('');
      const files = e.target.files;
      if (!files || files.length === 0) return;

      setUploading(true);
      const form = new FormData();
      for (let i = 0; i < files.length; i++) {
        form.append('files', files[i]);
      }
      const res = await fetch(`/api/tasks/${taskId}/upload`, { method: 'POST', body: form });
  const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

  const allFiles = [...(data.urls || [])]; // Replace semantics: uploadedFiles superseded
      setUploadedFiles(allFiles);
      onUploadComplete(allFiles);
  const count = Array.isArray(data.urls) ? data.urls.length : (files?.length || 0);
  setSuccess(`Uploaded ${count} file${count === 1 ? '' : 's'} successfully`);
  setTimeout(() => setSuccess(''), 3000);
      e.target.value = '';

    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = async (fileUrl: string, index: number) => {
    try {
      // Optional: implement a delete route if needed. For now, just remove from UI list.
      const newFiles = uploadedFiles.filter((_, i) => i !== index);
      setUploadedFiles(newFiles);
      onUploadComplete(newFiles);
    } catch (err: any) {
      setError('Failed to remove file');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
          📎 Upload Files {uploadedFiles.length > 0 && `(${uploadedFiles.length})`}
        </label>
        
        <label className={`px-6 py-3 rounded-lg cursor-pointer transition-colors font-medium text-center block ${
          uploading ? 'bg-zinc-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
        }`}>
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.pptx,.xlsx"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
          {uploading ? '⏳ Uploading...' : '📤 Choose Files'}
        </label>

        {error && (
          <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
          {success && (
            <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-700 dark:text-green-400">{success}</p>
            </div>
          )}
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Uploaded:</p>
          {uploadedFiles.map((raw, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
              <span className="text-sm text-zinc-700 dark:text-zinc-200 truncate">
                {toDisplayName(raw, index)}
              </span>
              <button
                onClick={() => handleRemoveFile(raw, index)}
                className="ml-2 p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                title="Remove from current submission"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
