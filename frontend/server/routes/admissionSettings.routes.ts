import { Router } from 'express';
import { getAdmissionSettings, updateAdmissionSettings } from '../controllers/admissionSettings.controller.js';
import { verifyFirebaseToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', getAdmissionSettings);
router.put('/', verifyFirebaseToken, updateAdmissionSettings);

export default router;
