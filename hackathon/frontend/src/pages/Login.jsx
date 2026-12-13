import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import "./Login.css";

const TOTAL_STEPS = 4;

function normalizePhone(phone) {
  return phone.replace(/\D/g, "");
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function hasCompletedProfileSummary() {
  try {
    return localStorage.getItem("flow_profile_completed") === "true";
  } catch {
    return false;
  }
}

// Any plan counts for onboarding, the free Basic Demo included: every new
// account goes through the questionnaire. Studio access is checked separately.
function hasSelectedPlan(tierValue) {
  if (localStorage.getItem("flow_plan_selected") === "true") {
    return true;
  }
  return Boolean(String(tierValue || "").trim());
}

// Per-account onboarding data left in this browser by a previous account.
const ONBOARDING_KEYS = [
  "flow_profile",
  "flow_user_brief",
  "flow_discovery_answers",
  "flow_selected_concept",
  "flow_upload_draft",
  "flow_script",
  "flow_profile_owner",
  "flow_intro_completed", // the "Greetings, <name>..." intro plays again
];

function resetOnboarding() {
  ONBOARDING_KEYS.forEach((k) => localStorage.removeItem(k));
  localStorage.setItem("flow_profile_completed", "false");
}

function profileBelongsTo(userId, email) {
  const owner = localStorage.getItem("flow_profile_owner");
  return Boolean(owner) && (owner === userId || owner === email);
}

function resolvePostAuthDestination({
  explicitRedirect,
  tierValue,
  profileExistsInDb,
}) {
  const summaryDone = profileExistsInDb || hasCompletedProfileSummary();
  if (summaryDone) {
    return explicitRedirect === "/upload" ? "/upload" : "/profile_summary";
  }
  if (hasSelectedPlan(tierValue)) {
    return "/profile";
  }
  return explicitRedirect || "/prices";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateTier = location.state?.selectedTier || "";
  const explicitRedirect = location.state?.redirectTo || "";

  const [mode, setMode] = useState("signup"); // "signup" | "login"
  const [step, setStep] = useState(1); // 1..4
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [abuseWarning, setAbuseWarning] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState(() => ({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    verificationCode: "",
    companyName: "",
    taxId: "",
    role: "",
    companySize: "1-10",
    selectedTier: stateTier || "Basic Demo",
  }));

  // Login state (Supabase Auth email + password)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  useEffect(() => {
    if (stateTier) {
      setFormData((prev) => ({ ...prev, selectedTier: stateTier }));
      localStorage.setItem("flow_plan_selected", "true");
    }
  }, [stateTier]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (infoMsg) setInfoMsg("");
    if (name === "email" || name === "phone") {
      setAbuseWarning("");
    }
  };

  const checkTrialAbuse = (email, phone) => {
    const cleanEmail = normalizeEmail(email);
    const cleanPhone = normalizePhone(phone);
    const usedTrials = JSON.parse(
      localStorage.getItem("flow_used_trials") || "[]"
    );

    const duplicate = usedTrials.find(
      (entry) => entry.email === cleanEmail || entry.phone === cleanPhone
    );

    if (duplicate) {
      return `This ${
        duplicate.email === cleanEmail ? "email address" : "phone number"
      } has already been used to activate a demo subscription. Your account will be limited to Basic Demo.`;
    }
    return "";
  };

  const validateStep = (currentStep) => {
    if (currentStep === 1) {
      if (!formData.lastName.trim() || !formData.firstName.trim()) {
        setError("Please enter both your last name and first name.");
        return false;
      }
    }

    if (currentStep === 2) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      );
      const digitsOnly = normalizePhone(formData.phone);
      if (!emailOk) {
        setError("Please enter a valid email address.");
        return false;
      }
      if (digitsOnly.length < 8) {
        setError(
          "Please enter a valid phone number to confirm your account."
        );
        return false;
      }

      const warning = checkTrialAbuse(formData.email, formData.phone);
      setAbuseWarning(warning);
      if (warning) {
        setFormData((prev) => ({
          ...prev,
          selectedTier: "Basic Demo (Restricted)",
        }));
      }
    }

    if (currentStep === 3) {
      if (formData.verificationCode.trim().length < 4) {
        setError(
          "Enter the verification code sent via SMS or email (use 123456 for demo)."
        );
        return false;
      }
    }

    if (currentStep === 4) {
      if (!formData.companyName.trim() || !formData.role.trim()) {
        setError("Please enter your company name and your role.");
        return false;
      }
      if (formData.password.length < 6) {
        setError("Please set a password of at least 6 characters.");
        return false;
      }
    }

    setError("");
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    if (step === 2) {
      setCodeSent(true);
    }
    if (step < TOTAL_STEPS) {
      setStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setError("");
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || !validateStep(4)) return;

    setIsSubmitting(true);
    setError("");
    setInfoMsg("");

    const cleanEmail = normalizeEmail(formData.email);
    const cleanPhone = normalizePhone(formData.phone);
    const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;

    const usedTrials = JSON.parse(
      localStorage.getItem("flow_used_trials") || "[]"
    );
    const alreadyRecorded = usedTrials.some(
      (entry) => entry.email === cleanEmail || entry.phone === cleanPhone
    );
    const assignedTier = alreadyRecorded
      ? "Basic Demo (Restricted)"
      : formData.selectedTier;

    const companyPayload = {
      name: formData.companyName.trim(),
      taxId: formData.taxId.trim() || "N/A",
      role: formData.role.trim(),
      size: formData.companySize,
    };

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password: formData.password,
      options: {
        data: {
          full_name: fullName,
          phone: formData.phone.trim(),
          company: companyPayload,
          tier: assignedTier,
        },
      },
    });

    setIsSubmitting(false);

    if (signUpError) {
      setError(signUpError.message || "Could not create account.");
      return;
    }

    // A brand-new account starts its own onboarding (questionnaire first).
    resetOnboarding();

    if (!alreadyRecorded) {
      usedTrials.push({
        email: cleanEmail,
        phone: cleanPhone,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("flow_used_trials", JSON.stringify(usedTrials));
    }

    if (hasSelectedPlan(assignedTier)) {
      localStorage.setItem("flow_plan_selected", "true");
    }

    const userSession = {
      id: data?.user?.id || null,
      isLoggedIn: Boolean(data?.session),
      fullName,
      email: cleanEmail,
      phone: formData.phone.trim(),
      verified: true,
      company: companyPayload,
      tier: assignedTier,
    };

    localStorage.setItem("flow_user", JSON.stringify(userSession));
    window.dispatchEvent(new Event("flow-auth-change"));

    if (!data?.session) {
      setInfoMsg(
        "Account created! Check your inbox to confirm your email, then switch to Log In."
      );
      return;
    }

    const nextDestination = resolvePostAuthDestination({
      explicitRedirect,
      tierValue: assignedTier,
      profileExistsInDb: false,
    });

    navigate(nextDestination, { state: { user: userSession } });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanEmail = normalizeEmail(loginEmail);
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!loginPassword) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setInfoMsg("");

    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: loginPassword,
    });

    if (loginError) {
      setIsSubmitting(false);
      setError(loginError.message || "Invalid email or password.");
      return;
    }

    const meta = data.user?.user_metadata || {};
    let savedProfile = null;
    let profileExistsInDb = false;

    if (data.user?.id) {
      const { data: profileRow } = await supabase
        .from("brand_profiles")
        .select("id, business_name, answers_json")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (profileRow) {
        savedProfile = profileRow;
        profileExistsInDb = true;
        localStorage.setItem("flow_profile_completed", "true");
        localStorage.setItem("flow_profile_owner", data.user.id);
        if (
          profileRow.answers_json &&
          typeof profileRow.answers_json === "object"
        ) {
          localStorage.setItem(
            "flow_user_brief",
            JSON.stringify(profileRow.answers_json)
          );
          // The raw answers and the AI-interpreted profile saved with them.
          const { discovery, profile } = profileRow.answers_json;
          if (discovery && typeof discovery === "object") {
            localStorage.setItem("flow_discovery_answers", JSON.stringify(discovery));
          }
          if (profile && typeof profile === "object") {
            localStorage.setItem("flow_profile", JSON.stringify(profile));
          }
        }
      }
    }

    // No profile in the database and the local one belongs to someone else:
    // start the questionnaire fresh for this account.
    if (!profileExistsInDb && !profileBelongsTo(data.user?.id, data.user?.email)) {
      resetOnboarding();
    }

    const savedLocal = JSON.parse(localStorage.getItem("flow_user") || "null");
    const resolvedTier =
      stateTier || meta.tier || savedLocal?.tier || "Basic Demo";

    if (hasSelectedPlan(resolvedTier)) {
      localStorage.setItem("flow_plan_selected", "true");
    }

    const session = {
      id: data.user.id,
      isLoggedIn: true,
      fullName:
        meta.full_name ||
        savedLocal?.fullName ||
        cleanEmail.split("@")[0],
      email: data.user.email || cleanEmail,
      phone: meta.phone || savedLocal?.phone || "",
      verified: Boolean(data.user.email_confirmed_at || savedLocal?.verified),
      company: meta.company ||
        savedLocal?.company || {
          name: savedProfile?.business_name || "FLOW Studio",
          taxId: "N/A",
          role: "Member",
          size: "1-10",
        },
      tier: resolvedTier,
    };

    setIsSubmitting(false);
    localStorage.setItem("flow_user", JSON.stringify(session));
    window.dispatchEvent(new Event("flow-auth-change"));

    const nextDestination = resolvePostAuthDestination({
      explicitRedirect,
      tierValue: resolvedTier,
      profileExistsInDb,
    });

    navigate(nextDestination, { state: { user: session } });
  };

  const stepTitles = [
    "Identity",
    "Contact & Anti-Abuse",
    "Phone & Email Verification",
    "Company Details & Tier",
  ];

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-top-bar">
          <span className="auth-badge">FLOW Access Gate</span>
          <div className="mode-switch">
            <button
              type="button"
              className={mode === "signup" ? "active" : ""}
              onClick={() => {
                setMode("signup");
                setError("");
                setInfoMsg("");
              }}
            >
              Sign Up
            </button>
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
                setInfoMsg("");
              }}
            >
              Log In
            </button>
          </div>
        </div>

        {mode === "signup" ? (
          <>
            <div className="step-header">
              <div>
                <span className="step-counter">
                  Step {step} of {TOTAL_STEPS}
                </span>
                <h1 className="auth-title">{stepTitles[step - 1]}</h1>
              </div>

              <div className="step-dots" aria-hidden="true">
                {[1, 2, 3, 4].map((num) => (
                  <span
                    key={num}
                    className={`step-dot ${
                      num === step ? "current" : num < step ? "done" : ""
                    }`}
                  />
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSignUpSubmit}
              onKeyDown={(e) => {
                if (e.key === "Enter" && step < TOTAL_STEPS) {
                  e.preventDefault();
                  handleNext();
                }
              }}
            >
              {step === 1 && (
                <div className="step-panel">
                  <p className="step-hint">
                    Let&apos;s start with the basic details for your account.
                  </p>

                  <label className="field-group">
                    <span>Last Name</span>
                    <input
                      type="text"
                      name="lastName"
                      placeholder="e.g. Popescu"
                      value={formData.lastName}
                      onChange={handleChange}
                      autoFocus
                    />
                  </label>

                  <label className="field-group">
                    <span>First Name</span>
                    <input
                      type="text"
                      name="firstName"
                      placeholder="e.g. Andrei"
                      value={formData.firstName}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              )}

              {step === 2 && (
                <div className="step-panel">
                  <p className="step-hint">
                    We use your email and phone number to confirm your account
                    and prevent abuse on the demo subscription.
                  </p>

                  <label className="field-group">
                    <span>Email Address</span>
                    <input
                      type="email"
                      name="email"
                      placeholder="andrei@company.com"
                      value={formData.email}
                      onChange={handleChange}
                      autoFocus
                    />
                  </label>

                  <label className="field-group">
                    <span>Phone Number</span>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="+40 712 345 678"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              )}

              {step === 3 && (
                <div className="step-panel">
                  <p className="step-hint">
                    {codeSent
                      ? `We sent a verification code to ${formData.phone} and ${formData.email}.`
                      : "Enter the confirmation code to verify your account."}
                  </p>

                  {abuseWarning && <p className="auth-error">{abuseWarning}</p>}

                  <label className="field-group">
                    <span>Verification Code (6 digits)</span>
                    <input
                      type="text"
                      name="verificationCode"
                      maxLength={6}
                      placeholder="123456"
                      value={formData.verificationCode}
                      onChange={handleChange}
                      autoFocus
                    />
                  </label>

                  <div className="helper-row">
                    <span className="anti-abuse-note">
                      ✓ One demo trial per phone number &amp; email
                    </span>
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          verificationCode: "123456",
                        }));
                        setError("");
                      }}
                    >
                      Auto-fill Demo Code
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="step-panel">
                  <p className="step-hint">
                    Add your company details, set a password, and confirm your
                    subscription tier.
                  </p>

                  <label className="field-group">
                    <span>Company Name</span>
                    <input
                      type="text"
                      name="companyName"
                      placeholder="e.g. Studio Flow Ltd."
                      value={formData.companyName}
                      onChange={handleChange}
                      autoFocus
                    />
                  </label>

                  <div className="two-col">
                    <label className="field-group">
                      <span>Tax ID / VAT (optional)</span>
                      <input
                        type="text"
                        name="taxId"
                        placeholder="RO12345678"
                        value={formData.taxId}
                        onChange={handleChange}
                      />
                    </label>

                    <label className="field-group">
                      <span>Company Size</span>
                      <select
                        name="companySize"
                        value={formData.companySize}
                        onChange={handleChange}
                      >
                        <option value="1-10">1–10 employees</option>
                        <option value="11-50">11–50 employees</option>
                        <option value="51-200">51–200 employees</option>
                        <option value="200+">200+ employees</option>
                      </select>
                    </label>
                  </div>

                  <label className="field-group">
                    <span>Your Role in the Company</span>
                    <input
                      type="text"
                      name="role"
                      placeholder="e.g. Founder, Product Manager, Video Editor"
                      value={formData.role}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="field-group">
                    <span>Account Password (min. 6 characters)</span>
                    <input
                      type="password"
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </label>

                  <div className="tier-check-box">
                    <div>
                      <span className="tiny-label">Subscription Tier Check</span>
                      <strong>{formData.selectedTier}</strong>
                    </div>
                    <span className="verified-tag">
                      {abuseWarning ? "Limited • Anti-Abuse" : "Verified • Ready"}
                    </span>
                  </div>
                </div>
              )}

              {infoMsg && <p className="anti-abuse-note">{infoMsg}</p>}
              {error && <p className="auth-error">{error}</p>}

              <div className="step-nav">
                {step > 1 ? (
                  <button
                    type="button"
                    className="btn-arrow secondary"
                    disabled={isSubmitting}
                    onClick={handlePrev}
                    aria-label="Previous step"
                  >
                    ← Back
                  </button>
                ) : (
                  <div />
                )}

                {step < TOTAL_STEPS ? (
                  <button
                    type="button"
                    className="btn-arrow primary"
                    disabled={isSubmitting}
                    onClick={handleNext}
                    aria-label="Next step"
                  >
                    Next <span className="arrow-icon">→</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn-submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? "Creating Account..."
                      : "Complete & Continue →"}
                  </button>
                )}
              </div>
            </form>
          </>
        ) : (
          <form onSubmit={handleLoginSubmit} className="step-panel">
            <h1 className="auth-title">Welcome Back</h1>
            <p className="step-hint">
              Sign in with your account email and password to sync your profile
              and enter the studio.
            </p>

            <label className="field-group">
              <span>Email Address</span>
              <input
                type="email"
                placeholder="andrei@company.com"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (error) setError("");
                }}
                autoFocus
              />
            </label>

            <label className="field-group">
              <span>Password</span>
              <input
                type="password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (error) setError("");
                }}
              />
            </label>

            {infoMsg && <p className="anti-abuse-note">{infoMsg}</p>}
            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className="btn-submit full"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing In..." : "Sign In & Continue →"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default Login;