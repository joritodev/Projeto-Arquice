import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { toast, Toaster } from "sonner";
import { Pencil, Trash2, Plus, CheckCircle2, RotateCcw, UserRound, ExternalLink, LogOut } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { getAdminApiBaseUrl, getSiteConfig, saveSiteConfig } from "../admin/siteConfigAdminApi";
import { defaultsFromSiteConfig, type SiteConfigPayload } from "../admin/siteConfigPayload";
import { ProjectFormDialog } from "../components/admin/ProjectFormDialog";
import { MemberFormDialog } from "../components/admin/MemberFormDialog";
import { TabHelpDialog } from "../components/admin/TabHelpDialog";
import { createEmptyProject, getProjectIcon, type Project } from "../config/projects";
import { createEmptyMember, type TeamMember } from "../config/team";
import { useAuth } from "../contexts/AuthContext";
import { apiUrl } from "../lib/api";
import { IMAGES } from "../config/siteConfig";
import { getImagePath } from "../utils/imageLoader";

const Logo = getImagePath(IMAGES.logo);

const emailPattern = {
  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  message: "Email inválido",
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive mt-1">{message}</p>;
}

export function AdminSiteConfigPage() {
  const [initializing, setInitializing] = useState(true);
  const apiBase = getAdminApiBaseUrl();
  const { logout, token } = useAuth();
  const navigate = useNavigate();

  const form = useForm<SiteConfigPayload>({
    defaultValues: defaultsFromSiteConfig(),
    mode: "onBlur",
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  const { fields: projectFields, append, update, remove } = useFieldArray({
    control,
    name: "projects",
    keyName: "_rhfId",
  });

  const {
    fields: memberFields,
    append: appendMember,
    update: updateMember,
    remove: removeMember,
  } = useFieldArray({
    control,
    name: "team",
    keyName: "_rhfId",
  });

  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [projectDraft, setProjectDraft] = useState<Project>(() => createEmptyProject());

  const openCreateProject = () => {
    setEditingIndex(null);
    setProjectDraft(createEmptyProject());
    setProjectDialogOpen(true);
  };

  const openEditProject = (index: number) => {
    const current = getValues(`projects.${index}`) as Project;
    setEditingIndex(index);
    setProjectDraft({ ...current });
    setProjectDialogOpen(true);
  };

  const handleProjectSubmit = (project: Project) => {
    if (editingIndex === null) {
      append(project);
      toast.success("Projeto adicionado. Clique em Publicar no site para valer.");
    } else {
      update(editingIndex, project);
      toast.success("Projeto atualizado. Clique em Publicar no site para valer.");
    }
    setProjectDialogOpen(false);
  };

  const handleProjectDelete = (index: number) => {
    remove(index);
    toast.success("Projeto removido. Clique em Publicar no site para valer.");
  };

  const toggleProjectGoalReached = (index: number) => {
    const current = getValues(`projects.${index}`) as Project;
    update(index, { ...current, goalReached: !current.goalReached });
  };

  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [editingMemberIndex, setEditingMemberIndex] = useState<number | null>(null);
  const [memberDraft, setMemberDraft] = useState<TeamMember>(() => createEmptyMember());

  const openCreateMember = () => {
    setEditingMemberIndex(null);
    setMemberDraft(createEmptyMember());
    setMemberDialogOpen(true);
  };

  const openEditMember = (index: number) => {
    const current = getValues(`team.${index}`) as TeamMember;
    setEditingMemberIndex(index);
    setMemberDraft({ ...current });
    setMemberDialogOpen(true);
  };

  const handleMemberSubmit = (member: TeamMember) => {
    if (editingMemberIndex === null) {
      appendMember(member);
      toast.success("Membro adicionado. Clique em Publicar no site para valer.");
    } else {
      updateMember(editingMemberIndex, member);
      toast.success("Membro atualizado. Clique em Publicar no site para valer.");
    }
    setMemberDialogOpen(false);
  };

  const handleMemberDelete = (index: number) => {
    removeMember(index);
    toast.success("Membro removido. Clique em Publicar no site para valer.");
  };

  const loadFromServer = useCallback(async () => {
    try {
      const data = await getSiteConfig();
      reset(data);
      toast.success("Dados carregados.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro ao carregar.";
      toast.error(msg);
      reset(defaultsFromSiteConfig());
    }
  }, [reset]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getSiteConfig();
        if (!cancelled) reset(data);
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : "Erro ao carregar.";
          toast.error(msg);
          reset(defaultsFromSiteConfig());
        }
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reset]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = async () => {
    const currentPassword = (document.getElementById('currentPassword') as HTMLInputElement)?.value;
    const newPassword = (document.getElementById('newPassword') as HTMLInputElement)?.value;
    const confirmPassword = (document.getElementById('confirmPassword') as HTMLInputElement)?.value;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Preencha todos os campos.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Nova senha e confirmação não coincidem.');
      return;
    }

    try {
      const response = await fetch(apiUrl('/api/auth/change-password'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao alterar senha.');
      }

      toast.success('Senha alterada com sucesso.');
      // Limpar campos
      (document.getElementById('currentPassword') as HTMLInputElement).value = '';
      (document.getElementById('newPassword') as HTMLInputElement).value = '';
      (document.getElementById('confirmPassword') as HTMLInputElement).value = '';
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro ao alterar senha.';
      toast.error(msg);
    }
  };

  const handleChangeEmail = async () => {
    const newEmail = (document.getElementById('newEmail') as HTMLInputElement)?.value;
    const password = (document.getElementById('passwordForEmail') as HTMLInputElement)?.value;

    if (!newEmail || !password) {
      toast.error('Preencha todos os campos.');
      return;
    }

    try {
      const response = await fetch(apiUrl('/api/auth/change-email'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ newEmail, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao alterar email.');
      }

      toast.success('Email alterado com sucesso.');
      // Limpar campos
      (document.getElementById('newEmail') as HTMLInputElement).value = '';
      (document.getElementById('passwordForEmail') as HTMLInputElement).value = '';
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro ao alterar email.';
      toast.error(msg);
    }
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: keyof SiteConfigPayload["images"]
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(apiUrl('/api/upload'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Erro upload');
      }

      const data = await response.json();
      setValue(`images.${field}`, data.imageUrl);
      toast.success('Imagem enviada com sucesso');
    } catch {
      toast.error('Erro ao enviar imagem');
    }
  };

  const onSave = handleSubmit(async (data) => {
    try {
      await saveSiteConfig(data);
      toast.success("Pronto, o site foi atualizado.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro ao publicar.";
      toast.error(msg);
    }
  });

  const secoes = [
    { value: "projetos", titulo: "Projetos", ajuda: "O que estamos construindo" },
    { value: "membros", titulo: "Equipe", ajuda: "Quem está à frente" },
    { value: "pix", titulo: "Doações por Pix", ajuda: "Código do QR Code" },
    { value: "emails", titulo: "E-mails", ajuda: "Voluntários e contato" },
    { value: "contacto", titulo: "Telefone e endereço", ajuda: "Aparecem no rodapé" },
    { value: "redes", titulo: "Redes sociais", ajuda: "Instagram" },
    { value: "org", titulo: "Dados da associação", ajuda: "Nome, descrição e CNPJ" },
    { value: "imagens", titulo: "Imagens", ajuda: "Logo e fotos do site" },
    { value: "favicon", titulo: "Ícone da aba", ajuda: "Favicon do navegador" },
    { value: "conta", titulo: "Minha conta", ajuda: "Senha e e-mail de acesso" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster richColors position="top-right" />

      <header className="sticky top-0 z-30 bg-primary text-primary-foreground">
        <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <img src={Logo} alt="" className="h-10 w-auto" width={52} height={40} />
            <div className="min-w-0">
              <p className="titulo-faixa truncate text-[24px]"><span className="sm:hidden">Painel</span><span className="hidden sm:inline">Painel da Arquice</span></p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden text-primary-foreground hover:bg-primary-foreground/10 sm:inline-flex">
              <Link to="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4" aria-hidden="true" />
                Ver site
              </Link>
            </Button>
            <Button type="submit" form="admin-site-config-form" disabled={initializing || isSubmitting}>
              {isSubmitting ? "Publicando..." : "Publicar no site"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary-foreground/10"
              onClick={handleLogout}
              aria-label="Sair do painel"
              title="Sair"
            >
              <LogOut className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
        <div className="trama" aria-hidden="true" />
      </header>

      <div className="mx-auto max-w-[1280px] px-4 py-6 md:px-8 md:py-8">
        {!apiBase && (
          <div className="mb-6 rounded-field border-l-[6px] border-brand bg-warning-muted px-5 py-4 text-[15px]">
            <p className="font-bold">Modo sem API</p>
            <p className="mt-1 text-muted-foreground">
              <code className="text-xs">VITE_ADMIN_API_BASE_URL</code> não está definido. O painel mostra os
              valores do código local e <strong>Publicar no site</strong> só funciona depois de configurar a
              variável com o backend no ar. Veja <code className="text-xs">src/admin/BACKEND_INTEGRATION.md</code>.
            </p>
          </div>
        )}

        {isDirty && !initializing && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-field bg-brand/15 px-5 py-3 text-[15px]" role="status">
            <span>
              Você tem mudanças que <strong>ainda não estão no site</strong>.
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={() => void loadFromServer()}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Descartar e recarregar
            </Button>
          </div>
        )}

        <form id="admin-site-config-form" onSubmit={onSave}>
          <Tabs defaultValue="projetos" orientation="vertical" className="grid gap-6 lg:grid-cols-[264px_1fr] lg:gap-10">
            <TabsList className="flex h-auto w-full flex-row gap-1 overflow-x-auto rounded-none bg-transparent p-0 lg:flex-col lg:self-start lg:overflow-visible">
              {secoes.map((sec) => (
                <TabsTrigger
                  key={sec.value}
                  value={sec.value}
                  className="h-auto shrink-0 flex-none flex-col items-start justify-start gap-0 rounded-field border-0 px-4 py-2.5 text-left text-base font-normal text-foreground hover:bg-foreground/[0.05] data-[state=active]:bg-card data-[state=active]:font-bold data-[state=active]:shadow-[inset_4px_0_0_hsl(var(--brand))] lg:w-full"
                >
                  {sec.titulo}
                  <span className="hidden text-[13px] font-normal text-muted-foreground lg:block">{sec.ajuda}</span>
                </TabsTrigger>
              ))}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-4 hidden w-fit lg:inline-flex"
                disabled={initializing}
                onClick={() => void loadFromServer()}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Recarregar do servidor
              </Button>
            </TabsList>

            <div className="min-w-0">
            <TabsContent value="emails">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>E-mails</CardTitle>
                      <CardDescription>Formulários de voluntários e email público no rodapé.</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Emails"
                      intro="Aqui você define para onde vão as mensagens do site e qual email o público vê."
                      items={[
                        {
                          label: "Email da organização (formulários)",
                          description:
                            "É a caixa de email que vai RECEBER as mensagens de quem preenche os formulários do site (por exemplo, pessoas que querem ser voluntárias). Use um email que vocês acessam com frequência.",
                        },
                        {
                          label: "Email de contato público",
                          description:
                            "É o email que APARECE para qualquer visitante do site (no rodapé), para que possam entrar em contato com vocês. Pode ser o mesmo do campo acima.",
                        },
                      ]}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="orgEmail">Email da organização (formulários)</Label>
                    <Input
                      id="orgEmail"
                      type="email"
                      autoComplete="email"
                      {...register("orgEmail", { required: "Obrigatório", pattern: emailPattern })}
                    />
                    <FieldError message={errors.orgEmail?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Email de contato público</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      autoComplete="email"
                      {...register("contactEmail", { required: "Obrigatório", pattern: emailPattern })}
                    />
                    <FieldError message={errors.contactEmail?.message} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="pix">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>Doações por Pix</CardTitle>
                      <CardDescription>Código PIX (EMV) para doações.</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Chave PIX"
                      intro="Este é o código que permite ao site receber doações por PIX."
                      items={[
                        {
                          label: "PIX (código)",
                          description:
                            'É o código do PIX que aparece na seção de doações do site (no formato \"copia e cola\" e em QR Code). As pessoas usam ele para doar. Para obtê-lo, gere um \"PIX copia e cola\" no aplicativo do seu banco e cole aqui exatamente como veio.',
                        },
                      ]}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Label htmlFor="pixKey">PIX</Label>
                  <Textarea
                    id="pixKey"
                    rows={6}
                    className="font-mono text-xs mt-1.5"
                    {...register("pixKey", { required: "Obrigatório" })}
                  />
                  <FieldError message={errors.pixKey?.message} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="org">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>Dados da associação</CardTitle>
                      <CardDescription>Nome, descrição e CNPJ exibidos no site.</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Organização"
                      intro="São os dados de identificação da organização que aparecem em vários lugares do site."
                      items={[
                        {
                          label: "Nome curto",
                          description:
                            "O nome abreviado da organização. Aparece no topo do site e em títulos. Ex.: \"Arquice\".",
                        },
                        {
                          label: "Nome completo",
                          description:
                            "O nome oficial e completo da organização. Aparece em lugares mais formais, como textos de apresentação.",
                        },
                        {
                          label: "Descrição curta",
                          description:
                            "Uma frase curta que resume o que a organização faz. Aparece em destaque para apresentar a causa logo de cara.",
                        },
                        {
                          label: "CNPJ",
                          description:
                            "O número de CNPJ da organização. É mostrado no site para passar transparência e confiança a quem quer doar.",
                        },
                      ]}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="orgName">Nome curto</Label>
                    <Input id="orgName" {...register("orgName", { required: "Obrigatório" })} />
                    <FieldError message={errors.orgName?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orgFullName">Nome completo</Label>
                    <Textarea id="orgFullName" rows={3} {...register("orgFullName", { required: "Obrigatório" })} />
                    <FieldError message={errors.orgFullName?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orgDescription">Descrição curta</Label>
                    <Textarea id="orgDescription" rows={3} {...register("orgDescription", { required: "Obrigatório" })} />
                    <FieldError message={errors.orgDescription?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orgCnpj">CNPJ</Label>
                    <Input id="orgCnpj" {...register("orgCnpj", { required: "Obrigatório" })} />
                    <FieldError message={errors.orgCnpj?.message} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contacto">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>Telefone e endereço</CardTitle>
                      <CardDescription>Telefone e endereço.</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Contato"
                      intro="São as informações de telefone e localização que o site mostra ao público."
                      items={[
                        {
                          label: "Telefone",
                          description:
                            "O número de telefone de contato que aparece no site para o público ligar ou chamar.",
                        },
                        {
                          label: "Endereço / comunidade",
                          description:
                            "A rua e número (ou o nome da comunidade) onde a organização fica ou atua. Aparece na área de contato/endereço.",
                        },
                        {
                          label: "Bairro / zona",
                          description: "O bairro ou zona do endereço. Complementa a localização exibida no site.",
                        },
                        {
                          label: "Cidade",
                          description: "A cidade onde a organização está localizada.",
                        },
                        {
                          label: "Estado (UF)",
                          description:
                            "A sigla do estado, com 2 letras. Ex.: SP (São Paulo), RJ (Rio de Janeiro), MG (Minas Gerais).",
                        },
                      ]}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Telefone</Label>
                    <Input id="contactPhone" {...register("contactPhone", { required: "Obrigatório" })} />
                    <FieldError message={errors.contactPhone?.message} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label htmlFor="street">Endereço / comunidade</Label>
                      <Input id="street" {...register("contactAddress.street", { required: "Obrigatório" })} />
                      <FieldError message={errors.contactAddress?.street?.message} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="neighborhood">Bairro / zona</Label>
                      <Input id="neighborhood" {...register("contactAddress.neighborhood", { required: "Obrigatório" })} />
                      <FieldError message={errors.contactAddress?.neighborhood?.message} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">Cidade</Label>
                      <Input id="city" {...register("contactAddress.city", { required: "Obrigatório" })} />
                      <FieldError message={errors.contactAddress?.city?.message} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">Estado (UF)</Label>
                      <Input id="state" maxLength={2} {...register("contactAddress.state", { required: "Obrigatório" })} />
                      <FieldError message={errors.contactAddress?.state?.message} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="redes">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>Redes sociais</CardTitle>
                      <CardDescription>URL completa do Instagram (ou &quot;#&quot; se não existir).</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Redes sociais"
                      intro="Define para onde os ícones de redes sociais do site levam quando alguém clica."
                      items={[
                        {
                          label: "Instagram",
                          description:
                            "Cole aqui o endereço (link) completo do Instagram da organização, começando com https:// (ex.: https://instagram.com/suaong). Quando alguém clicar no ícone do Instagram no site, será levado para essa página. Se a organização ainda não tem Instagram, deixe apenas o símbolo #.",
                        },
                      ]}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input
                    id="instagram"
                    type="text"
                    placeholder="https://... ou #"
                    {...register("socialMedia.instagram", { required: "Obrigatório" })}
                  />
                  <FieldError message={errors.socialMedia?.instagram?.message} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="imagens">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>Imagens</CardTitle>
                      <CardDescription>Nome do arquivo em src/assets/ (ex.: Logo.png) ou envie uma imagem nova.</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Imagens"
                      intro="Aqui você troca as fotos do site. Em cada campo, clique para escolher uma imagem do seu computador. Ela é enviada na hora."
                      items={[
                        {
                          label: "Logo",
                          description:
                            "O logotipo da organização. Aparece no topo do site (no menu) e identifica a marca em toda a página.",
                        },
                        {
                          label: "Foto da sede",
                          description:
                            "A foto da sede. Aparece em \"Quem somos\", em cima da ficha da associação.",
                        },
                        {
                          label: "Foto principal",
                          description:
                            "A foto grande do topo do site, dentro do sol. Use uma foto horizontal com pessoas da comunidade.",
                        },
                        {
                          label: "Causa",
                          description:
                            "A foto da seção que fala sobre a causa da organização, ajudando a contar a história e emocionar o visitante.",
                        },
                      ]}
                    />
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="imgLogo">Logo</Label>
                    <Input
                      id="imgLogo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "logo")}
                    />
                    <FieldError message={errors.images?.logo?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="imgBanner">Foto da sede</Label>
                    <Input
                      id="imgBanner"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "banner")}
                    />
                    <FieldError message={errors.images?.banner?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="imgAbout">Foto principal (topo)</Label>
                    <Input
                      id="imgAbout"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "about")}
                    />
                    <FieldError message={errors.images?.about?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="imgCause">Foto da causa</Label>
                    <Input
                      id="imgCause"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "cause")}
                    />
                    <FieldError message={errors.images?.cause?.message} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="projetos">
              <Card>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <CardTitle>Projetos</CardTitle>
                    <CardDescription>
                      Crie, edite, marque como "Meta alcançada" ou remova os projetos
                      exibidos na home. As alterações são publicadas ao clicar em{" "}
                      <strong>Publicar no site</strong>.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <TabHelpDialog
                      title="Sobre os projetos"
                      intro="Esta aba controla os cards de projetos que aparecem na seção 'O que estamos construindo' da página inicial."
                      items={[
                        {
                          label: "Botão \"Novo projeto\"",
                          description:
                            "Abre uma janela para criar um novo projeto. Enquanto você preenche, vê do lado uma prévia de como o card vai ficar no site.",
                        },
                        {
                          label: "Título, Descrição, Ícone, Meta e Impacto",
                          description:
                            "São as informações de cada card: o nome do projeto, o que ele é, um desenho (ícone), o valor que se pretende arrecadar e a frase que mostra a quem o projeto vai ajudar.",
                        },
                        {
                          label: "Botão de marcar/desmarcar meta (✓)",
                          description:
                            "Marca o projeto como \"Meta Alcançada\" quando ele for concluído (o card mostra um selo no site). É possível desmarcar para voltar ao estado anterior.",
                        },
                        {
                          label: "Botão de editar (lápis) e remover (lixeira)",
                          description:
                            "O lápis abre o projeto para mudar os dados. A lixeira apaga o projeto. Se não houver nenhum projeto, o site mostra uma mensagem de \"em breve\".",
                        },
                      ]}
                    />
                    <Button type="button" onClick={openCreateProject} className="shrink-0">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Novo projeto
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {projectFields.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">
                      Nenhum projeto cadastrado. Clique em <strong>Novo projeto</strong> para adicionar.
                    </p>
                  ) : (
                    projectFields.map((field, index) => {
                      const Icon = getProjectIcon(field.icon);
                      return (
                        <div
                          key={field._rhfId}
                          className="flex items-center gap-3 rounded-lg border p-3"
                        >
                          <div
                            className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                              field.goalReached
                                ? "bg-success/10 text-success"
                                : "bg-brand/10 text-brand"
                            }`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium truncate">
                                {field.title || "Sem título"}
                              </p>
                              {field.goalReached && (
                                <Badge className="bg-success text-success-foreground">
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  Meta Alcançada
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">
                              Meta: R$ {(field.goal || 0).toLocaleString("pt-BR")}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleProjectGoalReached(index)}
                              aria-label={
                                field.goalReached
                                  ? "Reabrir projeto (desmarcar meta)"
                                  : "Marcar meta como alcançada"
                              }
                              title={
                                field.goalReached
                                  ? "Reabrir (desmarcar meta)"
                                  : "Marcar meta alcançada"
                              }
                            >
                              {field.goalReached ? (
                                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditProject(index)}
                              aria-label="Editar projeto"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleProjectDelete(index)}
                              aria-label="Remover projeto"
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="membros">
              <Card>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <CardTitle>Equipe</CardTitle>
                    <CardDescription>
                      Crie, edite ou remova os membros exibidos na seção
                      "Quem está à frente" da página inicial. As alterações são
                      publicadas ao clicar em <strong>Publicar no site</strong>.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <TabHelpDialog
                      title="Sobre a aba Membros"
                      intro="Esta aba controla os cards de pessoas que aparecem na seção 'Quem está à frente' da página inicial."
                      items={[
                        {
                          label: "Botão \"Novo membro\"",
                          description:
                            "Abre uma janela para adicionar uma pessoa. Enquanto você preenche, vê do lado uma prévia de como o card vai ficar no site.",
                        },
                        {
                          label: "Nome, Cargo, Biografia e Importância",
                          description:
                            "São as informações de cada card: o nome da pessoa, a função dela na organização, uma breve apresentação e a frase que destaca a atuação dela.",
                        },
                        {
                          label: "Foto",
                          description:
                            "Escolha uma imagem do seu computador. Ela é enviada na hora e aparece no topo do card, em pé (formato retrato).",
                        },
                        {
                          label: "LinkedIn e Email",
                          description:
                            "Links de contato (opcionais). Quando preenchidos, os botões do card ficam clicáveis e levam ao LinkedIn ou abrem um email.",
                        },
                        {
                          label: "Botão de editar (lápis) e remover (lixeira)",
                          description:
                            "O lápis abre o membro para mudar os dados. A lixeira apaga o membro da lista.",
                        },
                      ]}
                    />
                    <Button type="button" onClick={openCreateMember} className="shrink-0">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Novo membro
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {memberFields.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">
                      Nenhum membro cadastrado. Clique em <strong>Novo membro</strong> para adicionar.
                    </p>
                  ) : (
                    memberFields.map((field, index) => (
                      <div
                        key={field._rhfId}
                        className="flex items-center gap-3 rounded-lg border p-3"
                      >
                        {field.image ? (
                          <img
                            src={field.image}
                            alt={`Foto de ${field.name || "membro"}`}
                            className="h-10 w-10 rounded-full object-cover shrink-0"
                            width={40}
                            height={40}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 bg-brand/10 text-brand">
                            <UserRound className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">
                            {field.name || "Sem nome"}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            {field.role || "Sem cargo"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditMember(index)}
                            aria-label="Editar membro"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMemberDelete(index)}
                            aria-label="Remover membro"
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="favicon">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>Ícone da aba</CardTitle>
                      <CardDescription>Caminho público (arquivo em public/), ex.: /Logo.ico</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Favicon"
                      intro="O favicon é aquele iconezinho que aparece na aba do navegador, ao lado do nome do site."
                      items={[
                        {
                          label: "Caminho",
                          description:
                            "Indica qual arquivo será usado como o iconezinho da aba do navegador (e nos favoritos). Normalmente já vem configurado (ex.: /Logo.ico). Só mude se souber o nome exato do novo arquivo de ícone.",
                        },
                      ]}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Label htmlFor="faviconPath">Caminho</Label>
                  <Input id="faviconPath" {...register("faviconPath", { required: "Obrigatório" })} />
                  <FieldError message={errors.faviconPath?.message} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="conta">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>Minha conta</CardTitle>
                      <CardDescription>Alterar senha e email da conta administrativa.</CardDescription>
                    </div>
                    <TabHelpDialog
                      title="Sobre a aba Conta Admin"
                      intro="Aqui você cuida dos dados de acesso a este painel de administração (não muda nada visível no site público)."
                      items={[
                        {
                          label: "Alterar Senha",
                          description:
                            "Troca a senha usada para entrar neste painel. Digite a senha atual, depois a nova senha duas vezes para confirmar. Use uma senha que só você saiba.",
                        },
                        {
                          label: "Alterar Email",
                          description:
                            "Troca o email usado para fazer login neste painel. Digite o novo email e a sua senha atual para confirmar que é você.",
                        },
                      ]}
                      note={
                        <>
                          <strong>Atenção:</strong> nesta aba, as mudanças são
                          aplicadas pelos botões <strong>Alterar Senha</strong> e{" "}
                          <strong>Alterar e-mail</strong>, e não pelo botão Publicar no site.
                        </>
                      }
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium">Alterar Senha</h3>
                    <div className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Senha Atual</Label>
                        <Input id="currentPassword" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">Nova Senha</Label>
                        <Input id="newPassword" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                        <Input id="confirmPassword" type="password" />
                      </div>
                      <Button type="button" onClick={handleChangePassword}>Alterar Senha</Button>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">Alterar Email</h3>
                    <div className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="newEmail">Novo Email</Label>
                        <Input id="newEmail" type="email" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="passwordForEmail">Senha Atual</Label>
                        <Input id="passwordForEmail" type="password" />
                      </div>
                      <Button type="button" onClick={handleChangeEmail}>Alterar Email</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            </div>
          </Tabs>
        </form>

        <ProjectFormDialog
          open={projectDialogOpen}
          onOpenChange={setProjectDialogOpen}
          initial={projectDraft}
          isEditing={editingIndex !== null}
          onSubmit={handleProjectSubmit}
        />

        <MemberFormDialog
          open={memberDialogOpen}
          onOpenChange={setMemberDialogOpen}
          initial={memberDraft}
          isEditing={editingMemberIndex !== null}
          onSubmit={handleMemberSubmit}
        />

      </div>
    </div>
  );
}
