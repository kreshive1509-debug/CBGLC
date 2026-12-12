import mongoose, { Schema } from 'mongoose';

export interface IVisitorCounter {
  key: string;
  totalVisitors: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const VisitorCounterSchema = new Schema<IVisitorCounter>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    totalVisitors: { type: Number, required: true, default: 10000, min: 10000 },
  },
  { timestamps: true }
);

const VisitorCounter = mongoose.models.VisitorCounter
  ? mongoose.model<IVisitorCounter>('VisitorCounter')
  : mongoose.model<IVisitorCounter>('VisitorCounter', VisitorCounterSchema);

export default VisitorCounter;
