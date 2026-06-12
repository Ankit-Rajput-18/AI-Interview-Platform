import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import ScoreCircle from '../components/Common/ScoreCircle';
import Loader from '../components/Common/Loader';
import { FaUser, FaEnvelope, FaCalendar, FaTrophy, FaFire, FaChartLine } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Profile = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, interviewsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/interview')
      ]);
      setStats(statsRes.data.data);
      setInterviews(interviewsRes.data.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader text="Loading Profile..." />;

  const completedInterviews = interviews.filter(i => i.status === 'completed');
  const avgScore = completedInterviews.length > 0
    ? completedInterviews.reduce((s, i) => s + i.totalScore, 0) / completedInterviews.length
    : 0;

  const scoreHistory = completedInterviews.slice(-7).map((interview, idx) => ({
    name: `#${idx + 1}`,
    score: parseFloat(interview.totalScore?.toFixed(1) || 0),
    role: interview.jobRole
  }));

  const roleData = completedInterviews.reduce((acc, interview) => {
    const existing = acc.find(r => r.role === interview.jobRole);
    if (existing) {
      existing.count++;
      existing.avgScore = ((existing.avgScore * (existing.count - 1)) + interview.totalScore) / existing.count;
    } else {
      acc.push({ role: interview.jobRole, count: 1, avgScore: interview.totalScore });
    }
    return acc;
  }, []);

  const streak = completedInterviews.length > 0 ? Math.min(completedInterviews.length, 7) : 0;

  return (
    <div className="page-container">
      <div className="container-custom max-w-5xl mx-auto">

        {/* Profile Header */}
        <div className="card mb-8 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
          <div className="flex flex-wrap items-center gap-6">
            <div className="w-24 h-24 bg-white text-primary rounded-2xl flex items-center justify-center text-4xl font-bold shadow-lg">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold">{user?.name}</h1>
              <p className="text-blue-100 flex items-center gap-2 mt-1">
                <FaEnvelope /> {user?.email}
              </p>
              <p className="text-blue-100 flex items-center gap-2 mt-1">
                <FaCalendar />
                Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-IN', {
                  month: 'long', year: 'numeric'
                })}
              </p>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{interviews.length}</p>
                <p className="text-blue-100 text-sm">Interviews</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{completedInterviews.length}</p>
                <p className="text-blue-100 text-sm">Completed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Score + Streak */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="card text-center">
            <p className="text-gray-500 text-sm mb-4">Overall Performance</p>
            <div className="flex justify-center">
              <ScoreCircle score={avgScore} size={140} />
            </div>
            <p className="text-gray-500 text-sm mt-4">Average Score</p>
          </div>

          <div className="card text-center">
            <p className="text-gray-500 text-sm mb-4">Current Streak</p>
            <div className="flex justify-center items-center gap-2 my-6">
              <FaFire className="text-5xl text-orange-500" />
              <span className="text-6xl font-bold text-orange-500">{streak}</span>
            </div>
            <p className="text-gray-500 text-sm">Days Active</p>
          </div>

          <div className="card">
            <p className="text-gray-500 text-sm mb-4">Achievements</p>
            <div className="space-y-3">
              {[
                { icon: '🎯', label: 'First Interview', done: interviews.length >= 1 },
                { icon: '⭐', label: '5 Interviews Done', done: interviews.length >= 5 },
                { icon: '🏆', label: 'Score 8+ Once', done: completedInterviews.some(i => i.totalScore >= 8) },
                { icon: '🔥', label: 'Avg Score 7+', done: avgScore >= 7 },
              ].map(badge => (
                <div key={badge.label} className={`flex items-center gap-3 p-2 rounded-lg ${badge.done ? 'bg-green-50' : 'bg-gray-50 opacity-50'}`}>
                  <span className="text-2xl">{badge.icon}</span>
                  <span className={`font-medium text-sm ${badge.done ? 'text-green-700' : 'text-gray-500'}`}>
                    {badge.label}
                  </span>
                  {badge.done && <span className="ml-auto text-green-500 text-xs font-bold">✓ Earned</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Score History Chart */}
        {scoreHistory.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <FaChartLine className="text-primary" /> Score Progress
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip
                    formatter={(value, name) => [`${value}/10`, 'Score']}
                    labelFormatter={(label) => `Interview ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#3B82F6"
                    strokeWidth={3}
                    dot={{ fill: '#3B82F6', r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Skills */}
        {stats?.skills?.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-4">Your Skills</h2>
            <div className="flex flex-wrap gap-2">
              {stats.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-4 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-full text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Role Analysis */}
        {roleData.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-6">Performance by Role</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roleData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="role" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip formatter={(value) => [`${value.toFixed(1)}/10`, 'Avg Score']} />
                  <Bar dataKey="avgScore" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
