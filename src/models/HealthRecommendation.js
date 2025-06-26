import mongoose from 'mongoose';

// Health recommendation schema
const healthRecommendationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  weatherConditions: {
    temp_c: Number,
    feelslike_c: Number,
    humidity: Number,
    pressure_mb: Number,
    wind_kph: Number,
    wind_dir: String,
    precip_mm: Number,
    uv: Number,
    condition: {
      text: String,
      code: Number
    },
    air_quality: {
      'us-epa-index': Number,
      'gb-defra-index': Number,
      pm2_5: Number,
      pm10: Number,
      o3: Number,
      no2: Number,
      so2: Number,
      co: Number,
      mainPollutant: String
    },
    pollenLevels: {
      grass: Number,
      tree: Number,
      weed: Number,
      mold: Number
    }
  },
  healthRiskLevel: {
    overall: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Very High', 'Extreme'],
      default: 'Low'
    },
    asthma: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Very High', 'Extreme'],
      default: 'Low'
    },
    copd: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Very High', 'Extreme'],
      default: 'Low'
    },
    allergies: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Very High', 'Extreme'],
      default: 'Low'
    }
  },
  recommendations: [{
    type: {
      type: String,
      enum: ['General', 'Medication', 'Activity', 'Precaution', 'Emergency'],
      default: 'General'
    },
    title: String,
    description: String,
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium'
    }
  }],
  dailyActions: [{
    actionType: {
      type: String,
      enum: ['action', 'reminder', 'appointment', 'medication'],
      default: 'action'
    },
    title: String,
    description: String,
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date
  }],
  notes: String,
  acknowledged: {
    type: Boolean,
    default: false
  },
  acknowledgedAt: Date,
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
healthRecommendationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('HealthRecommendation', healthRecommendationSchema);
