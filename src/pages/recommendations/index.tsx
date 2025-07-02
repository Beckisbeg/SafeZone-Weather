import { useAuthContext } from "../../context/auth-context";
import { useGetHealthProfile } from "../../hooks/useHealthProfile";
import Button from "../../components/button";

export default function Recommendations() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const { isAuthenticated } = useGetAuthenticatedUser();
  const { data: healthProfile, isPending } =
    useGetHealthProfile(isAuthenticated);

  if (isPending) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg text-gray-600">Loading...</div>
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
      <div className="flex justify-between  items-center mb-6">
        <div className="flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semi font-family-main text-gray-800">
              Recommendations
            </h1>
            <Button
              label="Generate recommendation"
              _className="bg-blue-500 text-white cursor-pointer hover:bg-blue-600 transition-colors duration-200 px-4 py-2 rounded"
            />
          </div>

          <hr className="border-gray-300" />
          <p className="text-gray-500 text-sm">
            Manage your health recommendation history
          </p>
        </div>
      </div>
    </div>
  );
}
