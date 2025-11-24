const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(
    {
      ...env,
      // Configurar para aceitar conexões externas
      mode: env.mode || 'development',
    },
    argv
  );
  
  // Configurar devServer para aceitar conexões externas
  if (config.devServer) {
    config.devServer.host = '0.0.0.0';
    config.devServer.allowedHosts = 'all';
    
    // Servir favicon.ico corretamente (compatível com webpack-dev-server v4+)
    const originalSetupMiddlewares = config.devServer.setupMiddlewares;
    config.devServer.setupMiddlewares = (middlewares, devServer) => {
      if (devServer && devServer.app) {
        devServer.app.get('/favicon.ico', (req, res) => {
          res.sendFile(path.join(__dirname, 'assets', 'favicon.ico'), (err) => {
            if (err) {
              // Se favicon.ico não existir, tenta favicon.png
              res.sendFile(path.join(__dirname, 'assets', 'favicon.png'));
            }
          });
        });
      }
      return originalSetupMiddlewares ? originalSetupMiddlewares(middlewares, devServer) : middlewares;
    };
  }
  
  return config;
};

