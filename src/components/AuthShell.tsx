import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { IMAGES, ORG_NAME } from "../config/siteConfig";
import { getImagePath } from "../utils/imageLoader";

const Logo = getImagePath(IMAGES.logo);

/** Moldura das telas de acesso ao painel (login e senha). */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[100dvh] bg-background lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute -bottom-40 -right-40 size-[520px] rounded-full bg-brand" aria-hidden="true" />
        <div
          className="absolute -bottom-10 -left-10 -right-10 h-56 bg-brand-green"
          style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0" }}
          aria-hidden="true"
        />
        <Link to="/" className="relative flex items-center gap-3">
          <img src={Logo} alt="" className="h-14 w-auto" width={72} height={56} />
          <span className="titulo-faixa text-[32px]">{ORG_NAME}</span>
        </Link>
        <p className="titulo-faixa relative max-w-[12ch] text-[64px]">Painel da associação</p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-12">
        <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
          <img src={Logo} alt="" className="h-12 w-auto" width={62} height={48} />
          <span className="titulo-faixa text-[28px]">{ORG_NAME}</span>
        </Link>
        {children}
      </main>
    </div>
  );
}
