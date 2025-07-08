import { useState } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useGetHealthProfile } from "../../hooks/useHealthProfile";
import { useGenerateRecommendation } from "../../hooks/useRecommendations";
import Button from "../../components/button";
import LocationPicker from "../../components/LocationPicker";
import { 
  MdHealthAndSafety,
  MdLocationOn,
  MdTrendingUp,
  MdCheckCircle,
  MdInfoOutline
} from "react-icons/md";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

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

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email: string;
  isEmergencyContact: boolean;
}

export default function GenerateRecommendation() {
  const navigate = useNavigate();
  const { useGetAuthenticatedUser } = useAuthContext();
  const { isAuthenticated } = useGetAuthenticatedUser();
  const { data: healthProfile, isPending: isHealthLoading } = useGetHealthProfile(isAuthenticated);
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const generateRecommendationMutation = useGenerateRecommendation();

  const handleGenerateRecommendation = async () => {
    if (!selectedLocation) {
      toast.error("Please select a location first");
      return;
    }

    // Prevent double execution
    if (isGenerating || generateRecommendationMutation.isPending) {
      return;
    }

    setIsGenerating(true);
    try {
      await generateRecommendationMutation.mutateAsync(selectedLocation);
      toast.success("Health recommendation generated successfully!");
      navigate("/weather-health/recommendations");
    } catch (error) {
      console.error("Error generating recommendation:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLocationSelect = (location: LocationData) => {
    setSelectedLocation(location);
  };

  if (isHealthLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="glass-card p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-300">Loading health profile...</p>
        </div>
      </div>
    );
  }

  if (!healthProfile) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="glass-card p-8 text-center">
          <MdHealthAndSafety className="text-6xl text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">No Health Profile Found</h2>
          <p className="text-gray-400 mb-4">Please complete your health profile to generate personalized recommendations</p>
          <Button
            label="Complete Health Profile"
            _className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700"
            onClick={() => navigate("/weather-health/health-profile")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30">
              <MdHealthAndSafety className="text-4xl text-blue-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">
                Generate Health Recommendation
              </h1>
              <p className="text-gray-400">
                Get personalized health advice based on weather conditions for any location
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Location Selection */}
          <div className="glass-card p-6">
            <LocationPicker
              onLocationSelect={handleLocationSelect}
              initialLocation={selectedLocation || undefined}
              showMap={true}
            />
          </div>

          {/* Health Profile Summary & Generate Button */}
          <div className="space-y-6">
            {/* Health Profile Summary */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <MdInfoOutline className="text-2xl text-blue-400" />
                <h3 className="text-xl font-semibold text-white">Health Profile Summary</h3>
              </div>
              
              <div className="space-y-4">
                {/* Respiratory Conditions */}
                <div>
                  <h4 className="text-white font-medium mb-3">Respiratory Conditions</h4>
                  <div className="space-y-3">
                    {healthProfile?.data?.respiratoryConditions?.asthma && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <MdCheckCircle className="text-blue-400" />
                        <span className="text-gray-300">Asthma</span>
                      </div>
                    )}
                    {healthProfile?.data?.respiratoryConditions?.copd && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                        <MdCheckCircle className="text-orange-400" />
                        <span className="text-gray-300">COPD</span>
                      </div>
                    )}
                    {healthProfile?.data?.respiratoryConditions?.allergies && healthProfile?.data?.respiratoryConditions?.allergies.length > 0 && (
                      <div className="p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                        <div className="flex items-center gap-2 mb-2">
                          <MdCheckCircle className="text-yellow-400" />
                          <span className="text-gray-300 font-medium">Allergies:</span>
                        </div>
                        <div className="ml-6 flex flex-wrap gap-2">
                          {healthProfile?.data?.respiratoryConditions?.allergies?.map((allergy: string, index: number) => (
                            <span key={index} className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-300 rounded-full">
                              {allergy}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {healthProfile?.data?.respiratoryConditions?.other && healthProfile?.data?.respiratoryConditions?.other.length > 0 && (
                      <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                        <div className="flex items-center gap-2 mb-2">
                          <MdCheckCircle className="text-purple-400" />
                          <span className="text-gray-300 font-medium">Other Conditions:</span>
                        </div>
                        <div className="ml-6 flex flex-wrap gap-2">
                          {healthProfile?.data?.respiratoryConditions?.other?.map((condition: string, index: number) => (
                            <span key={index} className="px-2 py-1 text-xs bg-purple-500/20 text-purple-300 rounded-full">
                              {condition}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {(!healthProfile?.data?.respiratoryConditions?.asthma && 
                      !healthProfile?.data?.respiratoryConditions?.copd && 
                      (!healthProfile?.data?.respiratoryConditions?.allergies || healthProfile?.data?.respiratoryConditions?.allergies.length === 0) &&
                      (!healthProfile?.data?.respiratoryConditions?.other || healthProfile?.data?.respiratoryConditions?.other.length === 0)) && (
                      <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                        <span className="text-green-400">No respiratory conditions reported</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Emergency Contacts */}
                {healthProfile?.data?.emergencyContacts && healthProfile?.data?.emergencyContacts.length > 0 && (
                  <div className="border-t border-white/10 pt-4">
                    <h4 className="text-white font-medium mb-3">Emergency Contacts</h4>
                    <div className="space-y-2">
                      {healthProfile?.data?.emergencyContacts?.slice(0, 2).map((contact: EmergencyContact, index: number) => (
                        <div key={index} className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                          <div className="flex items-center gap-2">
                            <MdCheckCircle className="text-red-400" />
                            <span className="text-gray-300 font-medium">{contact.name}</span>
                            {contact.relationship && (
                              <span className="text-gray-500 text-sm">({contact.relationship})</span>
                            )}
                          </div>
                          <div className="ml-6 text-sm text-gray-400">
                            {contact.phone}
                          </div>
                        </div>
                      ))}
                      {healthProfile?.data?.emergencyContacts?.length > 2 && (
                        <div className="text-center text-gray-500 text-sm">
                          +{healthProfile?.data?.emergencyContacts?.length - 2} more contact(s)
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Current Location Display */}
            {selectedLocation && (
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <MdLocationOn className="text-2xl text-green-400" />
                  <h3 className="text-xl font-semibold text-white">Selected Location</h3>
                </div>
                
                <div className="space-y-2">
                  <div className="text-white font-medium">{selectedLocation.name}</div>
                  {selectedLocation.formattedAddress && (
                    <div className="text-sm text-gray-400">{selectedLocation.formattedAddress}</div>
                  )}
                  {selectedLocation.coordinates && (
                    <div className="text-xs text-gray-500">
                      {selectedLocation.coordinates.latitude.toFixed(4)}, {selectedLocation.coordinates.longitude.toFixed(4)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Generate Button */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <MdTrendingUp className="text-2xl text-purple-400" />
                <h3 className="text-xl font-semibold text-white">Generate Recommendation</h3>
              </div>
              
              <p className="text-gray-400 mb-6">
                Click the button below to generate a personalized health recommendation based on current weather conditions for your selected location.
              </p>
              
              <Button
                label={isGenerating ? "Generating..." : "Generate Health Recommendation"}
                _className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-4 rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50"
                loading={isGenerating || generateRecommendationMutation.isPending}
                disabled={isGenerating || generateRecommendationMutation.isPending || !selectedLocation}
                onClick={handleGenerateRecommendation}
              />
              
              {!selectedLocation && (
                <p className="text-sm text-gray-500 mt-3 text-center">
                  Please select a location first
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
