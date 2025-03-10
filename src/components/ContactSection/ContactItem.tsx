interface ContactItemProps {
  icon: React.ReactNode;
  content: React.ReactNode;
}

export const ContactItem: React.FC<ContactItemProps> = ({ icon, content }) => {
  return (
    <div className="flex items-center gap-2 link-dark-bg">
      {icon}
      {content}
    </div>
  );
};