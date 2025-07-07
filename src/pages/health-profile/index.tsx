import { useState } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useGetHealthProfile, useAddHealthProfile } from "../../hooks/useHealthProfile";
import { 
  MdHealthAndSafety, 
  MdEdit, 
  MdSave, 
  MdCancel, 
  MdAdd, 
  MdDelete,
  MdPersonPin,
  MdLocalHospital,
  MdPhone,
  MdEmail
} from "react-icons/md";
import { FaLungs, FaAllergies } from "react-icons/fa";
import { TbStethoscope } from "react-icons/tb";

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email: string;
  isEmergencyContact: boolean;
}

export default function HealthProfile() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const { authUser, isAuthenticated } = useGetAuthenticatedUser();
  const { data: healthProfile, isPending } = useGetHealthProfile(isAuthenticated);
  const addHealthProfileMutation = useAddHealthProfile();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    respiratoryConditions: {
      asthma: false,
      copd: false,
      allergies: [] as string[],
      other: [] as string[]
    },
    emergencyContacts: [] as EmergencyContact[]
  });
  
  const [newAllergy, setNewAllergy] = useState("");
  const [newOtherCondition, setNewOtherCondition] = useState("");
  const [newContact, setNewContact] = useState({
    name: "",
    relationship: "",
    phone: "",
    email: "",
    isEmergencyContact: false
  });
  const [showAddContact, setShowAddContact] = useState(false);

  const handleEditClick = () => {
    if (healthProfile?.data) {
      setEditFormData({
        respiratoryConditions: {
          asthma: healthProfile.data.respiratoryConditions?.asthma || false,
          copd: healthProfile.data.respiratoryConditions?.copd || false,
          allergies: healthProfile.data.respiratoryConditions?.allergies || [],
          other: healthProfile.data.respiratoryConditions?.other || []
        },
        emergencyContacts: healthProfile.data.emergencyContacts || []
      });
    }
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await addHealthProfileMutation.mutateAsync(editFormData);
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving health profile:", error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setNewAllergy("");
    setNewOtherCondition("");
    setNewContact({
      name: "",
      relationship: "",
      phone: "",
      email: "",
      isEmergencyContact: false
    });
    setShowAddContact(false);
  };

  const addAllergy = () => {
    if (newAllergy.trim()) {
      setEditFormData(prev => ({
        ...prev,
        respiratoryConditions: {
          ...prev.respiratoryConditions,
          allergies: [...prev.respiratoryConditions.allergies, newAllergy.trim()]
        }
      }));
      setNewAllergy("");
    }
  };

  const removeAllergy = (index: number) => {
    setEditFormData(prev => ({
      ...prev,
      respiratoryConditions: {
        ...prev.respiratoryConditions,
        allergies: prev.respiratoryConditions.allergies.filter((_, i) => i !== index)
      }
    }));
  };

  const addOtherCondition = () => {
    if (newOtherCondition.trim()) {
      setEditFormData(prev => ({
        ...prev,
        respiratoryConditions: {
          ...prev.respiratoryConditions,
          other: [...prev.respiratoryConditions.other, newOtherCondition.trim()]
        }
      }));
      setNewOtherCondition("");
    }
  };

  const removeOtherCondition = (index: number) => {
    setEditFormData(prev => ({
      ...prev,
      respiratoryConditions: {
        ...prev.respiratoryConditions,
        other: prev.respiratoryConditions.other.filter((_, i) => i !== index)
      }
    }));
  };

  const addContact = () => {
    if (newContact.name.trim() && newContact.phone.trim()) {
      setEditFormData(prev => ({
        ...prev,
        emergencyContacts: [...prev.emergencyContacts, { ...newContact }]
      }));
      setNewContact({
        name: "",
        relationship: "",
        phone: "",
        email: "",
        isEmergencyContact: false
      });
      setShowAddContact(false);
    }
  };

  const removeContact = (index: number) => {
    setEditFormData(prev => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.filter((_, i) => i !== index)
    }));
  };

  if (isPending) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="text-lg text-gray-400">Loading your health profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen p-6">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500/20 to-blue-500/20 border border-green-500/30">
              <MdHealthAndSafety className="text-3xl text-green-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">
                Health Profile
              </h1>
              <p className="text-gray-400">
                {authUser?.data?.user?.name}'s health information and emergency contacts
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
            {!isEditing ? (
              <button
                onClick={handleEditClick}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 glow-blue"
              >
                <MdEdit className="text-lg" />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={addHealthProfileMutation.isPending}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50"
                >
                  <MdSave className="text-lg" />
                  {addHealthProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:from-red-600 hover:to-pink-600 transition-all duration-200"
                >
                  <MdCancel className="text-lg" />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Respiratory Conditions Card */}
        <div className="glass-card p-6 relative overflow-hidden hover-lift">
          <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 glow-blue">
                <FaLungs className="text-2xl text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Respiratory Conditions</h2>
            </div>
            
            {!isEditing ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${healthProfile?.data?.respiratoryConditions?.asthma ? 'bg-red-500' : 'bg-gray-500'}`}></div>
                    <span className="text-white font-medium">Asthma</span>
                    <span className={`text-sm px-2 py-1 rounded-full ${healthProfile?.data?.respiratoryConditions?.asthma ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'}`}>
                      {healthProfile?.data?.respiratoryConditions?.asthma ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
                
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${healthProfile?.data?.respiratoryConditions?.copd ? 'bg-red-500' : 'bg-gray-500'}`}></div>
                    <span className="text-white font-medium">COPD</span>
                    <span className={`text-sm px-2 py-1 rounded-full ${healthProfile?.data?.respiratoryConditions?.copd ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'}`}>
                      {healthProfile?.data?.respiratoryConditions?.copd ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
                
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <FaAllergies className="text-lg text-yellow-400" />
                    <span className="text-white font-medium">Allergies</span>
                  </div>
                  {healthProfile?.data?.respiratoryConditions?.allergies?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {healthProfile.data.respiratoryConditions.allergies.map((allergy: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                          {allergy}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">None reported</span>
                  )}
                </div>
                
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <TbStethoscope className="text-lg text-purple-400" />
                    <span className="text-white font-medium">Other Conditions</span>
                  </div>
                  {healthProfile?.data?.respiratoryConditions?.other?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {healthProfile.data.respiratoryConditions.other.map((condition: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                          {condition}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">None reported</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Edit form for respiratory conditions */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.respiratoryConditions.asthma}
                      onChange={(e) => setEditFormData(prev => ({
                        ...prev,
                        respiratoryConditions: {
                          ...prev.respiratoryConditions,
                          asthma: e.target.checked
                        }
                      }))}
                      className="w-5 h-5 text-blue-500 rounded focus:ring-blue-500"
                    />
                    <span className="text-white font-medium">Asthma</span>
                  </label>
                </div>
                
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.respiratoryConditions.copd}
                      onChange={(e) => setEditFormData(prev => ({
                        ...prev,
                        respiratoryConditions: {
                          ...prev.respiratoryConditions,
                          copd: e.target.checked
                        }
                      }))}
                      className="w-5 h-5 text-blue-500 rounded focus:ring-blue-500"
                    />
                    <span className="text-white font-medium">COPD</span>
                  </label>
                </div>
                
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <FaAllergies className="text-lg text-yellow-400" />
                    <span className="text-white font-medium">Allergies</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {editFormData.respiratoryConditions.allergies.map((allergy: string, index: number) => (
                      <span key={index} className="flex items-center gap-1 px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                        {allergy}
                        <button
                          onClick={() => removeAllergy(index)}
                          className="ml-1 text-red-400 hover:text-red-300"
                        >
                          <MdDelete className="text-sm" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newAllergy}
                      onChange={(e) => setNewAllergy(e.target.value)}
                      placeholder="Add new allergy"
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && addAllergy()}
                    />
                    <button
                      onClick={addAllergy}
                      className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                    >
                      <MdAdd />
                    </button>
                  </div>
                </div>
                
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <TbStethoscope className="text-lg text-purple-400" />
                    <span className="text-white font-medium">Other Conditions</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {editFormData.respiratoryConditions.other.map((condition: string, index: number) => (
                      <span key={index} className="flex items-center gap-1 px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                        {condition}
                        <button
                          onClick={() => removeOtherCondition(index)}
                          className="ml-1 text-red-400 hover:text-red-300"
                        >
                          <MdDelete className="text-sm" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newOtherCondition}
                      onChange={(e) => setNewOtherCondition(e.target.value)}
                      placeholder="Add other condition"
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && addOtherCondition()}
                    />
                    <button
                      onClick={addOtherCondition}
                      className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                    >
                      <MdAdd />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Emergency Contacts Card */}
        <div className="glass-card p-6 relative overflow-hidden hover-lift">
          <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br from-green-500/20 to-blue-500/20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-blue-500 glow-green">
                  <MdPersonPin className="text-2xl text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">Emergency Contacts</h2>
              </div>
              {isEditing && (
                <button
                  onClick={() => setShowAddContact(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200"
                >
                  <MdAdd className="text-lg" />
                  Add Contact
                </button>
              )}
            </div>
            
            {!isEditing ? (
              <div className="space-y-4">
                {healthProfile?.data?.emergencyContacts?.length > 0 ? (
                  healthProfile.data.emergencyContacts.map((contact: EmergencyContact, index: number) => (
                    <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center">
                          <MdPersonPin className="text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">{contact?.name}</h3>
                          <p className="text-gray-400 text-sm">{contact?.relationship}</p>
                        </div>
                        {contact?.isEmergencyContact && (
                          <div className="ml-auto">
                            <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm flex items-center gap-1">
                              <MdLocalHospital className="text-sm" />
                              Emergency
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-13">
                        <div className="flex items-center gap-2">
                          <MdPhone className="text-blue-400" />
                          <span className="text-gray-300">{contact?.phone}</span>
                        </div>
                        {contact?.email && (
                          <div className="flex items-center gap-2">
                            <MdEmail className="text-green-400" />
                            <span className="text-gray-300">{contact?.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <MdPersonPin className="text-5xl text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">No emergency contacts added</p>
                    <p className="text-sm text-gray-500 mt-2">Add contacts to help in emergency situations</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Edit form for emergency contacts */}
                {editFormData.emergencyContacts.map((contact: EmergencyContact, index: number) => (
                  <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white font-semibold">{contact.name}</h3>
                      <button
                        onClick={() => removeContact(index)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <MdDelete className="text-lg" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="flex items-center gap-2">
                        <MdPhone className="text-blue-400" />
                        <span className="text-gray-300">{contact.phone}</span>
                      </div>
                      {contact.email && (
                        <div className="flex items-center gap-2">
                          <MdEmail className="text-green-400" />
                          <span className="text-gray-300">{contact.email}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-gray-400 text-sm">{contact.relationship}</span>
                      {contact.isEmergencyContact && (
                        <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-sm flex items-center gap-1">
                          <MdLocalHospital className="text-sm" />
                          Emergency
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                
                {/* Add new contact form */}
                {showAddContact && (
                  <div className="p-4 rounded-xl bg-white/10 border border-white/20">
                    <h3 className="text-white font-semibold mb-3">Add New Contact</h3>
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Name"
                          value={newContact.name}
                          onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                          className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="text"
                          placeholder="Relationship"
                          value={newContact.relationship}
                          onChange={(e) => setNewContact(prev => ({ ...prev, relationship: e.target.value }))}
                          className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="tel"
                          placeholder="Phone"
                          value={newContact.phone}
                          onChange={(e) => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                          className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="email"
                          placeholder="Email (optional)"
                          value={newContact.email}
                          onChange={(e) => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                          className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newContact.isEmergencyContact}
                          onChange={(e) => setNewContact(prev => ({ ...prev, isEmergencyContact: e.target.checked }))}
                          className="w-5 h-5 text-red-500 rounded focus:ring-red-500"
                        />
                        <span className="text-white">Mark as emergency contact</span>
                      </label>
                      <div className="flex gap-2">
                        <button
                          onClick={addContact}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                        >
                          Add Contact
                        </button>
                        <button
                          onClick={() => setShowAddContact(false)}
                          className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Metadata Section */}
      {healthProfile?.data && (
        <div className="mt-8 glass-card p-4">
          <div className="flex justify-between items-center text-sm text-gray-400">
            <span>
              Created: {new Date(healthProfile.data.createdAt).toLocaleDateString()}
            </span>
            <span>
              Last Updated: {new Date(healthProfile.data.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
