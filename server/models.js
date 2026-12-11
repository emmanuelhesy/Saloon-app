import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const Service = model('Service', new Schema({
  slug: { type: String, unique: true }, name: String, description: String,
  price: Number, duration: String,
}));

const apptSchema = new Schema({
  code: { type: String, unique: true },
  serviceSlug: String, serviceName: String, stylist: String, preferredStylist: String,
  date: String, hour: Number,               // date "YYYY-MM-DD", hour 0-23
  name: String, phone: String, email: String, notes: String,
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
}, { timestamps: true });
// one confirmed booking per stylist per slot
apptSchema.index({ date: 1, hour: 1, stylist: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } });
export const Appointment = model('Appointment', apptSchema);