import TextField from "../../components/inputs";
import Button from "../../components/button";
import { TbLogin2 } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuthContext } from "../../context/auth-context";
import { toast } from "react-toastify";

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
    <div className="flex items-center justify-center h-screen bg-primary-background overflow-hidden">
      <div className="flex flex-col gap-[24px] w-[90%] md:w-[500px]">
        <div className="text-text-primary text-center">
          <h1 className="text-4xl mb-2 font-family-heading">Welcome</h1>
          <p className="font-family-heading">Enter your credentials to login</p>
        </div>
        <form className="flex flex-col gap-4 mt-4">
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
          <div className="p-2 -mt-4 text-sm flex items-center justify-between">
            <span className="cursor-pointer hover:text-hover">
              Forgot password?
            </span>
            <span
              className="cursor-pointer hover:text-hover"
              onClick={() => navigate("/signup")}
            >
              Register or Sign up
            </span>
          </div>
          <div className="w-full p-2 mt-4">
            <Button
              label="Login"
              _className="text-main w-full bg-surface-background hover:bg-accent-hover disabled:bg-gray-600"
              icon={<TbLogin2 className="text-white" size={24} />}
              loading={isPending}
              type="button"
              onClick={formik.handleSubmit}
            />
          </div>
        </form>
        <p className="text-gray-500 text-center mt-42">
          my-health-my-life@2025. All rights reserved.
        </p>
      </div>
    </div>
  );
}
