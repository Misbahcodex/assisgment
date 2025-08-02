const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

async function testVerification() {
  console.log(" Testing Email Verification...\n");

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

    if (signupResponse.ok && signupResult.verificationUrl) {
      console.log(" Signup successful!");

      // Extract token from verification URL
      const token = signupResult.verificationUrl.split("token=")[1];
      console.log(" Verification Token:", token);

      // Test 2: Email Verification
      console.log("\n2️⃣ Testing Email Verification...");
      const verifyResponse = await fetch(
        "http://localhost:4000/api/verify-email",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        }
      );

      const verifyResult = await verifyResponse.json();
      console.log("Verification Response:", verifyResult);

      if (verifyResponse.ok) {
        console.log(" Email verification successful!");

        // Test 3: Login (should work now)
        console.log("\n3️⃣ Testing Login (should work now)...");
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

        if (loginResponse.ok) {
          console.log(" Login successful! Auth system is working perfectly!");
        } else {
          console.log(" Login failed:", loginResult.error);
        }
      } else {
        console.log(" Email verification failed:", verifyResult.error);
      }
    } else {
      console.log(" Signup failed:", signupResult.error);
    }
  } catch (error) {
    console.error(" Test failed:", error);
  }

  console.log("\n Check the backend console for detailed logs!");
}

testVerification();
