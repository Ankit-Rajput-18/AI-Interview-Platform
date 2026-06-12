import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import {
  FaTrophy, FaStar, FaArrowLeft,
  FaRedo, FaCheckCircle, FaTimesCircle
} from 'react-icons/fa';

const InterviewResult = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      const res = await api.get(`/interview/${id}`);
      setInterview(res.data.data);
    } catch (error) {
      toast.error('Failed to load results');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center">
        <p className="text-2xl">Loading Results...</p>
      </div>
    );
  }

  const score = interview?.totalScore || 0;
  const scorePercent = (score / 10) * 100;

  const getScoreColor = (score) => {
    if (score >= 7) return 'text-green-500';
    if (score >= 5) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreLabel = (score) => {
    if (score >= 8) return 'Excellent!';
    if (score >= 6) return 'Good Job!';
    if (score >= 4) return 'Needs Improvement';
    return 'Keep Practicing';
  };

  const getScoreEmoji = (score) => {
    if (score >= 8) return '🏆';
    if (score >= 6) return '⭐';
    if (score >= 4) return '📚';
    return '💪';
  };

  const chartData = interview?.userAnswers?.map((ans, index) => ({
    name: `Q${index + 1}`,
    score: ans.score
  })) || [];

  const radialData = [
    { name: 'Score', value: scorePercent, fill: score >= 7 ? '#22c55e' : score >= 5 ? '#eab308' : '#ef4444' }
  ];

  return (
    <div className="page-container">
      <div className="container-custom max-w-4xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-6xl mb-4">{getScoreEmoji(score)}</p>
          <h1 className="text-4xl font-bold mb-2">Interview Complete!</h1>
          <p className="text-xl text-gray-600">{interview?.jobRole} Interview Results</p>
        </div>

        {/* Score Card */}
        <div className="card mb-8 text-center bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            {/* Radial Chart */}
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%" cy="50%"
                  innerRadius="60%" outerRadius="100%"
                  data={radialData}
                  startAngle={90} endAngle={-270}
                >
                  <RadialBar dataKey="value" background />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>

            {/* Score Display */}
            <div>
              <p className={`text-7xl font-bold ${getScoreColor(score)}`}>
                {score.toFixed(1)}
              </p>
              <p className="text-2xl text-gray-600">out of 10</p>
              <p className={`text-xl font-semibold mt-2 ${getScoreColor(score)}`}>
                {getScoreLabel(score)}
              </p>
            </div>

            {/* Stats */}
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-gray-600 text-sm">Questions Answered</p>
                <p className="text-2xl font-bold text-primary">
                  {interview?.userAnswers?.length || 0}/{interview?.questions?.length || 0}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-gray-600 text-sm">Difficulty</p>
                <p className="text-2xl font-bold text-secondary capitalize">
                  {interview?.difficulty}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Score Per Question Chart */}
        {chartData.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-2xl font-bold mb-6">Score Per Question</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Feedback Section */}
        {interview?.feedback && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Strengths */}
            <div className="card bg-green-50 border border-green-200">
              <h3 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
                <FaCheckCircle /> Strengths
              </h3>
              <ul className="space-y-2">
                {interview.feedback.strengths?.map((strength, index) => (
                  <li key={index} className="flex items-center gap-2 text-green-700">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    {strength}
                  </li>
                ))}
              </ul>
            </div>

            {/* Improvements */}
            <div className="card bg-red-50 border border-red-200">
              <h3 className="text-xl font-bold text-red-700 mb-4 flex items-center gap-2">
                <FaTimesCircle /> Areas to Improve
              </h3>
              <ul className="space-y-2">
                {interview.feedback.improvements?.map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-red-700">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Overall Comment */}
        {interview?.feedback?.overallComment && (
          <div className="card mb-8 bg-blue-50 border border-blue-200">
            <h3 className="text-xl font-bold text-blue-700 mb-3 flex items-center gap-2">
              <FaStar /> Overall Feedback
            </h3>
            <p className="text-blue-700 text-lg leading-relaxed">
              {interview.feedback.overallComment}
            </p>
          </div>
        )}

        {/* Detailed Q&A Review */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-6">Detailed Review</h2>
          <div className="space-y-6">
            {interview?.userAnswers?.map((ans, index) => {
              const question = interview.questions.find(
                q => q._id === ans.questionId
              );
              return (
                <div key={index} className="border border-gray-200 rounded-xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold text-gray-800 flex-1">
                      Q{index + 1}: {question?.question || 'Question'}
                    </h4>
                    <span className={`text-2xl font-bold ml-4 ${getScoreColor(ans.score)}`}>
                      {ans.score}/10
                    </span>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 mb-3">
                    <p className="text-sm font-medium text-gray-500 mb-1">Your Answer:</p>
                    <p className="text-gray-700">{ans.answer}</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm font-medium text-blue-600 mb-1">AI Feedback:</p>
                    <p className="text-blue-700">{ans.feedback}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/dashboard" className="btn-primary flex-1 text-center flex items-center justify-center gap-2">
            <FaArrowLeft /> Back to Dashboard
          </Link>
          <Link to="/dashboard" className="btn-secondary flex-1 text-center flex items-center justify-center gap-2">
            <FaRedo /> Try Another Interview
          </Link>
        </div>

      </div>
    </div>
  );
};

export default InterviewResult;
