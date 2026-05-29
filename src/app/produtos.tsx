import { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { listarProdutos } from "@/api/produtos";
import { useAuth } from "@/auth/AuthContext";
import { Produto } from "@/types";

export default function Produtos() {
  const { token, usuario, sair } = useAuth();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    listarProdutos(token)
      .then(setProdutos)
      .catch((e) => setErro(e instanceof Error ? e.message : "Erro ao carregar."))
      .finally(() => setCarregando(false));
  }, [token]);

  async function aoSair() {
    await sair();
    router.replace("/login");
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <View>
          <Text style={styles.titulo}>Produtos</Text>
          <Text style={styles.subtitulo}>
            {usuario?.email} ({usuario?.papel})
          </Text>
        </View>
        <Pressable onPress={aoSair}>
          <Text style={styles.sair}>Sair</Text>
        </Pressable>
      </View>

      {erro && <Text style={styles.erro}>{erro}</Text>}

      <FlatList
        data={produtos}
        keyExtractor={(p) => p.id}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhum produto cadastrado.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemNome}>{item.nome}</Text>
            <Text style={styles.itemTipo}>
              {item.tipoControle}
              {item.categoria ? ` · ${item.categoria.nome}` : ""}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 60 },
  centro: { flex: 1, justifyContent: "center", alignItems: "center" },
  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  titulo: { fontSize: 24, fontWeight: "bold" },
  subtitulo: { color: "#666", fontSize: 12 },
  sair: { color: "#dc2626", fontWeight: "600" },
  item: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  itemNome: { fontSize: 16, fontWeight: "500" },
  itemTipo: { color: "#666", fontSize: 13, marginTop: 2 },
  erro: { color: "#dc2626", marginBottom: 8 },
  vazio: { color: "#666", textAlign: "center", marginTop: 40 },
});
