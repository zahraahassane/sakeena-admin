import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useRequestPasswordResetMutation } from "../Api/api";
import TurnstileWidget, { TURNSTILE_FIELD } from "@/components/TurnstileWidget";
import AuthCard, { authButtonClass, authInputClass } from "./AuthCard";
import { getApiErrorMessage } from "@/utils/apiError";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const turnstileRef = useRef(null);
  const [requestReset, { isLoading }] = useRequestPasswordResetMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await requestReset({
        email: email.trim().toLowerCase(),
        [TURNSTILE_FIELD]: captchaToken,
      }).unwrap();
      setSent(true);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not send the email. Please try again."));
    } finally {
      // Turnstile tokens are single-use.
      setCaptchaToken("");
      turnstileRef.current?.reset();
    }
  };

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <p className="text-center text-gray-600 mb-8">
          If an account exists for <strong>{email.trim()}</strong>, we have sent
          a link to reset your password. It may take a few minutes to arrive.
          Check your spam folder too.
        </p>
        <Link to="/login" className={`${authButtonClass} block text-center`}>
          Back to login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot password"
      subtitle="Enter your email and we will send you a link to set a new password."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            className={authInputClass}
          />
        </div>

        <div className="flex justify-center">
          <TurnstileWidget ref={turnstileRef} onVerify={setCaptchaToken} />
        </div>

        {error && <p className="text-sm text-red-600 text-center">{error}</p>}

        <button type="submit" disabled={isLoading || !captchaToken} className={authButtonClass}>
          {isLoading ? "Sending..." : "Send reset link"}
        </button>

        <p className="text-center text-sm">
          <Link to="/login" className="text-primary hover:underline">
            Back to login
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
