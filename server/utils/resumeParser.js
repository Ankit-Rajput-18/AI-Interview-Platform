import pdf from 'pdf-parse';
import fs from 'fs';

export const parseResume = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    const text = data.text;

    const skillKeywords = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'MongoDB', 'SQL', 'AWS', 'Docker', 'Git', 'TypeScript', 'Express', 'HTML', 'CSS', 'Tailwind', 'Angular', 'Vue', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Kotlin', 'Swift'];
    const skills = skillKeywords.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );

    const educationPattern = /(Bachelor|Master|B\.Tech|M\.Tech|PhD|B\.E|M\.E|BCA|MCA).*?(\d{4})/gi;
    const educationMatches = text.match(educationPattern) || [];
    const education = educationMatches.map(edu => ({ degree: edu }));

    const experiencePattern = /(Software|Developer|Engineer|Intern).*?at.*?(\d{4})/gi;
    const experienceMatches = text.match(experiencePattern) || [];
    const experience = experienceMatches.map(exp => ({ position: exp }));

    return {
      skills,
      education,
      experience,
      summary: text.substring(0, 300) + '...'
    };
  } catch (error) {
    console.error('Resume parsing error:', error);
    throw new Error('Failed to parse resume');
  }
};
