


#ifndef STREAMER_H
#define STREAMER_H

#include <HTTPClient.h>
#include <WiFi.h>

#include "camera.h"
#include "config.h"

class MJPEGStreamer {
public:
    String serverURL;
    int deviceId = 0;
    bool running = false;
    unsigned long lastPush = 0;
    unsigned long pushInterval = 66;
    SnailinkCamera *camera = nullptr;

    void begin() {
        running = true;
        Serial.println("[STREAM] Frame pusher listo");
    }

    void configure(String url, int devId) {
        serverURL = url;
        deviceId = devId;
    }

    void attachCamera(SnailinkCamera *cam) {
        camera = cam;
    }

    void stop() {
        running = false;
        Serial.println("[STREAM] Frame pusher detenido");
    }

    void pushFrame() {
        if (!running || !camera || deviceId == 0 || WiFi.status() != WL_CONNECTED) return;

        unsigned long now = millis();
        if (now - lastPush < pushInterval) return;
        lastPush = now;

        camera_fb_t *fb = camera->capture(false);
        if (!fb) return;

        HTTPClient http;
        String url = serverURL + "/stream/frame?device_id=" + String(deviceId);
        http.begin(url);
        http.addHeader("Content-Type", "image/jpeg");
        http.setTimeout(3000);

        static bool firstPush = true;
        if (firstPush) {
            Serial.printf("[STREAM] Iniciando push a: %s\n", url.c_str());
            firstPush = false;
        }

        int code = http.POST(fb->buf, fb->len);
        http.end();

        camera->release(fb);

        if (code != 200) {
            static unsigned long lastErr = 0;
            if (now - lastErr > 5000) {
                Serial.printf("[STREAM] Push error: HTTP %d\n", code);
                lastErr = now;
            }
        }
    }

    void handleClient() {

    }
};

#endif
