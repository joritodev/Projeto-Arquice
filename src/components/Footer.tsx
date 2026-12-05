import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { useScrollToSection } from "../hooks/useScrollToSection";
import { getImagePath } from "../utils/imageLoader";
import {
  ORG_NAME,
  ORG_FULL_NAME,
  IMAGES,
  ORG_CNPJ,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_ADDRESS,
  SOCIAL_MEDIA,
} from "../config/siteConfig";

const Logo = getImagePath(IMAGES.logo);

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { scrollToSection } = useScrollToSection();

  const handleHashClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    hash: string
  ) => {
    e.preventDefault();
    scrollToSection(hash);
  };

  const linkClass = "text-primary-foreground/80 transition-colors hover:text-primary-foreground";

  return (
    <footer className="bg-primary text-primary-foreground" role="contentinfo">
      <div className="trama" aria-hidden="true" />
      <div className="container mx-auto px-4 pb-10 pt-14 md:px-6">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img src={Logo} alt="" className="h-14 w-auto" width={72} height={56} loading="lazy" />
              <span className="titulo-faixa text-[34px]">{ORG_NAME}</span>
            </div>
            <p className="mt-4 max-w-[40ch] text-primary-foreground/80">{ORG_FULL_NAME}</p>
            {SOCIAL_MEDIA.instagram && SOCIAL_MEDIA.instagram !== "#" && (
              <a
                href={SOCIAL_MEDIA.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-primary-foreground/70 px-4 py-2 font-bold hover:bg-primary-foreground/10"
              >
                <Instagram className="size-5" aria-hidden="true" />
                Siga no Instagram
              </a>
            )}
          </div>

          <nav className="md:col-span-3" aria-label="Links do rodapé">
            <h3 className="text-lg">No site</h3>
            <ul className="mt-4 space-y-3">
              <li><a href="#sobre" onClick={(e) => handleHashClick(e, "#sobre")} className={linkClass}>Quem somos</a></li>
              <li><a href="#projetos" onClick={(e) => handleHashClick(e, "#projetos")} className={linkClass}>Projetos</a></li>
              <li><a href="#doacoes" onClick={(e) => handleHashClick(e, "#doacoes")} className={linkClass}>Como doar</a></li>
              <li><Link to="/privacidade" className={linkClass}>Política de privacidade</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-4">
            <h3 className="text-lg">Contato</h3>
            <ul className="mt-4 space-y-4 text-primary-foreground/80">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  {CONTACT_ADDRESS.street}
                  <br />
                  {CONTACT_ADDRESS.neighborhood}, {CONTACT_ADDRESS.city}, {CONTACT_ADDRESS.state}
                </span>
              </li>
              <li>
                <a href={`tel:+55${CONTACT_PHONE.replace(/\D/g, "")}`} className="flex items-center gap-3 hover:text-primary-foreground">
                  <Phone className="size-5 text-brand" aria-hidden="true" />
                  {CONTACT_PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-3 break-all hover:text-primary-foreground">
                  <Mail className="size-5 shrink-0 text-brand" aria-hidden="true" />
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-primary-foreground/15 pt-6 text-sm text-primary-foreground/65 md:flex-row md:justify-between">
          <p>© {currentYear} {ORG_NAME}. CNPJ {ORG_CNPJ}. Utilidade Pública Municipal.</p>
          <p>Dados tratados conforme a LGPD (Lei 13.709/2018).</p>
        </div>
      </div>
    </footer>
  );
}
