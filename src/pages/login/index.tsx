import TextField from "../../components/inputs";
import Button from "../../components/button";
import { TbLogin2 } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuthContext } from "../../context/auth-context";
import { toast } from "react-toastify";
import { RiBrainLine, RiShieldCheckLine } from "react-icons/ri";
import { MdCloud, MdHealthAndSafety } from "react-icons/md";

const loginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(6, "Password too short")
    .required("Password is required"),
});

export default function Login() {
  const navigate = useNavigate();
  const { useLogin, setTokens } = useAuthContext();
  const { mutateAsync: loginUser, isPending } = useLogin();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          email: values.email,
          password: values.password,
        };
        const result = await loginUser(payload);
        const response = result?.data;
        if (response?.success) {
          setTokens(response?.data?.accessToken, response?.data?.refreshToken);
          toast.success(response?.message);
          navigate("/weather-health/dashboard");
        }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        console.log("error::", error);
        toast.error(error?.response?.data?.message || "An error occured, try again");
      }
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-60 h-60 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-3xl"></div>
        <div className="absolute bottom-40 -left-40 w-60 h-60 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-pink-500/20 to-orange-500/20 blur-3xl"></div>
      </div>
      
      <div className="relative z-10 w-full max-w-sm sm:max-w-md">
        <div className="glass-card responsive-padding relative overflow-hidden">
          <div className="absolute -top-6 -right-6 w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-xl"></div>
          
          <div className="relative z-10">
            {/* Logo and Header */}
            <div className="text-center mb-6 sm:mb-8">
              <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <RiBrainLine className="text-white text-xl sm:text-2xl" />
                </div>
                <div className="text-left">
                  <h1 className="text-2xl sm:text-3xl font-bold gradient-text">SafeZone</h1>
                  <p className="text-xs sm:text-sm text-gray-400">Weather App</p>
                </div>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Welcome back!</h2>
              <p className="text-sm sm:text-base text-gray-400">Sign in to access your personalized health insights</p>
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6 sm:mb-8">
              <div className="text-center p-2 sm:p-3 rounded-lg sm:rounded-xl bg-white/5 border border-white/10">
                <MdCloud className="text-xl sm:text-2xl text-blue-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-xs text-gray-400">Weather</p>
              </div>
              <div className="text-center p-2 sm:p-3 rounded-lg sm:rounded-xl bg-white/5 border border-white/10">
                <MdHealthAndSafety className="text-xl sm:text-2xl text-green-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-xs text-gray-400">Health</p>
              </div>
              <div className="text-center p-2 sm:p-3 rounded-lg sm:rounded-xl bg-white/5 border border-white/10">
                <RiShieldCheckLine className="text-xl sm:text-2xl text-purple-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-xs text-gray-400">Safety</p>
              </div>
            </div>

            {/* Login Form */}
            <form className="space-y-4 sm:space-y-6" onSubmit={formik.handleSubmit}>
              <div className="space-y-3 sm:space-y-4">
                <TextField
                  type="email"
                  placeholder="Enter your email"
                  value={formik.values.email}
                  name="email"
                  onChange={formik.handleChange}
                  label="Email"
                  required
                />
                <TextField
                  type="password"
                  placeholder="Enter your password"
                  value={formik.values.password}
                  name="password"
                  onChange={formik.handleChange}
                  label="Password"
                  error={formik.errors.password}
                  required
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400 hover:text-white cursor-pointer transition-colors">
                  {/* Forgot password? */}
                </span>
                <span
                  className="text-blue-400 hover:text-blue-300 cursor-pointer transition-colors"
                  onClick={() => navigate("/signup")}
                >
                  Create account
                </span>
              </div>

              <Button
                label="Sign In"
                _className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 
                          border-0 text-white font-medium transition-all duration-300
                          disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed"
                icon={<TbLogin2 className="text-white" size={18} />}
                loading={isPending}
                type="submit"
                size="lg"
                fullWidth
                onClick={formik.handleSubmit}
              />
            </form>

            {/* Footer */}
            <div className="text-center mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-white/10">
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
