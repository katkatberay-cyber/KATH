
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

// ========================================
// FIREBASE CONFIGURATION — KATH-2
// ========================================

const firebaseConfig = {
  apiKey: "AIzaSyBLlIYTUUJH-1mSqOOaSZ_I6xNLG3Vy_7g",
  authDomain: "kath-2.firebaseapp.com",
  projectId: "kath-2",
  storageBucket: "kath-2.firebasestorage.app",
  messagingSenderId: "328065038791",
  appId: "1:328065038791:web:a43c6c3f06647d1d3f41e2"
};

// ========================================
// REDIRECT DESTINATION
// ========================================

const REDIRECT_URL =
  "https://sites.google.com/view/katexannebdesamparado/home";

// ========================================
// INITIALIZE FIREBASE
// ========================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// GOOGLE AUTHENTICATION PROVIDER
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// ========================================
// HTML ELEMENTS
// ========================================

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
let isRedirecting = false;

// ========================================
// AUTHENTICATION PERSISTENCE
// ========================================

await setPersistence(auth, browserLocalPersistence);

// ========================================
// MESSAGE HANDLER
// ========================================

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// ========================================
// LOADING STATE
// ========================================

function setLoading(loading) {
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = "PLEASE WAIT...";
    googleBtn.textContent = "PLEASE WAIT...";
  } else {
    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT"
      : "LOG IN";

    googleBtn.innerHTML =
      '<span class="google-icon">G</span> Continue with Google';
  }
}

// ========================================
// REDIRECT AFTER SUCCESSFUL AUTH
// ========================================

function redirectUser() {
  if (isRedirecting) return;

  isRedirecting = true;

  showMessage(
    "Authentication successful. Redirecting...",
    "success"
  );

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 900);
}

// ========================================
// SIGNUP / LOGIN TABS
// ========================================

function setMode(signup) {
  isSignup = signup;
  clearMessage();

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameGroup.style.display = signup ? "block" : "none";
  nameInput.required = signup;

  formTitle.textContent = signup
    ? "Create your account."
    : "Welcome back.";

  formDescription.textContent = signup
    ? "Join ENZO SCENTS and discover a world of unforgettable fragrance."
    : "Sign in to continue your ENZO SCENTS experience.";

  passwordInput.autocomplete = signup
    ? "new-password"
    : "current-password";

  submitBtn.textContent = signup
    ? "CREATE ACCOUNT"
    : "LOG IN";
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));

// ========================================
// SHOW / HIDE PASSWORD
// ========================================

togglePassword.addEventListener("click", () => {
  const isVisible = passwordInput.type === "text";

  passwordInput.type = isVisible ? "password" : "text";
  togglePassword.textContent = isVisible ? "SHOW" : "HIDE";
});

// ========================================
// EMAIL SIGNUP AND LOGIN
// ========================================

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isRedirecting) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const fullName = nameInput.value.trim();

  if (!email || !password) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (isSignup && !fullName) {
    showMessage("Please enter your full name.");
    return;
  }

  if (isSignup && password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  setLoading(true);

  try {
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

      showMessage(
        "Your ENZO SCENTS account was created!",
        "success"
      );

    } else {
      // LOGIN ACCOUNT
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage(
        "Welcome back to ENZO SCENTS!",
        "success"
      );
    }

    // REDIRECT ONLY AFTER SUCCESS
    redirectUser();

  } catch (error) {
    console.error("Email authentication error:", error);

    showMessage(getFriendlyError(error.code));
    setLoading(false);
  }
});

// ========================================
// GOOGLE SIGNUP AND LOGIN
// ========================================

googleBtn.addEventListener("click", async () => {
  if (isRedirecting) return;

  clearMessage();
  setLoading(true);

  try {
    // FIRST TRY GOOGLE POPUP
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    if (result.user) {
      redirectUser();
    }

  } catch (error) {
    console.error("Google authentication error:", error);

    // FALL BACK TO REDIRECT WHEN POPUP IS BLOCKED
    if (
      error.code === "auth/popup-blocked" ||
      error.code === "auth/operation-not-supported-in-this-environment"
    ) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirectError) {
        console.error("Google redirect error:", redirectError);
        showMessage(getFriendlyError(redirectError.code));
      }
    } else {
      showMessage(getFriendlyError(error.code));
    }

    setLoading(false);
  }
});

// ========================================
// COMPLETE GOOGLE REDIRECT SIGN-IN
// ========================================

try {
  const redirectResult = await getRedirectResult(auth);

  if (redirectResult && redirectResult.user) {
    redirectUser();
  }
} catch (error) {
  console.error("Google redirect result error:", error);
  showMessage(getFriendlyError(error.code));
}

// ========================================
// FIREBASE ERROR HANDLER
// ========================================

function getFriendlyError(code) {
  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Please choose a stronger password.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/user-disabled":
      "This account has been disabled.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/popup-blocked":
      "The Google sign-in popup was blocked.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method."
  };

  return errors[code] || "Something went wrong. Please try again.";
}

// ========================================
// INITIALIZE FORM
// ========================================

setMode(true);
