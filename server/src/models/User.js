import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../config/env.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // never returned in queries unless asked for
    },
    role: {
      type: String,
      enum: ['owner', 'customer', 'admin'], // owner = business owner; customer accounts are optional
      default: 'owner',
    },
    avatar: { type: String, default: '' },
    // Tokens issued before this moment are rejected (set when the password changes)
    passwordChangedAt: { type: Date, default: null, select: false },
    // Goes up on every password change; tokens carry it, so older tokens stop working at once
    tokenVersion: { type: Number, default: 0, select: false },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Hash the password whenever it is created or changed
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, config.bcryptSaltRounds);
  // On a password CHANGE (not signup), log out every other device
  if (!this.isNew) {
    this.passwordChangedAt = new Date();
    this.tokenVersion = (this.tokenVersion || 0) + 1;
  }
});

userSchema.methods.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

// Remove sensitive fields when the document is sent as JSON
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.passwordChangedAt;
    delete ret.tokenVersion;
    delete ret.__v;
    return ret;
  },
});

const User = mongoose.model('User', userSchema);
export default User;
