"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DashboardPage = () => {
  // Store logged-in user data
  const [user, setUser] = useState<any>(null);

  // Show loading screen while checking authentication
  const [loading, setLoading] = useState(true);

  // Router to navigate between pages
  const router = useRouter();

  useEffect(() => {
    //  On page load, check if the user is logged in
    const token = localStorage.getItem("token"); // Authentication token
    const userData = localStorage.getItem("user"); // User info stored in localStorage

    // If token or user data is missing, redirect to login page
    if (!token || !userData) {
      router.push("/login");
      return;
    }

    // Try to parse and set the user data
    try {
      setUser(JSON.parse(userData));
    } catch (error) {
      console.error(" Error reading user data:", error);
      router.push("/login");
    } finally {
      setLoading(false); // Hide loading spinner
    }
  }, [router]);

  //  Logout function
  const handleLogout = () => {
    localStorage.removeItem("token"); // Remove authentication token
    localStorage.removeItem("user"); // Remove saved user data
    router.push("/login"); // Redirect to login page
  };

  //  Show a loading message while authentication is being checked
  if (loading) {
    return (
      <div className="text-black flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <div className="text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-black min-h-screen bg-gray-100">
      {/* 🔹 Navigation Bar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.username}!</span>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 🔹 Main Dashboard Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">
              Welcome to Your Dashboard
            </h2>

            {/*  Dashboard Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Profile Information Card */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">
                  Profile Information
                </h3>
                <p>
                  <strong>Username:</strong> {user?.username}
                </p>
                <p>
                  <strong>Email:</strong> {user?.email}
                </p>
                <p>
                  <strong>User ID:</strong> {user?.id}
                </p>
              </div>

              {/* Account Status Card */}
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">Account Status</h3>
                <p className="text-green-600">✓ Email Verified</p>
                <p className="text-green-600">✓ Account Active</p>
              </div>

              {/* Quick Actions Card */}
              <div className="bg-purple-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
                <div className="space-y-2">
                  <Link
                    href="/profile"
                    className="block text-blue-600 hover:text-blue-800"
                  >
                    Edit Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="block text-blue-600 hover:text-blue-800"
                  >
                    Settings
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
