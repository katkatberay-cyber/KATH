
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyApprB1GtqoP_tViBh_EtBwjJV_Yy6dIiE",
  authDomain: "kath-4ccdf.firebaseapp.com",
  projectId: "kath-4ccdf",
  storageBucket: "kath-4ccdf.firebasestorage.app",
  messagingSenderId: "1023508470946",
  appId: "1:1023508470946:web:c6f21ff23586a631794bfb",
  measurementId: "G-X122LJ6T4Y"
};


// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});


// =====================================
// REDIRECT DESTINATION
// =====================================

// REPLACE WITH YOUR ACTUAL LANDING PAGE URL

const REDIRECT_URL = "https://YOUR-ENZO-LANDING-PAGE.vercel.app/";


// =====================================
// HTML ELEMENTS
// =====================================

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const nameGroup = document.getElementById("nameGroup");
const nameInput = document.getElementById("name");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const formTitle = document.getElementById("formTitle");
const formDescription = document.getElementById("formDescription");

const message = document.getElementById("message");
const togglePassword = document.getElementById("togglePassword");

let isSignup = true;
let isProcessing = false;
let redirecting = false;


// =====================================
// MESSAGE HANDLER
// =====================================

function showMessage(text, type = "") {
  message.textContent = text;
  message.className = "message " + type;
}


// =====================================
// LOADING HANDLER
// =====================================

function setLoading(loading, text = "") {
  isProcessing = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;
  signupTab.disabled = loading;
  loginTab.disabled = loading;

  submitBtn.textContent = loading
    ? text
    : isSignup
      ? "CREATE ACCOUNT →"
      : "LOG IN →";
}


// =====================================
// REDIRECT HANDLER
// =====================================

function redirectUser() {

  if (redirecting) return;

  redirecting = true;

  setLoading(true, "REDIRECTING...");

  showMessage(
    "Authentication successful! Redirecting...",
    "success"
  );

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 1000);

}


// =====================================
// SWITCH SIGNUP / LOGIN
// =====================================

function setMode(signup) {

  if (isProcessing) return;

  isSignup = signup;

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameGroup.style.display = signup ? "block" : "none";
  nameInput.required = signup;

  passwordInput.autocomplete = signup
    ? "new-password"
    : "current-password";

  formTitle.innerHTML = signup
    ? 'Create your<br><em>identity.</em>'
    : 'Welcome<br><em>back.</em>';

  formDescription.textContent = signup
    ? "Become part of a world where fragrance meets individuality."
    : "Sign in and continue your ENZO SCENTS experience.";

  setLoading(false);
  showMessage("");
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));


// =====================================
// PASSWORD VISIBILITY
// =====================================

togglePassword.addEventListener("click", () => {

  const visible = passwordInput.type === "text";

  passwordInput.type = visible ? "password" : "text";

  togglePassword.textContent = visible ? "SHOW" : "HIDE";

});


// =====================================
// ERROR HANDLER
// =====================================

function getErrorMessage(error) {

  console.error("Firebase Authentication Error:", error);

  switch (error.code) {

    case "auth/email-already-in-use":
      return "This email is already registered. Please log in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Google popup blocked. Please allow popups and try again.";

    case "auth/unauthorized-domain":
      return "Your website domain is not authorized in Firebase.";

    case "auth/operation-not-allowed":
      return "Google or Email authentication is not enabled in Firebase.";

    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using another sign-in method.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    case "auth/invalid-api-key":
      return "Invalid Firebase API configuration.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}


// =====================================
// EMAIL / PASSWORD SIGNUP AND LOGIN
// =====================================

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (isProcessing) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const fullName = nameInput.value.trim();

  if (!email || !password) {
    showMessage("Please complete all required fields.", "error");
    return;
  }

  if (isSignup && !fullName) {
    showMessage("Please enter your full name.", "error");
    return;
  }

  if (isSignup && password.length < 6) {
    showMessage("Password must contain at least 6 characters.", "error");
    return;
  }

  setLoading(
    true,
    isSignup ? "CREATING ACCOUNT..." : "LOGGING IN..."
  );

  showMessage("");

  try {

    await setPersistence(auth, browserLocalPersistence);

    if (isSignup) {

      // CREATE ACCOUNT

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE DISPLAY NAME

      await updateProfile(userCredential.user, {
        displayName: fullName
      });

    } else {

      // LOGIN

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    }

    // REDIRECT ONLY AFTER SUCCESS

    redirectUser();

  } catch (error) {

    showMessage(getErrorMessage(error), "error");

    setLoading(false);

  }

});


// =====================================
// GOOGLE SIGNUP / LOGIN
// =====================================

googleBtn.addEventListener("click", async () => {

  if (isProcessing) return;

  setLoading(true, "CONNECTING TO GOOGLE...");

  showMessage("");

  try {

    // KEEP USER SIGNED IN

    await setPersistence(auth, browserLocalPersistence);

    // GOOGLE AUTHENTICATION
    // NEW USERS ARE AUTOMATICALLY REGISTERED
    // EXISTING USERS ARE AUTOMATICALLY SIGNED IN

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    const user = result.user;

    if (!user) {
      throw new Error("Google authentication did not return a user.");
    }

    console.log("Google authentication successful:", user.uid);

    redirectUser();

  } catch (error) {

    // FALLBACK FOR BROWSERS THAT BLOCK POPUPS

    if (error.code === "auth/popup-blocked") {

      try {

        await signInWithRedirect(auth, googleProvider);

        return;

      } catch (redirectError) {

        showMessage(
          getErrorMessage(redirectError),
          "error"
        );

        setLoading(false);

        return;
      }
    }

    showMessage(getErrorMessage(error), "error");

    setLoading(false);

  }

});


// =====================================
// COMPLETE GOOGLE REDIRECT SIGN-IN
// =====================================

async function checkGoogleRedirect() {

  try {

    const result = await getRedirectResult(auth);

    if (result && result.user) {

      console.log(
        "Google redirect authentication successful:",
        result.user.uid
      );

      redirectUser();

    }

  } catch (error) {

    showMessage(getErrorMessage(error), "error");

    setLoading(false);

  }

}


// =====================================
// INITIALIZE PAGE
// =====================================

async function initializeAuthPage() {

  try {

    await setPersistence(auth, browserLocalPersistence);

    setMode(true);

    await checkGoogleRedirect();

  } catch (error) {

    showMessage(getErrorMessage(error), "error");

  }

}

initializeAuthPage();
