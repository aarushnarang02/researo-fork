import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FileText,
  File,
  Image,
  Upload,
  Trash2,
  Download,
  Loader2,
  X,
  AlertCircle,
  CloudUpload,
  FileUp
} from 'lucide-react';
import { API_URL } from '../../constants';

interface Document {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  description: string;
  uploadedById: string;
  uploadedByType: string;
  uploadedByName: string;
  createdAt: string;
}

interface DocumentsTabProps {
  project: any;
  currentUser: any;
}

const DocumentsTab: React.FC<DocumentsTabProps> = ({ project, currentUser }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLeader =
    project.professorId === currentUser.id ||
    project.businessId === currentUser.id ||
    project.studentId === currentUser.id;

  useEffect(() => {
    fetchDocuments();
  }, [project.id]);

  const fetchDocuments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/project/${project.id}/documents`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      } else {
        setError('Failed to load documents');
      }
    } catch (err) {
      setError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('description', description);
      formData.append('uploadedById', currentUser.id);
      formData.append('uploadedByType', (currentUser.role || 'student').toLowerCase());
      formData.append('uploadedByName', currentUser.fullName || currentUser.companyName || currentUser.name || currentUser.email || 'Unknown');

      // Simulate progress since fetch doesn't support progress natively
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch(`${API_URL}/project/${project.id}/documents`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Do NOT set Content-Type — let browser set multipart/form-data
        },
        body: formData
      });

      clearInterval(progressInterval);

      if (response.ok) {
        setUploadProgress(100);
        setSelectedFile(null);
        setDescription('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        await fetchDocuments();
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.message || 'Failed to upload document');
      }
    } catch (err) {
      setError('Failed to upload document');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (documentId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/project/${project.id}/documents/${documentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ requesterId: currentUser.id })
      });

      if (response.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== documentId));
        setDeleteConfirm(null);
      } else {
        setError('Failed to delete document');
      }
    } catch (err) {
      setError('Failed to delete document');
    }
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError('');
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, []);

  const getFileIcon = (fileType: string) => {
    if (fileType === 'application/pdf') {
      return <FileText className="h-8 w-8 text-red-500" />;
    }
    if (fileType?.startsWith('image/')) {
      return <Image className="h-8 w-8 text-purple-500" />;
    }
    return <File className="h-8 w-8 text-blue-500" />;
  };

  const getFileIconSmall = (fileType: string) => {
    if (fileType === 'application/pdf') {
      return <FileText className="h-5 w-5 text-red-500" />;
    }
    if (fileType?.startsWith('image/')) {
      return <Image className="h-5 w-5 text-purple-500" />;
    }
    return <File className="h-5 w-5 text-blue-500" />;
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canDelete = (doc: Document) => {
    return currentUser.id === doc.uploadedById || isLeader;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 text-red-500 animate-spin" />
        <span className="ml-3 text-gray-600 font-medium">Loading documents...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-danger-700 text-sm">{error}</p>
          <button
            onClick={() => setError('')}
            className="ml-auto text-red-400 hover:text-red-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Upload Section */}
      <div className="bg-white rounded-2xl shadow-none border-0 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <CloudUpload className="h-5 w-5 text-red-500 mr-2" />
          Upload Document
        </h3>

        {/* Drag and Drop Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-red-400 bg-red-50'
              : selectedFile
              ? 'border-green-300 bg-green-50'
              : 'border-gray-300 hover:border-red-300 hover:bg-red-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex flex-col items-center">
              {getFileIcon(selectedFile.type)}
              <p className="mt-3 text-sm font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-xs text-gray-500 mt-1">{formatFileSize(selectedFile.size)}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="mt-2 text-xs text-red-500 hover:text-red-700 font-medium flex items-center"
              >
                <X className="h-3 w-3 mr-1" />
                Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <FileUp className="h-10 w-10 text-gray-400" />
              <p className="mt-3 text-sm font-medium text-gray-700">
                Drag and drop a file here, or click to browse
              </p>
              <p className="text-xs text-gray-500 mt-1">
                PDF, images, documents, and other files
              </p>
            </div>
          )}
        </div>

        {/* Description */}
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add a description for this document (optional)"
          rows={2}
          className="mt-4 w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
        />

        {/* Upload Progress */}
        {uploading && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
          className={`mt-4 w-full py-3 rounded-xl font-medium text-sm flex items-center justify-center transition-all ${
            selectedFile && !uploading
              ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-sm'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </>
          )}
        </button>
      </div>

      {/* Documents List */}
      <div className="bg-white rounded-2xl shadow-none border-0 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 text-red-500 mr-2" />
          Project Documents
          {documents.length > 0 && (
            <span className="ml-2 text-sm font-normal text-gray-500">
              ({documents.length})
            </span>
          )}
        </h3>

        {documents.length === 0 ? (
          <div className="text-center py-12">
            <File className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No documents uploaded yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Upload your first document using the form above
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {[
              { label: 'Task Artifacts', prefix: 'Task Artifact:', icon: '✅' },
              { label: 'Deliverable Submissions', prefix: 'Deliverable:', icon: '📦' },
              { label: 'General Documents', prefix: null, icon: '📄' },
            ].map(({ label, prefix, icon }) => {
              const filtered = documents.filter((d) =>
                prefix
                  ? d.description?.startsWith(prefix)
                  : !d.description?.startsWith('Task Artifact:') && !d.description?.startsWith('Deliverable:')
              );
              if (filtered.length === 0) return null;
              return (
                <div key={label}>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                    {icon} {label}
                  </p>
                  <div className="space-y-3">
            {filtered.map((doc) => (
              <div
                key={doc.id}
                className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 hover:shadow-sm transition-all"
              >
                <div className="flex items-start space-x-4">
                  {/* File Icon */}
                  <div className="flex-shrink-0 mt-0.5">
                    {getFileIconSmall(doc.fileType)}
                  </div>

                  {/* File Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {doc.fileName}
                    </p>
                    {doc.description && (
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {doc.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                      <span>{doc.uploadedByName}</span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full" />
                      <span>{formatDate(doc.createdAt)}</span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full" />
                      <span>{formatFileSize(doc.fileSize)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <button
                      onClick={() => window.open(doc.fileUrl, '_blank')}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>

                    {canDelete(doc) && (
                      <>
                        {deleteConfirm === doc.id ? (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => handleDelete(doc.id)}
                              className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(doc.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentsTab;
