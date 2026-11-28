#include <Wire.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// CONFIGURAÇÃO DE PIN
const int LIGHT_SENSOR_PIN = 34; // Corresponde ao pino marcado como IO34 na placa
const int LED = 25;

int threshold = 5; // VALOR INICIAL DO LIMITE

// CONFIGURAÇÃO DE WIFI
const char* ssid = "NOME_REDE";                 // NOME DA REDE
const char* password = "SENHA";        // SENHA DA REDE

const String getConfigUrl = "http://IPV4:8000/sensor/config/1";         // COLOCAR O IPV4 EM VEZ DE LOCALHOST AQUI
const String sendDataUrl = "http://IPV4:8000/sensor/history/1";        // COLOCAR O IPV4 EM VEZ DE LOCALHOST AQUI
HTTPClient http;

void setup() {
  Serial.begin(115200);
  delay(1000);
  pinMode(LED, OUTPUT);

  WiFi.begin(ssid, password); // CONECTANDO AO WI-FI

  while (WiFi.status() != WL_CONNECTED) {
      delay(500);
  }

  Serial.print("CONECTADO À REDE: ");
  Serial.println(ssid);
  delay(5000);
}

void loop() {

  int rawReading = analogRead(LIGHT_SENSOR_PIN); // 0 a 4095
  int lightPct = map(rawReading, 0, 4095, 0, 100);

  int threshold = getConfig();
  int thresholdPct = map(threshold, 0, 10, 0, 100);

  Serial.print("Valor Bruto: ");
  Serial.print(rawReading);
  Serial.print(" | Luz estimada: ");
  Serial.print(lightPct);
  Serial.print("%");
  Serial.print(" | Limite atual: ");
  Serial.print(thresholdPct);
  Serial.println("%");

  if (lightPct > thresholdPct) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }

  sendData(lightPct);

  delay(5000);
}

int getConfig() {
  http.begin(getConfigUrl);
  int httpCode = http.GET();
  if (httpCode > 0) {
    StaticJsonDocument<768> resDoc;
    DeserializationError error = deserializeJson(resDoc, http.getString());

    if (error) {
      Serial.print(F("Desserialização do JSON falhou: "));
      Serial.println(error.f_str());
      delay(2500);
    }

    threshold = resDoc["threshold"];
  }
  return threshold;
  http.end();
}

void sendData(int lightPct) {
  http.begin(sendDataUrl);
  http.addHeader("Content-Type", "application/json");

  StaticJsonDocument<768> reqDoc;
  reqDoc["reportedValue"] = lightPct;
  String reqBody;
  serializeJson(reqDoc, reqBody);
  int httpCode = http.POST(reqBody);

  http.end();
}