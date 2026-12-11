// 1. Translation System

const TRANSLATIONS = {
  en: {
    login: "Login",
    brandName: "Student Affairs",
    welcomeTitle: "Welcome to Student Affairs",
    welcomeDescription: "Your university services, all in one place. Manage your academic affairs easily and efficiently.",
    loginTitle: "Welcome Back",
    loginSubtitle: "Sign in to your account",
    emailLabel: "Email Address",
    emailPlaceholder: "Enter your email",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    loginButton: "Login",
    signingIn: "Signing in...",
    invalidCredentials: "Invalid email or password.",
    loginFailed: "Login failed. Please try again.",
    serverError: "Unable to connect to the server.",
    unexpectedRole: "Your account has an invalid role."
  },

  ar: {
    login: "تسجيل الدخول",
    brandName: "شؤون الطلاب",
    welcomeTitle: "مرحبًا بك في نظام شؤون الطلاب",
    welcomeDescription: "جميع خدماتك الجامعية في مكان واحد. أدر شؤونك الأكاديمية بسهولة وكفاءة.",
    loginTitle: "مرحبًا بعودتك",
    loginSubtitle: "سجّل الدخول إلى حسابك",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "أدخل بريدك الإلكتروني",
    passwordLabel: "كلمة المرور",
    passwordPlaceholder: "أدخل كلمة المرور",
    loginButton: "تسجيل الدخول",
    signingIn: "جارٍ تسجيل الدخول...",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    loginFailed: "فشل تسجيل الدخول. حاول مرة أخرى.",
    serverError: "تعذر الاتصال بالخادم.",
    unexpectedRole: "دور الحساب غير صالح."
  }
};


// 2. Apply Language Function

function applyLanguage(lang) {
  document.documentElement.lang = lang;

  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;

    element.textContent = TRANSLATIONS[lang][key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;

    element.placeholder = TRANSLATIONS[lang][key];
  });
}


// 3. Language Switcher

let currentLang = "en";

const languageButton = document.getElementById("languageButton");

languageButton.addEventListener("click", () => {
  currentLang = currentLang === "en" ? "ar" : "en";

  applyLanguage(currentLang);

  languageButton.textContent = currentLang === "en" ? "العربية" : "English";
});

applyLanguage(currentLang);


// 4. Login Form Elements

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const loginError = document.getElementById("loginError");



// 5. Login Form Submission

loginForm.addEventListener("submit", async (event) => {

    // Prevent page reload
    event.preventDefault();

    // Clear previous error
    loginError.textContent = "";

    // Get user input
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Show loading state
    loginButton.disabled = true;
    loginButton.textContent = TRANSLATIONS[currentLang].signingIn;

    try {

        // Send login request to backend
        const response = await fetch("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        // Read backend response
        const data = await response.json();
        // Check if login failed
        if (!response.ok) {
          if (response.status === 401) {
              loginError.textContent = TRANSLATIONS[currentLang].invalidCredentials;
          } else {
               loginError.textContent = TRANSLATIONS[currentLang].loginFailed;


          }
          return;
        }
        // Login successful
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("currentUser", JSON.stringify(data.user));

        // Get user's role
        const userRole = data.user.role;

        // Define dashboard routes
        const dashboardRoutes = {
            ADMIN: "admin/dashboard.html",
            STAFF: "staff/dashboard.html",
            STUDENT: "student/Dashboard.html"
        };

        // Get the correct dashboard
        const dashboardUrl = dashboardRoutes[userRole];

        // Check if role is valid
        if (!dashboardUrl) {
            localStorage.removeItem("accessToken");
            loginError.textContent = TRANSLATIONS[currentLang].unexpectedRole;
            return;
        }

        // Redirect user to dashboard
        window.location.href = dashboardUrl;


    } catch (error) {

        console.error("Login Error:", error);

        loginError.textContent = TRANSLATIONS[currentLang].serverError;

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = TRANSLATIONS[currentLang].loginButton;

    }

});