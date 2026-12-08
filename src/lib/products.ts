// TODO: substituir pelas categorias reais.
export type Product = { slug: string; name: string; short: string; scene: string; details: string[] };
export const products: Product[] = [
  { slug: "facas-circulares", name: "Facas circulares", short: "Slitters para corte de bobinas.", scene: "prod_circular",
    details: ["Aços ferramenta temperados", "Sob desenho ou amostra", "Afiação e recuperação"] },
  { slug: "facas-picadores", name: "Facas para picadores", short: "Alta resistência ao impacto e desgaste.", scene: "prod_chipper",
    details: ["Madeira e biomassa", "Tratamento térmico controlado", "Reposição programada"] },
  { slug: "guilhotinas", name: "Facas para guilhotina", short: "Corte reto, longa vida útil.", scene: "prod_guillotine",
    details: ["Papel, plástico e metal leve", "Retífica de precisão", "Medidas especiais"] },
  { slug: "sob-medida", name: "Fabricação sob medida", short: "Do desenho técnico à lâmina pronta.", scene: "",
    details: ["Envie desenho ou amostra", "Protótipo e lote", "Certificado de inspeção"] },
];
