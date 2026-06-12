import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { FaUpload, FaFilePdf, FaTrash, FaCheckCircle } from 'react-icons/fa';

const ResumeUpload = () => {
  const [resume, setResume] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchResume();
  }, []);

  const fetchResume = async () => {
    try {
      const res = await api.get('/resume');
      setResume(res.data.data);
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error('Failed to fetch resume');
      }
    } finally {
      setFetchLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
    } else {
      toast.error('Please select a PDF file only');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
    } else {
      toast.error('Please drop a PDF file only');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      return toast.error('Please select a file');
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResume(res.data.data);
      setFile(null);
      toast.success('Resume uploaded successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete your resume?')) return;

    setLoading(true);
    try {
      await api.delete('/resume');
      setResume(null);
      toast.success('Resume deleted successfully');
    } catch (error) {
      toast.error('Failed to delete resume');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="container-custom max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Resume Manager</h1>
        <p className="text-gray-600 mb-8">
          Upload your resume for AI-powered skill extraction and personalized questions
        </p>

        {resume ? (
          /* Resume Already Uploaded */
          <div className="space-y-6">
            <div className="card border-2 border-green-200 bg-green-50">
              <div className="flex items-center gap-4 mb-6">
                <FaCheckCircle className="text-green-500 text-4xl" />
                <div>
                  <h3 className="text-xl font-bold text-green-700">Resume Uploaded</h3>
                  <p className="text-green-600">{resume.fileName}</p>
                  <p className="text-sm text-gray-500">
                    Uploaded on {new Date(resume.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <a
                  href={resume.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex items-center gap-2"
                >
                  <FaFilePdf /> View Resume
                </a>
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex items-center gap-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-all"
                >
                  <FaTrash /> Delete Resume
                </button>
              </div>
            </div>

            {/* Parsed Skills */}
            {resume.parsedData?.skills?.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-bold mb-4">Extracted Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {resume.parsedData.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-primary text-white rounded-full text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {resume.parsedData?.education?.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-bold mb-4">Education</h3>
                <div className="space-y-3">
                  {resume.parsedData.education.map((edu, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <p className="font-medium">{edu.degree}</p>
                      {edu.institution && (
                        <p className="text-gray-600 text-sm">{edu.institution}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            {resume.parsedData?.summary && (
              <div className="card">
                <h3 className="text-xl font-bold mb-4">Resume Summary</h3>
                <p className="text-gray-600 leading-relaxed">
                  {resume.parsedData.summary}
                </p>
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-primary"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          /* Upload Form */
          <div className="space-y-6">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-4 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${
                dragOver
                  ? 'border-primary bg-blue-50'
                  : 'border-gray-300 hover:border-primary hover:bg-gray-50'
              }`}
              onClick={() => document.getElementById('resume-input').click()}
            >
              <FaUpload className="text-6xl text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-700 mb-2">
                {file ? file.name : 'Drop your resume here'}
              </h3>
              <p className="text-gray-500 mb-4">
                {file
                  ? `File size: ${(file.size / 1024 / 1024).toFixed(2)} MB`
                  : 'or click to browse files'}
              </p>
              <p className="text-sm text-gray-400">PDF only, max 5MB</p>
              <input
                id="resume-input"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {file && (
              <div className="card bg-blue-50 border border-blue-200">
                <div className="flex items-center gap-4">
                  <FaFilePdf className="text-red-500 text-4xl" />
                  <div className="flex-1">
                    <p className="font-semibold">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className={`btn-primary w-full text-lg ${
                !file || loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {loading ? 'Uploading & Analyzing...' : 'Upload Resume'}
            </button>

            <div className="card bg-yellow-50 border border-yellow-200">
              <h4 className="font-bold text-yellow-800 mb-2">💡 Tips for better results</h4>
              <ul className="text-yellow-700 text-sm space-y-1 list-disc list-inside">
                <li>Use a clean, well-formatted PDF resume</li>
                <li>Include your technical skills clearly</li>
                <li>Mention your projects and experience</li>
                <li>Keep file size under 5MB</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeUpload;
