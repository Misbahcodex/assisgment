"use client";

import React, { useState } from "react";
import Link from "next/link";

const ForgotPasswordForm: React.FC = () => {
  //  State to store the entered email
  const [email, setEmail] = useState("");

  //  State for loading animation
  const [loading, setLoading] = useState(false);

  //  Error message state
  const [error, setError] = useState("");

  //  Success message state
  const [success, setSuccess] = useState("");

  //  Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (error) setError(""); // Clear error when typing again
  };

  //  Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      console.log(" Sending forgot password request for:", email);

      // Send request to backend API
      const res = await fetch("http://localhost:4000/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      // If success → show message and clear input
      if (res.ok) {
        setSuccess(" Password reset email sent! Please check your inbox.");
        setEmail("");
      } else {
        setError(
          data.error || "⚠ Failed to send reset email. Please try again."
        );
      }
    } catch (error) {
      console.error(" Error during forgot password:", error);
      setError(" Network error! Please check your connection and try again.");
    } finally {
      setLoading(false); // Stop loading animation
    }
  };

  return (
    <div className="text-black flex items-center justify-center min-h-screen bg-gray-100">
      {/*  Forgot Password Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded shadow-md w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Forgot Password</h2>

        <p className="text-gray-600 mb-6 text-center">
          Enter your email address and we'll send you a link to reset your
          password.
        </p>

        {/* Show error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Show success message */}
        {success && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        )}

        {/* Email Input */}
        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={email}
          onChange={handleChange}
          required
          disabled={loading}
          className="w-full mb-6 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed mb-4"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>

        {/* Back to Login Link */}
        <div className="text-center">
          <Link
            href="/login"
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            Back to Login
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ForgotPasswordForm;
