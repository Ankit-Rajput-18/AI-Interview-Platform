import Resume from '../models/Resume.js';
import User from '../models/User.js';
import cloudinary from '../config/cloudinary.js';
import { parseResume } from '../utils/resumeParser.js';
import fs from 'fs';

export const uploadResume = async (req, res) => {
  try {
    console.log('📄 Resume upload started...');
    console.log('File:', req.file);
    console.log('User:', req.user._id);

    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please upload a PDF file' 
      });
    }

    // Check Cloudinary config
    console.log('☁️ Uploading to Cloudinary...');
    console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);

    let cloudinaryResult;
    try {
      cloudinaryResult = await cloudinary.uploader.upload(req.file.path, {
        folder: 'resumes',
        resource_type: 'raw'
      });
      console.log('✅ Cloudinary upload success:', cloudinaryResult.secure_url);
    } catch (cloudErr) {
      console.error('❌ Cloudinary Error:', cloudErr.message);
      // Delete local file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(500).json({ 
        success: false, 
        message: 'Cloudinary upload failed: ' + cloudErr.message 
      });
    }

    // Parse resume
    console.log('🔍 Parsing resume...');
    let parsedData;
    try {
      parsedData = await parseResume(req.file.path);
      console.log('✅ Resume parsed, skills found:', parsedData.skills);
    } catch (parseErr) {
      console.error('❌ Parse Error:', parseErr.message);
      parsedData = {
        skills: [],
        education: [],
        experience: [],
        summary: 'Could not parse resume'
      };
    }

    // Delete local file
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    // Check if resume already exists - update instead of create
    const existingResume = await Resume.findOne({ user: req.user._id });

    let resume;
    if (existingResume) {
      // Delete old cloudinary file
      try {
        await cloudinary.uploader.destroy(existingResume.cloudinaryId, {
          resource_type: 'raw'
        });
      } catch (err) {
        console.log('Old file delete error (ignored):', err.message);
      }

      // Update existing
      existingResume.fileName = req.file.originalname;
      existingResume.fileUrl = cloudinaryResult.secure_url;
      existingResume.cloudinaryId = cloudinaryResult.public_id;
      existingResume.parsedData = parsedData;
      existingResume.uploadedAt = Date.now();
      resume = await existingResume.save();
      console.log('✅ Resume updated in DB');
    } else {
      // Create new
      resume = await Resume.create({
        user: req.user._id,
        fileName: req.file.originalname,
        fileUrl: cloudinaryResult.secure_url,
        cloudinaryId: cloudinaryResult.public_id,
        parsedData
      });
      console.log('✅ Resume saved to DB');
    }

    // Update user
    await User.findByIdAndUpdate(req.user._id, { resume: resume._id });

    res.status(201).json({ 
      success: true, 
      data: resume,
      message: 'Resume uploaded successfully!'
    });

  } catch (error) {
    console.error('❌ Resume Upload Error:', error);
    // Delete local file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Upload failed'
    });
  }
};

export const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id });
    if (!resume) {
      return res.status(404).json({ 
        success: false, 
        message: 'Resume not found' 
      });
    }
    res.json({ success: true, data: resume });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id });
    if (!resume) {
      return res.status(404).json({ 
        success: false, 
        message: 'Resume not found' 
      });
    }

    // Delete from Cloudinary
    try {
      await cloudinary.uploader.destroy(resume.cloudinaryId, {
        resource_type: 'raw'
      });
    } catch (err) {
      console.log('Cloudinary delete error (ignored):', err.message);
    }

    await resume.deleteOne();
    await User.findByIdAndUpdate(req.user._id, { resume: null });

    res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
