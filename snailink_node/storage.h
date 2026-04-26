


#ifndef STORAGE_H
#define STORAGE_H

#include <Preferences.h>
#include "config.h"

struct NodeConfig {
    String wifiSSID;
    String wifiPassword;
    String serverURL;
    String linkCode;
    float latitude;
    float longitude;
    int deviceId;
    bool configured;
};

class NodeStorage {
public:
    Preferences prefs;

    void begin() {
        prefs.begin(PREFS_NAMESPACE, false);
    }

    bool isConfigured() {
        return prefs.getBool("configured", false);
    }

    void saveConfig(NodeConfig &cfg) {
        prefs.putString("wifi_ssid", cfg.wifiSSID);
        prefs.putString("wifi_pass", cfg.wifiPassword);
        prefs.putString("server_url", cfg.serverURL);
        prefs.putString("link_code", cfg.linkCode);
        prefs.putFloat("latitude", cfg.latitude);
        prefs.putFloat("longitude", cfg.longitude);
        prefs.putInt("device_id", cfg.deviceId);
        prefs.putBool("configured", true);
    }

    NodeConfig loadConfig() {
        NodeConfig cfg;
        cfg.wifiSSID = prefs.getString("wifi_ssid", "");
        cfg.wifiPassword = prefs.getString("wifi_pass", "");
        cfg.serverURL = prefs.getString("server_url", DEFAULT_SERVER_URL);
        cfg.linkCode = prefs.getString("link_code", "");
        cfg.latitude = prefs.getFloat("latitude", 0.0);
        cfg.longitude = prefs.getFloat("longitude", 0.0);
        cfg.deviceId = prefs.getInt("device_id", 0);
        cfg.configured = prefs.getBool("configured", false);
        return cfg;
    }

    void setDeviceId(int id) {
        prefs.putInt("device_id", id);
    }

    void clearConfig() {
        prefs.clear();
    }
};

#endif
