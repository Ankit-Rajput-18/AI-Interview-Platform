import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { FaFileUpload, FaPlus, FaTrophy, FaChartLine, FaRobot, FaClock } from 'react-icons/fa';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    jobRole: '',
    difficulty: 'medium',
    questionCount: 10
  });

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInterview = async (e) => {
    e.preventDefault();

    if (!interviewForm.jobRole.trim()) {
      return toast.error('Please enter job role');
    }

    if (!stats?.hasResume) {
      toast.error('Please upload your resume first for better questions!');
    }

    setCreating(true);
    try {
      const res = await api.post('/interview/create', {
        jobRole: interviewForm.jobRole,
        difficulty: interviewForm.difficulty,
        questionCount: interviewForm.questionCount
      });
      toast.success(`Interview created with ${res.data.data.questions.length} questions!`);
      setShowModal(false);
      window.location.href = `/interview/${res.data.data._id}`;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create interview');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="text-center">
          <FaRobot className="text-6xl text-primary mx-auto mb-4 animate-bounce" />
          <p className="text-2xl">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="container-custom">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold">Dashboard</h1>
            <p className="text-gray-600 mt-1">Track your interview preparation progress</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <FaPlus /> New Interview
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<FaChartLine className="text-3xl" />}
            title="Total Interviews"
            value={stats?.totalInterviews || 0}
            color="bg-blue-500"
          />
          <StatCard
            icon={<FaTrophy className="text-3xl" />}
            title="Completed"
            value={stats?.completedInterviews || 0}
            color="bg-green-500"
          />
          <StatCard
            icon={<FaChartLine className="text-3xl" />}
            title="Avg Score"
            value={`${stats?.averageScore || 0}/10`}
            color="bg-purple-500"
          />
          <StatCard
            icon={<FaFileUpload className="text-3xl" />}
            title="Resume"
            value={stats?.hasResume ? '✅ Done' : '❌ Missing'}
            color="bg-orange-500"
          />
        </div>

        {/* Resume Upload Warning */}
        {!stats?.hasResume && (
          <div className="card mb-8 bg-yellow-50 border-2 border-yellow-300">
            <div className="flex items-center gap-4">
              <FaFileUpload className="text-4xl text-yellow-500" />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-yellow-800">Upload Resume for Better Questions!</h3>
                <p className="text-yellow-700">
                  AI will generate personalized questions based on your skills
                </p>
              </div>
              <Link to="/resume" className="btn-primary whitespace-nowrap">
                Upload Now
              </Link>
            </div>
          </div>
        )}

        {/* Skills */}
        {stats?.skills?.length > 0 && (
          <div className="card mb-8">
            <h3 className="text-xl font-bold mb-4">Your Skills from Resume</h3>
            <div className="flex flex-wrap gap-2">
              {stats.skills.map((skill, index) => (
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

        {/* Recent Interviews */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Recent Interviews</h3>
          {stats?.recentInterviews?.length > 0 ? (
            <div className="space-y-4">
              {stats.recentInterviews.map((interview) => (
                <div
                  key={interview._id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-primary transition-all"
                >
                  <div>
                    <h4 className="font-bold text-lg">{interview.jobRole}</h4>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-gray-500 flex items-center gap-1">
                        <FaClock className="text-xs" />
                        {new Date(interview.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-sm font-medium capitalize text-gray-600">
                        {interview.difficulty} • {interview.questions?.length || 0} Questions
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {interview.status === 'completed' && (
                      <span className="text-2xl font-bold text-primary">
                        {interview.totalScore?.toFixed(1)}/10
                      </span>
                    )}
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      interview.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {interview.status}
                    </span>
                    {interview.status === 'completed' ? (
                      <Link
                        to={`/interview/result/${interview._id}`}
                        className="text-primary font-medium hover:underline"
                      >
                        Results →
                      </Link>
                    ) : (
                      <Link
                        to={`/interview/${interview._id}`}
                        className="text-secondary font-medium hover:underline"
                      >
                        Continue →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FaRobot className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No interviews yet</p>
              <p className="text-gray-400 mb-4">Start your first mock interview!</p>
              <button onClick={() => setShowModal(true)} className="btn-primary">
                Start Interview
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create Interview Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="card max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-2">🎯 Create New Interview</h2>
            <p className="text-gray-600 mb-6">
              AI will generate personalized questions based on your profile
            </p>

            <form onSubmit={handleCreateInterview} className="space-y-5">

              {/* Job Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Job Role *
                </label>
                <input
                  type="text"
                  value={interviewForm.jobRole}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, jobRole: e.target.value })
                  }
                  className="input-field"
                  placeholder="e.g., Frontend Developer, Data Scientist"
                  required
                />
                {/* Quick Role Suggestions */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {['Frontend Dev', 'Backend Dev', 'Full Stack', 'Data Scientist', 'DevOps', 'UI/UX Designer'].map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setInterviewForm({ ...interviewForm, jobRole: role })}
                      className="text-xs px-3 py-1 bg-gray-100 hover:bg-primary hover:text-white rounded-full transition-all"
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['easy', 'medium', 'hard'].map(level => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setInterviewForm({ ...interviewForm, difficulty: level })}
                      className={`py-3 rounded-xl border-2 font-medium capitalize transition-all ${
                        interviewForm.difficulty === level
                          ? level === 'easy' ? 'border-green-500 bg-green-50 text-green-700'
                          : level === 'medium' ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                          : 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {level === 'easy' ? '😊 Easy' : level === 'medium' ? '🎯 Medium' : '🔥 Hard'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Count */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Questions: <span className="text-primary font-bold text-lg">{interviewForm.questionCount}</span>
                </label>
                <input
                  type="range"
                  min="3"
                  max="20"
                  value={interviewForm.questionCount}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, questionCount: parseInt(e.target.value) })
                  }
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>3 (Quick)</span>
                  <span>10 (Standard)</span>
                  <span>20 (Detailed)</span>
                </div>

                {/* Quick Count Buttons */}
                <div className="flex gap-2 mt-3">
                  {[5, 10, 15, 20].map(count => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setInterviewForm({ ...interviewForm, questionCount: count })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                        interviewForm.questionCount === count
                          ? 'bg-primary text-white border-primary'
                          : 'border-gray-300 hover:border-primary'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              {/* Estimated Time */}
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-blue-700 text-sm">
                  ⏱️ Estimated time: <strong>{interviewForm.questionCount * 2}-{interviewForm.questionCount * 3} minutes</strong>
                  <br />
                  📝 Questions: <strong>{interviewForm.questionCount} AI-generated questions</strong>
                  <br />
                  🎯 Role: <strong>{interviewForm.jobRole || 'Not selected'}</strong>
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={creating}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <FaRobot />
                  {creating ? 'Generating Questions...' : 'Start Interview'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, title, value, color }) => (
  <div className="card">
    <div className={`${color} text-white p-3 rounded-xl inline-block mb-3`}>
      {icon}
    </div>
    <p className="text-gray-500 text-sm">{title}</p>
    <p className="text-2xl font-bold mt-1">{value}</p>
  </div>
);

export default Dashboard;
