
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

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyApprB1GtqoP_tViBh_EtBwjJV_Yy6dIiE",
  authDomain: "kath-4ccdf.firebaseapp.com",
  projectId: "kath-4ccdf",
  storageBucket: "kath-4ccdf.firebasestorage.app",
  messagingSenderId: "1023508470946",
  appId: "1:1023508470946:web:c6f21ff23586a631794bfb",
  measurementId: "G-X122LJ6T4Y"
};

// REDIRECT DESTINATION AFTER SUCCESSFUL AUTHENTICATION
const REDIRECT_URL =
  "https://sites.google.com/view/katexannebdesamparado/home";

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// GOOGLE PROVIDER
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

// HTML ELEMENTS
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

// SET PERSISTENCE
await setPersistence(auth, browserLocalPersistence);

// SHOW MESSAGE
function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

// CLEAR MESSAGE
function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// BUTTON LOADING STATE
function setLoading(loading, text = "") {
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = text || "PLEASE WAIT...";
  } else {
    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT"
      : "LOG IN";
  }
}

// REDIRECT ONLY AFTER SUCCESSFUL AUTHENTICATION
function redirectUser() {
  if (isRedirecting) return;

  isRedirecting = true;
  showMessage("Authentication successful. Redirecting...", "success");

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 900);
}

// SWITCH BETWEEN SIGNUP AND LOGIN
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

// SHOW / HIDE PASSWORD
togglePassword.addEventListener("click", () => {
  const showing = passwordInput.type === "text";

  passwordInput.type = showing ? "password" : "text";
  togglePassword.textContent = showing ? "SHOW" : "HIDE";
});

// EMAIL SIGNUP AND LOGIN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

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

  if (password.length < 6) {
    showMessage("Your password must contain at least 6 characters.");
    return;
  }

  setLoading(true);

  try {
    if (isSignup) {
      // CREATE NEW FIREBASE ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE USER DISPLAY NAME
      await updateProfile(userCredential.user, {
        displayName: fullName
      });

      showMessage("Your account was created successfully!", "success");

    } else {
      // LOGIN EXISTING USER
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage("Login successful!", "success");
    }

    // REDIRECT AFTER SUCCESS
    redirectUser();

  } catch (error) {
    console.error("Authentication error:", error);

    showMessage(getFriendlyError(error.code));

    setLoading(false);
  }
});

// GOOGLE SIGNUP / LOGIN
googleBtn.addEventListener("click", async () => {
  clearMessage();
  setLoading(true);

  try {
    // GOOGLE SIGN-IN ALSO CREATES AN ACCOUNT
    // AUTOMATICALLY IF THE USER IS NEW.
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    if (result.user) {
      redirectUser();
    }

  } catch (error) {
    console.error("Google sign-in error:", error);

    // FALL BACK TO REDIRECT IF POPUP IS BLOCKED
    if (
      error.code === "auth/popup-blocked" ||
      error.code === "auth/popup-closed-by-user" ||
      error.code === "auth/cancelled-popup-request"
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

// COMPLETE GOOGLE REDIRECT SIGN-IN
try {
  const redirectResult = await getRedirectResult(auth);

  if (redirectResult?.user) {
    redirectUser();
  }
} catch (error) {
  console.error("Google redirect result error:", error);
  showMessage(getFriendlyError(error.code));
}

// FRIENDLY FIREBASE ERROR MESSAGES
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
      "The Google sign-in popup was blocked by your browser.",

    "auth/popup-closed-by-user":
      "Google sign-in was closed before completion.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method."
  };

  return errors[code] ||
    "Something went wrong. Please try again.";
}

// INITIAL FORM MODE
setMode(true);
