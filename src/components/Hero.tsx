import { Button } from "./ui/button";
import { IMAGES, CONTACT_ADDRESS } from "../config/siteConfig";
import { useScrollToSection } from "../hooks/useScrollToSection";
import { getImagePath } from "../utils/imageLoader";

/* No topo vai a foto da equipe com o estandarte (IMAGES.about), não a da sede. */
const HeroPicture = getImagePath(IMAGES.about);

const fatos = [
  { valor: "2017", rotulo: "ano de fundação" },
  { valor: `${CONTACT_ADDRESS.city}, ${CONTACT_ADDRESS.state}`, rotulo: CONTACT_ADDRESS.neighborhood.toLowerCase() },
  { valor: "Utilidade pública", rotulo: "título municipal" },
];

export function Hero() {
  const { scrollToSection } = useScrollToSection();

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToSection(href);
  };

  return (
    <section id="home" aria-labelledby="hero-heading" className="overflow-hidden bg-primary text-primary-foreground">
      <div className="container mx-auto grid items-center gap-6 px-4 pb-14 pt-6 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:px-6 md:pb-20 md:pt-14">
        <div className="hero-entra">
          <h1 id="hero-heading" className="titulo-faixa text-[44px] sm:text-[60px] lg:text-[68px] xl:text-[84px]">
            <span className="block lg:whitespace-nowrap">Somos quilombo.</span>
            <span className="block text-brand lg:whitespace-nowrap">A gente faz junto.</span>
          </h1>
          <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-primary-foreground/80 md:text-xl">
            Associação das famílias de Curralinho Morrinhos, no interior do Ceará. Costura, esporte e cultura feitos pela própria comunidade.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href="#doacoes" onClick={(e) => go(e, "#doacoes")}>
                Doar por Pix
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="text-primary-foreground">
              <a href="#projetos" onClick={(e) => go(e, "#projetos")}>
                Ver projetos
              </a>
            </Button>
          </div>
        </div>

        {/* Assinatura visual: o sol e o morro do logo atrás da foto */}
        <div className="hero-entra relative order-first mx-auto aspect-square w-full max-w-[290px] sm:max-w-[420px] md:max-w-[560px] md:order-none" style={{ "--entra-delay": "120ms" } as React.CSSProperties}>
          <div className="absolute inset-0 rounded-full bg-brand" aria-hidden="true" />
          <div
            className="absolute -inset-x-[6%] bottom-[-2%] h-[34%] bg-brand-green"
            style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0" }}
            aria-hidden="true"
          />
          <img
            src={HeroPicture}
            alt="Mulheres e homens da associação segurando o estandarte da Arquice"
            className="absolute left-[7%] top-[17%] aspect-[16/10] w-[86%] rounded-[18px] border-[6px] border-primary object-cover"
            width={1600}
            height={858}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>

      <div className="bg-brand text-brand-foreground">
        <dl className="container mx-auto flex flex-wrap gap-x-12 gap-y-4 px-4 py-6 md:px-6">
          {fatos.map((f) => (
            <div key={f.rotulo} className="flex flex-col-reverse">
              <dt className="text-[15px] font-bold">{f.rotulo}</dt>
              <dd className="numero text-[30px] leading-none md:text-[34px]">{f.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
