import mongoose from 'mongoose';

// Location history schema
const locationHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    },
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formattedAddress: String
  },
  searchType: {
    type: String,
    enum: ['current', 'search'],
    default: 'search'
  },
  weatherDataRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WeatherData'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes for location-based queries
locationHistorySchema.index({ 'location.coordinates': '2dsphere' });
locationHistorySchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('LocationHistory', locationHistorySchema);
