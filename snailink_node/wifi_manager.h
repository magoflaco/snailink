


#ifndef WIFI_MANAGER_H
#define WIFI_MANAGER_H

#include <WiFi.h>
#include "config.h"

class SnailinkWiFi {
public:
    bool connect(const char* ssid, const char* password) {
        Serial.printf("[WiFi] Conectando a: %s\n", ssid);
        WiFi.mode(WIFI_STA);
        WiFi.begin(ssid, password);

        unsigned long start = millis();
        while (WiFi.status() != WL_CONNECTED) {
            if (millis() - start > WIFI_TIMEOUT_MS) {
                Serial.println("[WiFi] Timeout de conexión");
                return false;
            }
            delay(500);
            Serial.print(".");
        }

        Serial.printf("\n[WiFi] Conectado! IP: %s\n", WiFi.localIP().toString().c_str());
        Serial.printf("[WiFi] RSSI: %d dBm\n", WiFi.RSSI());
        return true;
    }

    bool isConnected() {
        return WiFi.status() == WL_CONNECTED;
    }

    String getLocalIP() {
        return WiFi.localIP().toString();
    }

    int getRSSI() {
        return WiFi.RSSI();
    }

    void reconnect(const char* ssid, const char* password) {
        if (!isConnected()) {
            Serial.println("[WiFi] Reconectando...");
            WiFi.disconnect();
            delay(100);
            connect(ssid, password);
        }
    }
};

#endif
