"use client";
import { PrismicDocument } from "@prismicio/client";
import { useRouter, usePathname } from "next/navigation";
import { fullLangList } from "@/constants/languages";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { reverseLocaleMap } from "@/constants/languages";

interface LanguageSwitcherProps {
  locales: PrismicDocument[];
  global: GlobalsDocumentData | undefined;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  locales,
  global,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const currentLang = pathname.split("/")[1];
  const handleLanguageChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const LANGUAGE_CODES = Object.keys(fullLangList);

    const selectedLocale = locales.find(
      (locale) => locale.lang === event.target.value
    );

    if (selectedLocale && selectedLocale.url) {
      const cleanLocale =
        reverseLocaleMap[selectedLocale.lang] ?? selectedLocale.lang;

      let selectedLocaleURL = selectedLocale.url;

      if (!LANGUAGE_CODES.includes(selectedLocaleURL.split("/")[1])) {
        selectedLocaleURL = `/${event.target.value}${selectedLocaleURL}`;
      }

      let correctedUrl = "";

      if (process.env.NODE_ENV === "development") {
        correctedUrl = selectedLocaleURL.replace(/^\/[^/]+/, `/${cleanLocale}`);
      } else {
        const subpath = localStorage.getItem("activeSubpath");

        correctedUrl = selectedLocaleURL.replace(
          /^\/[^/]+/,
          `/${cleanLocale}/${subpath}`
        );
      }

      if (correctedUrl === "/") {
        // push to localized home
        router.push(`/${cleanLocale}`);
      } else {
        router.push(correctedUrl);
      }
    }
  };

  return (
    <div className="absolute top-0 right-0 z-[60] print:hidden">
      <div className="inline-flex items-center border border-gray-300 bg-complementary text-sm rounded-bl-lg overflow-hidden px-2 pt-1">
        <span className="px-1 py-1">
          <strong>{global?.language || "Language"}:</strong>
        </span>

        {/* Language select dropdown */}
        <select
          id="language-switcher"
          value={currentLang}
          onChange={handleLanguageChange}
          className="bg-transparent px-1 py-1 rounded-lg outline-none focus:focus-background"
        >
          {locales.map((locale) => (
            <option key={locale.id} value={locale.lang}>
              {fullLangList[locale.lang as keyof typeof fullLangList]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LanguageSwitcher;
