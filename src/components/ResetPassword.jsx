import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useConfirmPasswordResetMutation } from "../Api/api";
import AuthCard, { authButtonClass, authInputClass } from "./AuthCard";
import { getApiErrorMessage, getFieldErrors } from "@/utils/apiError";

const PasswordInput = ({ id, label, value, onChange, show, onToggle }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        autoComplete="new-password"
        className={authInputClass}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  </div>
);

export default function ResetPassword() {
  const { uid, token } = useParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [linkExpired, setLinkExpired] = useState(false);
  const [done, setDone] = useState(false);
  const [confirmReset, { isLoading }] = useConfirmPasswordResetMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    try {
      await confirmReset({
        uid,
        token,
        new_password: password,
        re_new_password: confirm,
      }).unwrap();
      setDone(true);
    } catch (err) {
      const fields = getFieldErrors(err);
      if (fields.uid || fields.token) {
        setLinkExpired(true);
      } else {
        setError(
          fields.new_password ||
            fields.re_new_password ||
            getApiErrorMessage(err, "Could not reset your password. Please try again."),
        );
      }
    }
  };

  if (done) {
    return (
      <AuthCard title="Password updated">
        <p className="text-center text-gray-600 mb-8">
          Your password has been changed. You can now log in with your new password.
        </p>
        <Link to="/login" className={`${authButtonClass} block text-center`}>
          Go to login
        </Link>
      </AuthCard>
    );
  }

  if (linkExpired) {
    return (
      <AuthCard title="Link expired">
        <p className="text-center text-gray-600 mb-8">
          This reset link has expired or was already used. Request a new one.
        </p>
        <Link to="/forgot-password" className={`${authButtonClass} block text-center`}>
          Send a new link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Set a new password" subtitle="Choose a new password for your account.">
      <form onSubmit={handleSubmit} className="space-y-6">
        <PasswordInput
          id="new-password"
          label="New password"
          value={password}
          onChange={setPassword}
          show={show}
          onToggle={() => setShow((s) => !s)}
        />
        <PasswordInput
          id="confirm-password"
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
          show={show}
          onToggle={() => setShow((s) => !s)}
        />

        {error && <p className="text-sm text-red-600 text-center">{error}</p>}

        <button type="submit" disabled={isLoading} className={authButtonClass}>
          {isLoading ? "Saving..." : "Save new password"}
        </button>
      </form>
    </AuthCard>
  );
}
