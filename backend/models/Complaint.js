// Complaint Model

const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'A complaint must have a title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'A complaint must have a description']
  },
  category: {
    type: String,
    required: [true, 'Please specify a category'],
    enum: ['electricity', 'infrastructure', 'transportation', 'laboratories', 'food_services']
  },
  department: {
    type: String,
    enum: ['electricity', 'infrastructure', 'transportation', 'laboratories', 'food_services'],
    required: [true, 'Please specify a department']
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'resolved', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'A complaint must belong to a user']
  },
  assignedTo: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now()
  },
  updatedAt: Date,
  resolution: String,
  attachments: [String]
});

const Complaint = mongoose.model('Complaint', complaintSchema);
module.exports = Complaint;