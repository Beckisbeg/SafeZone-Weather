import { type Key } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useGetHealthProfile } from "../../hooks/useHealthProfile";

export default function HealthProfile() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const { isAuthenticated } = useGetAuthenticatedUser();
  const { data: healthProfile, isPending } =
    useGetHealthProfile(isAuthenticated);

  if (isPending) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="flex items-center">
          <div className="text-lg text-gray-600">Loading...</div>
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (!healthProfile) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg text-red-600">No health profile found</div>
      </div>
    );
  }

  return (
    <div className="w-full  p-6 bg-white h-screen">
      <div className=" mb-6">
        <div className="flex flex-col gap-4 w-full mb-4">
          <h1 className="text-2xl font-semi font-family-main text-gray-800">
            Health Profile
          </h1>
          <hr className="border-gray-300" />
          <p className="text-gray-500 text-sm">
            Health profile information and emergency contacts
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1  gap-6">
        <div className="border border-gray-300 p-4 rounded-lg">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Respiratory Conditions
          </h2>
          <div className="space-y-2">
            <p>
              <span className="font-medium">Asthma:</span>{" "}
              {healthProfile?.data?.respiratoryConditions?.asthma ? (
                <span className="text-green-600">Yes</span>
              ) : (
                <span className="text-red-600">No</span>
              )}
            </p>
            <p>
              <span className="font-medium">COPD:</span>{" "}
              {healthProfile?.data?.respiratoryConditions?.copd ? (
                <span className="text-green-600">Yes</span>
              ) : (
                <span className="text-red-600">No</span>
              )}
            </p>
            <p>
              <span className="font-medium">Allergies:</span>{" "}
              {healthProfile?.data?.respiratoryConditions?.allergies?.length >
              0 ? (
                <span>
                  {healthProfile?.data?.respiratoryConditions?.allergies.join(
                    ", "
                  )}
                </span>
              ) : (
                <span className="text-gray-500">None</span>
              )}
            </p>
            <p>
              <span className="font-medium">Other Conditions:</span>{" "}
              {healthProfile?.data?.respiratoryConditions?.other?.length > 0 ? (
                <span>
                  {healthProfile?.data?.respiratoryConditions?.other.join(", ")}
                </span>
              ) : (
                <span className="text-gray-500">None</span>
              )}
            </p>
          </div>
        </div>

        <div className="border p-4 border-gray-300 rounded-lg">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Emergency Contacts
          </h2>
          {healthProfile?.data?.emergencyContacts?.length > 0 ? (
            <ul className="space-y-4">
              {healthProfile.data?.emergencyContacts?.map(
                (contact: any, index: Key | null | undefined) => (
                  <li key={index} className="border-b pb-2">
                    <p>
                      <span className="font-medium">Name:</span> {contact?.name}
                    </p>
                    <p>
                      <span className="font-medium">Relationship:</span>{" "}
                      {contact?.relationship}
                    </p>
                    <p>
                      <span className="font-medium">Phone:</span>{" "}
                      {contact?.phone}
                    </p>
                    <p>
                      <span className="font-medium">Email:</span>{" "}
                      {contact?.email}
                    </p>
                    <p>
                      <span className="font-medium">Emergency Contact:</span>{" "}
                      {contact?.isEmergencyContact ? (
                        <span className="text-green-600">Yes</span>
                      ) : (
                        <span className="text-red-600">No</span>
                      )}
                    </p>
                  </li>
                )
              )}
            </ul>
          ) : (
            <p className="text-gray-500">No emergency contacts listed</p>
          )}
        </div>
      </div>

      {/* Metadata Section */}
      <div className="mt-6 text-sm text-gray-600">
        <p>
          <span className="font-medium">Created:</span>{" "}
          {new Date(healthProfile?.data?.createdAt).toLocaleString()}
        </p>
        <p>
          <span className="font-medium">Last Updated:</span>{" "}
          {new Date(healthProfile?.data?.updatedAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
