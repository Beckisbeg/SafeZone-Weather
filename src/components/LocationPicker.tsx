import React, { useState, useEffect, useMemo } from 'react';
import { MdLocationOn, MdMyLocation, MdSearch, MdPlace, MdMap } from 'react-icons/md';
import { toast } from 'react-toastify';
import MapModal from './MapModal';

interface LocationData {
  name: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  formattedAddress?: string;
  city?: string;
  state?: string;
  country?: string;
}

interface LocationPickerProps {
  onLocationSelect: (location: LocationData) => void;
  initialLocation?: LocationData;
  className?: string;
  showMap?: boolean;
}

const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelect,
  initialLocation,
  className = '',
  showMap = false
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<LocationData[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Default location set to Accra, Ghana (memoized to prevent re-renders)
  const defaultLocation = useMemo((): LocationData => ({
    name: 'Accra, Ghana',
    coordinates: { latitude: 5.6037, longitude: -0.1870 },
    formattedAddress: 'Accra, Greater Accra Region, Ghana',
    city: 'Accra',
    state: 'Greater Accra Region',
    country: 'Ghana'
  }), []);
  
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(
    initialLocation || defaultLocation
  );
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  // Set the default location on component mount if no initial location
  useEffect(() => {
    if (!initialLocation && !selectedLocation) {
      setSelectedLocation(defaultLocation);
      onLocationSelect(defaultLocation);
    }
  }, [initialLocation, selectedLocation, onLocationSelect, defaultLocation]);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue.trim().length > 2) {
        handleLocationSearch(searchValue);
      } else {
        setSearchSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue]);

  const handleLocationSearch = async (query: string) => {
    try {
      // Use OpenStreetMap Nominatim for geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const suggestions: LocationData[] = data.map((item: {
          display_name: string;
          lat: string;
          lon: string;
          address?: {
            city?: string;
            town?: string;
            village?: string;
            state?: string;
            country?: string;
          };
        }) => ({
          name: item.display_name,
          coordinates: {
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon)
          },
          formattedAddress: item.display_name,
          city: item.address?.city || item.address?.town || item.address?.village || '',
          state: item.address?.state || '',
          country: item.address?.country || ''
        }));
        
        setSearchSuggestions(suggestions);
        setShowSuggestions(true);
      } else {
        setSearchSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Error searching locations:', error);
      toast.error('Failed to search locations');
      setSearchSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleCurrentLocation = () => {
    setIsLoadingLocation(true);
    
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser');
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Use OpenStreetMap Nominatim for reverse geocoding
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          );
          const data = await response.json();
          
          const location: LocationData = {
            name: data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            coordinates: { latitude, longitude },
            formattedAddress: data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            city: data.address?.city || data.address?.town || data.address?.village || '',
            state: data.address?.state || '',
            country: data.address?.country || ''
          };
          
          setSelectedLocation(location);
          onLocationSelect(location);
          toast.success('Current location selected');
        } catch (error) {
          console.error('Error getting location details:', error);
          
          // Fallback to coordinates only
          const location: LocationData = {
            name: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            coordinates: { latitude, longitude },
            formattedAddress: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            city: 'Current Location',
            state: '',
            country: ''
          };
          
          setSelectedLocation(location);
          onLocationSelect(location);
          toast.success('Current location selected');
        } finally {
          setIsLoadingLocation(false);
        }
      },
      (error) => {
        setIsLoadingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            toast.error('Location access denied. Please enable location permissions.');
            break;
          case error.POSITION_UNAVAILABLE:
            toast.error('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            toast.error('Location request timed out.');
            break;
          default:
            toast.error('An error occurred while getting location.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 600000
      }
    );
  };

  const handleSuggestionSelect = (location: LocationData) => {
    setSelectedLocation(location);
    setSearchValue('');
    setShowSuggestions(false);
    onLocationSelect(location);
    toast.success(`Location selected: ${location.name}`);
  };

  const handleMapClick = () => {
    setIsMapModalOpen(true);
  };

  const handleMapLocationSelect = (location: LocationData) => {
    setSelectedLocation(location);
    onLocationSelect(location);
    toast.success(`Location selected: ${location.name}`);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <MdLocationOn className="text-xl sm:text-2xl text-blue-400" />
        <h3 className="text-base sm:text-lg font-semibold text-white">Select Location</h3>
      </div>

      {/* Current Location Button */}
      <button
        onClick={handleCurrentLocation}
        disabled={isLoadingLocation}
        className="w-full flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg sm:rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 mb-3 sm:mb-4 interactive-element"
      >
        {isLoadingLocation ? (
          <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent" />
        ) : (
          <MdMyLocation className="text-lg sm:text-xl" />
        )}
        <span className="text-sm sm:text-base">
          {isLoadingLocation ? 'Getting Location...' : 'Use Current Location'}
        </span>
      </button>

      {/* Search Input */}
      <div className="relative mb-3 sm:mb-4">
        <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 bg-white/10 border border-white/20 rounded-lg sm:rounded-xl">
          <MdSearch className="text-lg sm:text-xl text-gray-400 flex-shrink-0" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search for a location..."
            className="flex-1 bg-transparent text-white placeholder-gray-400 focus:outline-none"
          />
        </div>

        {/* Search Suggestions */}
        {showSuggestions && searchSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-slate-800 border border-white/20 rounded-lg shadow-xl max-h-48 overflow-y-auto">
            {searchSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionSelect(suggestion)}
                className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors border-b border-white/10 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <MdPlace className="text-blue-400 flex-shrink-0" />
                  <div>
                    <div className="text-white font-medium">{suggestion.name}</div>
                    {suggestion.formattedAddress && (
                      <div className="text-sm text-gray-400">{suggestion.formattedAddress}</div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Map Selection (Optional) */}
      {showMap && (
        <button
          onClick={handleMapClick}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-200 mb-4"
        >
          <MdMap className="text-xl" />
          Select on Map
        </button>
      )}

      {/* Selected Location Display */}
      {selectedLocation && (
        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center gap-3">
            <MdLocationOn className="text-2xl text-blue-400" />
            <div>
              <div className="text-white font-medium">{selectedLocation.name}</div>
              {selectedLocation.formattedAddress && (
                <div className="text-sm text-gray-400">{selectedLocation.formattedAddress}</div>
              )}
              {selectedLocation.coordinates && (
                <div className="text-xs text-gray-500 mt-1">
                  {selectedLocation.coordinates.latitude.toFixed(4)}, {selectedLocation.coordinates.longitude.toFixed(4)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Map Modal */}
      <MapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        onLocationSelect={handleMapLocationSelect}
        initialLocation={selectedLocation || undefined}
      />
    </div>
  );
};

export default LocationPicker;
