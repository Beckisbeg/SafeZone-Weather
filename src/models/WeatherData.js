import mongoose from 'mongoose';

// Weather data schema based on WeatherAPI.com format
const weatherDataSchema = new mongoose.Schema({
  location: {
    name: String,
    region: String,
    country: String,
    lat: Number,
    lon: Number,
    tz_id: String,
    localtime_epoch: Number,
    localtime: String
  },
  current: {
    last_updated_epoch: Number,
    last_updated: String,
    temp_c: Number,
    temp_f: Number,
    is_day: Number,
    condition: {
      text: String,
      icon: String,
      code: Number
    },
    wind_mph: Number,
    wind_kph: Number,
    wind_degree: Number,
    wind_dir: String,
    pressure_mb: Number,
    pressure_in: Number,
    precip_mm: Number,
    precip_in: Number,
    humidity: Number,
    cloud: Number,
    feelslike_c: Number,
    feelslike_f: Number,
    windchill_c: Number,
    windchill_f: Number,
    heatindex_c: Number,
    heatindex_f: Number,
    dewpoint_c: Number,
    dewpoint_f: Number,
    vis_km: Number,
    vis_miles: Number,
    uv: Number,
    gust_mph: Number,
    gust_kph: Number
  },
  air_quality: {
    co: Number,
    no2: Number,
    o3: Number,
    so2: Number,
    pm2_5: Number,
    pm10: Number,
    'us-epa-index': Number,
    'gb-defra-index': Number,
    mainPollutant: String,
    healthImplications: String,
    healthRecommendations: String,
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes for location-based queries
weatherDataSchema.index({ 'location.coordinates': '2dsphere' });
weatherDataSchema.index({ 'location.postalCode': 1 });
weatherDataSchema.index({ 'location.city': 1, 'location.state': 1, 'location.country': 1 });

// Update the updatedAt field on save
weatherDataSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('WeatherData', weatherDataSchema);
