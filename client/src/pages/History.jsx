import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import ScoreCircle from '../components/Common/ScoreCircle';
import Loader from '../components/Common/Loader';
import { FaSearch, FaFilter, FaTrophy, FaClock, FaRedo } from 'react-icons/fa';

const History = () => {
  const [interviews, setInterviews] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [interviews, search, filterStatus, filterDiff, sortBy]);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/interview');
      setInterviews(res.data.data);
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...interviews];

    if (search) {
      result = result.filter(i =>
        i.jobRole.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filterStatus !== 'all') {
      result = result.filter(i => i.status === filterStatus);
    }
    if (filterDiff !== 'all') {
      result = result.filter(i => i.difficulty === filterDiff);
    }
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'highest') {
      result.sort((a, b) => b.totalScore - a.totalScore);
    } else if (sortBy === 'lowest') {
      result.sort((a, b) => a.totalScore - b.totalScore);
    }

    setFiltered(result);
  };

  if (loading) return <Loader text="Loading Interview History..." />;

  const completedCount = interviews.filter(i => i.status === 'completed').length;
  const avgScore = completedCount > 0
    ? (interviews.filter(i => i.status === 'completed')
        .reduce((s, i) => s + i.totalScore, 0) / completedCount).toFixed(1)
    : 0;
  const bestScore = completedCount > 0
    ? Math.max(...interviews.filter(i => i.status === 'completed').map(i => i.totalScore)).toFixed(1)
    : 0;

  return (
    <div className="page-container">
      <div className="container-custom">
        <h1 className="text-4xl font-bold mb-2">Interview History</h1>
        <p className="text-gray-600 mb-8">Track your progress and review past interviews</p>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: interviews.length, color: 'text-primary' },
            { label: 'Completed', value: completedCount, color: 'text-green-500' },
            { label: 'Avg Score', value: `${avgScore}/10`, color: 'text-purple-500' },
            { label: 'Best Score', value: `${bestScore}/10`, color: 'text-yellow-500' }
          ].map(stat => (
            <div key={stat.label} className="card text-center">
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-10"
                placeholder="Search by role..."
              />
            </div>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
            </select>
            <select
              value={filterDiff}
              onChange={e => setFilterDiff(e.target.value)}
              className="input-field"
            >
              <option value="all">All Difficulty</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="input-field"
            >
              <option value="newest">Newest First</option>
              <option value="highest">Highest Score</option>
              <option value="lowest">Lowest Score</option>
            </select>
          </div>
        </div>

        {/* Interview List */}
        {filtered.length > 0 ? (
          <div className="space-y-4">
            {filtered.map((interview) => (
              <div key={interview._id} className="card hover:shadow-lg transition-all border border-gray-100">
                <div className="flex flex-wrap items-center gap-4">
                  {interview.status === 'completed' && (
                    <ScoreCircle score={interview.totalScore || 0} size={80} />
                  )}

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">{interview.jobRole}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        interview.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {interview.status}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                        interview.difficulty === 'easy' ? 'bg-blue-100 text-blue-700' :
                        interview.difficulty === 'medium' ? 'bg-orange-100 text-orange-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {interview.difficulty}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <FaClock className="text-xs" />
                        {new Date(interview.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                      <span>{interview.questions?.length} Questions</span>
                      {interview.status === 'completed' && (
                        <span>{interview.userAnswers?.length} Answered</span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    {interview.status === 'completed' ? (
                      <Link
                        to={`/interview/result/${interview._id}`}
                        className="btn-primary flex items-center gap-2"
                      >
                        <FaTrophy /> View Results
                      </Link>
                    ) : (
                      <Link
                        to={`/interview/${interview._id}`}
                        className="btn-secondary flex items-center gap-2"
                      >
                        <FaRedo /> Continue
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-16">
            <FaTrophy className="text-6xl text-gray-200 mx-auto mb-4" />
            <p className="text-xl text-gray-500">No interviews found</p>
            <p className="text-gray-400 mb-6">
              {search || filterStatus !== 'all' || filterDiff !== 'all'
                ? 'Try changing filters'
                : 'Start your first interview!'}
            </p>
            <Link to="/dashboard" className="btn-primary">
              Go to Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
