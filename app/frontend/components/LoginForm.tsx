"use client";

import React, { useState } from "react";
import Link from "next/link";

const LoginForm: React.FC = () => {
  //  Store email and password inputs
  const [form, setForm] = useState({ email: "", password: "" });

  //  Loading state while making API request
  const [loading, setLoading] = useState(false);

  //  Error message state
  const [error, setError] = useState("");

  //  Success message state
  const [success, setSuccess] = useState("");

  //  Update form state when user types
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(""); // Clear error when typing again
  };

  //  Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      console.log(" Submitting login data:", form);

      // Send login request to backend API
      const res = await fetch("http://localhost:4000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        //  If login is successful
        setSuccess(" Login successful! Redirecting...");

        // Save token & user info to localStorage
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 1500);
      } else {
        //  Show error message if login fails
        setError(data.error || "⚠ Login failed! Please try again.");
      }
    } catch (error) {
      console.error(" Error during login:", error);
      setError(" Network error! Please check your connection and try again.");
    } finally {
      setLoading(false); // Stop loading state
    }
  };

  return (
    <div className="text-black flex items-center justify-center min-h-screen bg-gray-100">
      {/* Login Form Container */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded shadow-md w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        )}

        {/* Email Input */}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          disabled={loading}
          className="w-full mb-4 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Password Input */}
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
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
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* Extra Links */}
        <div className="text-center space-y-2">
          <Link
            href="/forgot-password"
            className="text-blue-600 hover:text-blue-800 text-sm block"
          >
            Forgot Password?
          </Link>
          <div className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link href="/signup" className="text-blue-600 hover:text-blue-800">
              Sign up
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
};

export default LoginForm;
