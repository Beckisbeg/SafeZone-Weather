import TextField from "../../components/inputs";
import Button from "../../components/button";
import { TbUserPlus } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { useAuthContext } from "../../context/auth-context";
import { toast } from "react-toastify";
import { useState } from "react";
import { initialHealthInfoValue } from "./schema";
import { useLoading } from "../../context/LoadingContext";
import { useAddHealthProfile } from "../../hooks/useHealthProfile";
import { RiBrainLine, RiShieldCheckLine, RiUserHeartLine } from "react-icons/ri";
import { MdCloud, MdHealthAndSafety, MdArrowForward, MdArrowBack } from "react-icons/md";
import * as Yup from "yup";

// Step 1 validation schema - only for personal info
const PersonalInfoSchema = Yup.object().shape({
  fullname: Yup.string().required("Full name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(6, "Password too short")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
});

export default function Signup() {
  const { useRegister, setTokens } = useAuthContext();
  const { mutateAsync: addHealthProfile } = useAddHealthProfile();
  const { mutateAsync: registerUser, isPending } = useRegister();
  const { showLoading, hideLoading } = useLoading();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Step 1 form - Personal Info
  const personalInfoFormik = useFormik({
    initialValues: {
      email: "",
      password: "",
      fullname: "",
      confirmPassword: "",
    },
    validationSchema: PersonalInfoSchema,
    onSubmit: async (values) => {
      await savePersonalInfo(values);
    },
  });

  // Step 2 form - Health Profile
  const healthProfileFormik = useFormik({
    initialValues: {
      respiratoryConditions: "",
      emergencyContacts: "",
    },
    onSubmit: async (values) => {
      await saveHealthProfile(values);
    },
  });

  async function savePersonalInfo(values: {
    fullname: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) {
    try {
      showLoading("Creating your account...");
      const payload = {
        name: values.fullname,
        email: values.email,
        password: values.password,
        location: {},
      };
      const result = await registerUser(payload);
      const response = result?.data;
      if (response?.success) {
        setTokens(response?.data?.accessToken, response?.data?.refreshToken);
        toast.success(response?.message);
        setStep(2);
      }
    } catch (error: unknown) {
      console.error("Registration error:", error);
      toast.error("An error occurred while creating your account");
    } finally {
      hideLoading();
    }
  }

  async function saveHealthProfile(values: {
    respiratoryConditions: string;
    emergencyContacts: string;
  }) {
    try {
      showLoading("Setting up your health profile...");
      const healthPayload = {
        respiratoryConditions: values.respiratoryConditions ? 
          { 
            asthma: false, 
            copd: false, 
            allergies: values.respiratoryConditions.split(',').map(s => s.trim()).filter(s => s), 
            other: [] 
          } : 
          initialHealthInfoValue.respiratoryConditions,
        emergencyContacts: values.emergencyContacts ? 
          [{ 
            name: values.emergencyContacts, 
            relationship: "", 
            phone: "", 
            email: "", 
            isEmergencyContact: true 
          }] : 
          initialHealthInfoValue.emergencyContacts,
      };

      const result = await addHealthProfile(healthPayload);
      const response = result?.data;
      if (response?.success) {
        toast.success("Welcome to SafeZone! Your profile is ready.");
        navigate("/weather-health/dashboard");
      }
    } catch (error: unknown) {
      console.error("Health profile error:", error);
      toast.error("An error occurred while setting up your health profile");
    } finally {
      hideLoading();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4 py-10">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-3xl"></div>
        <div className="absolute bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-pink-500/20 to-orange-500/20 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full bg-gradient-to-br from-green-500/10 to-blue-500/10 blur-2xl"></div>
      </div>
      
      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card p-8 relative overflow-hidden">
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-xl"></div>
          
          <div className="relative z-10">
            {/* Logo and Header */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <RiBrainLine className="text-white text-2xl" />
                </div>
                <div className="text-left">
                  <h1 className="text-3xl font-bold gradient-text">SafeZone</h1>
                  <p className="text-sm text-gray-400">Weather App</p>
                </div>
              </div>
              
              {/* Step indicator */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  step === 1 ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white' : 'bg-white/20 text-gray-400'
                }`}>
                  1
                </div>
                <div className={`w-8 h-1 rounded-full transition-all duration-300 ${
                  step === 2 ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-white/20'
                }`}></div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  step === 2 ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white' : 'bg-white/20 text-gray-400'
                }`}>
                  2
                </div>
              </div>

              {step === 1 ? (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Create Account</h2>
                  <p className="text-gray-400">Join SafeZone for personalized weather health insights</p>
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Health Profile</h2>
                  <p className="text-gray-400">Help us provide better health recommendations</p>
                </div>
              )}
            </div>

            {step === 1 ? (
              <div>
                {/* Feature highlights */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="text-center p-3 rounded-xl bg-white/5 border border-white/10">
                    <MdCloud className="text-2xl text-blue-400 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">Weather</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-white/5 border border-white/10">
                    <MdHealthAndSafety className="text-2xl text-green-400 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">Health</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-white/5 border border-white/10">
                    <RiShieldCheckLine className="text-2xl text-purple-400 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">Safety</p>
                  </div>
                </div>

                {/* Step 1 Form */}
                <form className="space-y-6" onSubmit={personalInfoFormik.handleSubmit}>
                  <div className="space-y-4">
                    <TextField
                      type="text"
                      placeholder="Enter your full name"
                      value={personalInfoFormik.values.fullname}
                      name="fullname"
                      onChange={personalInfoFormik.handleChange}
                      handleBlur={personalInfoFormik.handleBlur}
                      error={personalInfoFormik.touched.fullname && personalInfoFormik.errors.fullname ? personalInfoFormik.errors.fullname : undefined}
                      label="Full Name"
                      required
                    />
                    <TextField
                      type="email"
                      placeholder="Enter your email"
                      value={personalInfoFormik.values.email}
                      name="email"
                      onChange={personalInfoFormik.handleChange}
                      handleBlur={personalInfoFormik.handleBlur}
                      error={personalInfoFormik.touched.email && personalInfoFormik.errors.email ? personalInfoFormik.errors.email : undefined}
                      label="Email"
                      required
                    />
                    <TextField
                      type="password"
                      placeholder="Create a password"
                      value={personalInfoFormik.values.password}
                      name="password"
                      onChange={personalInfoFormik.handleChange}
                      handleBlur={personalInfoFormik.handleBlur}
                      error={personalInfoFormik.touched.password && personalInfoFormik.errors.password ? personalInfoFormik.errors.password : undefined}
                      label="Password"
                      required
                    />
                    <TextField
                      type="password"
                      placeholder="Confirm your password"
                      value={personalInfoFormik.values.confirmPassword}
                      name="confirmPassword"
                      onChange={personalInfoFormik.handleChange}
                      handleBlur={personalInfoFormik.handleBlur}
                      error={personalInfoFormik.touched.confirmPassword && personalInfoFormik.errors.confirmPassword ? personalInfoFormik.errors.confirmPassword : undefined}
                      label="Confirm Password"
                      required
                    />
                  </div>

                  <Button
                    label="Continue"
                    _className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 
                              border-0 py-3 px-6 text-white font-medium rounded-xl transition-all duration-300
                              disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed"
                    icon={<MdArrowForward className="text-white" size={20} />}
                    loading={isPending}
                    type="submit"
                  />
                </form>
              </div>
            ) : (
              <div>
                {/* Step 2 - Health Profile */}
                <form className="space-y-6" onSubmit={healthProfileFormik.handleSubmit}>
                  <div className="text-center p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-blue-500/10 border border-green-500/20">
                    <RiUserHeartLine className="text-4xl text-green-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">Health Profile Setup</h3>
                    <p className="text-sm text-gray-400">
                      This information helps us provide personalized health recommendations based on weather conditions.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-300 ml-1 mb-2 block">
                        Respiratory Conditions (Optional)
                      </label>
                      <textarea
                        placeholder="Any respiratory conditions like asthma, allergies, etc."
                        value={healthProfileFormik.values.respiratoryConditions}
                        name="respiratoryConditions"
                        onChange={healthProfileFormik.handleChange}
                        onBlur={healthProfileFormik.handleBlur}
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                                 text-white placeholder-gray-400 transition-all duration-300
                                 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
                                 hover:bg-white/15 backdrop-blur-sm resize-none"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-300 ml-1 mb-2 block">
                        Emergency Contact (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Emergency contact name and phone"
                        value={healthProfileFormik.values.emergencyContacts}
                        name="emergencyContacts"
                        onChange={healthProfileFormik.handleChange}
                        onBlur={healthProfileFormik.handleBlur}
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                                 text-white placeholder-gray-400 transition-all duration-300
                                 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
                                 hover:bg-white/15 backdrop-blur-sm"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      label="Back"
                      _className="flex-1 bg-white/10 hover:bg-white/20 border border-white/20 
                                text-white font-medium rounded-xl transition-all duration-300 py-3"
                      icon={<MdArrowBack className="text-white" size={20} />}
                      onClick={() => setStep(1)}
                      iconFirst
                    />
                    <Button
                      label="Complete Setup"
                      _className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 
                                border-0 py-3 px-6 text-white font-medium rounded-xl transition-all duration-300
                                disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed"
                      icon={<TbUserPlus className="text-white" size={20} />}
                      loading={isPending}
                      type="submit"
                    />
                  </div>
                </form>
              </div>
            )}

            {/* Footer */}
            <div className="text-center mt-8 pt-6 border-t border-white/10">
              <p className="text-sm text-gray-400 mb-2">
                Already have an account?{' '}
                <span
                  className="text-blue-400 hover:text-blue-300 cursor-pointer transition-colors"
                  onClick={() => navigate("/login")}
                >
                  Sign in
                </span>
              </p>
              <p className="text-xs text-gray-500">
                © 2025 SafeZone
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
