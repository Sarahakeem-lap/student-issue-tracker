const languageToggle = document.getElementById("languageToggle");

function setLanguage(language) {
  const isArabic = language === "ar";

  document.documentElement.lang = language;
  document.documentElement.dir = isArabic ? "rtl" : "ltr";
  document.body.dir = isArabic ? "rtl" : "ltr";

  document.querySelectorAll("[data-ar][data-en]").forEach((element) => {
    element.innerHTML = isArabic
      ? element.getAttribute("data-ar")
      : element.getAttribute("data-en");
  });

  languageToggle.textContent = isArabic ? "EN" : "AR";
  languageToggle.setAttribute(
    "aria-label",
    isArabic ? "Switch to English" : "التبديل إلى العربية"
  );
}

languageToggle.addEventListener("click", () => {
  const nextLanguage = document.documentElement.lang === "ar" ? "en" : "ar";
  setLanguage(nextLanguage);
});

// Start in English.
setLanguage("en");
