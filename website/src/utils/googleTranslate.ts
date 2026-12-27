export const changeLanguage = (lang: string) => {
  const combo = document.querySelector(
    ".goog-te-combo"
  ) as HTMLSelectElement | null;

  if (combo) {
    combo.value = lang;
    combo.dispatchEvent(new Event("change"));
  }

  localStorage.setItem("lang", lang);
};

