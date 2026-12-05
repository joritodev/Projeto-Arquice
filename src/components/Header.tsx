import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import { IMAGES, ORG_NAME } from "../config/siteConfig";
import { useScrollToSection } from "../hooks/useScrollToSection";
import { getImagePath } from "../utils/imageLoader";

const Logo = getImagePath(IMAGES.logo);

const navigation = [
  { name: "Nossa causa", href: "#causa" },
  { name: "Projetos", href: "#projetos" },
  { name: "Quem somos", href: "#sobre" },
  { name: "Equipe", href: "#equipe" },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollToSection } = useScrollToSection();

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToSection(href);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground">
      <nav
        className="container mx-auto flex h-[68px] items-center justify-between gap-6 px-4 md:px-6"
        role="navigation"
        aria-label="Navegação principal"
      >
        <a
          href="#home"
          onClick={(e) => go(e, "#home")}
          className="flex items-center gap-3 rounded-full"
          aria-label={`${ORG_NAME}, voltar ao início`}
        >
          <img
            src={Logo}
            alt=""
            className="h-11 w-auto"
            width={56}
            height={44}
            loading="eager"
            decoding="async"
          />
          <span className="titulo-faixa text-[26px] tracking-[0.01em]">{ORG_NAME}</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={(e) => go(e, item.href)}
                className="rounded-full px-3.5 py-2 text-[15px] text-primary-foreground/85 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                {item.name}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <Button asChild>
            <a href="#doacoes" onClick={(e) => go(e, "#doacoes")}>
              Doar por Pix
            </a>
          </Button>
        </div>

        <button
          type="button"
          className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-primary-foreground/10 md:hidden"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
        >
          {mobileMenuOpen ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div id="mobile-menu" className="border-t border-primary-foreground/10 px-4 pb-6 pt-2 md:hidden">
          <ul className="flex flex-col">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => go(e, item.href)}
                  className="titulo-faixa block py-3 text-[28px]"
                >
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-4 w-full">
            <a href="#doacoes" onClick={(e) => go(e, "#doacoes")}>
              Doar por Pix
            </a>
          </Button>
        </div>
      )}
      <div className="trama" aria-hidden="true" />
    </header>
  );
}
