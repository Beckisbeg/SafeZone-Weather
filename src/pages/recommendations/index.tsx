import { useState } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useGetHealthProfile } from "../../hooks/useHealthProfile";
import { useGetRecommendationsHistory, useGenerateRecommendation, type HealthRecommendation } from "../../hooks/useRecommendations";
import Button from "../../components/button";
import LocationPicker from "../../components/LocationPicker";
import { 
  MdRefresh, 
  MdTrendingUp, 
  MdCheckCircle, 
  MdAccessTime,
  MdFilterList,
  MdHealthAndSafety,
  MdInfoOutline,
  MdLocationOn
} from "react-icons/md";
import { toast } from "react-toastify";
import type { AxiosError } from "axios";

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

export default function Recommendations() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const { isAuthenticated } = useGetAuthenticatedUser();
  const { data: healthProfile, isPending: isHealthLoading } = useGetHealthProfile(isAuthenticated);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  
  const { data: recommendationsData, isLoading: isRecommendationsLoading, refetch } = useGetRecommendationsHistory(
    isAuthenticated, 
    currentPage, 
    10
  );
  
  const generateRecommendationMutation = useGenerateRecommendation();

  const handleGenerateRecommendation = async () => {
    // Check if health profile exists first
    if (!healthProfile?.data) {
      toast.error("Please complete your health profile before generating recommendations");
      // You can add navigation to health profile page here if needed
      // navigate("/weather-health/health-profile/create");
      return;
    }

    // Require explicit location selection - no fallback to dashboard location
    if (!selectedLocation) {
      toast.error("Please select a location before generating recommendations");
      setShowLocationPicker(true);
      return;
    }

    // Prevent double execution
    if (isGenerating || generateRecommendationMutation.isPending) {
      return;
    }

    setIsGenerating(true);
    try {
      await generateRecommendationMutation.mutateAsync(selectedLocation);
      refetch();
      setShowLocationPicker(false);
      toast.success("Health recommendations generated successfully!");
    } catch (error) {
      console.error("Error generating recommendation:", error);
      
      // Handle specific error cases
      const axiosError = error as AxiosError;
      if (axiosError?.response?.status === 404) {
        toast.error("Please complete your health profile before generating recommendations");
        // You can add navigation to health profile page here if needed
        // navigate("/weather-health/health-profile/create");
      } else {
        const errorData = axiosError?.response?.data as { message?: string };
        const errorMessage = errorData?.message || "Failed to generate recommendations. Please try again.";
        toast.error(errorMessage);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLocationSelect = (location: LocationData) => {
    setSelectedLocation(location);
    setShowLocationPicker(false);
  };

  const getRecommendationIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'general':
        return '💡';
      case 'medication':
        return '💊';
      case 'activity':
        return '🏃';
      case 'precaution':
        return '⚠️';
      case 'emergency':
        return '🚨';
      default:
        return '💡';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'medium':
        return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'low':
        return 'text-green-500 bg-green-500/10 border-green-500/20';
      default:
        return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
    }
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel?.toLowerCase()) {
      case 'high':
      case 'very high':
      case 'extreme':
        return 'text-red-500 bg-red-500/10';
      case 'moderate':
        return 'text-yellow-500 bg-yellow-500/10';
      case 'low':
        return 'text-green-500 bg-green-500/10';
      default:
        return 'text-blue-500 bg-blue-500/10';
    }
  };

  const filteredRecommendations = recommendationsData?.data?.recommendations?.filter((rec: HealthRecommendation) => {
    if (filterPriority === 'all') return true;
    return rec.recommendations.some((r) => r.priority.toLowerCase() === filterPriority);
  }) || [];

  if (isHealthLoading || isRecommendationsLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="glass-card p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-300">Loading recommendations...</p>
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
          <p className="text-gray-400 mb-4">Please complete your health profile to get personalized recommendations</p>
          <Button
            label="Complete Health Profile"
            _className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-3 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 gap-6">
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="h-fit p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30 self-start">
                <MdHealthAndSafety className="text-3xl text-blue-400" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold gradient-text mb-2">
                  Health Recommendations
                </h1>
                <p className="text-gray-400 text-sm sm:text-base">
                  Personalized health advice based on weather conditions
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <button
                onClick={() => refetch()}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors border border-white/20 self-start sm:self-auto"
                title="Refresh recommendations"
              >
                <MdRefresh className="text-xl text-white" />
              </button>
              
              <Button
                label="Select Location"
                _className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 sm:px-6 py-3 rounded-xl hover:from-green-600 hover:to-blue-600 text-sm sm:text-base whitespace-nowrap"
                onClick={() => setShowLocationPicker(!showLocationPicker)}
              />
              
              <Button
                label={isGenerating ? "Generating..." : "Generate New"}
                _className={`px-4 sm:px-6 py-3 rounded-xl transition-all text-sm sm:text-base whitespace-nowrap ${
                  !selectedLocation || !healthProfile?.data
                    ? "bg-gray-600 text-gray-400 cursor-not-allowed" 
                    : "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700"
                } ${isGenerating ? "opacity-50" : ""}`}
                loading={isGenerating}
                disabled={isGenerating || !selectedLocation || !healthProfile?.data}
                onClick={handleGenerateRecommendation}
              />
            </div>
          </div>

          {/* Location Picker Modal */}
          {showLocationPicker && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md relative">
                <button
                  onClick={() => setShowLocationPicker(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white"
                >
                  ×
                </button>
                
                <LocationPicker
                  onLocationSelect={handleLocationSelect}
                  initialLocation={selectedLocation || undefined}
                  showMap={true}
                />
              </div>
            </div>
          )}

          {/* No Location Selected Warning */}
          {!selectedLocation && (
            <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
              <div className="flex items-center gap-3">
                <MdInfoOutline className="text-2xl text-yellow-400" />
                <div>
                  <div className="text-white font-medium">Location Required</div>
                  <div className="text-sm text-gray-400">
                    Please select a location to generate health recommendations
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Health Profile Required Warning */}
          {!healthProfile?.data && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <div className="flex items-center gap-3">
                <MdHealthAndSafety className="text-2xl text-red-400" />
                <div className="flex-1">
                  <div className="text-white font-medium">Health Profile Required</div>
                  <div className="text-sm text-gray-400 mb-3">
                    Please complete your health profile to generate personalized recommendations
                  </div>
                  <Button
                    label="Complete Health Profile"
                    _className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-lg hover:from-red-600 hover:to-red-700 text-sm"
                    onClick={() => {
                      // You can add navigation to health profile creation page here
                      toast.info("Please navigate to the health profile section to complete your profile");
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Selected Location Display */}
          {selectedLocation && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
              <div className="flex items-center gap-3">
                <MdLocationOn className="text-2xl text-green-400" />
                <div>
                  <div className="text-white font-medium">Selected Location</div>
                  <div className="text-sm text-gray-400">{selectedLocation.name}</div>
                  {selectedLocation.formattedAddress && (
                    <div className="text-xs text-gray-500">{selectedLocation.formattedAddress}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <MdFilterList className="text-xl text-gray-400" />
              <span className="text-gray-400 text-sm sm:text-base">Filter by priority:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'high', 'medium', 'low'].map((priority) => (
                <button
                  key={priority}
                  onClick={() => setFilterPriority(priority)}
                  className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                    filterPriority === priority
                      ? 'bg-blue-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Recommendations Grid */}
        {filteredRecommendations.length > 0 ? (
          <div className="space-y-4 sm:space-y-6">
            {filteredRecommendations.map((recommendation: HealthRecommendation) => (
              <div key={recommendation._id} className="glass-card p-4 sm:p-6 hover-lift">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20">
                      <MdTrendingUp className="text-2xl text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-white mb-1">
                        Health Assessment
                      </h3>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-gray-400">
                        <div className="flex items-center gap-2">
                          <MdAccessTime className="text-sm" />
                          <span className="text-xs sm:text-sm">
                            {new Date(recommendation.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="hidden sm:inline text-gray-500">at</span>
                        <span className="text-xs sm:text-sm">
                          {new Date(recommendation.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <div className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getRiskLevelColor(recommendation.healthRiskLevel.overall)}`}>
                      {recommendation.healthRiskLevel.overall} Risk
                    </div>
                  </div>
                </div>

                {/* Risk Levels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  {Object.entries(recommendation.healthRiskLevel).map(([key, value]) => (
                    <div key={key} className="p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-2 mb-2">
                        <MdInfoOutline className="text-gray-400 text-sm sm:text-base" />
                        <span className="text-xs sm:text-sm font-medium text-gray-300 capitalize">{key}</span>
                      </div>
                      <div className={`text-sm sm:text-lg font-bold ${getRiskLevelColor(value as string).split(' ')[0]}`}>
                        {value as string}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recommendations Table */}
                <div className="mb-6">
                  <h4 className="text-base sm:text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <MdHealthAndSafety className="text-blue-400" />
                    Recommendations
                  </h4>
                  
                  {/* Desktop Table View */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-3 px-4 text-gray-300 font-medium text-sm">Type</th>
                          <th className="text-left py-3 px-4 text-gray-300 font-medium text-sm">Title</th>
                          <th className="text-left py-3 px-4 text-gray-300 font-medium text-sm">Description</th>
                          <th className="text-left py-3 px-4 text-gray-300 font-medium text-sm">Priority</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recommendation.recommendations.map((rec, index: number) => (
                          <tr key={index} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <span className="text-xl">{getRecommendationIcon(rec.type)}</span>
                                <span className="text-gray-300 text-sm">{rec.type}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className="text-white font-medium text-sm">{rec.title}</span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="text-gray-300 text-sm">{rec.description}</span>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(rec.priority)}`}>
                                {rec.priority}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="lg:hidden space-y-3">
                    {recommendation.recommendations.map((rec, index: number) => (
                      <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getRecommendationIcon(rec.type)}</span>
                            <span className="text-gray-300 text-sm font-medium">{rec.type}</span>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(rec.priority)}`}>
                            {rec.priority}
                          </span>
                        </div>
                        <h5 className="text-white font-medium mb-2 text-sm sm:text-base">{rec.title}</h5>
                        <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">{rec.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Daily Actions */}
                {recommendation.dailyActions && recommendation.dailyActions.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-base sm:text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <MdCheckCircle className="text-green-400" />
                      Daily Actions
                    </h4>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                      {recommendation.dailyActions.map((action, index: number) => (
                        <div key={index} className="p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10">
                          <h5 className="font-medium text-white mb-2 text-sm sm:text-base">{action.title}</h5>
                          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{action.description}</p>
                          <div className="mt-3 flex items-center gap-2">
                            <MdCheckCircle className={`text-base sm:text-lg ${action.completed ? 'text-green-400' : 'text-gray-500'}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {recommendation.notes && (
                  <div className="p-3 sm:p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <h4 className="text-base sm:text-lg font-semibold text-white mb-2 flex items-center gap-2">
                      <MdInfoOutline className="text-blue-400" />
                      Notes
                    </h4>
                    <p className="text-gray-300 text-sm sm:text-base leading-relaxed">{recommendation.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="glass-card p-8 max-w-md mx-auto">
              <MdHealthAndSafety className="text-6xl text-gray-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4">No Recommendations Yet</h3>
              <p className="text-gray-400 mb-6">
                {!healthProfile?.data 
                  ? "Complete your health profile and select a location to generate personalized health recommendations"
                  : "Generate your first health recommendation based on current weather conditions"
                }
              </p>
              <Button
                label={isGenerating ? "Generating..." : "Generate Recommendation"}
                _className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50"
                loading={isGenerating || generateRecommendationMutation.isPending}
                disabled={isGenerating || generateRecommendationMutation.isPending || !selectedLocation || !healthProfile?.data}
                onClick={handleGenerateRecommendation}
              />
              {(!selectedLocation || !healthProfile?.data) && (
                <p className="text-sm text-gray-500 mt-2">
                  {!healthProfile?.data 
                    ? "Please complete your health profile first"
                    : "Please select a location first"
                  }
                </p>
              )}
            </div>
          </div>
        )}

        {/* Pagination */}
        {recommendationsData?.data?.pagination && recommendationsData.data.pagination.pages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 text-sm sm:text-base"
              >
                Previous
              </button>
              
              <span className="px-4 py-2 text-gray-300 text-sm sm:text-base whitespace-nowrap">
                Page {recommendationsData.data.pagination.page} of {recommendationsData.data.pagination.pages}
              </span>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, recommendationsData.data.pagination.pages))}
                disabled={currentPage === recommendationsData.data.pagination.pages}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 text-sm sm:text-base"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
