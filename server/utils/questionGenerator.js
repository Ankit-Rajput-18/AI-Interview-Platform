import { getGeminiModel } from '../config/gemini.js';

export const generateQuestions = async (jobRole, skills, difficulty = 'medium', questionCount = 10) => {
  try {
    const model = getGeminiModel();
    
    console.log('🤖 Generating questions for:', jobRole);
    console.log('Skills:', skills);
    console.log('Difficulty:', difficulty);
    console.log('Count:', questionCount);

    const skillsText = skills.length > 0 ? skills.join(', ') : jobRole + ' related skills';

    const prompt = `You are an expert technical interviewer. Generate exactly ${questionCount} unique interview questions for a ${jobRole} position.

Candidate Skills: ${skillsText}
Difficulty Level: ${difficulty}

Rules:
- Generate EXACTLY ${questionCount} questions
- Mix of technical, behavioral, and situational questions
- Questions must be specific to ${jobRole} role
- For ${difficulty} difficulty:
  ${difficulty === 'easy' ? '- Basic concepts, simple scenarios, fundamental knowledge' : ''}
  ${difficulty === 'medium' ? '- Intermediate concepts, real-world problems, design questions' : ''}
  ${difficulty === 'hard' ? '- Advanced concepts, system design, complex algorithms, leadership' : ''}
- Each question must be different and unique
- Make questions practical and job-relevant

Return ONLY a valid JSON array, no extra text:
[
  {
    "question": "Write the full question here",
    "category": "technical",
    "expectedAnswer": "Key points the answer should cover"
  },
  {
    "question": "Write the full question here", 
    "category": "behavioral",
    "expectedAnswer": "Key points the answer should cover"
  }
]

Categories to use: technical, behavioral, situational, problem-solving, system-design`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('📝 Gemini raw response length:', text.length);

    // Clean response - remove markdown code blocks
    let cleanText = text
      .replace(/```json/gi, '')
      .replace(/```/gi, '')
      .trim();

    // Extract JSON array
    const startIndex = cleanText.indexOf('[');
    const endIndex = cleanText.lastIndexOf(']');
    
    if (startIndex !== -1 && endIndex !== -1) {
      const jsonStr = cleanText.substring(startIndex, endIndex + 1);
      const questions = JSON.parse(jsonStr);
      console.log('✅ Questions generated:', questions.length);
      return questions;
    }
    
    throw new Error('Could not parse JSON from response');

  } catch (error) {
    console.error('❌ Question generation error:', error.message);
    
    // Better fallback questions based on role
    return generateFallbackQuestions(jobRole, difficulty, questionCount);
  }
};

const generateFallbackQuestions = (jobRole, difficulty, count) => {
  const allQuestions = [
    {
      question: `Explain the core concepts and responsibilities of a ${jobRole}. What makes someone excellent in this role?`,
      category: 'technical',
      expectedAnswer: `Understanding of ${jobRole} fundamentals, key responsibilities, and required skills`
    },
    {
      question: `Describe a challenging project you worked on as a ${jobRole}. What was the problem and how did you solve it?`,
      category: 'behavioral',
      expectedAnswer: 'Problem identification, approach taken, solution implemented, results achieved'
    },
    {
      question: `What are the best practices you follow in your work as a ${jobRole}?`,
      category: 'technical',
      expectedAnswer: 'Industry standards, coding practices, documentation, testing, code review'
    },
    {
      question: `How do you stay updated with the latest trends and technologies in ${jobRole} field?`,
      category: 'behavioral',
      expectedAnswer: 'Learning resources, communities, practice projects, certifications'
    },
    {
      question: `Describe a situation where you had a disagreement with a team member. How did you handle it?`,
      category: 'situational',
      expectedAnswer: 'Communication skills, conflict resolution, teamwork, professional approach'
    },
    {
      question: `How would you explain a complex technical concept to a non-technical stakeholder?`,
      category: 'situational',
      expectedAnswer: 'Communication clarity, use of analogies, patience, checking understanding'
    },
    {
      question: `What is your approach to debugging and troubleshooting problems in your work?`,
      category: 'problem-solving',
      expectedAnswer: 'Systematic approach, tools used, isolation of problem, testing solutions'
    },
    {
      question: `How do you manage multiple tasks and prioritize your work when under pressure?`,
      category: 'behavioral',
      expectedAnswer: 'Time management, prioritization, communication with team, tools used'
    },
    {
      question: `Where do you see yourself in 5 years and how does this ${jobRole} role fit into your career goals?`,
      category: 'behavioral',
      expectedAnswer: 'Career planning, growth mindset, alignment with role, ambition'
    },
    {
      question: `What tools, technologies, and methodologies do you prefer for ${jobRole} work and why?`,
      category: 'technical',
      expectedAnswer: 'Knowledge of relevant tools, reasoning for choices, experience with alternatives'
    }
  ];

  return allQuestions.slice(0, Math.min(count, allQuestions.length));
};

export const generateFeedback = async (question, userAnswer) => {
  try {
    if (!userAnswer || userAnswer.trim().length < 10) {
      return { 
        score: 0, 
        feedback: 'Answer is too short. Please provide a detailed response.' 
      };
    }

    const model = getGeminiModel();
    
    console.log('💬 Generating feedback for question:', question.substring(0, 50));

    const prompt = `You are an expert interview coach. Evaluate this interview answer fairly and provide constructive feedback.

Interview Question: ${question}

Candidate's Answer: ${userAnswer}

Please evaluate based on:
1. Relevance - Does the answer address the question?
2. Depth - Is the answer detailed enough?
3. Clarity - Is the answer well-structured?
4. Technical accuracy (if applicable)
5. Communication quality

Give a score from 1-10 where:
- 9-10: Exceptional, comprehensive answer
- 7-8: Good answer with minor gaps
- 5-6: Average answer, missing some key points
- 3-4: Below average, significant gaps
- 1-2: Poor answer, mostly irrelevant

Return ONLY valid JSON, no extra text:
{
  "score": 7,
  "feedback": "Your detailed evaluation here. Mention what was good, what was missing, and specific suggestions for improvement."
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('📊 Feedback raw response:', text.substring(0, 100));

    // Clean response
    let cleanText = text
      .replace(/```json/gi, '')
      .replace(/```/gi, '')
      .trim();

    const startIndex = cleanText.indexOf('{');
    const endIndex = cleanText.lastIndexOf('}');
    
    if (startIndex !== -1 && endIndex !== -1) {
      const jsonStr = cleanText.substring(startIndex, endIndex + 1);
      const feedbackData = JSON.parse(jsonStr);
      
      // Validate score
      feedbackData.score = Math.min(10, Math.max(1, Number(feedbackData.score)));
      
      console.log('✅ Feedback generated, score:', feedbackData.score);
      return feedbackData;
    }
    
    throw new Error('Could not parse feedback JSON');

  } catch (error) {
    console.error('❌ Feedback generation error:', error.message);
    
    // Smart fallback based on answer length and content
    const answerLength = userAnswer.trim().length;
    let score, feedback;
    
    if (answerLength > 300) {
      score = 7;
      feedback = `Good detailed answer! You provided a comprehensive response. To improve further:
      • Add specific examples from your experience
      • Structure your answer using the STAR method (Situation, Task, Action, Result)
      • Quantify your achievements where possible`;
    } else if (answerLength > 150) {
      score = 6;
      feedback = `Decent answer but could be more detailed. Consider:
      • Expanding on your key points with examples
      • Adding specific metrics or outcomes
      • Explaining your thought process more clearly`;
    } else if (answerLength > 50) {
      score = 4;
      feedback = `Your answer is quite brief. To score higher:
      • Provide more details and context
      • Include real examples from your experience  
      • Explain the 'how' and 'why' not just the 'what'`;
    } else {
      score = 2;
      feedback = `Answer is too short to evaluate properly. Please provide a detailed response covering:
      • Your understanding of the concept
      • Real examples or experience
      • The outcome or result of your approach`;
    }
    
    return { score, feedback };
  }
};

export const generateOverallFeedback = async (jobRole, userAnswers, totalScore) => {
  try {
    const model = getGeminiModel();

    const answersummary = userAnswers.map((ans, i) => 
      `Q${i+1}: Score ${ans.score}/10`
    ).join(', ');

    const prompt = `As an interview coach, provide overall feedback for a ${jobRole} interview.

Scores: ${answersummary}
Average Score: ${totalScore.toFixed(1)}/10

Provide:
1. 3 specific strengths shown
2. 3 specific areas for improvement  
3. Overall assessment comment (2-3 sentences)

Return ONLY valid JSON:
{
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "overallComment": "Overall assessment here"
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let cleanText = text
      .replace(/```json/gi, '')
      .replace(/```/gi, '')
      .trim();

    const startIndex = cleanText.indexOf('{');
    const endIndex = cleanText.lastIndexOf('}');
    
    if (startIndex !== -1 && endIndex !== -1) {
      const jsonStr = cleanText.substring(startIndex, endIndex + 1);
      return JSON.parse(jsonStr);
    }

    throw new Error('Parse error');

  } catch (error) {
    console.error('Overall feedback error:', error.message);
    
    const score = totalScore;
    return {
      strengths: [
        score >= 6 ? 'Good technical knowledge demonstrated' : 'Showed willingness to attempt all questions',
        score >= 5 ? 'Clear communication in answers' : 'Basic understanding of concepts shown',
        'Completed the full interview session'
      ],
      improvements: [
        'Practice answering with the STAR method',
        'Add more specific examples from real projects',
        'Work on expanding answers with deeper technical details'
      ],
      overallComment: score >= 7 
        ? `Excellent performance in the ${jobRole} interview with an average score of ${score.toFixed(1)}/10. You demonstrated strong knowledge and communication skills.`
        : score >= 5
        ? `Good effort in the ${jobRole} interview with an average score of ${score.toFixed(1)}/10. With more practice and detailed answers, you can significantly improve.`
        : `The ${jobRole} interview showed areas that need improvement. Focus on practicing common questions and building deeper knowledge of core concepts.`
    };
  }
};
