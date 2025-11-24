// Script para criar assets básicos usando Node.js
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');

// Criar diretório se não existir
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Criar arquivos vazios (serão substituídos depois)
const assets = [
  'icon.png',
  'splash.png',
  'adaptive-icon.png',
  'favicon.png'
];

assets.forEach(asset => {
  const filePath = path.join(assetsDir, asset);
  if (!fs.existsSync(filePath)) {
    // Criar um PNG mínimo válido (1x1 pixel transparente)
    // Header PNG básico
    const pngHeader = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
      0x00, 0x00, 0x00, 0x0D, // IHDR chunk length
      0x49, 0x48, 0x44, 0x52, // IHDR
      0x00, 0x00, 0x00, 0x01, // width: 1
      0x00, 0x00, 0x00, 0x01, // height: 1
      0x08, 0x06, 0x00, 0x00, 0x00, // bit depth, color type, compression, filter, interlace
      0x1F, 0x15, 0xC4, 0x89, // CRC
      0x00, 0x00, 0x00, 0x0A, // IDAT chunk length
      0x49, 0x44, 0x41, 0x54, // IDAT
      0x78, 0x9C, 0x63, 0x00, 0x00, 0x00, 0x02, 0x00, 0x01, // compressed data
      0x00, 0x00, 0x00, 0x00, // CRC
      0x49, 0x45, 0x4E, 0x44, // IEND
      0xAE, 0x42, 0x60, 0x82  // IEND CRC
    ]);
    
    fs.writeFileSync(filePath, pngHeader);
    console.log(`✅ Criado: ${asset}`);
  }
});

console.log('✅ Assets criados!');


