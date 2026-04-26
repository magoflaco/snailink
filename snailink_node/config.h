


#ifndef CONFIG_H
#define CONFIG_H


#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22


#define LED_PIN            12
#define NUM_LEDS           8
#define LED_TYPE           WS2812B
#define COLOR_ORDER        GRB


#define FLASH_LED_PIN      4


#define CAPTURE_INTERVAL_MS    5000
#define STREAM_CAPTURE_MS      60000
#define CONFIG_POLL_MS         30000
#define HEARTBEAT_MS           15000
#define WIFI_TIMEOUT_MS        15000


#define AP_SSID_PREFIX    "Snailink-"
#define AP_PORTAL_PORT    80


#define DEFAULT_SERVER_URL "http://137.184.21.96:8000"


#define PREFS_NAMESPACE   "snailink"


#define STREAM_PORT       81

#endif
