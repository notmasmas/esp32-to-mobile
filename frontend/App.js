import { useState } from "react";
import { View, Text, TextInput, Button, ScrollView } from "react-native";

// troque pelo IP do computador onde o back está rodando
const API = "http://192.168.0.15:8000";

export default function App() {
  const [sensorId, setSensorId] = useState("");
  const [sensorName, setSensorName] = useState("");
  const [limite, setLimite] = useState(0);
  const [historico, setHistorico] = useState([]);

  async function cadastrar() {
    try {
      await fetch(API + "/sensor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sensorId: Number(sensorId), sensorName: sensorName }),
      });

      // depois de cadastrar, busca o limite e o histórico
      const resposta = await fetch(API + "/sensor/config/" + sensorId);
      const dados = await resposta.json();
      setLimite(dados.threshold);
      atualizarHistorico();
    } catch (erro) {
      alert("Erro ao cadastrar :(");
    }
  }

  async function salvarLimite() {
    try {
      await fetch(API + "/sensor/config/" + sensorId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threshold: limite }),
      });
      alert("Limite salvo!");
    } catch (erro) {
      alert("Erro ao salvar :(");
    }
  }

  async function atualizarHistorico() {
    try {
      const resposta = await fetch(API + "/sensor/history/" + sensorId);

      if (!resposta.ok) {
        setHistorico([]);
        return;
      }

      const dados = await resposta.json();
      // 10 mais recentes
      setHistorico(dados.reverse().slice(0, 10));
    } catch (erro) {
      alert("Erro ao buscar histórico :(");
    }
  }

  return (
    <ScrollView style={{ padding: 20, marginTop: 40 }}>
      <Text style={{ fontWeight: "bold", fontSize: 14 }}>Sensor</Text>
      <TextInput
        placeholder="ID do sensor"
        keyboardType="numeric"
        value={sensorId}
        onChangeText={setSensorId}
      />
      <TextInput
        placeholder="Nome do sensor"
        value={sensorName}
        onChangeText={setSensorName}
      />
      <Button title="Cadastrar" onPress={cadastrar} />

      <Text style={{ marginTop: 30, fontWeight: "bold", fontSize: 14 }}>Limite de luminosidade</Text>
      <View 
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginVertical: 10,
        }}
      >
       <View style={{ width: 60 }}>
          <Button title=" - " onPress={() => setLimite(Math.max(0, limite - 1))} />
        </View>
          <Text style={{ fontSize: 24 }}>
            {limite}
          </Text>
       <View style={{ width: 60 }}>
          <Button title=" + " onPress={() => setLimite(Math.min(10, limite + 1))} />
        </View>
      </View>
      <Button title="Salvar limite" onPress={salvarLimite} />

      <Text style={{ marginTop: 30, marginBottom: 10, fontWeight: "bold", fontSize: 14 }}>Histórico</Text>
      <Button style={{ marginBottom: 10 }}title="Atualizar" onPress={atualizarHistorico} />
      {historico.length === 0 && <Text style={{ marginTop: 20 }}>Nenhuma leitura ainda.</Text>}
      {historico.map((item) => (
        <Text key={item.id}>
          [{item.reported_at}] {item.reported_value}%
        </Text>
      ))}
    </ScrollView>
  );
}