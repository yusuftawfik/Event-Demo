import { useState, type FormEvent } from "react";
import BannerButton from "../components/BannerButton";
import PageHeader from "../components/PageHeader";
import TextField from "../components/TextField";
import { useAuthStore } from "../store/authStore";

/** The backend rejects nicknames longer than this (AuthService.MAX_NICKNAME_LENGTH). */
const MAX_USERNAME_LENGTH = 30;

type FieldName = "name" | "cicId" | "username";
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.cicId.trim()) errors.cicId = "Please enter your CIC ID.";

  const username = values.username.trim();
  if (!username) {
    errors.username = "Please choose a username.";
  } else if (username.length > MAX_USERNAME_LENGTH) {
    errors.username = `Username must be at most ${MAX_USERNAME_LENGTH} characters.`;
  }
  return errors;
}

/** Figma frame: "iPhone 16 & 17 Pro - 3" (Registration). */
export default function RegistrationPage() {
  const setProfile = useAuthStore((state) => state.setProfile);

  const [values, setValues] = useState<Values>({ name: "", cicId: "", username: "" });
  const [errors, setErrors] = useState<Errors>({});

  function handleChange(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setProfile({
      name: values.name.trim(),
      cicId: values.cicId.trim(),
      username: values.username.trim(),
    });
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[37px] pb-10">
      <PageHeader title="Registration" />

      <form onSubmit={handleSubmit} noValidate>
        <div className="mt-[72px]">
          <TextField
            label="Name"
            placeholder="Enter real name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => handleChange("name", event.target.value)}
            error={errors.name}
          />
        </div>

        <div className="mt-[18px]">
          <TextField
            label="CIC ID"
            placeholder="Enter ID"
            autoComplete="off"
            value={values.cicId}
            onChange={(event) => handleChange("cicId", event.target.value)}
            error={errors.cicId}
          />
        </div>

        <div className="mt-[29px]">
          <TextField
            label="Username"
            placeholder="Enter username"
            autoComplete="off"
            maxLength={MAX_USERNAME_LENGTH + 10}
            value={values.username}
            onChange={(event) => handleChange("username", event.target.value)}
            error={errors.username}
          />
        </div>

        <div className="mt-[72px]">
          <BannerButton type="submit">Register</BannerButton>
        </div>
      </form>
    </main>
  );
}
