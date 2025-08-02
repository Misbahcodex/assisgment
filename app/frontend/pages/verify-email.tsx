"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

const VerifyEmailPage: React.FC = () => {
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [token, setToken] = useState("");

  const searchParams = useSearchParams();

  // Get token from URL and verify email
  useEffect(() => {
    const tokenFromUrl = searchParams.get("token");
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
      handleEmailVerification(tokenFromUrl);
    } else {
      setError("Invalid verification link.");
    }
  }, [searchParams]);

  // Verify email request
  const handleEmailVerification = async (verificationToken: string) => {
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
        setSuccess("Your email has been verified! You can now log in.");
      } else {
        setError(data.error || "Email verification failed. Please try again.");
      }
    } catch (err) {
      console.error("Error during email verification:", err);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Resend verification email
  const resendVerificationEmail = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("http://localhost:4000/api/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Ideally, email should be collected from logged-in user or an input
        body: JSON.stringify({ email: "" }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(
          "A new verification email has been sent. Please check your inbox."
        );
      } else {
        setError(data.error || "Failed to send verification email.");
      }
    } catch (err) {
      console.error("Error during resend verification:", err);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Invalid token screen
  if (!token) {
    return (
      <div className="text-black flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">Invalid Verification Link</h2>
          <p className="text-gray-600 mb-6">
            This link is invalid or has expired. Please request a new one.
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

  // Main verification screen
  return (
    <div className="text-black flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
        <h2 className="text-2xl font-bold mb-6">Email Verification</h2>

        {loading && (
          <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
            Verifying your email...
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        )}

        <div className="space-y-4">
          <Link
            href="/login"
            className="block w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Go to Login
          </Link>

          {error && (
            <button
              onClick={resendVerificationEmail}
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
