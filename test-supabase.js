// Run this with: node test-supabase.js
// Put your real values below

const SUPABASE_URL = "https://jivksbhkxysvurjsgavo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_rDJQepfo6JqR7TDyxuBgDw_i6xg4T5v";

async function test() {
  console.log("Testing Supabase signup...");
  
  const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: "testuser123@example.com",
      password: "TestPassword123!",
    }),
  });

  const data = await response.json();
  console.log("Status:", response.status);
  console.log("Response:", JSON.stringify(data, null, 2));
}

test().catch(console.error);
