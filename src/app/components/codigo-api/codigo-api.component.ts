import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-codigo-api',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './codigo-api.component.html',
  styleUrls: ['./codigo-api.component.css']
})
export class CodigoApiComponent {
  serverCode = `const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const dataPath = path.join(__dirname, '..', 'data', 'productos.json');

const loadProductos = () => {
  const raw = fs.readFileSync(dataPath, 'utf8');
  return JSON.parse(raw);
};

const saveProductos = (productos) => {
  fs.writeFileSync(dataPath, JSON.stringify(productos, null, 2), 'utf8');
};

const getNextId = (productos) =>
  productos.length > 0 ? Math.max(...productos.map(p => p.id ?? 0)) + 1 : 1;

app.use(cors());
app.use(express.json());

app.get('/api/productos', (req, res) => {
  const productos = loadProductos();
  res.json(productos);
});

app.get('/api/productos/:id', (req, res) => {
  const productos = loadProductos();
  const producto = productos.find(p => p.id === parseInt(req.params.id, 10));
  if (!producto) {
    return res.status(404).json({ mensaje: 'Producto no encontrado' });
  }
  res.json(producto);
});

app.post('/api/productos', (req, res) => {
  const { nombre, precio, stock, categoria } = req.body;
  if (!nombre || precio == null) {
    return res.status(400).json({ mensaje: 'Nombre y precio son requeridos' });
  }

  const productos = loadProductos();
  const nuevo = {
    id: getNextId(productos),
    nombre,
    precio,
    stock: stock || 0,
    categoria: categoria || ''
  };

  productos.push(nuevo);
  saveProductos(productos);
  res.status(201).json(nuevo);
});

app.put('/api/productos/:id', (req, res) => {
  const productos = loadProductos();
  const index = productos.findIndex(p => p.id === parseInt(req.params.id, 10));
  if (index === -1) {
    return res.status(404).json({ mensaje: 'Producto no encontrado' });
  }

  productos[index] = { ...productos[index], ...req.body, id: parseInt(req.params.id, 10) };
  saveProductos(productos);
  res.json(productos[index]);
});

app.delete('/api/productos/:id', (req, res) => {
  const productos = loadProductos();
  const index = productos.findIndex(p => p.id === parseInt(req.params.id, 10));
  if (index === -1) {
    return res.status(404).json({ mensaje: 'Producto no encontrado' });
  }

  productos.splice(index, 1);
  saveProductos(productos);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log('✅ API corriendo en http://localhost:' + PORT);
});`;
  dataCode = `[
  {
    "id": 1,
    "nombre": "Laptop Alazares",
    "precio": 1899000,
    "stock": 8,
    "categoria": "Tecnología"
  }
]`;
}
