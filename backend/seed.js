require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');
const Pedido = require('./models/Pedido');

const seedData = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta la variable MONGODB_URI en el archivo .env');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB para ejecutar el seed...');

    // Limpiar colecciones anteriores para evitar duplicados al re-ejecutar
    await Promise.all([
      Pedido.deleteMany({}),
      Producto.deleteMany({}),
      Usuario.deleteMany({})
    ]);
    console.log('Colecciones anteriores (usuarios, productos, pedidos) limpiadas.');

    // Crear usuario admin y usuario cliente con contraseña encriptada
    const saltRounds = 10;
    const adminPasswordHash = await bcrypt.hash('Admin1234!', saltRounds);
    const clientePasswordHash = await bcrypt.hash('Cliente1234!', saltRounds);

    const [adminUser, clienteUser] = await Usuario.insertMany([
      {
        nombre: 'Administrador General',
        email: 'admin@tienda.com',
        password: adminPasswordHash,
        rol: 'admin'
      },
      {
        nombre: 'Cliente de Prueba',
        email: 'cliente@tienda.com',
        password: clientePasswordHash,
        rol: 'cliente'
      }
    ]);

    // Crear 6 productos en 2 categorías (stock entero > 0 e imagen en uploads/)
    const productosCreados = await Producto.insertMany([
      {
        nombre: 'Auriculares Inalámbricos Pro',
        descripcion: 'Auriculares over-ear con cancelación de ruido y batería de larga duración.',
        precio: 3500,
        categoria: 'Electronica',
        stock: 15,
        imagen: '/uploads/auriculares.jpg'
      },
      {
        nombre: 'Teclado Mecánico RGB',
        descripcion: 'Teclado compacto con switches táctiles e iluminación retroiluminada.',
        precio: 4200,
        categoria: 'Electronica',
        stock: 10,
        imagen: '/uploads/teclado.jpg'
      },
      {
        nombre: 'Mouse Ergonómico Inalámbrico',
        descripcion: 'Mouse inalámbrico de alta precisión con diseño ergonómico para uso diario.',
        precio: 1850,
        categoria: 'Electronica',
        stock: 20,
        imagen: '/uploads/mouse.jpg'
      },
      {
        nombre: 'Mochila Urbana Resistente',
        descripcion: 'Mochila con compartimento acolchado para laptop y tela repelente al agua.',
        precio: 2900,
        categoria: 'Accesorios',
        stock: 12,
        imagen: '/uploads/mochila.jpg'
      },
      {
        nombre: 'Termo Acero Inoxidable 1L',
        descripcion: 'Botella térmica de doble pared que mantiene las bebidas frías o calientes.',
        precio: 1450,
        categoria: 'Accesorios',
        stock: 25,
        imagen: '/uploads/termo.jpg'
      },
      {
        nombre: 'Lámpara de Escritorio LED',
        descripcion: 'Lámpara articulada con niveles ajustables de brillo y temperatura de luz.',
        precio: 2100,
        categoria: 'Accesorios',
        stock: 8,
        imagen: '/uploads/lampara.jpg'
      }
    ]);

    // Pedido inicial opcional para probar historial y panel de pedidos
    const prod1 = productosCreados[0];
    const prod4 = productosCreados[3];
    await Pedido.create({
      usuario: clienteUser._id,
      items: [
        {
          producto: prod1._id,
          nombre: prod1.nombre,
          precio: prod1.precio,
          cantidad: 1
        },
        {
          producto: prod4._id,
          nombre: prod4.nombre,
          precio: prod4.precio,
          cantidad: 1
        }
      ],
      total: prod1.precio + prod4.precio,
      estado: 'pendiente'
    });

    console.log(
      `Seed completado: ${productosCreados.length} productos, 2 usuarios (${adminUser.email} / ${clienteUser.email}) y 1 pedido de ejemplo.`
    );
  } catch (error) {
    console.error('Error ejecutando el seed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Conexión a MongoDB cerrada.');
  }
};

seedData();