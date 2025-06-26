import mongoose from 'mongoose';

// Health profile schema
const healthProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  respiratoryConditions: {
    asthma: {
      type: Boolean,
      default: false
    },
    copd: {
      type: Boolean,
      default: false
    },
    allergies: {
      type: Array,
      default: []
    },
    other: {
      type: Array,
      default: []
    }
  },
  emergencyContacts: [{
    name: String,
    relationship: String,
    phone: String,
    email: String,
    isEmergencyContact: {
      type: Boolean,
      default: true
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
healthProfileSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('HealthProfile', healthProfileSchema);
