import mongoose, { Schema } from 'mongoose';
import type { VisitorBucketType } from '../utils/visitor.js';

export interface IVisitorMetric {
  metricType: VisitorBucketType;
  bucketKey: string;
  count: number;
}

const VisitorMetricSchema = new Schema<IVisitorMetric>(
  {
    metricType: { type: String, required: true, enum: ['day', 'week', 'month'] },
    bucketKey: { type: String, required: true },
    count: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true }
);

VisitorMetricSchema.index({ metricType: 1, bucketKey: 1 }, { unique: true });

const VisitorMetric = mongoose.models.VisitorMetric
  ? mongoose.model<IVisitorMetric>('VisitorMetric')
  : mongoose.model<IVisitorMetric>('VisitorMetric', VisitorMetricSchema);

export default VisitorMetric;
