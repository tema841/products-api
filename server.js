const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');

const app = express();
const PORT = 3000;

const DATA_FILE = path.join(__dirname, 'data', 'products.json');

async function readProducts() {
  const data = await fs.readFile(DATA_FILE, 'utf8');
  const jsonData = JSON.parse(data);
  // Если файл имеет структуру { "products": [...] }
  if (jsonData.products && Array.isArray(jsonData.products)) {
    return jsonData.products;
  }
  // Если файл уже массив [...]
  return jsonData;
}

// Главная страница
app.get('/', (req, res) => {
  res.json({ message: 'API is running' });
});

// Получить все товары
app.get('/api/products', async (req, res, next) => {
  try {
    const products = await readProducts();
    res.status(200).json({ products });
  } catch (error) {
    next(error);
  }
});

// Получить один товар по ID
app.get('/api/products/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({ error: 'Неверный формат ID' });
    }
    
    const products = await readProducts();
    const product = products.find(item => item.id === id);
    
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    
    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
});

// Обработчик ошибок
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Ошибка сервера' });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});