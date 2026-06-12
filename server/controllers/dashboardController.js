import Interview from '../models/Interview.js';
import Resume from '../models/Resume.js';

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalInterviews = await Interview.countDocuments({ user: userId });
    const completedInterviews = await Interview.countDocuments({ 
      user: userId, 
      status: 'completed' 
    });

    const interviews = await Interview.find({ user: userId, status: 'completed' });
    const avgScore = interviews.length > 0
      ? interviews.reduce((sum, int) => sum + int.totalScore, 0) / interviews.length
      : 0;

    const recentInterviews = await Interview.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5);

    const resume = await Resume.findOne({ user: userId });

    res.json({
      success: true,
      data: {
        totalInterviews,
        completedInterviews,
        averageScore: avgScore.toFixed(1),
        recentInterviews,
        hasResume: !!resume,
        skills: resume?.parsedData.skills || []
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
