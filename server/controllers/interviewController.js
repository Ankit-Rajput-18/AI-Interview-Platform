import Interview from '../models/Interview.js';
import Resume from '../models/Resume.js';
import User from '../models/User.js';
import { generateQuestions, generateFeedback, generateOverallFeedback } from '../utils/questionGenerator.js';

export const createInterview = async (req, res) => {
  try {
    const { jobRole, difficulty, questionCount } = req.body;

    if (!jobRole) {
      return res.status(400).json({ 
        success: false, 
        message: 'Job role is required' 
      });
    }

    // Question count validate karo
    const count = Math.min(Math.max(parseInt(questionCount) || 10, 3), 20);

    const resume = await Resume.findOne({ user: req.user._id });
    
    const skills = resume?.parsedData?.skills?.length > 0 
      ? resume.parsedData.skills 
      : ['Problem Solving', 'Communication', 'Teamwork'];

    console.log(`🎯 Creating ${count} questions for ${jobRole} (${difficulty})`);

    const questions = await generateQuestions(jobRole, skills, difficulty, count);

    if (!questions || questions.length === 0) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to generate questions' 
      });
    }

    const interview = await Interview.create({
      user: req.user._id,
      jobRole,
      difficulty,
      questionCount: count,
      questions,
      status: 'in-progress'
    });

    await User.findByIdAndUpdate(req.user._id, { 
      $push: { interviews: interview._id } 
    });

    console.log(`✅ Interview created with ${questions.length} questions`);

    res.status(201).json({ 
      success: true, 
      data: interview,
      message: `Interview created with ${questions.length} questions`
    });

  } catch (error) {
    console.error('❌ Create Interview Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionId, answer } = req.body;

    if (!answer || answer.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Answer cannot be empty' 
      });
    }

    const interview = await Interview.findById(interviewId);
    if (!interview) {
      return res.status(404).json({ 
        success: false, 
        message: 'Interview not found' 
      });
    }

    const question = interview.questions.find(
      q => q._id.toString() === questionId
    );

    if (!question) {
      return res.status(404).json({ 
        success: false, 
        message: 'Question not found' 
      });
    }

    console.log(`📝 Generating feedback for: ${question.question.substring(0, 50)}...`);

    const feedbackData = await generateFeedback(question.question, answer);

    // Check if already answered
    const alreadyAnswered = interview.userAnswers.find(
      a => a.questionId === questionId
    );

    if (!alreadyAnswered) {
      interview.userAnswers.push({
        questionId,
        answer,
        feedback: feedbackData.feedback,
        score: feedbackData.score
      });
      await interview.save();
    }

    res.json({ 
      success: true, 
      data: { 
        feedback: feedbackData.feedback, 
        score: feedbackData.score 
      } 
    });

  } catch (error) {
    console.error('❌ Submit Answer Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const completeInterview = async (req, res) => {
  try {
    const { interviewId } = req.params;

    const interview = await Interview.findById(interviewId);
    if (!interview) {
      return res.status(404).json({ 
        success: false, 
        message: 'Interview not found' 
      });
    }

    if (interview.userAnswers.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No answers submitted yet' 
      });
    }

    const totalScore = interview.userAnswers.reduce(
      (sum, ans) => sum + ans.score, 0
    );
    const avgScore = totalScore / interview.userAnswers.length;

    // Generate overall feedback with AI
    const overallFeedback = await generateOverallFeedback(
      interview.jobRole,
      interview.userAnswers,
      avgScore
    );

    interview.totalScore = avgScore;
    interview.status = 'completed';
    interview.completedAt = Date.now();
    interview.feedback = overallFeedback;

    await interview.save();

    console.log(`✅ Interview completed. Score: ${avgScore.toFixed(1)}/10`);

    res.json({ success: true, data: interview });

  } catch (error) {
    console.error('❌ Complete Interview Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ 
      user: req.user._id 
    }).sort({ createdAt: -1 });
    
    res.json({ success: true, data: interviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ 
        success: false, 
        message: 'Interview not found' 
      });
    }
    res.json({ success: true, data: interview });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
