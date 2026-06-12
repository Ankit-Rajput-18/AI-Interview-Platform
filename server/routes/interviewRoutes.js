import express from 'express';
import {
  createInterview,
  submitAnswer,
  completeInterview,
  getInterviews,
  getInterviewById
} from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/create', protect, createInterview);
router.post('/submit-answer', protect, submitAnswer);
router.put('/complete/:interviewId', protect, completeInterview);
router.get('/', protect, getInterviews);
router.get('/:id', protect, getInterviewById);

export default router;
