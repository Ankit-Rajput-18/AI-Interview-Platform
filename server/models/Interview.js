import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobRole: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  questionCount: {
    type: Number,
    default: 10
  },
  questions: [{
    question: String,
    category: String,
    expectedAnswer: String
  }],
  userAnswers: [{
    questionId: String,
    answer: String,
    feedback: String,
    score: Number
  }],
  totalScore: {
    type: Number,
    default: 0
  },
  feedback: {
    strengths: [String],
    improvements: [String],
    overallComment: String
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date
});

export default mongoose.model('Interview', interviewSchema);
