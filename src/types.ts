export type Papel = "ALMOXARIFE" | "LIDER";

export type TipoControle = "UNIDADE_UNICA" | "QUANTIDADE" | "LOTE";

export interface LoginResponse {
  token: string;
  email: string;
  papel: Papel;
}

export interface Categoria {
  id: string;
  nome: string;
}

export interface Produto {
  id: string;
  nome: string;
  descricao: string | null;
  tipoControle: TipoControle;
  estoqueMinimo: number;
  categoria: Categoria | null;
}
