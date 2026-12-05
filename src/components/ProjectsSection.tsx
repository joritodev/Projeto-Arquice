import { useEffect, useState } from "react";
import { Sprout, HeartHandshake } from "lucide-react";
import { useScrollToSection } from "../hooks/useScrollToSection";
import { getApiBaseUrl } from "../lib/api";
import { SITE_CONFIG_API_PATH } from "../admin/constants";
import { DEFAULT_PROJECTS, parseProjects, type Project } from "../config/projects";
import { ProjectCard } from "./ProjectCard";
import { Button } from "./ui/button";

export function ProjectsSection() {
  const { scrollToSection } = useScrollToSection();
  // Fallback (DEFAULT_PROJECTS) só vale enquanto carrega ou se a API falhar.
  // Quando o backend responde com sucesso, a home reflete exatamente o CRUD
  // (inclusive vazio), em vez de manter o projeto mockado.
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);

  useEffect(() => {
    const base = getApiBaseUrl();
    if (!base) return; // Sem API configurada: mantém a lista padrão.

    let cancelled = false;
    fetch(`${base}${SITE_CONFIG_API_PATH}`, { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: unknown) => {
        if (cancelled) return;
        const list = parseProjects((data as { projects?: unknown })?.projects);
        setProjects(list);
      })
      .catch(() => {
        // Em caso de falha de rede/API, mantém o fallback (DEFAULT_PROJECTS).
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDonateClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToSection("#doacoes");
  };

  return (
    <section id="projetos" aria-labelledby="projects-heading" className="bg-card py-20 md:py-28">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-[60ch]" data-reveal>
          <h2 id="projects-heading" className="titulo-faixa text-[44px] md:text-[64px]">
            O que estamos construindo
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground md:text-xl">
            Cada projeto tem uma meta em reais. Quando a meta fecha, ele aparece
            aqui como concluído, para todo mundo ver.
          </p>
        </div>

        {projects.length > 0 ? (
          <div
            className={projects.length === 1 ? "mt-12" : "mt-12 grid gap-6 md:grid-cols-2"}
            data-reveal
          >
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onContribute={handleDonateClick}
                wide={projects.length === 1}
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 rounded-[var(--radius)] border-2 border-dashed border-input px-8 py-14 text-center" data-reveal>
            <Sprout className="mx-auto size-10 text-brand-green" aria-hidden="true" />
            <h3 className="mt-4 text-2xl">Novos projetos em breve</h3>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              A associação está preparando as próximas iniciativas. Enquanto isso,
              qualquer doação ajuda no dia a dia da comunidade.
            </p>
            <Button asChild size="lg" className="mt-8">
              <a href="#doacoes" onClick={handleDonateClick}>
                <HeartHandshake className="size-5" aria-hidden="true" />
                Doar por Pix
              </a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
