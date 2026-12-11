// Referência dos produtos: facas serrilhadas para corte de fita (máquinas de embalagem). Ajuste nomes/medidas reais.
export type Product = { slug: string; name: string; short: string; scene: string; details: string[] };
export const products: Product[] = [
  { slug: "facas-serrilhadas", name: "Facas serrilhadas", short: "Dentes uniformes para corte limpo de fita e filme.", scene: "prod_serrated",
    details: ["Máquinas de embalagem e fitadeiras", "Dentes afiados e uniformes", "Sob desenho ou amostra"] },
  { slug: "dentes-de-precisao", name: "Dentes de precisão", short: "Passo fino e fio espelhado em cada dente.", scene: "prod_detail",
    details: ["Passo e altura do dente sob medida", "Retífica de precisão", "Afiação e recuperação"] },
  { slug: "facas-com-furos", name: "Facas com furos de fixação", short: "Furação e perfil conforme a sua máquina.", scene: "prod_back",
    details: ["Furos, rasgos e ganchos", "Aço temperado", "Reposição programada"] },
  { slug: "sob-medida", name: "Fabricação sob medida", short: "Do desenho técnico à faca pronta.", scene: "",
    details: ["Envie desenho ou amostra", "Protótipo e lote", "Certificado de inspeção"] },
];
