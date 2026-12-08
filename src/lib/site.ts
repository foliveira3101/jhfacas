// TODO: preencher com dados reais da JH Facas.
export const site = {
  name: "JH Facas",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.jhfacas.com.br",
  tagline: "Facas e lâminas industriais de precisão",
  description:
    "Fabricação, afiação e recuperação de facas e lâminas industriais sob medida. Peça seu orçamento.",
  phone: "[PREENCHER]",
  whatsapp: "5500000000000", // DDI+DDD+número, só dígitos
  email: "[PREENCHER]",
  address: { street: "[PREENCHER]", city: "[PREENCHER]", state: "[UF]", zip: "[PREENCHER]" },
  geo: { lat: -23.55, lng: -46.63 },
  mapEmbed: "", // URL de embed do Google Maps
};

export const waLink = (msg = "Olá! Gostaria de solicitar um orçamento.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;

export const segments = [
  { id: "papel", label: "Papel e celulose", scene: "app_paper" },
  { id: "madeira", label: "Madeira e biomassa", scene: "app_wood" },
  { id: "plastico", label: "Plástico e reciclagem", scene: "app_plastic" },
  // `image`: foto real animada em CSS (sem vídeo). Troque por `scene` quando houver vídeo gerado.
  { id: "moinhos", label: "Moinhos", scene: "", image: "/media/app_food/poster.jpg" },
  { id: "grafica", label: "Gráfica e embalagem", scene: "", image: undefined as string | undefined },
];

export const processSteps = [
  { scene: "raw_steel", title: "Aço bruto", text: "Seleção rigorosa da matéria-prima." },
  { scene: "heat_treatment", title: "Tratamento térmico", text: "Dureza e tenacidade sob controle." },
  { scene: "grinding", title: "Retífica", text: "Geometria exata, tolerância mínima." },
  { scene: "sharpening", title: "Afiação", text: "Fio espelhado, corte limpo." },
  { scene: "inspection", title: "Inspeção", text: "Cada peça medida antes de sair." },
];

export const stats = [
  { value: 25, suffix: "+", label: "anos de mercado" }, // [PREENCHER]
  { value: 1200, suffix: "+", label: "clientes atendidos" }, // [PREENCHER]
  { value: 48, suffix: "h", label: "prazo de afiação" }, // [PREENCHER]
  { value: 0.01, suffix: " mm", label: "tolerância", decimals: 2 }, // [PREENCHER]
];
