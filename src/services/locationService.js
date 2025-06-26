import axios from 'axios';
import config from '../config/config.js';

/**
 * Service for handling location-related operations
 */
class LocationService {
  /**
   * Geocode a location name to coordinates
   * @param {String} locationName - Name of the location to geocode
   * @returns {Promise<Object>} Location data with coordinates
   */
  async geocodeLocation(locationName) {
    try {
      // In a real application, you would use a geocoding API like Google Maps, Mapbox, etc.
      // Example: const response = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(locationName)}&key=${config.GOOGLE_MAPS_API_KEY}`);
      
      // For demonstration, return mock coordinates
      // This would be replaced with actual API call results
      return this.getMockGeocodingResult(locationName);
    } catch (error) {
      console.error('Error geocoding location:', error);
      throw error;
    }
  }
  
  /**
   * Reverse geocode coordinates to location name
   * @param {Number} lat - Latitude
   * @param {Number} lon - Longitude
   * @returns {Promise<Object>} Location data with address
   */
  async reverseGeocodeLocation(lat, lon) {
    try {
      // In a real application, you would use a geocoding API like Google Maps, Mapbox, etc.
      // Example: const response = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${config.GOOGLE_MAPS_API_KEY}`);
      
      // For demonstration, return mock location data
      return this.getMockReverseGeocodingResult(lat, lon);
    } catch (error) {
      console.error('Error reverse geocoding location:', error);
      throw error;
    }
  }
  
  /**
   * Get mock geocoding result for testing
   * @param {String} locationName - Name of the location
   * @returns {Object} Mock geocoding result
   */
  getMockGeocodingResult(locationName) {
    // Sample cities with coordinates
    const citiesMap = {
      'new york': { lat: 40.7128, lon: -74.0060, city: 'New York', state: 'NY', country: 'USA', postalCode: '10001' },
      'los angeles': { lat: 34.0522, lon: -118.2437, city: 'Los Angeles', state: 'CA', country: 'USA', postalCode: '90001' },
      'chicago': { lat: 41.8781, lon: -87.6298, city: 'Chicago', state: 'IL', country: 'USA', postalCode: '60601' },
      'london': { lat: 51.5074, lon: -0.1278, city: 'London', state: '', country: 'UK', postalCode: 'SW1A 1AA' },
      'paris': { lat: 48.8566, lon: 2.3522, city: 'Paris', state: '', country: 'France', postalCode: '75001' },
      'tokyo': { lat: 35.6762, lon: 139.6503, city: 'Tokyo', state: '', country: 'Japan', postalCode: '100-0001' },
      'sydney': { lat: -33.8688, lon: 151.2093, city: 'Sydney', state: 'NSW', country: 'Australia', postalCode: '2000' },
      'berlin': { lat: 52.5200, lon: 13.4050, city: 'Berlin', state: '', country: 'Germany', postalCode: '10115' },
      'rome': { lat: 41.9028, lon: 12.4964, city: 'Rome', state: '', country: 'Italy', postalCode: '00100' },
      'madrid': { lat: 40.4168, lon: -3.7038, city: 'Madrid', state: '', country: 'Spain', postalCode: '28001' }
    };

    // Normalize the location name for lookup
    const normalizedName = locationName.toLowerCase().trim();
    
    // Return the mapped city if it exists
    if (citiesMap[normalizedName]) {
      return citiesMap[normalizedName];
    }
    
    // Handle postal codes (simple mock implementation)
    if (/^\d{5}$/.test(normalizedName)) {
      return {
        lat: 40.7128, 
        lon: -74.0060,
        city: 'New York',
        state: 'NY',
        country: 'USA',
        postalCode: normalizedName
      };
    }
    
    // For any unknown location, return a default
    return {
      lat: 40.7128, 
      lon: -74.0060,
      city: locationName,
      state: 'Unknown',
      country: 'Unknown',
      postalCode: 'Unknown'
    };
  }
  
  /**
   * Get mock reverse geocoding result for testing
   * @param {Number} lat - Latitude
   * @param {Number} lon - Longitude
   * @returns {Object} Mock reverse geocoding result
   */
  getMockReverseGeocodingResult(lat, lon) {
    // Simplified implementation - in real application this would lookup based on proximity
    return {
      lat: lat,
      lon: lon,
      city: 'New York',
      state: 'NY',
      country: 'USA',
      postalCode: '10001',
      formattedAddress: '123 Example St, New York, NY 10001, USA'
    };
  }
}

export default new LocationService();
