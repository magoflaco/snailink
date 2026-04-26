


#ifndef AP_PORTAL_H
#define AP_PORTAL_H

#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include "config.h"
#include "storage.h"

class APPortal {
public:
    WebServer server;
    DNSServer dnsServer;
    NodeStorage* storage;
    bool configDone = false;
    NodeConfig newConfig;

    APPortal() : server(AP_PORTAL_PORT) {}

    void begin(NodeStorage* _storage) {
        storage = _storage;


        String mac = WiFi.macAddress();
        mac.replace(":", "");
        String apName = String(AP_SSID_PREFIX) + mac.substring(mac.length() - 4);

        Serial.printf("[AP] Iniciando portal: %s\n", apName.c_str());
        WiFi.mode(WIFI_AP);
        WiFi.softAP(apName.c_str());

        Serial.printf("[AP] IP del portal: %s\n", WiFi.softAPIP().toString().c_str());


        server.on("/", HTTP_GET, [this]() { handleRoot(); });
        server.on("/save", HTTP_POST, [this]() { handleSave(); });
        server.on("/status", HTTP_GET, [this]() {
            server.send(200, "application/json", "{\"status\":\"waiting\"}");
        });


        server.onNotFound([this]() {
            server.sendHeader("Location", "http://" + WiFi.softAPIP().toString() + "/", true);
            server.send(302, "text/plain", "");
        });

        server.begin();
        dnsServer.start(53, "*", WiFi.softAPIP());
        Serial.println("[AP] Portal web y servidor DNS (Captive Portal) listos");
    }

    void handleClient() {
        dnsServer.processNextRequest();
        server.handleClient();
    }

    bool isConfigured() {
        return configDone;
    }

private:
    void handleRoot() {
        String html = R"rawliteral(
<!DOCTYPE html>
<html lang='es'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1'>
    <title>Snailink - Configurar Nodo</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Courier New', monospace;
            background: #f5f0e8;
            color: #2c2c2c;
            padding: 20px;
        }
        .card {
            max-width: 420px;
            margin: 0 auto;
            background: #fff;
            border: 3px solid #2c2c2c;
            box-shadow: 4px 4px 0 #2c2c2c;
            padding: 24px;
        }
        h1 { font-size: 18px; text-align: center; margin-bottom: 8px; }
        .sub { text-align: center; color: #6b6b6b; font-size: 11px; margin-bottom: 24px; }
        label {
            display: block;
            font-size: 11px;
            font-weight: bold;
            margin-bottom: 4px;
            color: #2d5016;
            text-transform: uppercase;
        }
        input {
            width: 100%;
            padding: 10px;
            margin-bottom: 16px;
            border: 2px solid #d4cfc4;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            background: #faf8f4;
        }
        input:focus { border-color: #2d5016; outline: none; background: #fff; }
        button {
            width: 100%;
            padding: 14px;
            background: #2d5016;
            color: #fff;
            border: 3px solid #2d5016;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            font-weight: bold;
            cursor: pointer;
            box-shadow: 3px 3px 0 #1a3009;
            text-transform: uppercase;
        }
        button:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #1a3009; }
        .emoji { font-size: 48px; text-align: center; margin-bottom: 16px; }
        .note { font-size: 10px; color: #9a9a9a; text-align: center; margin-top: 16px; }
    </style>
</head>
<body>
    <div class='card'>
        <div class='emoji'>🐌</div>
        <h1>Snailink</h1>
        <p class='sub'>Configuración del nodo en campo</p>
        <form action='/save' method='POST'>
            <label>WiFi SSID</label>
            <input type='text' name='ssid' placeholder='Nombre de la red WiFi' required>

            <label>WiFi Contraseña</label>
            <input type='password' name='password' placeholder='Contraseña del WiFi' required>

            <label>URL del servidor</label>
            <input type='text' name='server' value='http://137.184.21.96:8000' required>

            <label>Código de vinculación</label>
            <input type='text' name='link_code' placeholder='ej: SNLK-A1B2C3' required>

            <label>Latitud</label>
            <input type='text' name='lat' placeholder='-2.1894' required>

            <label>Longitud</label>
            <input type='text' name='lng' placeholder='-79.8891' required>

            <button type='submit'>Guardar y conectar →</button>
        </form>
        <p class='note'>El nodo se reiniciará tras la configuración.</p>
    </div>
</body>
</html>
)rawliteral";
        server.send(200, "text/html", html);
    }

    void handleSave() {
        newConfig.wifiSSID = server.arg("ssid");
        newConfig.wifiPassword = server.arg("password");
        newConfig.serverURL = server.arg("server");
        newConfig.linkCode = server.arg("link_code");
        newConfig.latitude = server.arg("lat").toFloat();
        newConfig.longitude = server.arg("lng").toFloat();
        newConfig.configured = true;

        storage->saveConfig(newConfig);

        String html = R"rawliteral(
<!DOCTYPE html>
<html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1'>
<title>Snailink</title>
<style>
body { font-family: 'Courier New', monospace; background: #f5f0e8; padding: 40px 20px; text-align: center; }
.card { max-width: 400px; margin: 0 auto; background: #fff; border: 3px solid #2c2c2c; box-shadow: 4px 4px 0 #2c2c2c; padding: 32px; }
h1 { color: #2d5016; font-size: 16px; }
p { color: #6b6b6b; margin-top: 12px; font-size: 13px; }
</style></head><body>
<div class='card'>
<div style='font-size:48px;margin-bottom:16px'>✅</div>
<h1>¡Configuración guardada!</h1>
<p>El nodo se reiniciará en unos segundos y se conectará a la red WiFi configurada.</p>
</div></body></html>
)rawliteral";
        server.send(200, "text/html", html);

        configDone = true;
        Serial.println("[AP] Configuración guardada. Reiniciando...");
    }
};

#endif
