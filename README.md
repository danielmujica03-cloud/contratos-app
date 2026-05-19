# Contratos App — RAP Caribe & Gobernación del Atlántico

Generador de cuentas de cobro, informes de actividades e informes de supervisión.

## Deploy en Render

1. Sube este repositorio a GitHub
2. En Render: New → Web Service → conecta el repo
3. Build: `npm install` | Start: `node server.js`
4. Agrega un Disk: mount path `/var/data`, 1 GB
5. Variable de entorno: `DATA_FILE=/var/data/app_data.json`

## Uso local

```bash
npm install
node server.js
# Abrir http://localhost:3000
```
