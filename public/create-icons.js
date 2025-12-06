// Простой скрипт для создания PNG иконок
// Используем canvas если доступен, иначе создаем через Data URL

const fs = require('fs');

// Создаем простую PNG иконку через Base64 Data URL
// Это будет простая цветная иконка 512x512
function createPNGIcon(size, filename) {
  // Создаем минимальный PNG через библиотеку или используем готовый шаблон
  // Для простоты, создадим через внешний инструмент
  console.log(`Creating ${size}x${size} icon: ${filename}`);
}

// Проверяем наличие canvas
try {
  const { createCanvas } = require('canvas');
  
  function createIcon(size, filename) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Фон - синий
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(0, 0, size, size);
    
    // Скругленные углы (для современного вида)
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    const radius = size * 0.2;
    ctx.roundRect(0, 0, size, size, radius);
    ctx.fill();
    
    ctx.globalCompositeOperation = 'source-over';
    
    // Маркер локации - белый
    ctx.fillStyle = '#ffffff';
    const centerX = size / 2;
    const centerY = size * 0.4;
    const markerRadius = size * 0.15;
    
    // Верхний круг
    ctx.beginPath();
    ctx.arc(centerX, centerY, markerRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Нижний треугольник
    ctx.beginPath();
    ctx.moveTo(centerX, centerY + markerRadius);
    ctx.lineTo(centerX - markerRadius * 0.8, centerY + markerRadius * 1.8);
    ctx.lineTo(centerX + markerRadius * 0.8, centerY + markerRadius * 1.8);
    ctx.closePath();
    ctx.fill();
    
    // Внутренний круг (синий)
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(centerX, centerY, markerRadius * 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    // Сохраняем
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(filename, buffer);
    console.log(`Created ${filename}`);
  }
  
  createIcon(512, 'icon-512x512.png');
  createIcon(192, 'icon-192x192.png');
  
} catch (e) {
  console.log('Canvas not available, using alternative method');
  // Альтернативный метод - скачивание готовой иконки
}

