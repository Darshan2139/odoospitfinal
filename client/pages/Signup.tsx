import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Check, X } from "lucide-react";

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role") || "warehouse-staff";
  const [step, setStep] = useState<"signup" | "verify">("signup");
  const [role, setRole] = useState(roleParam);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [formData, setFormData] = useState({
    loginId: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const passwordRequirements = {
    minLength: formData.password.length >= 8,
    hasUppercase: /[A-Z]/.test(formData.password),
    hasLowercase: /[a-z]/.test(formData.password),
    hasSpecialChar: /[!@#$%^&*]/.test(formData.password),
  };

  const isPasswordValid = Object.values(passwordRequirements).every(Boolean);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.loginId.length < 6 || formData.loginId.length > 12) {
      newErrors.loginId = "Login ID must be between 6-12 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!isPasswordValid) {
      newErrors.password =
        "Password must be at least 8 characters with uppercase, lowercase, and special character";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginId: formData.loginId,
          email: formData.email,
          password: formData.password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ submit: data.message || "Signup failed" });
        return;
      }

      if (data.requiresEmailVerification) {
        setEmail(formData.email);
        setStep("verify");
      }
    } catch (err) {
      setErrors({ submit: "An error occurred. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      setErrors({ otp: "Please enter a valid 6-digit OTP" });
      return;
    }

    setOtpLoading(true);

    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ otp: data.message || "Verification failed" });
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setErrors({ otp: "An error occurred. Please try again." });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setOtpLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setErrors({});
        setOtp("");
        alert("OTP has been resent to your email");
      }
    } catch (err) {
      setErrors({ submit: "Failed to resend OTP" });
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 overflow-hidden relative flex items-center justify-center p-4">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute -top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-4000"></div>

        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(0deg, transparent 24%, rgba(79, 172, 254, 0.05) 25%, rgba(79, 172, 254, 0.05) 26%, transparent 27%, transparent 74%, rgba(79, 172, 254, 0.05) 75%, rgba(79, 172, 254, 0.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(79, 172, 254, 0.05) 25%, rgba(79, 172, 254, 0.05) 26%, transparent 27%, transparent 74%, rgba(79, 172, 254, 0.05) 75%, rgba(79, 172, 254, 0.05) 76%, transparent 77%, transparent)",
            backgroundSize: "50px 50px",
          }}
        ></div>

        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400 rounded-full opacity-40 animate-float"></div>
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-blue-400 rounded-full opacity-30 animate-float animation-delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-2.5 h-2.5 bg-purple-400 rounded-full opacity-35 animate-float animation-delay-2000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/50">
              SM
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              StockMaster
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8 animate-slide-up">
          <h1 className="text-2xl font-bold gradient-text mb-2">
            {step === "signup" ? "Create Account" : "Verify Email"}
          </h1>
          <p className="text-blue-300">
            {step === "signup"
              ? "Join StockMaster to manage your inventory"
              : "We sent a verification code to your email"}
          </p>
        </div>

        {/* Signup Form Container */}
        <div className="glass-effect-lg p-8 animate-slide-up">
          {/* Error Message */}
          {errors.submit && (
            <div className="bg-red-500/10 border border-red-400/50 rounded-lg p-3 mb-6 text-red-300 text-sm">
              {errors.submit}
            </div>
          )}

          {step === "signup" ? (
            /* Signup Form */
            <form onSubmit={handleSignupSubmit} className="space-y-6">
              {/* Role Selection */}
              <div>
                <label className="text-sm font-medium text-blue-300 mb-2 block">
                  Select Your Role
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("warehouse-staff")}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-300 ${
                      role === "warehouse-staff"
                        ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50"
                        : "bg-slate-700/40 backdrop-blur border border-blue-400/30 text-blue-300 hover:border-blue-400/60"
                    }`}
                  >
                    Warehouse Staff
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("inventory-manager")}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-300 ${
                      role === "inventory-manager"
                        ? "bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg shadow-purple-500/50"
                        : "bg-slate-700/40 backdrop-blur border border-blue-400/30 text-blue-300 hover:border-blue-400/60"
                    }`}
                  >
                    Inventory Manager
                  </button>
                </div>
              </div>

              {/* Login ID */}
              <div>
                <label className="text-sm font-medium text-cyan-400 mb-2 block">
                  Login ID (6-12 characters) *
                </label>
                <input
                  type="text"
                  placeholder="Enter your login ID"
                  value={formData.loginId}
                  onChange={(e) =>
                    setFormData({ ...formData, loginId: e.target.value })
                  }
                  className={`w-full px-4 py-2 bg-slate-700/40 backdrop-blur rounded-lg focus:outline-none focus:ring-2 transition-all duration-300 text-blue-100 placeholder-blue-400/50 ${
                    errors.loginId ? "border-2 border-red-400/50 focus:ring-red-400/50" : "border border-cyan-400/30 focus:ring-cyan-400/50"
                  }`}
                />
                {errors.loginId && (
                  <p className="text-red-400 text-sm mt-1">{errors.loginId}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium text-cyan-400 mb-2 block">
                  Email Address *
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className={`w-full px-4 py-2 bg-slate-700/40 backdrop-blur rounded-lg focus:outline-none focus:ring-2 transition-all duration-300 text-blue-100 placeholder-blue-400/50 ${
                    errors.email ? "border-2 border-red-400/50 focus:ring-red-400/50" : "border border-cyan-400/30 focus:ring-cyan-400/50"
                  }`}
                />
                {errors.email && (
                  <p className="text-red-400 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="text-sm font-medium text-cyan-400 mb-2 block">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full px-4 py-2 pr-10 bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400/50 text-blue-100 placeholder-blue-400/50 transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-300 hover:text-cyan-400 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Requirements */}
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-blue-300">
                    {passwordRequirements.minLength ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <X className="w-4 h-4 text-red-400" />
                    )}
                    <span>At least 8 characters</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-blue-300">
                    {passwordRequirements.hasUppercase ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <X className="w-4 h-4 text-red-400" />
                    )}
                    <span>Uppercase letter</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-blue-300">
                    {passwordRequirements.hasLowercase ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <X className="w-4 h-4 text-red-400" />
                    )}
                    <span>Lowercase letter</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-blue-300">
                    {passwordRequirements.hasSpecialChar ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <X className="w-4 h-4 text-red-400" />
                    )}
                    <span>Special character (!@#$%^&*)</span>
                  </div>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-sm font-medium text-cyan-400 mb-2 block">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, confirmPassword: e.target.value })
                    }
                    className={`w-full px-4 py-2 pr-10 bg-slate-700/40 backdrop-blur rounded-lg focus:outline-none focus:ring-2 transition-all duration-300 text-blue-100 placeholder-blue-400/50 ${
                      errors.confirmPassword ? "border-2 border-red-400/50 focus:ring-red-400/50" : "border border-cyan-400/30 focus:ring-cyan-400/50"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-300 hover:text-cyan-400 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-400 text-sm mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full gradient-button disabled:opacity-50 py-2"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

              {/* Login Link */}
              <p className="text-center text-sm text-blue-300">
                Already have an account?{" "}
                <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
                  Login here
                </Link>
              </p>
            </form>
          ) : (
            /* Email Verification Form */
            <form onSubmit={handleVerifyEmail} className="space-y-6">
              <div>
                <p className="text-sm text-blue-300 mb-4">
                  Email: <span className="font-medium text-cyan-400">{email}</span>
                </p>

                <label className="text-sm font-medium text-cyan-400 mb-2 block">
                  Enter 6-Digit OTP *
                </label>
                <input
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setOtp(val);
                    if (errors.otp) {
                      setErrors({ ...errors, otp: "" });
                    }
                  }}
                  className={`w-full px-4 py-3 text-center text-2xl tracking-widest bg-slate-700/40 backdrop-blur rounded-lg focus:outline-none focus:ring-2 transition-all duration-300 font-mono text-blue-100 placeholder-blue-400/50 ${
                    errors.otp ? "border-2 border-red-400/50 focus:ring-red-400/50" : "border border-cyan-400/30 focus:ring-cyan-400/50"
                  }`}
                />
                {errors.otp && (
                  <p className="text-red-400 text-sm mt-2">{errors.otp}</p>
                )}
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={otpLoading || otp.length !== 6}
                className="w-full gradient-button disabled:opacity-50 py-2"
              >
                {otpLoading ? "Verifying..." : "Verify Email"}
              </button>

              {/* Resend OTP */}
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={otpLoading}
                className="w-full text-cyan-400 hover:text-cyan-300 font-medium py-2 transition-colors disabled:text-blue-400 disabled:cursor-not-allowed"
              >
                Didn't receive OTP? Resend
              </button>
            </form>
          )}
        </div>

        {/* Back to Role Selection */}
        <div className="mt-6 text-center animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <Link to="/" className="text-blue-400 hover:text-cyan-400 font-medium text-sm transition-colors">
            ← Back to Role Selection
          </Link>
        </div>
      </div>
    </div>
  );
}
