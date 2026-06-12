import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Timer from '../components/Interview/Timer';
import VoiceInput from '../components/Interview/VoiceInput';
import Loader from '../components/Common/Loader';
import { FaRobot, FaUser, FaPaperPlane, FaCheckCircle, FaLightbulb, FaForward } from 'react-icons/fa';

const InterviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [answeredQuestions, setAnsweredQuestions] = useState([]);
  const [completing, setCompleting] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [timePerQuestion, setTimePerQuestion] = useState(120);

  useEffect(() => {
    fetchInterview();
  }, [id]);

  const fetchInterview = async () => {
    try {
      const res = await api.get(`/interview/${id}`);
      setInterview(res.data.data);
      const difficulty = res.data.data.difficulty;
      setTimePerQuestion(
        difficulty === 'easy' ? 90 :
        difficulty === 'medium' ? 120 : 180
      );
    } catch (error) {
      toast.error('Failed to load interview');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return toast.error('Please write an answer!');
    if (answer.trim().length < 20) return toast.error('Answer too short! Please elaborate.');

    setSubmitting(true);
    try {
      const currentQuestion = interview.questions[currentIndex];
      const res = await api.post('/interview/submit-answer', {
        interviewId: id,
        questionId: currentQuestion._id,
        answer
      });

      setFeedback(res.data.data);
      setAnsweredQuestions(prev => [...prev, {
        question: currentQuestion.question,
        answer,
        feedback: res.data.data.feedback,
        score: res.data.data.score
      }]);
      toast.success('Answer submitted! 🎉');
    } catch (error) {
      toast.error('Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setAnswer('');
    setShowHint(false);
    setCurrentIndex(prev => prev + 1);
    setTimerKey(prev => prev + 1);
  };

  const handleSkipQuestion = () => {
    if (window.confirm('Skip this question? No score will be given.')) {
      setAnsweredQuestions(prev => [...prev, {
        question: interview.questions[currentIndex].question,
        answer: 'Skipped',
        feedback: 'Question was skipped',
        score: 0
      }]);
      handleNextQuestion();
      toast('Question skipped', { icon: '⏭️' });
    }
  };

  const handleTimeUp = () => {
    toast.error("⏰ Time's up! Auto-submitting...");
    if (answer.trim().length > 0) {
      handleSubmitAnswer();
    } else {
      handleSkipQuestion();
    }
  };

  const handleCompleteInterview = async () => {
    setCompleting(true);
    try {
      await api.put(`/interview/complete/${id}`);
      toast.success('Interview completed! 🏆');
      navigate(`/interview/result/${id}`);
    } catch (error) {
      toast.error('Failed to complete interview');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) return <Loader text="Loading Interview Questions..." />;

  const currentQuestion = interview?.questions[currentIndex];
  const isLastQuestion = currentIndex === interview?.questions.length - 1;
  const totalQuestions = interview?.questions.length;
  const progress = ((currentIndex) / totalQuestions) * 100;
  const answeredCount = answeredQuestions.length;
  const avgScore = answeredCount > 0
    ? (answeredQuestions.reduce((s, q) => s + q.score, 0) / answeredCount).toFixed(1)
    : 0;

  return (
    <div className="page-container">
      <div className="container-custom max-w-4xl mx-auto">

        {/* Header */}
        <div className="card mb-6">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold">{interview.jobRole}</h1>
              <p className="text-gray-500 capitalize">
                {interview.difficulty} Level • {totalQuestions} Questions
              </p>
            </div>
            <div className="flex items-center gap-4">
              {answeredCount > 0 && (
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{avgScore}</p>
                  <p className="text-xs text-gray-500">Avg Score</p>
                </div>
              )}
              {!feedback && (
                <Timer
                  key={timerKey}
                  initialSeconds={timePerQuestion}
                  onTimeUp={handleTimeUp}
                />
              )}
            </div>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600 whitespace-nowrap">
              {currentIndex + 1} / {totalQuestions}
            </span>
            <div className="flex-1 bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-primary">{Math.round(progress)}%</span>
          </div>

          {/* Question Pills */}
          <div className="flex gap-1 mt-3 flex-wrap">
            {interview.questions.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 flex-1 min-w-4 rounded-full transition-all ${
                  idx < currentIndex
                    ? answeredQuestions[idx]?.score >= 7
                      ? 'bg-green-400'
                      : answeredQuestions[idx]?.score >= 4
                      ? 'bg-yellow-400'
                      : 'bg-red-400'
                    : idx === currentIndex
                    ? 'bg-primary'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Question */}
        <div className="card mb-6 border-l-4 border-primary">
          <div className="flex items-start gap-4">
            <div className="bg-gradient-to-br from-primary to-secondary text-white p-3 rounded-xl shrink-0">
              <FaRobot className="text-xl" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  currentQuestion?.category === 'technical' ? 'bg-blue-100 text-blue-700' :
                  currentQuestion?.category === 'behavioral' ? 'bg-green-100 text-green-700' :
                  currentQuestion?.category === 'situational' ? 'bg-purple-100 text-purple-700' :
                  'bg-orange-100 text-orange-700'
                }`}>
                  {currentQuestion?.category}
                </span>
                <span className="text-xs text-gray-400">Question {currentIndex + 1}</span>
              </div>
              <p className="text-xl font-semibold text-gray-800 leading-relaxed">
                {currentQuestion?.question}
              </p>
            </div>
          </div>

          {/* Hint */}
          {showHint && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
              <p className="text-sm font-medium text-yellow-800 mb-1">💡 Hint:</p>
              <p className="text-yellow-700 text-sm">{currentQuestion?.expectedAnswer}</p>
            </div>
          )}

          {!feedback && (
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-sm flex items-center gap-1 text-yellow-600 hover:text-yellow-700 font-medium"
              >
                <FaLightbulb /> {showHint ? 'Hide' : 'Show'} Hint
              </button>
              <button
                onClick={handleSkipQuestion}
                className="text-sm flex items-center gap-1 text-gray-500 hover:text-gray-700 font-medium ml-auto"
              >
                <FaForward /> Skip Question
              </button>
            </div>
          )}
        </div>

        {/* Answer Section */}
        {!feedback ? (
          <div className="card mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-secondary text-white p-2 rounded-lg">
                <FaUser />
              </div>
              <h3 className="font-bold">Your Answer</h3>
              <div className="ml-auto">
                <VoiceInput onTranscript={setAnswer} />
              </div>
            </div>

            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={6}
              className="input-field resize-none text-gray-700"
              placeholder="Type your answer here or use voice input...
              
Tips:
• Be specific and use real examples
• Use STAR method (Situation, Task, Action, Result)
• Keep answer structured and clear"
            />

            <div className="flex justify-between items-center mt-4">
              <div className="flex items-center gap-4">
                <span className={`text-sm ${answer.length > 100 ? 'text-green-500' : 'text-gray-400'}`}>
                  {answer.length} characters
                </span>
                {answer.length > 0 && answer.length < 50 && (
                  <span className="text-xs text-red-400">Write more for better score</span>
                )}
                {answer.length >= 50 && answer.length < 150 && (
                  <span className="text-xs text-yellow-500">Good start, add more details</span>
                )}
                {answer.length >= 150 && (
                  <span className="text-xs text-green-500">Great length! 👍</span>
                )}
              </div>
              <button
                onClick={handleSubmitAnswer}
                disabled={submitting || !answer.trim() || answer.trim().length < 20}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaPaperPlane />
                {submitting ? 'AI Analyzing...' : 'Submit Answer'}
              </button>
            </div>
          </div>
        ) : (
          /* Feedback */
          <div className="space-y-4 mb-6">
            <div className="card bg-gray-50 border border-gray-200">
              <p className="text-sm font-medium text-gray-500 mb-2">Your Answer:</p>
              <p className="text-gray-700">{answer}</p>
            </div>

            <div className={`card border-2 ${
              feedback.score >= 7 ? 'bg-green-50 border-green-200' :
              feedback.score >= 5 ? 'bg-yellow-50 border-yellow-200' :
              'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center gap-4 mb-4">
                <FaRobot className={`text-2xl ${
                  feedback.score >= 7 ? 'text-green-500' :
                  feedback.score >= 5 ? 'text-yellow-500' : 'text-red-500'
                }`} />
                <h3 className="text-xl font-bold">AI Feedback</h3>
                <div className="ml-auto text-center">
                  <span className={`text-4xl font-bold ${
                    feedback.score >= 7 ? 'text-green-500' :
                    feedback.score >= 5 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {feedback.score}
                  </span>
                  <span className="text-gray-400">/10</span>
                </div>
              </div>

              {/* Score Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <div
                  className={`h-3 rounded-full transition-all duration-700 ${
                    feedback.score >= 7 ? 'bg-green-500' :
                    feedback.score >= 5 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${feedback.score * 10}%` }}
                />
              </div>

              <p className="text-gray-700 leading-relaxed">{feedback.feedback}</p>
            </div>

            <div className="flex gap-4">
              {!isLastQuestion ? (
                <button
                  onClick={handleNextQuestion}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  Next Question →
                </button>
              ) : (
                <button
                  onClick={handleCompleteInterview}
                  disabled={completing}
                  className="btn-secondary flex-1 flex items-center justify-center gap-2"
                >
                  <FaCheckCircle />
                  {completing ? 'Finalizing Results...' : '🏆 Complete Interview'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Progress Summary */}
        {answeredQuestions.length > 0 && (
          <div className="card">
            <h3 className="font-bold mb-4">Progress ({answeredCount} answered)</h3>
            <div className="space-y-2">
              {answeredQuestions.map((qa, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    qa.score >= 7 ? 'bg-green-500' :
                    qa.score >= 5 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}>
                    {qa.score}
                  </div>
                  <p className="text-sm text-gray-600 flex-1 truncate">
                    Q{index + 1}: {qa.question.substring(0, 70)}...
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewPage;
