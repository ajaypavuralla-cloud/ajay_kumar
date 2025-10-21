import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true }, // hashed (bcrypt)
    // WARNING: Do not enable in production. For demo only when explicitly configured.
    passwordPlain: { type: String, default: undefined },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
