


#include "config.h"
#include "storage.h"
#include "wifi_manager.h"
#include "ap_portal.h"
#include "camera.h"
#include "uploader.h"
#include "streamer.h"
#include "leds.h"

#include <HTTPClient.h>
#include <ArduinoJson.h>


NodeStorage storage;
SnailinkWiFi wifiMgr;
APPortal apPortal;
SnailinkCamera camera;
Uploader uploader;
MJPEGStreamer streamer;
SnailinkLEDs leds;


NodeConfig nodeConfig;
String currentMode = "capture";
unsigned long lastCapture = 0;
unsigned long lastConfigPoll = 0;
unsigned long lastLedUpdate = 0;
unsigned long lastRegRetry = 0;
int captureInterval = CAPTURE_INTERVAL_MS;
bool streamRegistered = false;


void setup() {
    Serial.begin(115200);
    Serial.setDebugOutput(false);
    delay(500);

    Serial.println("\n═══════════════════════════════════");
    Serial.println("  🐌 Snailink Node v1.0.0");
    Serial.println("═══════════════════════════════════\n");


    pinMode(FLASH_LED_PIN, OUTPUT);
    digitalWrite(FLASH_LED_PIN, LOW);


    storage.begin();


    leds.begin();


    if (!camera.begin()) {
        Serial.println("[FATAL] No se pudo iniciar la camara ni el fallback. Reiniciando...");
        delay(3000);
        ESP.restart();
    }
    if (camera.isUsingFallback()) {
        Serial.println("[CAM] Continuando sin sensor: se enviara un fondo azul al servidor y al stream");
    }


    if (!storage.isConfigured()) {
        Serial.println("[SETUP] Primera ejecución — Iniciando portal de configuración");
        runAPPortal();
    }


    nodeConfig = storage.loadConfig();
    Serial.printf("[CONFIG] WiFi: %s\n", nodeConfig.wifiSSID.c_str());
    Serial.printf("[CONFIG] Server: %s\n", nodeConfig.serverURL.c_str());
    Serial.printf("[CONFIG] Link Code: %s\n", nodeConfig.linkCode.c_str());
    Serial.printf("[CONFIG] Coords: %.6f, %.6f\n", nodeConfig.latitude, nodeConfig.longitude);


    if (!wifiMgr.connect(nodeConfig.wifiSSID.c_str(), nodeConfig.wifiPassword.c_str())) {
        Serial.println("[WiFi] No se pudo conectar. Iniciando portal AP...");
        storage.clearConfig();
        runAPPortal();
    }


    configTime(-5 * 3600, 0, "pool.ntp.org", "time.nist.gov");
    Serial.println("[NTP] Sincronizando hora...");


    delay(2000);


    if (nodeConfig.deviceId == 0) {
        for (int attempt = 1; attempt <= 5; attempt++) {
            Serial.printf("[REG] Intento %d de registro...\n", attempt);
            int devId = uploader.registerDevice(
                nodeConfig.linkCode,
                nodeConfig.latitude,
                nodeConfig.longitude,
                "Nodo Snailink"
            );
            if (devId > 0) {
                nodeConfig.deviceId = devId;
                storage.setDeviceId(devId);
                Serial.printf("[REG] ✅ Registrado con ID: %d\n", devId);
                break;
            }
            Serial.printf("[REG] ❌ Intento %d fallido. Reintentando en 3s...\n", attempt);
            delay(3000);
        }
    }


    uploader.configure(
        nodeConfig.serverURL,
        nodeConfig.deviceId,
        nodeConfig.latitude,
        nodeConfig.longitude
    );


    streamer.configure(nodeConfig.serverURL, nodeConfig.deviceId);
    streamer.attachCamera(&camera);
    streamer.begin();

    Serial.println("\n🐌 Snailink Node listo y operando\n");
}


void runAPPortal() {
    apPortal.begin(&storage);


    leds.setColor(0, 0, 255);
    leds.setBrightness(50);
    leds.turnOn();

    while (!apPortal.isConfigured()) {
        apPortal.handleClient();
        delay(10);
    }

    delay(2000);
    leds.turnOff();
    ESP.restart();
}


void loop() {
    unsigned long now = millis();


    if (currentMode == "stream" && nodeConfig.deviceId > 0) {
        streamer.pushFrame();
    }


    if (!wifiMgr.isConnected()) {
        wifiMgr.reconnect(nodeConfig.wifiSSID.c_str(), nodeConfig.wifiPassword.c_str());
    }


    if (now - lastConfigPoll >= CONFIG_POLL_MS) {
        lastConfigPoll = now;
        pollServerConfig();
    }


    if (nodeConfig.deviceId > 0 && now - lastCapture >= (unsigned long)captureInterval) {
        lastCapture = now;

        camera_fb_t *fb = camera.capture();
        if (fb) {
            bool ok = uploader.uploadPhoto(fb);
            camera.release(fb);

            if (ok) {
                Serial.println("[LOOP] ✅ Foto enviada y procesada");
            }
        }
    }


    if (nodeConfig.deviceId == 0 && now - lastRegRetry >= 30000) {
        lastRegRetry = now;
        Serial.println("[REG] Reintentando registro...");
        int devId = uploader.registerDevice(
            nodeConfig.linkCode,
            nodeConfig.latitude,
            nodeConfig.longitude,
            "Nodo Snailink"
        );
        if (devId > 0) {
            nodeConfig.deviceId = devId;
            storage.setDeviceId(devId);
            uploader.configure(
                nodeConfig.serverURL,
                nodeConfig.deviceId,
                nodeConfig.latitude,
                nodeConfig.longitude
            );
            streamer.configure(nodeConfig.serverURL, nodeConfig.deviceId);
            streamer.attachCamera(&camera);
            Serial.printf("[REG] ✅ Registrado con ID: %d\n", devId);
        }
    }


    if (now - lastLedUpdate >= 10000) {
        lastLedUpdate = now;
        leds.update();
    }

    delay(10);
}


void pollServerConfig() {
    if (WiFi.status() != WL_CONNECTED || nodeConfig.deviceId == 0) return;

    HTTPClient http;
    String url = nodeConfig.serverURL + "/devices/" + String(nodeConfig.deviceId) + "/config";
    http.begin(url);
    http.setTimeout(5000);

    int httpCode = http.GET();
    if (httpCode == 200) {
        String payload = http.getString();


        StaticJsonDocument<512> doc;
        DeserializationError error = deserializeJson(doc, payload);

        if (!error) {

            bool needsReset = doc["needs_reset"] | false;
            if (needsReset) {
                Serial.println("[CONFIG] 🔴 ¡Señal de RESET de fábrica recibida! Limpiando y reiniciando...");
                storage.clearConfig();
                delay(1000);
                ESP.restart();
            }


            String newMode = doc["mode"].as<String>();
            if (newMode != currentMode) {
                currentMode = newMode;
                streamRegistered = false;
                Serial.printf("[CONFIG] Modo cambiado a: %s\n", currentMode.c_str());
            }


            captureInterval = doc["capture_interval"].as<int>() * 1000;


            String ledColor = doc["led_color"].as<String>();
            int ledBright = doc["led_brightness"].as<int>();
            int ledOn = doc["led_on_hour"].as<int>();
            int ledOff = doc["led_off_hour"].as<int>();
            bool ledEnabled = doc["led_enabled"].as<bool>();

            leds.setColorFromHex(ledColor);
            leds.setBrightness(ledBright);
            leds.setSchedule(ledOn, ledOff);
            leds.setEnabled(ledEnabled);
            leds.update();

            Serial.println("[CONFIG] ✅ Configuración actualizada desde servidor");
        }
    } else {
        Serial.printf("[CONFIG] Error HTTP %d al polling\n", httpCode);
    }

    http.end();
}
