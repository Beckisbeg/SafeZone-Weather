import * as Yup from "yup";

export const SignupSchema = Yup.object().shape({
  fullname: Yup.string().required("Full name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  location: Yup.string().optional(),
  password: Yup.string()
    .min(6, "Password too short")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
  respiratoryConditions: Yup.object()
    .shape({
      asthma: Yup.boolean().required("Asthma status is required"),
      copd: Yup.boolean().required("COPD status is required"),
      allergies: Yup.array()
        .of(Yup.string().required("Allergy must be a non-empty string"))
        .required("Allergies list is required"),
      other: Yup.array()
        .of(Yup.string().required("Other condition must be a non-empty string"))
        .required("Other conditions list is required"),
    })
    .required("Respiratory conditions are required"),
  emergencyContacts: Yup.array()
    .of(
      Yup.object().shape({
        name: Yup.string().required("Contact name is required"),
        relationship: Yup.string().required("Relationship is required"),
        phone: Yup.string().required("Phone number is required"),
        email: Yup.string()
          .email("Invalid email format")
          .required("Email is required"),
        isEmergencyContact: Yup.boolean().required(
          "Emergency contact status is required"
        ),
      })
    )
    .required("Emergency contacts list is required")
    .min(1, "At least one emergency contact is required"),
});

export const LocationSchema = Yup.object().shape({
  country: Yup.object()
    .shape({
      label: Yup.string().required("Country label is required"),
      value: Yup.string().required("Country code is required"),
      name: Yup.string().required("Country name is required"),
      isoCode: Yup.string().required("Country ISO code is required"),
      flag: Yup.string().required("Country flag is required"),
      phonecode: Yup.string().required("Country phone code is required"),
      currency: Yup.string().required("Country currency is required"),
      latitude: Yup.string().required("Country latitude is required"),
      longitude: Yup.string().required("Country longitude is required"),
      timezones: Yup.array()
        .of(
          Yup.object().shape({
            zoneName: Yup.string().required("Timezone name is required"),
            gmtOffset: Yup.number().required("GMT offset is required"),
            gmtOffsetName: Yup.string().required("GMT offset name is required"),
            abbreviation: Yup.string().required(
              "Timezone abbreviation is required"
            ),
            tzName: Yup.string().required("Timezone name is required"),
          })
        )
        .required("Timezones are required")
        .min(1, "At least one timezone is required"),
    })
    .required("Country is required"),
  state: Yup.object()
    .shape({
      label: Yup.string().required("State label is required"),
      value: Yup.string().required("State code is required"),
      name: Yup.string().required("State name is required"),
      countryCode: Yup.string().required("Country code is required"),
      stateCode: Yup.string().required("State code is required"),
      latitude: Yup.string().nullable(), // Made nullable to align with Signup component
      longitude: Yup.string().nullable(), // Made nullable to align with Signup component
    })
    .required("State is required"),
  city: Yup.object()
    .shape({
      label: Yup.string().required("City label is required"),
      value: Yup.string().required("City code is required"),
      name: Yup.string().required("City name is required"),
      countryCode: Yup.string().required("Country code is required"),
      stateCode: Yup.string().required("State code is required"),
      latitude: Yup.string().nullable(), // Made nullable to align with Signup component
      longitude: Yup.string().nullable(), // Made nullable to align with Signup component
    })
    .required("City is required"),
});

export const initialCountryValue = {
  label: "",
  value: "",
  name: "",
  isoCode: "",
  flag: "",
  phonecode: "",
  currency: "",
  latitude: "",
  longitude: "",
  timezones: [
    {
      zoneName: "",
      gmtOffset: "",
      gmtOffsetName: "",
      abbreviation: "",
      tzName: "",
    },
  ],
};

export const initialStateValue = {
  label: "",
  value: "",
  name: "",
  countryCode: "",
  stateCode: "",
  latitude: "",
  longitude: "",
};

export const initialHealthInfoValue = {
  respiratoryConditions: {
    asthma: false,
    copd: false,
    allergies: [],
    other: [],
  },
  emergencyContacts: [
    {
      name: "",
      relationship: "",
      phone: "",
      email: "",
      isEmergencyContact: false,
    },
  ],
};
