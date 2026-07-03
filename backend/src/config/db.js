import mongoose from 'mongoose';
import env from './env.js';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      //eeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
    });

    console.log(` MongoDB conectado: ${conn.connection.host}`);

    mongoose.connection.on('error', (err) => {
      console.error(' Error de MongoDB:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('  MongoDB desconectado. Intentando reconectar');
    });
  } catch (error) {
    console.error(' No se pudo conectar a MongoDB:', error.message);
    process.exit(1);
  }
};

export default connectDB;
