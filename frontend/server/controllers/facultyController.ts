import { Response } from 'express';
import { isMongoConnected } from '../config/db.js';
import { AuthenticatedRequest } from '../middlewares/authMiddleware.js';
import Faculty, { type IFaculty } from '../models/Faculty.js';
import { normalizeFacultyPayload, serializeFacultyRecord } from '../utils/facultyPayload.js';

const DEFAULT_SPLASH_CONFIG = {
  kind: 'splash' as const,
  enabled: true,
  backgroundImage: '',
  logo: '',
  heading: 'Chandra Bhanu Gupta Law College',
  subheading: 'Shaping ethical legal minds with academic distinction and professional excellence.',
  loadingText: 'Preparing your campus experience',
  overlayColor: 'rgba(2, 6, 23, 0.78)',
  overlayOpacity: 0.78,
  maxDuration: 5000,
};

const toPlain = (value: any) => {
  if (!value) return null;
  return typeof value.toObject === 'function' ? value.toObject() : value;
};

export const getFaculties = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const faculties = await Faculty.find({ kind: 'faculty' }).sort({ displayOrder: 1, createdAt: 1, _id: 1 }).lean();
    res.status(200).json({ faculties: faculties.map(serializeFacultyRecord) });
  } catch (error: any) {
    console.error('Error fetching faculties:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to fetch faculties.' });
  }
};

export const getFacultyById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const faculty = await Faculty.findOne({ _id: req.params.id, kind: 'faculty' }).lean();
    if (!faculty) {
      res.status(404).json({ error: 'Faculty not found' });
      return;
    }

    res.status(200).json({ faculty: serializeFacultyRecord(faculty) });
  } catch (error: any) {
    console.error('Error fetching faculty by id:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to fetch faculty.' });
  }
};

export const createFaculty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const payload = normalizeFacultyPayload(req.body);
    if (!payload.name || !payload.designation) {
      res.status(400).json({ error: 'Validation Error: Name and designation are required' });
      return;
    }

    const faculty = await Faculty.create({ ...payload, kind: 'faculty' });
    res.status(201).json({ success: true, faculty: serializeFacultyRecord(faculty) });
  } catch (error: any) {
    console.error('Error creating faculty:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to create faculty.' });
  }
};

export const updateFaculty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const existing = await Faculty.findOne({ _id: req.params.id, kind: 'faculty' });
    if (!existing) {
      res.status(404).json({ error: 'Faculty not found' });
      return;
    }

    const payload = normalizeFacultyPayload(req.body, existing.toObject());
    if (!payload.name || !payload.designation) {
      res.status(400).json({ error: 'Validation Error: Name and designation are required' });
      return;
    }

    Object.assign(existing, payload, { kind: 'faculty' });
    await existing.save();
    res.status(200).json({ success: true, faculty: serializeFacultyRecord(existing) });
  } catch (error: any) {
    console.error('Error updating faculty:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to update faculty.' });
  }
};

export const deleteFaculty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const deleted = await Faculty.findOneAndDelete({ _id: req.params.id, kind: 'faculty' });
    if (!deleted) {
      res.status(404).json({ error: 'Faculty not found' });
      return;
    }

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Error deleting faculty:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to delete faculty.' });
  }
};

export const toggleFacultyVisibility = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const faculty = await Faculty.findOne({ _id: req.params.id, kind: 'faculty' });
    if (!faculty) {
      res.status(404).json({ error: 'Faculty not found' });
      return;
    }

    faculty.isVisible = typeof req.body?.isVisible === 'boolean' ? req.body.isVisible : !faculty.isVisible;
    await faculty.save();
    res.status(200).json({ success: true, faculty: serializeFacultyRecord(faculty) });
  } catch (error: any) {
    console.error('Error toggling faculty visibility:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to update faculty visibility.' });
  }
};

export const getSplashScreenConfig = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(200).json({ splash: DEFAULT_SPLASH_CONFIG });
      return;
    }

    const splash = await Faculty.findOne({ kind: 'splash' }).lean();
    const config = splash ? { ...DEFAULT_SPLASH_CONFIG, ...splash } : DEFAULT_SPLASH_CONFIG;
    res.status(200).json({ splash: config });
  } catch (error: any) {
    console.error('Error fetching splash screen config:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to fetch splash screen configuration.' });
  }
};

export const updateSplashScreenConfig = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    let splash = await Faculty.findOne({ kind: 'splash' });
    const existing: Partial<IFaculty> = splash?.toObject() ?? {};
    const payload = normalizeFacultyPayload(req.body, existing);
    const nextConfig = {
      ...DEFAULT_SPLASH_CONFIG,
      ...existing,
      ...payload,
      kind: 'splash' as const,
      enabled: typeof req.body?.enabled === 'boolean' ? req.body.enabled : existing.enabled ?? DEFAULT_SPLASH_CONFIG.enabled,
      backgroundImage: String(req.body?.backgroundImage ?? existing.backgroundImage ?? DEFAULT_SPLASH_CONFIG.backgroundImage).trim(),
      logo: String(req.body?.logo ?? existing.logo ?? DEFAULT_SPLASH_CONFIG.logo).trim(),
      heading: String(req.body?.heading ?? existing.heading ?? DEFAULT_SPLASH_CONFIG.heading).trim(),
      subheading: String(req.body?.subheading ?? existing.subheading ?? DEFAULT_SPLASH_CONFIG.subheading).trim(),
      loadingText: String(req.body?.loadingText ?? existing.loadingText ?? DEFAULT_SPLASH_CONFIG.loadingText).trim(),
      overlayColor: String(req.body?.overlayColor ?? existing.overlayColor ?? DEFAULT_SPLASH_CONFIG.overlayColor).trim(),
      overlayOpacity: Number.isFinite(Number(req.body?.overlayOpacity ?? existing.overlayOpacity))
        ? Number(req.body?.overlayOpacity ?? existing.overlayOpacity)
        : DEFAULT_SPLASH_CONFIG.overlayOpacity,
      maxDuration: Number.isFinite(Number(req.body?.maxDuration ?? existing.maxDuration))
        ? Number(req.body?.maxDuration ?? existing.maxDuration)
        : DEFAULT_SPLASH_CONFIG.maxDuration,
    };

    if (!splash) {
      splash = new Faculty(nextConfig);
    } else {
      Object.assign(splash, nextConfig);
    }

    await splash.save();
    res.status(200).json({ success: true, splash: toPlain(splash) });
  } catch (error: any) {
    console.error('Error updating splash screen config:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to update splash screen configuration.' });
  }
};
