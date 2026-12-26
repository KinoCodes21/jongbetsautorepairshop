"use client";

import Link from "next/link";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
// Keep in sync with LoginForm.js so both pages line up.
const cardSize =
  "min-h-[41rem] max-w-[480px] lg:h-[clamp(33rem,78svh,45rem)] lg:min-h-0 lg:w-[clamp(24rem,25vw,30rem)]";

export default function SignupForm() {
  // Lets the browser block submit and show the message when the two differ.
  function checkPasswordsMatch(event) {
    const { password, confirmPassword } = event.currentTarget.elements;
    confirmPassword.setCustomValidity(
      password.value === confirmPassword.value ? "" : "Passwords don’t match",
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    // TODO: connect to the sign up API.
  }

  return (
    <form
      onInput={checkPasswordsMatch}
      onSubmit={handleSubmit}
      className={`${cardSize} mx-auto flex w-full flex-col justify-between gap-1 rounded-[20px] border-[3px] border-brand bg-black/30 px-6 py-[clamp(1.125rem,3svh,2rem)] sm:px-10`}
    >
      <div className="text-center font-bold">
        <h2 className="text-[clamp(1.75rem,4svh,2.5rem)] leading-tight">Sign Up</h2>
        <p className="text-lg leading-tight text-brand">Create your account</p>
      </div>

      <div className="grid grid-cols-2 gap-x-5">
        <Field id="firstName" label="First name" autoComplete="given-name" />
        <Field id="lastName" label="Last name" autoComplete="family-name" />
      </div>
      <Field
        id="phone"
        label="Phone Number"
        type="tel"
        placeholder="09XX XXX XXXX"
        pattern="09[0-9]{2} ?[0-9]{3} ?[0-9]{4}"
        title="11-digit mobile number, like 0912 345 6789"
        autoComplete="tel-national"
      />
      <Field
        id="password"
        label="Create Password"
        type="password"
        autoComplete="new-password"
      />
      <Field
        id="confirmPassword"
        label="Confirm Password"
        type="password"
        autoComplete="new-password"
      />

      <div className="mx-auto flex w-full max-w-72 flex-col gap-[clamp(0.625rem,2svh,1.25rem)]">
        {/* TODO: replace this block with the real reCAPTCHA widget. */}
        <label className="flex h-11 cursor-pointer items-center gap-3 rounded-[5px] bg-white px-4 text-sm font-semibold text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
          <input
            type="checkbox"
            name="notRobot"
            required
            className="size-6 cursor-pointer accent-black outline-none"
          />
          I’m not a robot
          <RecaptchaMark className="ml-auto size-7" />
        </label>

        <button
          type="submit"
          className={`h-10 cursor-pointer rounded-md bg-brand text-lg font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 ${focusRing}`}
        >
          Sign Up
        </button>
      </div>

      <div>
        <p className="text-center text-sm">
          Already have an account?{" "}
          <Link
            href="/"
            className={`whitespace-nowrap rounded-sm font-bold text-brand underline hover:no-underline ${focusRing}`}
          >
            Log in
          </Link>
        </p>
        <p className="mt-1 text-center text-sm font-bold">OR</p>

        {/* TODO: connect to Google sign-up. */}
        <button
          type="button"
          className={`mx-auto mt-[clamp(0.375rem,1.2svh,0.75rem)] flex h-11 w-full max-w-72 cursor-pointer items-center gap-4 rounded-[10px] bg-white px-4 text-base font-semibold text-black transition-colors hover:bg-zinc-200 ${focusRing}`}
        >
          <GoogleMark className="size-7 shrink-0" />
          <span className="flex-1">Sign up with Google</span>
        </button>
      </div>
    </form>
  );
}

function Field({ id, label, ...inputProps }) {
  return (
    <div>
      <label htmlFor={id} className="block text-base leading-tight font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        placeholder={label}
        required
        className="w-full border-b border-brand bg-transparent py-0.5 font-roboto text-base font-light text-white outline-none transition-shadow placeholder:text-white/60 focus:shadow-[0_1px_0_0_var(--color-brand)] autofill:[-webkit-text-fill-color:#fff] autofill:[transition:background-color_9999s]"
        {...inputProps}
      />
    </div>
  );
}

function RecaptchaMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="4" aria-hidden="true" className={className}>
      <path d="M4 12a8 8 0 0 1 8-8" stroke="#4285f4" />
      <path d="M12 4a8 8 0 0 1 8 8" stroke="#1c3aa9" />
      <path d="M20 12a8 8 0 0 1-14 5.3" stroke="#ababab" />
      <path d="M15 12h9V4z" fill="#1c3aa9" />
    </svg>
  );
}

function GoogleMark({ className }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
