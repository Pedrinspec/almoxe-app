import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as SecureStore from "expo-secure-store";

import { login as loginApi } from "@/api/auth";
import { Papel } from "@/types";

const CHAVE_TOKEN = "almoxe.token";
const CHAVE_EMAIL = "almoxe.email";
const CHAVE_PAPEL = "almoxe.papel";

interface UsuarioAtual {
  email: string;
  papel: Papel;
}

interface AuthContextValue {
  token: string | null;
  usuario: UsuarioAtual | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<UsuarioAtual | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Ao montar, tenta restaurar a sessão a partir do SecureStore.
  useEffect(() => {
    (async () => {
      const [t, email, papel] = await Promise.all([
        SecureStore.getItemAsync(CHAVE_TOKEN),
        SecureStore.getItemAsync(CHAVE_EMAIL),
        SecureStore.getItemAsync(CHAVE_PAPEL),
      ]);
      if (t && email && papel) {
        setToken(t);
        setUsuario({ email, papel: papel as Papel });
      }
      setCarregando(false);
    })();
  }, []);

  async function entrar(email: string, senha: string) {
    const resposta = await loginApi(email, senha);
    await Promise.all([
      SecureStore.setItemAsync(CHAVE_TOKEN, resposta.token),
      SecureStore.setItemAsync(CHAVE_EMAIL, resposta.email),
      SecureStore.setItemAsync(CHAVE_PAPEL, resposta.papel),
    ]);
    setToken(resposta.token);
    setUsuario({ email: resposta.email, papel: resposta.papel });
  }

  async function sair() {
    await Promise.all([
      SecureStore.deleteItemAsync(CHAVE_TOKEN),
      SecureStore.deleteItemAsync(CHAVE_EMAIL),
      SecureStore.deleteItemAsync(CHAVE_PAPEL),
    ]);
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ token, usuario, carregando, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  }
  return contexto;
}
