import TextField from "../../components/inputs";
import Button from "../../components/button";
import { TbLogin2 } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import onboardingSvg from "../../components/icons/onboarding.svg";
import healthProfileSvg from "../../components/icons/health-profile.svg"; // Consider replacing with health-related SVG
import { useAuthContext } from "../../context/auth-context";
import { toast } from "react-toastify";
import { useState } from "react";
import { SignupSchema, initialHealthInfoValue } from "./schema";
import { useLoading } from "../../context/LoadingContext";
import { useAddHealthProfile } from "../../hooks/useHealthProfile";

export default function Signup() {
  const { useRegister, setTokens } = useAuthContext();
  const { mutateAsync: addHealthProfile } = useAddHealthProfile();
  const { mutateAsync: registerUser, isPending } = useRegister();
  const { showLoading, hideLoading } = useLoading();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
      fullname: "",
      confirmPassword: "",
      respiratoryConditions: initialHealthInfoValue.respiratoryConditions,
      emergencyContacts: initialHealthInfoValue.emergencyContacts,
      location: {},
    },
    validationSchema: SignupSchema,
    onSubmit: async () => {},
  });

  async function savePersonalInfo() {
    try {
      showLoading("Saving personal info...");
      const payload = {
        name: formik.values.fullname,
        email: formik.values.email,
        password: formik.values.password,
        location: formik.values.location,
      };
      const result = await registerUser(payload);
      const response = result?.data;
      if (response?.success) {
        setTokens(response?.data?.accessToken);
        toast.success(response?.message);
      }
      setStep(2);
      return;
    } catch (error) {
      toast.error("An error occurred while saving personal info");
    } finally {
      hideLoading();
    }
  }

  async function saveHealthProfile() {
    try {
      showLoading("Saving health profile...");
      const healthPayload = {
        respiratoryConditions: formik.values.respiratoryConditions,
        emergencyContacts: formik.values.emergencyContacts,
      };

      const result = await addHealthProfile(healthPayload);
      const response = result?.data;
      if (response?.success) {
        toast.success(response?.message);
        navigate("/weather-health/dashboard");
      }
    } catch (error) {
      toast.error("An error occurred while saving health profile");
    } finally {
      hideLoading();
    }
  }

  function validateStep1() {
    let isValid = true;
    if (formik.errors.fullname || !formik.values.fullname) {
      isValid = false;
    }
    if (formik.errors.email || !formik.values.email) {
      isValid = false;
    }
    if (formik.errors.password || !formik.values.password) {
      isValid = false;
    }
    if (formik.errors.confirmPassword || !formik.values.confirmPassword) {
      isValid = false;
    }
    return isValid;
  }

  function validateStep2() {
    let isValid = true;
    if (
      formik.errors.respiratoryConditions ||
      !formik.values.respiratoryConditions
    ) {
      isValid = false;
    }
    if (
      formik.errors.emergencyContacts ||
      !formik.values.emergencyContacts?.length
    ) {
      isValid = false;
    }
    return isValid;
  }

  const addEmergencyContact = () => {
    formik.setFieldValue("emergencyContacts", [
      ...formik.values.emergencyContacts,
      {
        name: "",
        relationship: "",
        phone: "",
        email: "",
        isEmergencyContact: false,
      },
    ]);
  };

  const removeEmergencyContact = (index: number) => {
    formik.setFieldValue(
      "emergencyContacts",
      formik.values.emergencyContacts.filter((_, i) => i !== index)
    );
  };

  return (
    <div className="flex items-start justify-between h-screen p-6 gap-8 bg-primary-background overflow-hidden">
      {step === 1 ? (
        <>
          <div className="w-1/3 h-full hidden items-center justify-center md:flex">
            <div>
              <img src={onboardingSvg} />
            </div>
          </div>
          <div className="flex flex-col gap-[10px] w-full md:w-1/2">
            <div className="text-text-primary text-center">
              <h1 className="text-4xl mb-2 font-family-heading">Get started</h1>
              <p className="font-family-heading">
                Enter your details to register
              </p>
            </div>
            <form className="flex flex-col gap-4 mt-4">
              <TextField
                type="text"
                placeholder="Enter full name"
                value={formik.values.fullname}
                name="fullname"
                onChange={formik.handleChange}
                handleBlur={formik.handleBlur}
                label="Full name"
                required
                error={
                  formik.touched.fullname && formik.errors.fullname
                    ? formik.errors.fullname
                    : ""
                }
              />
              <TextField
                type="email"
                placeholder="Enter your email"
                value={formik.values.email}
                name="email"
                onChange={formik.handleChange}
                handleBlur={formik.handleBlur}
                label="Email"
                required
                error={
                  formik.touched.email && formik.errors.email
                    ? formik.errors.email
                    : ""
                }
              />
              <TextField
                type="password"
                placeholder="Enter your password"
                value={formik.values.password}
                name="password"
                onChange={formik.handleChange}
                handleBlur={formik.handleBlur}
                label="Password"
                required
                error={
                  formik.touched.password && formik.errors.password
                    ? formik.errors.password
                    : ""
                }
              />
              <TextField
                type="password"
                placeholder="Confirm password"
                value={formik.values.confirmPassword}
                name="confirmPassword"
                onChange={formik.handleChange}
                handleBlur={formik.handleBlur}
                label="Confirm Password"
                required
                error={
                  formik.touched.confirmPassword &&
                  formik.errors.confirmPassword
                    ? formik.errors.confirmPassword
                    : ""
                }
              />
              <div className="p-2 -mt-2 text-sm font-family-heading">
                <span
                  className="cursor-pointer hover:text-hover font-family-main"
                  onClick={() => navigate("/login")}
                >
                  Already have an account? Login
                </span>
              </div>
              <div className="w-full p-2 -mt-2 md:mt-4">
                <Button
                  label="Proceed"
                  _className="text-main w-full font-family-main bg-surface-background hover:bg-accent-hover disabled:bg-gray-600"
                  loading={isPending}
                  type="button"
                  onClick={savePersonalInfo}
                  disabled={!validateStep1()}
                />
              </div>
            </form>
          </div>
        </>
      ) : (
        <>
          <div className="w-1/3 h-full hidden items-center justify-center md:flex">
            <div>
              <img src={healthProfileSvg} />
            </div>
          </div>
          <div className="flex flex-col gap-[10px] h-full  w-full md:w-1/2">
            <div className="text-text-primary text-center">
              <h1 className="text-4xl mb-2 font-family-heading">
                Health Profile
              </h1>
              <p className="font-family-heading">Provide your health details</p>
            </div>
            <form className="flex flex-col gap-2 mt-4 h-full overflow-y-scroll">
              <div className="p-2">
                <label className="text-md text-text-primary font-family-main">
                  Respiratory Conditions
                </label>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2">
                    <input
                      name="respiratoryConditions.asthma"
                      type="checkbox"
                      checked={formik.values.respiratoryConditions.asthma}
                      onChange={(e) =>
                        formik.setFieldValue(
                          "respiratoryConditions.asthma",
                          e.target.checked
                        )
                      }
                      onBlur={formik.handleBlur}
                    />
                    Asthma
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      name="respiratoryConditions.copd"
                      type="checkbox"
                      checked={formik.values.respiratoryConditions.copd}
                      onChange={(e) =>
                        formik.setFieldValue(
                          "respiratoryConditions.copd",
                          e.target.checked
                        )
                      }
                      onBlur={formik.handleBlur}
                    />
                    COPD
                  </label>
                  <TextField
                    type="text"
                    placeholder="Enter allergies (comma-separated)"
                    value={formik.values.respiratoryConditions.allergies.join(
                      ", "
                    )}
                    onChange={(e) =>
                      formik.setFieldValue(
                        "respiratoryConditions.allergies",
                        e.target.value
                          ? e.target.value.split(",").map((s) => s.trim())
                          : []
                      )
                    }
                    handleBlur={formik.handleBlur}
                    label="Allergies"
                    name="respiratoryConditions.allergies"
                  />
                  <TextField
                    type="text"
                    placeholder="Enter other conditions (comma-separated)"
                    value={formik.values.respiratoryConditions.other.join(", ")}
                    onChange={(e) =>
                      formik.setFieldValue(
                        "respiratoryConditions.other",
                        e.target.value
                          ? e.target.value.split(",").map((s) => s.trim())
                          : []
                      )
                    }
                    handleBlur={formik.handleBlur}
                    label="Other Conditions"
                    name="respiratoryConditions.other"
                  />
                </div>
              </div>
              <div className="p-2">
                <label className="text-md text-text-primary font-family-main ">
                  Emergency Contacts
                </label>
                {formik.values.emergencyContacts.map((contact, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-2 mb-4 border border-gray-300 p-4 rounded"
                  >
                    <TextField
                      type="text"
                      placeholder="Enter contact name"
                      value={contact.name}
                      name={`emergencyContacts[${index}].name`}
                      onChange={formik.handleChange}
                      handleBlur={formik.handleBlur}
                      label="Name"
                      required
                    />
                    <TextField
                      type="text"
                      placeholder="Enter relationship"
                      value={contact.relationship}
                      name={`emergencyContacts[${index}].relationship`}
                      onChange={formik.handleChange}
                      handleBlur={formik.handleBlur}
                      label="Relationship"
                      required
                    />
                    <TextField
                      type="tel"
                      placeholder="Enter phone number"
                      value={contact.phone}
                      name={`emergencyContacts[${index}].phone`}
                      onChange={formik.handleChange}
                      handleBlur={formik.handleBlur}
                      label="Phone"
                      required
                    />
                    <TextField
                      type="email"
                      placeholder="Enter email"
                      value={contact.email}
                      name={`emergencyContacts[${index}].email`}
                      onChange={formik.handleChange}
                      handleBlur={formik.handleBlur}
                      label="Email"
                      required
                    />
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={contact.isEmergencyContact}
                        onChange={(e) =>
                          formik.setFieldValue(
                            `emergencyContacts[${index}].isEmergencyContact`,
                            e.target.checked
                          )
                        }
                        onBlur={formik.handleBlur}
                        name={`emergencyContacts[${index}].isEmergencyContact`}
                      />
                      Primary Emergency Contact
                    </label>
                    {formik.values.emergencyContacts.length > 1 && (
                      <Button
                        label="Remove Contact"
                        _className="text-red-500 max-w-max font-family-main bg-gray-200 hover:bg-gray-300"
                        type="button"
                        onClick={() => removeEmergencyContact(index)}
                      />
                    )}
                  </div>
                ))}
                <Button
                  label="Add Emergency Contact"
                  _className="max-w-max font-family-main bg-accent hover:bg-accent-hover"
                  textColor="text-black"
                  type="button"
                  onClick={addEmergencyContact}
                />
                {formik.touched.emergencyContacts &&
                  formik.errors.emergencyContacts && (
                    <span className="text-sm text-error pl-2">
                      {typeof formik.errors.emergencyContacts === "string"
                        ? formik.errors.emergencyContacts
                        : ""}
                    </span>
                  )}
              </div>
              <Button
                label="Complete Registration"
                _className="text-main w-full font-family-main bg-surface-background hover:bg-accent-hover disabled:bg-gray-600"
                icon={<TbLogin2 className="text-white" size={24} />}
                loading={isPending}
                type="button"
                disabled={!validateStep2()}
                onClick={saveHealthProfile}
              />
            </form>
          </div>
        </>
      )}
    </div>
  );
}
