import { CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { getProjectIcon, type Project } from "../config/projects";
import { cn } from "./ui/utils";

type ProjectCardProps = {
  project: Project;
  /**
   * Handler do botão "Apoiar". Quando fornecido, o botão vira um link
   * âncora (#doacoes). Quando ausente (ex.: pré-visualização no ADM), o botão
   * é inerte e não navega.
   */
  onContribute?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Layout largo (uma linha só), usado quando há um único projeto. */
  wide?: boolean;
};

export function ProjectCard({ project, onContribute, wide = false }: ProjectCardProps) {
  const Icon = getProjectIcon(project.icon);
  const reached = project.goalReached;

  return (
    <article
      className={cn(
        "relative flex h-full flex-col gap-6 rounded-[var(--radius)] p-7 md:p-8",
        reached ? "bg-card ring-1 ring-border" : "bg-brand-green text-primary-foreground",
        wide && "md:grid md:grid-cols-[1fr_auto] md:items-end md:gap-12 md:p-10",
      )}
    >
      <div>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-full",
              reached ? "bg-brand-green text-primary-foreground" : "bg-brand text-brand-foreground",
            )}
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>
          {reached && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-muted px-3 py-1 text-sm font-bold text-success">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Meta alcançada
            </span>
          )}
        </div>
        <h3 className={cn("mt-5 text-[28px] leading-tight", wide && "md:text-[34px]")}>
          {project.title || "Título do projeto"}
        </h3>
        <p className={cn("mt-3 max-w-[56ch] text-lg leading-relaxed", reached ? "text-muted-foreground" : "text-primary-foreground/85")}>
          {project.description || "A descrição do projeto aparece aqui."}
        </p>
      </div>

      <div className={cn("mt-auto", wide && "md:mt-0 md:min-w-[260px]")}>
        <p className={cn("text-[15px]", reached ? "text-muted-foreground" : "text-primary-foreground/80")}>Meta do projeto</p>
        <p className={cn("numero text-[44px] leading-none", reached ? "text-brand-green" : "text-brand")}>
          R$ {(project.goal || 0).toLocaleString("pt-BR")}
        </p>
        {project.impact && (
          <p className={cn("mt-2 text-[15px]", reached ? "text-muted-foreground" : "text-primary-foreground/80")}>{project.impact}</p>
        )}
        <div className="mt-6">
          {reached ? (
            <p className="font-bold text-success">Projeto concluído. Obrigado a quem apoiou.</p>
          ) : onContribute ? (
            <Button asChild size="lg">
              <a href="#doacoes" onClick={onContribute}>
                Apoiar este projeto
              </a>
            </Button>
          ) : (
            <Button type="button" size="lg" tabIndex={-1}>
              Apoiar este projeto
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
