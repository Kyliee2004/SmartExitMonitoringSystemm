const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: ['APPROVE', 'DECLINE', 'UPDATE', 'DELETE', 'OTHER']
  },
  requestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ExitRequest',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'admin_approved', 'teacher_approved', 'fully_approved', 'declined'],
    required: true
  },
  details: {
    reason: String,
    response: String,
    ipAddress: String,
    userAgent: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Indexes for faster querying
auditLogSchema.index({ adminId: 1 });
auditLogSchema.index({ requestId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ status: 1 });
auditLogSchema.index({ timestamp: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
