"use client";
import { PrismicDocument } from "@prismicio/client";
import { useRouter, usePathname } from "next/navigation";
import { fullLangList } from "@/constants/languages";

interface LanguageSwitcherProps {
  locales: PrismicDocument[];
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ locales }) => {
  const router = useRouter();
  const pathname = usePathname();
  const currentLang = pathname.split("/")[1];
  const handleLanguageChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const selectedLocale = locales.find(
      (locale) => locale.lang === event.target.value,
    );
    if (selectedLocale && selectedLocale.url) {
      router.push(selectedLocale.url);
    }
  };

  return (
    <div className="absolute top-1 right-1">
      <div className="inline-flex items-center border border-gray-300 bg-gray-300 text-sm rounded-lg overflow-hidden px-2 pt-1">
        {/* Language label */}
        <span className="px-1 py-1">Language:</span>

        {/* Language select dropdown */}
        <select
          id="language-switcher"
          value={currentLang}
          onChange={handleLanguageChange}
          className="bg-transparent px-1 py-1 outline-none"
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
