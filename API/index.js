const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(express.json()); // Permite recibir JSON en las peticiones
app.use(cors()); // Permite que el Frontend nos hable

// --- CONFIGURACIÓN DE CONEXIONES ---

// 1. Pool para ESCRITURAS (Va a la Primaria)
// Usa la variable de entorno DB_PRIMARY_URL que definimos en docker-compose.yml
const poolPrimary = new Pool({
    connectionString: process.env.DB_PRIMARY_URL,
});

// 2. Pool para LECTURAS (Va a la Réplica)
// Usa la variable de entorno DB_REPLICA_URL
const poolReplica = new Pool({
    connectionString: process.env.DB_REPLICA_URL,
});

// --- RUTAS ---

// RUTA 1: REGISTRO (Write -> Primary)
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;
    
    try {
        console.log(`[WRITE: PRIMARY] Intentando registrar usuario: ${email}`);
        
        // Insertamos en la base de datos PRIMARIA
        const result = await poolPrimary.query(
            'INSERT INTO usuarios (email, password) VALUES ($1, $2) RETURNING *',
            [email, password]
        );
        
        console.log(`[WRITE: PRIMARY] ¡Éxito! Usuario creado con ID: ${result.rows[0].id}`);
        res.status(201).json({ message: 'Usuario registrado', user: result.rows[0] });
        
    } catch (err) {
        console.error('[ERROR WRITE]', err.message);
        res.status(500).json({ error: err.message });
    }
});

// RUTA 2: LOGIN (Read -> Replica)
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    
    try {
        console.log(`[READ: REPLICA] Buscando usuario para login: ${email}`);
        
        // Leemos de la base de datos RÉPLICA
        const result = await poolReplica.query(
            'SELECT * FROM usuarios WHERE email = $1 AND password = $2',
            [email, password]
        );

        if (result.rows.length > 0) {
            console.log(`[READ: REPLICA] ¡Usuario encontrado! Login exitoso.`);
            res.json({ message: 'Login exitoso', user: result.rows[0] });
        } else {
            console.log(`[READ: REPLICA] Usuario o password incorrectos.`);
            res.status(401).json({ message: 'Credenciales inválidas' });
        }
        
    } catch (err) {
        console.error('[ERROR READ]', err.message);
        // TIP DE RESILIENCIA: Si la réplica falla, aquí podríamos intentar leer de la primaria como plan B.
        // Por ahora, dejamos que falle para demostrar la caída en la Fase 4.
        res.status(500).json({ error: 'Error de lectura en base de datos' });
    }
});

// Iniciar servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`API escuchando en el puerto ${PORT}`);
    console.log(`Configurada para escribir en PRIMARY y leer de REPLICA`);
});