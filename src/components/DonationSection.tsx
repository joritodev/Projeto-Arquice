import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Checkbox } from "./ui/checkbox";
import { QrCode, Users, CheckCircle2, Loader2, AlertCircle, Copy } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { QRCodeSVG } from "qrcode.react";
import { ORG_EMAIL, PIX_KEY, ORG_FULL_NAME } from "../config/siteConfig";

export function DonationSection() {
  const [pixCopiado, setPixCopiado] = useState(false);

  // Estados para formulário de voluntário
  const [volunteerFormSubmitted, setVolunteerFormSubmitted] = useState(false);
  const [volName, setVolName] = useState("");
  const [volEmail, setVolEmail] = useState("");
  const [volPhone, setVolPhone] = useState("");
  const [volCity, setVolCity] = useState("");
  const [volSkills, setVolSkills] = useState("");
  const [volAvailability, setVolAvailability] = useState("");
  const [volConsentGiven, setVolConsentGiven] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const copiarPix = async () => {
    try {
      await navigator.clipboard.writeText(PIX_KEY);
      setPixCopiado(true);
      window.setTimeout(() => setPixCopiado(false), 4000);
    } catch (error) {
      console.error("Erro ao copiar:", error);
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!volConsentGiven) {
      setSubmitError("Para enviar, marque que aceita os termos de privacidade.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const messageToOrg = `
═══════════════════════════════════════════════════════════
    🎉 NOVA INSCRIÇÃO DE VOLUNTÁRIO
═══════════════════════════════════════════════════════════

📋 INFORMAÇÕES PESSOAIS
───────────────────────────────────────────────────────────
Nome:        ${volName}
E-mail:      ${volEmail}
Telefone:    ${volPhone}
Cidade:      ${volCity}

───────────────────────────────────────────────────────────

💼 HABILIDADES E EXPERIÊNCIAS
───────────────────────────────────────────────────────────
${volSkills || "Não informado"}

───────────────────────────────────────────────────────────

📅 DISPONIBILIDADE
───────────────────────────────────────────────────────────
${volAvailability || "Não informado"}

───────────────────────────────────────────────────────────

Este email foi enviado automaticamente pelo formulário do site Arquice.
      `.trim();

      // Preparar mensagem formatada de agradecimento para o voluntário
      const thankYouMessage = `
═══════════════════════════════════════════════════════════
    🙏 OBRIGADO PELO SEU INTERESSE!
═══════════════════════════════════════════════════════════

Olá ${volName},

Muito obrigado pelo seu interesse em fazer parte da nossa 
equipe de voluntários!

✅ RECEBEMOS SUA INSCRIÇÃO!

Entraremos em contato em breve através do e-mail:
${volEmail}

Para darmos continuidade ao processo.

───────────────────────────────────────────────────────────

📧 IMPORTANTE - ATIVAÇÃO DO EMAIL
───────────────────────────────────────────────────────────

Você receberá um email do FormSubmit pedindo para ativar o 
recebimento de emails deste formulário. 

⚠️ É NECESSÁRIO clicar no botão "ACTIVATE FORM" no email 
para que você possa receber este email de agradecimento e 
futuras comunicações da nossa organização.

Este é um processo de segurança automático que acontece apenas 
uma vez. Após a ativação, você receberá normalmente todos os 
nossos emails.

───────────────────────────────────────────────────────────

Sua dedicação e vontade de ajudar fazem toda a diferença 
para nossa organização e para as pessoas que atendemos.

Ficamos muito felizes em ter você conosco nesta jornada de 
transformação social!

───────────────────────────────────────────────────────────

Atenciosamente,
Equipe Arquice

${ORG_FULL_NAME}

───────────────────────────────────────────────────────────
Este é um email automático, por favor não responda.
      `.trim();

      // Enviar email para a organização usando FormSubmit
      const formData = new FormData();
      formData.append("name", volName);
      formData.append("email", volEmail);
      formData.append("phone", volPhone);
      formData.append("city", volCity);
      formData.append("skills", volSkills || "Não informado");
      formData.append("availability", volAvailability || "Não informado");
      formData.append("subject", `🎉 Nova Inscrição de Voluntário - ${volName}`);
      formData.append("message", messageToOrg);

      const orgResponse = await fetch("https://formsubmit.co/ajax/" + ORG_EMAIL, {
        method: "POST",
        body: formData,
      });

      if (!orgResponse.ok) {
        throw new Error("Erro ao enviar email para a organização");
      }

      // Enviar email de agradecimento para o voluntário
      const thankYouFormData = new FormData();
      thankYouFormData.append("name", "Equipe Arquice");
      thankYouFormData.append("email", ORG_EMAIL);
      thankYouFormData.append("subject", "🙏 Obrigado pelo seu interesse em ser voluntário!");
      thankYouFormData.append("message", thankYouMessage);

      const thankYouResponse = await fetch("https://formsubmit.co/ajax/" + volEmail, {
        method: "POST",
        body: thankYouFormData,
      });

      if (!thankYouResponse.ok) {
        // Se falhar o email de agradecimento, não é crítico - o importante é que a organização recebeu
        console.warn("Não foi possível enviar email de agradecimento, mas a organização foi notificada");
      }

      // Sucesso!
      setVolunteerFormSubmitted(true);
    } catch (error) {
      console.error("Erro ao enviar email:", error);
      setSubmitError("Ocorreu um erro ao enviar o formulário. Por favor, tente novamente ou entre em contato conosco diretamente pelo email: " + ORG_EMAIL);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="doacoes" aria-labelledby="donation-heading" className="bg-brand text-brand-foreground">
      <div className="trama-invertida" aria-hidden="true" />
      <div className="container mx-auto px-4 py-20 md:px-6 md:py-28">
        <div className="max-w-[56ch]" data-reveal>
          <h2 id="donation-heading" className="titulo-faixa text-[48px] md:text-[72px]">
            Apoie a Arquice
          </h2>
          <p className="mt-5 text-lg font-bold leading-relaxed md:text-xl">
            Doe por Pix ou dê seu tempo como voluntário. Qualquer valor ajuda.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]" data-reveal style={{ "--reveal-delay": "100ms" } as React.CSSProperties}>
          {/* Pix: o QR aparece direto, sem formulário antes */}
          <div className="rounded-[var(--radius)] bg-primary p-7 text-primary-foreground md:p-9">
            <h3 className="flex items-center gap-3 text-[28px]">
              <QrCode className="size-7 text-brand" aria-hidden="true" />
              Doe por Pix
            </h3>
            <p className="mt-2 text-primary-foreground/75">
              Aponte a câmera do app do banco para o código ou copie o Pix copia e cola.
            </p>
            <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-end">
              <div className="shrink-0 rounded-2xl bg-white p-3">
                <QRCodeSVG value={PIX_KEY} size={188} level="M" marginSize={1} title="QR Code do Pix da Arquice" />
              </div>
              <div className="w-full">
                <Button type="button" size="lg" className="w-full" onClick={() => void copiarPix()}>
                  {pixCopiado ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
                  {pixCopiado ? "Copiado" : "Copiar Pix copia e cola"}
                </Button>
                <p className="mt-2 min-h-5 text-sm text-primary-foreground/70" aria-live="polite">
                  {pixCopiado ? "Agora é só colar no app do banco." : ""}
                </p>
              </div>
            </div>

            <div className="mt-8 border-t border-primary-foreground/15 pt-6">
              <h4 className="text-lg">Como sua doação é usada</h4>
              <ul className="mt-4 grid grid-cols-3 gap-4">
                {[
                  { pct: "85%", txt: "direto nos projetos e nas famílias" },
                  { pct: "10%", txt: "formação de equipe e voluntários" },
                  { pct: "5%", txt: "custos administrativos" },
                ].map((i) => (
                  <li key={i.pct}>
                    <span className="numero block text-[34px] leading-none text-brand">{i.pct}</span>
                    <span className="mt-1 block text-sm text-primary-foreground/75">{i.txt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Voluntariado */}
          <div className="rounded-[var(--radius)] bg-card p-7 text-card-foreground md:p-9">
            <h3 className="flex items-center gap-3 text-[28px]">
              <Users className="size-7 text-brand-green" aria-hidden="true" />
              Seja voluntário
            </h3>
            <p className="mt-2 text-muted-foreground">
              Conte o que você sabe fazer e quando pode ajudar. A associação responde por e-mail.
            </p>

            {!volunteerFormSubmitted ? (
              <form onSubmit={handleVolunteerSubmit} className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="vol-name">Nome completo</Label>
                    <Input id="vol-name" autoComplete="name" value={volName} onChange={(e) => setVolName(e.target.value)} required aria-required="true" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vol-email">E-mail</Label>
                    <Input id="vol-email" type="email" autoComplete="email" value={volEmail} onChange={(e) => setVolEmail(e.target.value)} required aria-required="true" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vol-phone">Telefone</Label>
                    <Input id="vol-phone" type="tel" autoComplete="tel" placeholder="(88) 90000-0000" value={volPhone} onChange={(e) => setVolPhone(e.target.value)} required aria-required="true" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vol-city">Cidade</Label>
                    <Input id="vol-city" autoComplete="address-level2" value={volCity} onChange={(e) => setVolCity(e.target.value)} required aria-required="true" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vol-skills">O que você sabe fazer</Label>
                  <Textarea id="vol-skills" rows={3} placeholder="Costura, aulas, esporte, redes sociais..." value={volSkills} onChange={(e) => setVolSkills(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vol-availability">Quando pode ajudar</Label>
                  <Textarea id="vol-availability" rows={2} placeholder="Dias e horários" value={volAvailability} onChange={(e) => setVolAvailability(e.target.value)} />
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox id="vol-consent" checked={volConsentGiven} onCheckedChange={(checked) => setVolConsentGiven(checked === true)} required aria-required="true" className="mt-0.5" />
                  <Label htmlFor="vol-consent" className="text-[15px] font-normal leading-snug">
                    <span>
                      Aceito os{" "}
                      <Link to="/privacidade" className="font-bold underline underline-offset-2">
                        termos de privacidade
                      </Link>{" "}
                      e autorizo o uso dos meus dados para este contato, conforme a LGPD.
                    </span>
                  </Label>
                </div>

                {submitError && (
                  <Alert className="border-destructive/30 bg-destructive/10">
                    <AlertCircle className="size-4 text-destructive" />
                    <AlertDescription className="text-destructive">{submitError}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" size="lg" variant="secondary" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                      Enviando...
                    </>
                  ) : (
                    "Enviar inscrição"
                  )}
                </Button>
              </form>
            ) : (
              <div className="mt-6 space-y-4">
                <Alert className="border-success-border bg-success-muted">
                  <CheckCircle2 className="size-4 text-success" />
                  <AlertDescription className="text-success">
                    <strong>Inscrição recebida, obrigado!</strong> A associação vai falar com você pelo e-mail informado.
                  </AlertDescription>
                </Alert>
                <Alert className="border-info-border bg-info-muted">
                  <AlertCircle className="size-4 text-info" />
                  <AlertDescription className="text-sm text-info">
                    Você pode receber um e-mail do FormSubmit pedindo para ativar o recebimento. Clique em "ACTIVATE FORM" uma vez para receber as mensagens da associação.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
