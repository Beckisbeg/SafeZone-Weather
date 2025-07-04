import Button from "../../components/button";
import { useFormik } from "formik";
import { Country, State, City } from "country-state-city";
import { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import {
  initialCountryValue,
  initialStateValue,
  LocationSchema,
} from "../signup/schema";
import { useCheckWeather } from "../../hooks/useWeather";
import { toast } from "react-toastify";
import { useLocationStore, useWeatherStore } from "../../store/store";
import { useNavigate } from "react-router-dom";

export const customSelectStyles = {
  control: (provided: any) => ({
    ...provided,
    border: "none",
    paddingTop: "6px", // Padding inside the control
    paddingBottom: "6px", // Padding inside the control
    paddingLeft: "2px", // Padding inside the control
    paddingRight: "2px", // Padding inside the control
  }),
};

export default function CheckWeather() {
  const navigate = useNavigate();
  const { mutateAsync: checkWeatherCondition, isPending } = useCheckWeather();
  const setLocation = useLocationStore((state) => state.setLocation);
  const setWeatherCondition = useWeatherStore(
    (state) => state.setWeatherCondition
  );
  const [states, setStates] = useState<
    {
      label: string;
      value: string;
      name: string;
      countryCode: string;
      stateCode: string;
      latitude?: string | null;
      longitude?: string | null;
    }[]
  >([]);

  const [cities, setCities] = useState<
    {
      label: string;
      value: string;
      name: string;
      countryCode: string;
      stateCode: string;
      latitude?: string | null;
      longitude?: string | null;
    }[]
  >([]);

  const countries = useMemo(() => {
    return Country.getAllCountries().map((country) => {
      return {
        label: country.name,
        value: country.isoCode,
        ...country,
      };
    });
  }, []);

  const formik = useFormik({
    initialValues: {
      country: initialCountryValue,
      city: initialStateValue,
      state: initialStateValue,
    },
    validationSchema: LocationSchema,
    onSubmit: async (values) => {
      const weatherPayload = {
        latitude: parseFloat(values?.city?.latitude),
        longitude: parseFloat(values?.city?.longitude),
        locationName: values?.city?.name,
      };
      const result = await checkWeatherCondition(weatherPayload);
      if (result.status === 200) {
        const location = result?.data?.statusCode?.location;
        const weather = result?.data?.statusCode?.current;
        const weatherData = {
          condition: weather?.condition,
          temperature: weather?.temp_c,
          humidity: weather?.humidity,
          last_updated: weather?.last_updated,
          cloud: weather?.cloud,
        };
        const responseMessage = result?.data?.data;
        setLocation(location);
        setWeatherCondition(weatherData);
        toast.success(responseMessage);
        navigate("/weather-health/dashboard");
      } else {
        toast.error("Something went wrong, please try again later");
      }
    },
  });

  useEffect(() => {
    if (formik.values.country) {
      const countryStates = State.getStatesOfCountry(
        formik.values.country?.value
      ).map((state) => ({
        label: state.name,
        value: state.isoCode,
        name: state.name,
        countryCode: state.countryCode,
        stateCode: state.isoCode,
        latitude: state.latitude,
        longitude: state.longitude,
      }));
      setStates(countryStates);
    }
  }, [formik.values.country]);

  useEffect(() => {
    if (formik.values.state && formik.values.country) {
      const stateCities = City.getCitiesOfState(
        formik.values.country.value,
        formik.values.state.value
      ).map((city) => ({
        label: city.name,
        value: city.name,
        ...city,
      }));
      setCities(stateCities);
    }
  }, [formik.values.state]);

  return (
    <div className="flex w-full h-screen items-start mt-24 justify-center gap-8 bg-white overflow-hidden">
      <div className="flex flex-col gap-[10px] max-w-max bg-white">
        <div className="text-text-primary text-center">
          <h1 className="text-4xl mb-2 font-family-heading">
            Check Weather Conditions
          </h1>
          <p className="font-family-heading">Provide your location details</p>
        </div>
        <form className="flex flex-col gap-2 mt-4">
          <div className="p-2">
            <label htmlFor="country">Country</label>
            <Select
              id="country"
              name="country"
              options={countries as any}
              value={formik.values.country}
              onChange={(value) => {
                formik.setFieldValue("country", value);
              }}
              onBlur={formik.handleBlur}
              className={`mt-1 border rounded ${
                formik.errors?.country?.name
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              styles={customSelectStyles}
            />
          </div>
          <div className="p-2">
            <label htmlFor="state">State</label>
            <Select
              id="state"
              name="state"
              options={states as any}
              value={formik.values.state}
              onChange={(value) => {
                formik.setFieldValue("state", value);
              }}
              onBlur={formik.handleBlur}
              className={`mt-1 border rounded ${
                formik.errors?.state?.name
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              styles={customSelectStyles}
            />
          </div>
          <div className="p-2">
            <label htmlFor="city">City</label>
            <Select
              id="city"
              name="city"
              options={cities as any}
              value={formik.values.city}
              onChange={(value) => {
                formik.setFieldValue("city", value);
              }}
              onBlur={formik.handleBlur}
              className={`mt-1 border rounded ${
                formik.errors?.city?.name ? "border-red-500" : "border-gray-300"
              }`}
              styles={customSelectStyles}
            />
          </div>
          <div className="w-full flex items-center justify-between p-2 -mt-2 md:mt-4">
            <Button
              label="Check"
              _className="text-main w-full font-family-main bg-surface-background hover:bg-accent-hover disabled:bg-gray-600"
              loading={isPending}
              type="button"
              onClick={formik.handleSubmit}
              disabled={!formik.isValid}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
