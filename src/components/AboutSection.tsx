import { IMAGES, ORG_FULL_NAME, ORG_CNPJ, CONTACT_ADDRESS } from "../config/siteConfig";
import { getImagePath } from "../utils/imageLoader";

/* A foto da sede (IMAGES.banner) acompanha a ficha da associação. */
const SedePicture = getImagePath(IMAGES.banner);

const valores = [
  { titulo: "Compromisso social", texto: "Dedicação de verdade à vida das famílias." },
  { titulo: "Transparência", texto: "Prestação de contas clara e acessível." },
  { titulo: "Inclusão", texto: "Respeito à diversidade e à dignidade de cada pessoa." },
  { titulo: "Eficiência", texto: "Resultados que a comunidade consegue ver." },
];

export function AboutSection() {
  const ficha = [
    { rotulo: "Nome", valor: ORG_FULL_NAME },
    { rotulo: "CNPJ", valor: ORG_CNPJ },
    { rotulo: "Onde", valor: `${CONTACT_ADDRESS.neighborhood} de ${CONTACT_ADDRESS.city}, ${CONTACT_ADDRESS.state}` },
    { rotulo: "Título", valor: "Utilidade Pública Municipal" },
  ];

  return (
    <section id="sobre" aria-labelledby="about-heading">
      <div className="container mx-auto grid gap-14 px-4 py-20 md:grid-cols-12 md:gap-12 md:px-6 md:py-28">
        <div className="md:col-span-7" data-reveal>
          <h2 id="about-heading" className="titulo-faixa text-[44px] md:text-[64px]">
            Quem somos
          </h2>
          <p className="mt-6 text-xl leading-relaxed md:text-[22px]">
            A associação foi fundada em <strong>6 de maio de 2017</strong> para
            incentivar as famílias em seus projetos de empreendimento, esporte e
            cultura. Desde então consolidamos iniciativas como a oficina de
            costura, que gera nova profissão e renda. Nosso trabalho é o
            compromisso com o futuro da comunidade.
          </p>

          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            <div>
              <h3 className="text-2xl">Missão</h3>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
                Promover a inclusão social e o desenvolvimento humano da
                comunidade quilombola de Curralinho, com capacitação e incentivo
                ao empreendedorismo, valorizando a cultura local.
              </p>
            </div>
            <div>
              <h3 className="text-2xl">Visão</h3>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
                Ser referência como associação quilombola, reconhecida pelo
                impacto positivo na vida de crianças, jovens, homens, mulheres e
                idosos da comunidade.
              </p>
            </div>
          </div>
        </div>

        <aside className="md:col-span-5" data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
          <img
            src={SedePicture}
            alt="Sede da associação em Curralinho Morrinhos"
            className="aspect-[16/10] w-full rounded-[var(--radius)] object-cover"
            width={963}
            height={560}
            loading="lazy"
            decoding="async"
          />
          <div className="relative -mt-10 ml-4 mr-4 rounded-[var(--radius)] border bg-card p-6 md:ml-8 md:mr-0 md:p-7">
            <div
              className="numero absolute -right-3 -top-10 grid size-[92px] rotate-[-8deg] place-items-center rounded-full bg-brand-green text-center text-[13px] leading-tight text-primary-foreground shadow-[0_0_0_5px_hsl(var(--card)),0_0_0_6px_hsl(var(--brand-green))] md:-right-5"
              aria-hidden="true"
            >
              <span>
                <span className="block text-[26px]">2017</span>
                fundada em
                <br />6 de maio
              </span>
            </div>
            <h3 className="text-lg">Ficha da associação</h3>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 text-[15px]">
              {ficha.map((f) => (
                <div key={f.rotulo} className="contents">
                  <dt className="text-muted-foreground">{f.rotulo}</dt>
                  <dd className="font-bold">{f.valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-16 md:px-6 md:py-20">
          <h3 className="text-2xl md:text-[28px]" data-reveal>Nossos valores</h3>
          <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4" data-reveal>
            {valores.map((v) => (
              <li key={v.titulo} className="border-l-4 border-brand pl-5">
                <p className="titulo-faixa text-[30px] md:text-[34px]">{v.titulo}</p>
                <p className="mt-2 text-primary-foreground/75">{v.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
