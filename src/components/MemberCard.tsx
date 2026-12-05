import { Linkedin, Mail, UserRound } from "lucide-react";
import type { TeamMember } from "../config/team";

type MemberCardProps = {
  member: TeamMember;
};

export function MemberCard({ member }: MemberCardProps) {
  const hasLinkedin = Boolean(member.linkedin) && member.linkedin !== "#";
  const hasEmail = Boolean(member.email);
  const nome = member.name || "Nome do membro";

  return (
    <article className="flex flex-col">
      {member.image ? (
        <img
          src={member.image}
          alt={`Foto de ${nome}`}
          className="aspect-[4/5] w-full rounded-[var(--radius)] object-cover"
          width={480}
          height={600}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="grid aspect-[4/5] w-full place-items-center rounded-[var(--radius)] bg-secondary text-muted-foreground">
          <UserRound className="size-14" aria-hidden="true" />
        </div>
      )}
      <p className="mt-5 inline-flex w-fit rounded-full bg-brand px-3 py-1 text-sm font-bold text-brand-foreground">
        {member.role || "Cargo"}
      </p>
      <h3 className="mt-3 text-2xl leading-tight">{nome}</h3>
      {member.bio && (
        <p className="mt-2 text-[17px] leading-relaxed text-muted-foreground first-letter:uppercase">{member.bio}</p>
      )}
      {member.importance && (
        <p className="mt-3 border-l-4 border-brand pl-3 text-[15px] font-bold leading-snug">{member.importance}</p>
      )}
      {(hasLinkedin || hasEmail) && (
        <div className="mt-4 flex gap-2">
          {hasLinkedin && (
            <a
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn de ${nome}`}
              className="grid size-10 place-items-center rounded-full border-2 border-foreground/80 hover:bg-foreground/5"
            >
              <Linkedin className="size-4" aria-hidden="true" />
            </a>
          )}
          {hasEmail && (
            <a
              href={`mailto:${member.email}`}
              aria-label={`Enviar e-mail para ${nome}`}
              className="grid size-10 place-items-center rounded-full border-2 border-foreground/80 hover:bg-foreground/5"
            >
              <Mail className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
