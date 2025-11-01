"use client";

import { NextIntlClientProvider } from "next-intl";
import { ReactNode, useState, useEffect } from "react";
import enMessages from "../../messages/en.json";
import frMessages from "../../messages/fr.json";
import arMessages from "../../messages/ar.json";

const allMessages = {
  en: enMessages,
  fr: frMessages,
  ar: arMessages,
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLocale = (localStorage.getItem("locale") || "en") as
      | "en"
      | "fr"
      | "ar";
    setLocale(savedLocale);

    // Set document direction for Arabic
    document.documentElement.dir = savedLocale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = savedLocale;

    setMounted(true);
  }, []);

  if (!mounted) {
    // Return with English as default while loading
    return (
      <NextIntlClientProvider
        locale="en"
        messages={enMessages}
        timeZone="Africa/Casablanca"
      >
        {children}
      </NextIntlClientProvider>
    );
  }

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={allMessages[locale as keyof typeof allMessages]}
      timeZone="Africa/Casablanca"
    >
      {children}
    </NextIntlClientProvider>
  );
}
