const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

async function testAuth() {
  console.log("🧪 Testing Auth System...\n");

  try {
    // Test 1: Signup
    console.log("1️⃣ Testing Signup...");
    const timestamp = Date.now();
    const signupData = {
      username: "testuser",
      email: `test${timestamp}@example.com`,
      password: "password123",
    };

    const signupResponse = await fetch("http://localhost:4000/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(signupData),
    });

    const signupResult = await signupResponse.json();
    console.log("Signup Response:", signupResult);

    if (signupResponse.ok) {
      console.log(" Signup successful!");

      // Test 2: Login (this will fail because email not verified)
      console.log("\n2️⃣ Testing Login (should fail - email not verified)...");
      const loginData = {
        email: signupData.email,
        password: "password123",
      };

      const loginResponse = await fetch("http://localhost:4000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const loginResult = await loginResponse.json();
      console.log("Login Response:", loginResult);

      if (!loginResponse.ok) {
        console.log(" Login correctly failed (email not verified)");
      }

      // Test 3: Forgot Password
      console.log("\n3️⃣ Testing Forgot Password...");
      const forgotData = {
        email: signupData.email,
      };

      const forgotResponse = await fetch(
        "http://localhost:4000/api/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(forgotData),
        }
      );

      const forgotResult = await forgotResponse.json();
      console.log("Forgot Password Response:", forgotResult);

      if (forgotResponse.ok) {
        console.log(" Forgot password email sent successfully!");
      }
    } else {
      console.log(" Signup failed:", signupResult.error);
    }
  } catch (error) {
    console.error(" Test failed:", error);
  }

  console.log(
    "\n Check the backend console for verification URLs and email logs!"
  );
}

testAuth();
