import mongoose from 'mongoose'

const copyProtectionAttemptSchema = new mongoose.Schema({
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentName: {
    type: String,
    default: ''
  },
  rollNumber: {
    type: String,
    default: ''
  },
  pollName: {
    type: String,
    default: ''
  },
  questionNumber: {
    type: Number,
    default: 1
  },
  questionId: {
    type: String,
    default: ''
  },
  copyMethod: {
    type: String,
    required: true
  },
  actionTaken: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

const CopyProtectionAttempt = mongoose.model('CopyProtectionAttempt', copyProtectionAttemptSchema)

export default CopyProtectionAttempt
