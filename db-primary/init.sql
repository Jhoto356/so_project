-- Archivo: db-primary/init.sql

-- BLOQUE 1: El Usuario de Replicación
-- Creamos un usuario especial llamado 'replicator'.
-- REPLICATION: Le damos permiso explícito de 'copiar' datos a bajo nivel.
-- LOGIN: Le permitimos conectarse.
CREATE USER replicator WITH REPLICATION ENCRYPTED PASSWORD 'replica_password';

-- BLOQUE 2: La Tabla del Negocio
-- Creamos la tabla 'usuarios' para tu login.
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,            -- ID autoincremental (1, 2, 3...)
    email VARCHAR(100) UNIQUE NOT NULL, -- El correo no se puede repetir
    password VARCHAR(255) NOT NULL,   -- Guardamos la contraseña
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Fecha automática
);

-- BLOQUE 3: Datos de Prueba (Semilla)
-- Insertamos un usuario falso para verificar luego si llega a la réplica.
INSERT INTO usuarios (email, password) 
VALUES ('admin@tienda.com', 'secret123');

-- BLOQUE 4: El "Slot" de Replicación
-- Esto es vital. Es como poner un marcador en el libro de registros (WAL).
-- Le dice a la primaria: "No borres los registros antiguos hasta que la réplica 'replica_slot' los haya copiado".
-- Sin esto, si la réplica se desconecta, podría perder datos para siempre.
SELECT * FROM pg_create_physical_replication_slot('replica_slot');