// backend/models/LostItem.js
const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    itemName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    dateFound: { type: Date, default: Date.now },
    status: { type: String, enum: ['unclaimed', 'claimed'], default: 'unclaimed' },
    contactEmail: { type: String, required: true, trim: true },
    image: { type: String }, // URL or filename
    submittedBy: { type: String, trim: true }, // optional name field
    createdBy: { type: mongoose.Schema.ObjectId, ref: 'User' }, // optional if logged in submitter
  },
  { timestamps: true }
);

module.exports = mongoose.model('LostItem', lostItemSchema);