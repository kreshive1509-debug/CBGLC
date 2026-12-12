import mongoose, { Schema } from 'mongoose';

export interface IVisitorSession {
  visitorHash: string;
  source: string;
  firstSeenAt: Date;
  lastSeenAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const VisitorSessionSchema = new Schema<IVisitorSession>(
  {
    visitorHash: { type: String, required: true, unique: true, index: true },
    source: { type: String, default: 'browser-token' },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const VisitorSession = mongoose.models.VisitorSession
  ? mongoose.model<IVisitorSession>('VisitorSession')
  : mongoose.model<IVisitorSession>('VisitorSession', VisitorSessionSchema);

export default VisitorSession;
