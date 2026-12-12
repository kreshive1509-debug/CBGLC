import { Response } from 'express';
import { storage } from '../utils/storage.js';
import { AuthenticatedRequest } from '../middlewares/authMiddleware.js';
import { triggerVercelDeployment } from '../utils/vercelDeployment.js';

export const getFounder = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!storage.isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const founder = await storage.getFounder();
    res.status(200).json(founder);
  } catch (error: any) {
    console.error('Error fetching founder details:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to fetch founder details.' });
  }
};

export const updateFounder = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!storage.isMongoConnected()) {
      res.status(503).json({ error: 'Service Unavailable', message: 'MongoDB is not connected.' });
      return;
    }

    const { name, designation, message, googleDrivePhotoUrl } = req.body;

    if (!name || !designation || !message) {
      res.status(400).json({ error: 'Validation Error: Name, designation and message are required' });
      return;
    }

    const updateData: Record<string, unknown> = {
      name,
      designation,
      message
    };
    if (typeof googleDrivePhotoUrl === 'string') {
      updateData.googleDrivePhotoUrl = googleDrivePhotoUrl;
    }

    const updatedFounder = await storage.updateFounder(updateData);

    const deploymentTriggered = storage.isMongoConnected()
      ? await triggerVercelDeployment('Founder Message')
      : false;

    res.status(200).json({
      success: true,
      deploymentTriggered,
      message: deploymentTriggered
        ? 'Founder details updated successfully. Website deployment has started. Changes will be live shortly.'
        : 'Founder details updated successfully, but automatic deployment could not be started.',
      founder: updatedFounder
    });
  } catch (error: any) {
    console.error('Error updating founder details:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Unable to update founder details.' });
  }
};
