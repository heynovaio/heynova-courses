import { FaPhone, FaEnvelope } from "react-icons/fa";
import { FaHouse } from "react-icons/fa6";
import { ContactItem } from "./ContactItem";

interface ContactSectionProps {
  phone?: string | null;
  address?: string | null;
  email?: string | null;
  contact_us?: string | null;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  phone,
  address,
  email,
  contact_us,
}) => {
  return (
    <div className="flex flex-col gap-5 justify-center items-center md:justify-start md:items-start">
      <h2 className="footer-header pl-2">{contact_us || "Contact Us"}</h2>

      {phone && (
        <ContactItem
          isLink
          href={`tel:${phone}`}
          icon={<FaPhone className="rotate-90" />}
          content={phone}
        />
      )}

      {address && <ContactItem icon={<FaHouse />} content={<p>{address}</p>} />}

      {email && (
        <ContactItem
          isLink
          href={`mailto:${email}`}
          icon={<FaEnvelope />}
          content={email}
        />
      )}
    </div>
  );
};
