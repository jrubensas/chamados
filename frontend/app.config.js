// Configuração dinâmica do Expo
module.exports = {
  expo: {
    name: "Ticket System",
    slug: "ticket-system",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.ticketsystem.app"
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff"
      },
      package: "com.ticketsystem.app"
    },
    web: {
      favicon: "./assets/favicon.png",
      bundler: "metro"
    },
    scheme: "ticketsystem",
    extra: {
      apiUrl: process.env.API_BASE_URL || "http://172.22.229.33:8000/api/v1"
    },
    plugins: [
      [
        "expo-asset",
        {
          images: ["./assets/**/*"]
        }
      ]
    ]
  }
};


