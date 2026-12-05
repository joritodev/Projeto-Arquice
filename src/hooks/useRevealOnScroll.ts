import { useEffect } from "react";

/**
 * Revela elementos marcados com `data-reveal` quando entram na viewport.
 * Usa IntersectionObserver e dispara uma vez por elemento.
 *
 * Também observa elementos que aparecem depois (conteúdo que chega da API),
 * e usa threshold 0 para que blocos mais altos que a tela não fiquem invisíveis.
 * Com `prefers-reduced-motion` ou sem suporte ao observer, mostra tudo direto.
 */
export function useRevealOnScroll() {
  useEffect(() => {
    const revealAll = (root: ParentNode = document) =>
      root
        .querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")
        .forEach((el) => el.setAttribute("data-revealed", "true"));

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealAll();
      const mo = new MutationObserver(() => revealAll());
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -6% 0px" },
    );

    const observed = new WeakSet<Element>();
    const observeNew = () => {
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")
        .forEach((el) => {
          if (observed.has(el)) return;
          observed.add(el);
          observer.observe(el);
        });
    };

    observeNew();
    const mo = new MutationObserver(observeNew);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      observer.disconnect();
    };
  }, []);
}
