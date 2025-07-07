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
  const { mutateAsync: registerUser, isPending } = useLogin();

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
        const result = await registerUser(payload);
        const response = result?.data;
        if (response?.success) {
          setTokens(response?.data?.accessToken);
          toast.success(response?.message);
          navigate("/weather-health/dashboard");
        }
      } catch (error) {
        console.log("error::", error);
        toast.error("An error occured, try again");
      }
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center py-10 px-4">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-3xl"></div>
        <div className="absolute bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-pink-500/20 to-orange-500/20 blur-3xl"></div>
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
              <h2 className="text-2xl font-bold text-white mb-2">Welcome back!</h2>
              <p className="text-gray-400">Sign in to access your personalized health insights</p>
            </div>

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

            {/* Login Form */}
            <form className="space-y-6" onSubmit={formik.handleSubmit}>
              <div className="space-y-4">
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
                  required
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400 hover:text-white cursor-pointer transition-colors">
                  Forgot password?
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
                          border-0 py-3 px-6 text-white font-medium rounded-xl transition-all duration-300
                          disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed"
                icon={<TbLogin2 className="text-white" size={20} />}
                loading={isPending}
                type="submit"
                onClick={formik.handleSubmit}
              />
            </form>

            {/* Footer */}
            <div className="text-center mt-8 pt-6 border-t border-white/10">
              <p className="text-xs text-gray-500">
                © 2025 SafeZone. Powered by AI for your health and safety.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
