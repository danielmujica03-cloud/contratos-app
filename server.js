const express = require('express');
const path = require('path');
const JSZip = require('jszip');
const db = require('./src/db');
const { generateAll, generateOne } = require('./src/generator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Contratos ──────────────────────────────────────────────────────────────
app.get('/api/data', (req, res) => {
  try { res.json(db.getAll()); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/contratos', (req, res) => {
  try { res.json(db.saveContratos(req.body)); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Periodos ───────────────────────────────────────────────────────────────
app.get('/api/periodos/:contractId', (req, res) => {
  try { res.json(db.getPeriodosContrato(req.params.contractId)); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/periodo/:id', (req, res) => {
  try {
    const p = db.getPeriodo(req.params.id);
    if (!p) return res.status(404).json({ error: 'No encontrado' });
    res.json(p);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/periodo', (req, res) => {
  try { res.json(db.savePeriodo(req.body)); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/periodo/:id', (req, res) => {
  try { db.deletePeriodo(req.params.id); res.json({ ok: true }); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Generación de documentos ───────────────────────────────────────────────
// POST /api/generar/all  → ZIP con los 5 documentos
app.post('/api/generar/all', async (req, res) => {
  try {
    const docs = await generateAll(req.body);
    const zip = new JSZip();
    docs.forEach(d => zip.file(`${d.name}.docx`, d.buf));
    const zipBuf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.set({ 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="paquete_documentos.zip"' });
    res.send(zipBuf);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// POST /api/generar/:docId  → .docx individual
app.post('/api/generar/:docId', async (req, res) => {
  try {
    const buf = await generateOne(req.body, req.params.docId);
    const names = {
      'rap-cuenta':'RAP_CuentaCobro','rap-informe':'RAP_InformeActividades',
      'gob-cuenta':'GOB_DocumentoFactura','gob-informe':'GOB_InformeActividades',
      'gob-supervision':'GOB_InformeSupervision'
    };
    const filename = (names[req.params.docId] || req.params.docId) + '.docx';
    res.set({ 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': `attachment; filename="${filename}"` });
    res.send(buf);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.listen(PORT, () => console.log(`Contratos app corriendo en puerto ${PORT}`));
