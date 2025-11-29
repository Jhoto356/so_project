#!/bin/bash
set -e # Si algún comando falla, el script se detiene (seguridad)

# Explicación: Este script reemplaza el inicio normal de la base de datos.

# 1. Verificamos si ya existe data. Si no, clonamos.
if [ ! -s "$PGDATA/PG_VERSION" ]; then
    echo "🔄 [REPLICA] Directorio vacío. Iniciando clonación desde db-primary..."

    # PGPASSWORD: Le damos la contraseña del usuario 'replicator' para que no la pida.
    # pg_basebackup: Es el comando mágico.
    # -h db-primary: Conéctate al host 'db-primary'.
    # -U replicator: Usa el usuario 'replicator'.
    # -D $PGDATA: Guarda los datos en la carpeta de datos de esta base de datos.
    # -X stream: Usa streaming para copiar los logs de transacciones.
    # -S replica_slot: Usa el slot que creamos en el paso 1.
    # -v: Verbose (muestra detalles).
    # -R: Escribe automáticamente la configuración de conexión (postgresql.auto.conf).
    export PGPASSWORD='replica_password'
    pg_basebackup -h db-primary -U replicator -D "$PGDATA" -X stream -S replica_slot -v -R
    
    echo "✅ [REPLICA] Clonación completada."
else
    echo "ℹ️ [REPLICA] Datos encontrados. Saltando clonación."
fi

# 2. Ajustamos permisos (Docker a veces da problemas con esto al copiar archivos)
chmod 0700 "$PGDATA"

# 3. Iniciamos PostgreSQL normalmente
# exec pasa el control al proceso de postgres.
exec docker-entrypoint.sh postgres