"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

const VerifyEmailPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");

  const searchParams = useSearchParams();

  // Read token & email from URL params
  useEffect(() => {
    const tokenFromUrl = searchParams.get("token");
    const emailFromUrl = searchParams.get("email");

    if (emailFromUrl) setEmail(emailFromUrl);

    if (tokenFromUrl) {
      setToken(tokenFromUrl);
      handleVerifyEmail(tokenFromUrl);
    } else {
      setError("Invalid verification link.");
    }
  }, [searchParams]);

  // Verify email with API
  const handleVerifyEmail = async (verificationToken: string) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("http://localhost:4000/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: verificationToken }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess("Email verified successfully! You can now log in.");
      } else {
        setError(data.error || "Verification failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Resend verification email
  const handleResendVerification = async () => {
    if (!email) {
      setError("Email is missing. Cannot resend verification.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("http://localhost:4000/api/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess("Verification email sent! Please check your inbox.");
      } else {
        setError(data.error || "Failed to send verification email.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // If no token found in URL
  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 text-black">
        <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">Invalid Verification Link</h2>
          <p className="text-gray-600 mb-6">
            This link is invalid or expired. Please check your email for the
            correct link.
          </p>
          <Link
            href="/login"
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  // Main verification status UI
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 text-black">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
        <h2 className="text-2xl font-bold mb-6">Email Verification</h2>

        {loading && <p className="text-blue-500 mb-4">Processing...</p>}
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {success && <p className="text-green-500 mb-4">{success}</p>}

        <div className="space-y-4">
          <Link
            href="/login"
            className="block w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Go to Login
          </Link>

          {error && (
            <button
              onClick={handleResendVerification}
              disabled={loading}
              className="w-full bg-gray-600 text-white py-2 rounded hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Resend Verification Email"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
