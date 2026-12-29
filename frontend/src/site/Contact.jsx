import { Instagram, Mail } from "lucide-react";
import { T, useTexts } from "./texts";

// Accepts "@usuario", "usuario" or a full instagram.com link and returns the username.
export const instagramUser = (value = "") => {
  const m = value.trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com\/)?@?([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/i);
  return m ? m[1] : null;
};
export const validEmail = (value = "") => /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(value.trim());

// Instagram and email loaded by the owners from the panel (null until they load them).
export const useContact = () => {
  const t = useTexts();
  const user = instagramUser(t["contacto.instagram"]);
  const email = validEmail(t["contacto.email"]) ? t["contacto.email"].trim() : null;
  return { instagram: user ? { user, url: `https://www.instagram.com/${user}/` } : null, email };
};

export const ContactLinks = ({ prefix, className = "", linkClassName = "", pendingClassName = "" }) => {
  const { instagram, email } = useContact();
  const row = `inline-flex items-center gap-2 text-sm ${linkClassName}`;
  return (
    <div className={`flex flex-col items-start gap-3 ${className}`}>
      {instagram
        ? <a data-testid={`${prefix}-instagram`} href={instagram.url} target="_blank" rel="noreferrer" className={row}><Instagram size={16} /> @{instagram.user}</a>
        : <span data-testid={`${prefix}-instagram`} className={`inline-flex items-center gap-2 text-sm ${pendingClassName}`}><Instagram size={16} /> <T k="pie.instagram" /></span>}
      {email && <a data-testid={`${prefix}-email`} href={`mailto:${email}`} className={`${row} break-all`}><Mail size={16} className="shrink-0" /> {email}</a>}
    </div>
  );
};
