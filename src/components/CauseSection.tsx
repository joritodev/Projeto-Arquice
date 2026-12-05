import { IMAGES } from "../config/siteConfig";
import { getImagePath } from "../utils/imageLoader";

const CausePicture = getImagePath(IMAGES.cause);

const blocos = [
  {
    titulo: "O que a associação faz",
    texto:
      "Organiza as famílias em projetos de empreendimento, esporte e cultura. A oficina de costura, por exemplo, ensina uma profissão e gera renda dentro da própria comunidade.",
  },
  {
    titulo: "Como a gente trabalha",
    texto:
      "Não é ajuda de uma vez só. O objetivo é que cada família ganhe autonomia, com formação, trabalho e a cultura quilombola no centro de tudo.",
  },
];

export function CauseSection() {
  return (
    <section id="causa" aria-labelledby="cause-heading" className="py-20 md:py-28">
      <div className="container mx-auto px-4 md:px-6">
        <h2 id="cause-heading" className="titulo-faixa max-w-[16ch] text-[44px] md:text-[64px]" data-reveal>
          Nossa causa
        </h2>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-7" data-reveal>
            <p className="text-2xl font-bold leading-snug md:text-[28px] md:leading-[1.35]">
              Em Curralinho Morrinhos, muitas famílias ainda vivem sem acesso
              fácil a escola de qualidade, saúde e trabalho. Mesmo com poucos
              recursos, elas seguem construindo um futuro melhor.
            </p>
            <img
              src={CausePicture}
              alt="Doações organizadas na sede da associação"
              className="mt-10 aspect-[16/9] w-full rounded-[var(--radius)] object-cover"
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="flex flex-col gap-10 md:col-span-5 md:pt-2" data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            {blocos.map((b) => (
              <div key={b.titulo}>
                <span className="mb-4 block h-1.5 w-12 rounded-full bg-brand" aria-hidden="true" />
                <h3 className="text-2xl md:text-[26px]">{b.titulo}</h3>
                <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{b.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
