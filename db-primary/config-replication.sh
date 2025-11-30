#!/bin/bash
set -e

# Agregamos una regla al final del archivo de configuración de seguridad (pg_hba.conf)
# Esto dice: "Permite conexiones de REPLICACIÓN desde CUALQUIER IP (0.0.0.0/0) usando el método TRUST"
echo "host replication all 0.0.0.0/0 trust" >> "$PGDATA/pg_hba.conf"