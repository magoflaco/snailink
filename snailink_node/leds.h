


#ifndef LEDS_H
#define LEDS_H

#include <FastLED.h>
#include "config.h"
#include <time.h>

struct LEDConfig {
    bool enabled;
    uint8_t r, g, b;
    uint8_t brightness;
    int onHour;
    int offHour;
};

class SnailinkLEDs {
public:
    CRGB leds[NUM_LEDS];
    LEDConfig config;

    void begin() {
        FastLED.addLeds<LED_TYPE, LED_PIN, COLOR_ORDER>(leds, NUM_LEDS);
        FastLED.setBrightness(0);
        FastLED.clear();
        FastLED.show();


        config.enabled = true;
        config.r = 0;
        config.g = 255;
        config.b = 0;
        config.brightness = 128;
        config.onHour = 18;
        config.offHour = 6;

        Serial.println("[LED] WS2812B inicializados");
    }

    void setColor(uint8_t r, uint8_t g, uint8_t b) {
        config.r = r;
        config.g = g;
        config.b = b;
    }

    void setColorFromHex(String hexColor) {

        if (hexColor.length() >= 7 && hexColor[0] == '#') {
            long number = strtol(hexColor.substring(1).c_str(), NULL, 16);
            config.r = (number >> 16) & 0xFF;
            config.g = (number >> 8) & 0xFF;
            config.b = number & 0xFF;
        }
    }

    void setBrightness(uint8_t brightness) {
        config.brightness = brightness;
    }

    void setSchedule(int onHour, int offHour) {
        config.onHour = onHour;
        config.offHour = offHour;
    }

    void setEnabled(bool enabled) {
        config.enabled = enabled;
    }

    void update() {
        if (!config.enabled) {
            turnOff();
            return;
        }

        if (shouldBeOn()) {
            turnOn();
        } else {
            turnOff();
        }
    }

    void turnOn() {
        for (int i = 0; i < NUM_LEDS; i++) {
            leds[i] = CRGB(config.r, config.g, config.b);
        }
        FastLED.setBrightness(config.brightness);
        FastLED.show();
    }

    void turnOff() {
        FastLED.clear();
        FastLED.setBrightness(0);
        FastLED.show();
    }

    bool shouldBeOn() {
        struct tm timeinfo;
        if (!getLocalTime(&timeinfo)) {

            return true;
        }

        int currentHour = timeinfo.tm_hour;


        if (config.onHour > config.offHour) {
            return currentHour >= config.onHour || currentHour < config.offHour;
        }

        return currentHour >= config.onHour && currentHour < config.offHour;
    }
};

#endif
