import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    gender: { type: String, enum: ['male', 'female', 'other', ''], default: '' },
    interests: { type: [String], default: [] },
    bio: { type: String, maxlength: 200, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Contact', contactSchema);
