import backgroundImage from "../assets/img/login.png";
import logo from "../assets/img/logo.png";

/** The centered card on the login background, shared by the sign-in pages. */
export default function AuthCard({ title, subtitle, children }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="w-full max-w-md bg-[white] rounded-2xl shadow-lg p-8">
        <div className="flex justify-center mb-8">
          <img src={logo} alt="" />
        </div>
        <h1 className="text-3xl font-bold text-center text-primary mb-2">
          {title}
        </h1>
        {subtitle && (
          <p className="text-center text-gray-600 mb-8">{subtitle}</p>
        )}
        {children}
      </div>
    </div>
  );
}

export const authInputClass =
  "w-full px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition";

export const authButtonClass =
  "w-full bg-gradient-to-b from-[#205A60] to-[#3B8F97] text-white font-semibold py-3 rounded-full transition duration-200 disabled:opacity-50";
