import { FaPhone, FaEnvelope } from "react-icons/fa";
import { FaHouse } from "react-icons/fa6";
import { ContactItem } from "./ContactItem";

interface ContactSectionProps {
  phone?: string | null;
  address?: string | null;
  email?: string | null;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  phone,
  address,
  email,
}) => {
  return (
    <div className="flex flex-col gap-5">
      {/* TODO: Add label */}
      <h2 className="footer-header">Contact Us</h2>

      {phone && (
        <ContactItem
          icon={<FaPhone className="rotate-90" />}
          content={<a href={`tel:${phone}`}>{phone}</a>}
        />
      )}

      {address && <ContactItem icon={<FaHouse />} content={<p>{address}</p>} />}

      {email && (
        <ContactItem
          icon={<FaEnvelope />}
          content={<a href={`mailto:${email}`}>{email}</a>}
        />
      )}
    </div>
  );
};
