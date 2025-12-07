// backend/models/Feedback.js
const mongoose = require('mongoose');


const feedbackSchema = new mongoose.Schema(
  {
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    teacher: { type: String },
    attachments: [{ 
      type: String, 
      trim: true 
    }], // Changed to array of strings for multiple images
    createdBy: { type: mongoose.Schema.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

feedbackSchema.pre('save', function (next) {
  if (this.priority) this.priority = String(this.priority).toLowerCase();
  next();
});

module.exports = mongoose.model('Feedback', feedbackSchema);