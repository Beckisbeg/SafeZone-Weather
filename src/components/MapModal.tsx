import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MdClose, MdLocationOn, MdCheck, MdSearch } from 'react-icons/md';

// Fix for default markers in react-leaflet
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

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

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: LocationData) => void;
  initialLocation?: LocationData;
}

interface SearchResult {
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
}

interface MarkerPosition {
  lat: number;
  lng: number;
}

const MapClickHandler: React.FC<{
  onLocationClick: (position: MarkerPosition) => void;
}> = ({ onLocationClick }) => {
  useMapEvents({
    click(e) {
      onLocationClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
};

const MapCenterHandler: React.FC<{
  center: MarkerPosition;
}> = ({ center }) => {
  const map = useMapEvents({});
  
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom());
  }, [center, map]);
  
  return null;
};

const MapModal: React.FC<MapModalProps> = ({
  isOpen,
  onClose,
  onLocationSelect,
  initialLocation
}) => {
  // Default to Accra, Ghana coordinates
  const defaultLocation = { lat: 5.6037, lng: -0.1870 }; // Accra coordinates
  
  const [selectedPosition, setSelectedPosition] = useState<MarkerPosition | null>(
    initialLocation?.coordinates 
      ? { lat: initialLocation.coordinates.latitude, lng: initialLocation.coordinates.longitude }
      : defaultLocation
  );
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [locationName, setLocationName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mapCenter, setMapCenter] = useState<MarkerPosition>(
    initialLocation?.coordinates 
      ? { lat: initialLocation.coordinates.latitude, lng: initialLocation.coordinates.longitude }
      : defaultLocation
  );

  // Load initial location name
  useEffect(() => {
    if (selectedPosition && !locationName) {
      reverseGeocode(selectedPosition.lat, selectedPosition.lng);
    }
  }, [selectedPosition, locationName]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length > 2) {
        handleSearch(searchQuery);
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        setSearchResults(data);
        setShowSearchResults(true);
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
      }
    } catch (error) {
      console.error('Error searching locations:', error);
      setSearchResults([]);
      setShowSearchResults(false);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchResultSelect = (result: SearchResult) => {
    const position = { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
    setSelectedPosition(position);
    setMapCenter(position);
    setLocationName(result.display_name);
    setSearchQuery('');
    setShowSearchResults(false);
  };

  const handleMapClick = (position: MarkerPosition) => {
    setSelectedPosition(position);
    reverseGeocode(position.lat, position.lng);
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    setIsLoadingAddress(true);
    try {
      // Using OpenStreetMap Nominatim for reverse geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.display_name) {
        setLocationName(data.display_name);
      } else {
        setLocationName(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      setLocationName(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleConfirmLocation = () => {
    if (selectedPosition) {
      const location: LocationData = {
        name: locationName || `${selectedPosition.lat.toFixed(4)}, ${selectedPosition.lng.toFixed(4)}`,
        coordinates: {
          latitude: selectedPosition.lat,
          longitude: selectedPosition.lng
        },
        formattedAddress: locationName,
        city: '', // Could be parsed from geocoding result
        state: '',
        country: ''
      };
      
      onLocationSelect(location);
      onClose();
    }
  };

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const pos = { lat: latitude, lng: longitude };
          setSelectedPosition(pos);
          reverseGeocode(latitude, longitude);
        },
        (error) => {
          console.error('Error getting current location:', error);
        }
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-2 sm:p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-6xl h-[95vh] sm:h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-white/10">
          <div className="flex items-center gap-2 sm:gap-3">
            <MdLocationOn className="text-xl sm:text-2xl text-blue-400" />
            <h2 className="text-lg sm:text-xl font-semibold text-white">Select Location on Map</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <MdClose className="text-xl text-gray-400" />
          </button>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          {/* Search Bar */}
          <div className="absolute top-2 sm:top-4 left-2 sm:left-4 right-12 sm:right-16 z-10">
            <div className="relative">
              <div className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 bg-slate-800/90 backdrop-blur-sm border border-white/20 rounded-lg">
                <MdSearch className="text-lg sm:text-xl text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for a location..."
                  className="flex-1 bg-transparent text-white placeholder-gray-400 focus:outline-none text-sm sm:text-base"
                />
                {isSearching && (
                  <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent flex-shrink-0" />
                )}
              </div>

              {/* Search Results */}
              {showSearchResults && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800/95 backdrop-blur-sm border border-white/20 rounded-lg shadow-xl max-h-40 sm:max-h-48 overflow-y-auto">
                  {searchResults.map((result, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearchResultSelect(result)}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 text-left hover:bg-white/10 transition-colors border-b border-white/10 last:border-b-0"
                    >
                      <div className="text-white font-medium text-xs sm:text-sm truncate">
                        {result.display_name}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <MapContainer
            center={mapCenter}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            className="rounded-b-lg"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <MapClickHandler onLocationClick={handleMapClick} />
            <MapCenterHandler center={mapCenter} />
            {selectedPosition && (
              <Marker position={[selectedPosition.lat, selectedPosition.lng]} />
            )}
          </MapContainer>

          {/* Current Location Button */}
          <button
            onClick={handleCurrentLocation}
            className="absolute top-2 sm:top-4 right-2 sm:right-4 z-10 p-2 sm:p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors shadow-lg"
            title="Use Current Location"
          >
            <MdLocationOn className="text-lg sm:text-xl" />
          </button>
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-white/10">
          {selectedPosition && (
            <div className="mb-3 sm:mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-white">
                <MdLocationOn className="text-blue-400 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm sm:text-base truncate">
                    {isLoadingAddress ? 'Loading address...' : locationName || 'Selected Location'}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-400">
                    {selectedPosition.lat.toFixed(4)}, {selectedPosition.lng.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 sm:py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm sm:text-base"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmLocation}
              disabled={!selectedPosition}
              className="flex-1 px-4 py-2 sm:py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <MdCheck className="text-base sm:text-lg" />
              Confirm Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapModal;
