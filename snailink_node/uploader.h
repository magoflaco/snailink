


#ifndef UPLOADER_H
#define UPLOADER_H

#include <HTTPClient.h>
#include <WiFi.h>
#include "esp_camera.h"
#include "config.h"

class Uploader {
public:
    String serverURL;
    int deviceId;
    float latitude;
    float longitude;

    void configure(String url, int devId, float lat, float lng) {
        serverURL = url;
        deviceId = devId;
        latitude = lat;
        longitude = lng;
    }

    bool uploadPhoto(camera_fb_t *fb) {
        if (!fb || WiFi.status() != WL_CONNECTED) return false;

        HTTPClient http;
        String uploadURL = serverURL + "/upload";
        http.begin(uploadURL);
        http.setTimeout(10000);


        String metadata = "{";
        metadata += "\"lat\":" + String(latitude, 6) + ",";
        metadata += "\"lon\":" + String(longitude, 6) + ",";
        metadata += "\"rssi\":" + String(WiFi.RSSI()) + ",";
        metadata += "\"uptime\":" + String(millis() / 1000) + ",";
        metadata += "\"free_heap\":" + String(ESP.getFreeHeap());
        metadata += "}";


        String boundary = "----SnailinkBoundary";
        String head = "";
        String tail = "";


        head += "--" + boundary + "\r\n";
        head += "Content-Disposition: form-data; name=\"device_id\"\r\n\r\n";
        head += String(deviceId) + "\r\n";


        head += "--" + boundary + "\r\n";
        head += "Content-Disposition: form-data; name=\"metadata\"\r\n\r\n";
        head += metadata + "\r\n";


        head += "--" + boundary + "\r\n";
        head += "Content-Disposition: form-data; name=\"file\"; filename=\"capture.jpg\"\r\n";
        head += "Content-Type: image/jpeg\r\n\r\n";

        tail = "\r\n--" + boundary + "--\r\n";

        uint32_t totalLen = head.length() + fb->len + tail.length();
        http.addHeader("Content-Type", "multipart/form-data; boundary=" + boundary);
        http.addHeader("Content-Length", String(totalLen));


        uint8_t *body = (uint8_t *)ps_malloc(totalLen);
        if (!body) {

            body = (uint8_t *)malloc(totalLen);
        }

        if (!body) {
            Serial.println("[UPLOAD] Sin memoria para el body");
            http.end();
            return false;
        }

        memcpy(body, head.c_str(), head.length());
        memcpy(body + head.length(), fb->buf, fb->len);
        memcpy(body + head.length() + fb->len, tail.c_str(), tail.length());

        int httpCode = http.POST(body, totalLen);
        free(body);

        if (httpCode > 0) {
            String response = http.getString();
            Serial.printf("[UPLOAD] HTTP %d | %d bytes\n", httpCode, fb->len);


            if (response.indexOf("\"is_alert\":true") > -1) {
                Serial.println("[UPLOAD] 🚨 ¡CARACOL DETECTADO!");
            }
        } else {
            Serial.printf("[UPLOAD] Error: %s\n", http.errorToString(httpCode).c_str());
            http.end();
            return false;
        }

        http.end();
        return true;
    }

    int registerDevice(String linkCode, float lat, float lng, String name) {
        if (WiFi.status() != WL_CONNECTED) return 0;


        String encodedName = name;
        encodedName.replace(" ", "%20");

        HTTPClient http;
        String url = serverURL + "/devices/register?link_code=" + linkCode +
                     "&latitude=" + String(lat, 6) +
                     "&longitude=" + String(lng, 6) +
                     "&name=" + encodedName;

        http.begin(url);
        http.setTimeout(10000);

        int httpCode = http.POST("");

        if (httpCode == 200) {
            String response = http.getString();

            int idIdx = response.indexOf("\"id\":");
            if (idIdx > -1) {
                String idStr = response.substring(idIdx + 5);
                int commaIdx = idStr.indexOf(",");
                if (commaIdx > -1) {
                    idStr = idStr.substring(0, commaIdx);
                }
                int id = idStr.toInt();
                Serial.printf("[REG] Dispositivo registrado con ID: %d\n", id);
                http.end();
                return id;
            }
        }

        Serial.printf("[REG] Error: HTTP %d\n", httpCode);
        http.end();
        return 0;
    }

    bool registerStreamIP(String localIP) {
        if (WiFi.status() != WL_CONNECTED) return false;

        HTTPClient http;
        String url = serverURL + "/stream/register?device_id=" + String(deviceId) +
                     "&stream_ip=" + localIP;
        http.begin(url);
        int httpCode = http.POST("");
        http.end();

        return httpCode == 200;
    }
};

#endif
