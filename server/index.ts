import express from "express";
import { createServer } from "http";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const POLIZAS_PATH = path.resolve(__dirname, "..", "client", "src", "data", "polizas.json");

const ID_POLIZA_REGEX = /^ID\d{5}$/;
const MATRICULA_REGEX = /^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/;
const TRANSMISION_VALUES = ["Manual", "Automática"];
const ENERGIA_VALUES = ["Combustión", "Eléctrico"];

function roundTwoDecimals(value: number) {
  return Number(value.toFixed(2));
}

function validatePoliza(poliza: any) {
  const requiredFields = [
    "id_poliza",
    "vigencia",
    "matricula",
    "edad_coche",
    "edad_tomador",
    "cilindrada",
    "cilindros",
    "transmision",
    "comb_electrico",
    "peso",
    "siniestro",
  ];

  for (const field of requiredFields) {
    if (poliza[field] === undefined || poliza[field] === null || poliza[field] === "") {
      return `${field} es obligatorio`;
    }
  }

  if (!ID_POLIZA_REGEX.test(String(poliza.id_poliza).toUpperCase())) {
    return "id_poliza debe cumplir formato ID00001";
  }
  if (!MATRICULA_REGEX.test(String(poliza.matricula).toUpperCase())) {
    return "matricula debe cumplir formato español 1234ABC";
  }

  const vigencia = Number(poliza.vigencia);
  if (Number.isNaN(vigencia) || vigencia < 1 || vigencia > 21) {
    return "vigencia debe estar entre 1 y 21";
  }
  const edadCoche = Number(poliza.edad_coche);
  if (Number.isNaN(edadCoche) || edadCoche < 0 || edadCoche > 10) {
    return "edad_coche debe estar entre 0 y 10";
  }
  const edadTomador = Number(poliza.edad_tomador);
  if (Number.isNaN(edadTomador) || edadTomador < 18 || edadTomador > 90) {
    return "edad_tomador debe estar entre 18 y 90";
  }

  if (!TRANSMISION_VALUES.includes(poliza.transmision)) {
    return "transmision solo admite Manual o Automática";
  }
  if (!ENERGIA_VALUES.includes(poliza.comb_electrico)) {
    return "comb_electrico solo admite Combustión o Eléctrico";
  }

  const siniestro = Number(poliza.siniestro);
  if (![0, 1].includes(siniestro)) {
    return "siniestro debe ser 0 o 1";
  }

  return null;
}

async function readPolizas() {
  const rawData = await fs.readFile(POLIZAS_PATH, "utf-8");
  return JSON.parse(rawData);
}

async function writePolizas(polizas: any[]) {
  await fs.writeFile(POLIZAS_PATH, `${JSON.stringify(polizas, null, 2)}\n`, "utf-8");
}

function normalizePoliza(poliza: any) {
  return {
    ...poliza,
    id_poliza: String(poliza.id_poliza).trim().toUpperCase(),
    vigencia: Number(poliza.vigencia),
    matricula: String(poliza.matricula).trim().toUpperCase(),
    edad_coche: Number(poliza.edad_coche),
    edad_tomador: Number(poliza.edad_tomador),
    cilindrada: Number(poliza.cilindrada),
    cilindros: Number(poliza.cilindros),
    transmision: poliza.transmision,
    comb_electrico: poliza.comb_electrico,
    peso: Number(poliza.peso),
    siniestro: Number(poliza.siniestro),
  };
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(express.json());

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.get("/polizas", async (_req, res) => {
    try {
      const polizas = await readPolizas();
      res.json(polizas);
    } catch (_error) {
      res.status(500).json({ error: "No se pudieron leer las pólizas" });
    }
  });

  app.get("/polizas/stats", async (req, res) => {
    try {
      const transmision = typeof req.query.transmision === "string" ? req.query.transmision : "";
      const combElectrico = typeof req.query.comb_electrico === "string" ? req.query.comb_electrico : "";
      const siniestro = typeof req.query.siniestro === "string" ? req.query.siniestro : "";
      const polizas = await readPolizas();

      const filtered = polizas.filter((poliza: any) => {
        if (transmision && poliza.transmision !== transmision) return false;
        if (combElectrico && poliza.comb_electrico !== combElectrico) return false;
        if (siniestro !== "" && Number(poliza.siniestro) !== Number(siniestro)) {
          return false;
        }
        return true;
      });

      const total = filtered.length;
      const conSiniestro = filtered.filter((poliza: any) => Number(poliza.siniestro) === 1).length;
      const sinSiniestro = total - conSiniestro;

      const mediaEdadCoche =
        total === 0
          ? 0
          : roundTwoDecimals(filtered.reduce((acc: number, p: any) => acc + Number(p.edad_coche), 0) / total);
      const mediaEdadTomador =
        total === 0
          ? 0
          : roundTwoDecimals(filtered.reduce((acc: number, p: any) => acc + Number(p.edad_tomador), 0) / total);

      res.json({
        total,
        porcentajeConSiniestro: total === 0 ? 0 : roundTwoDecimals((conSiniestro * 100) / total),
        porcentajeSinSiniestro: total === 0 ? 0 : roundTwoDecimals((sinSiniestro * 100) / total),
        mediaEdadCoche,
        mediaEdadTomador,
      });
    } catch (_error) {
      res.status(500).json({ error: "No se pudieron calcular las estadísticas" });
    }
  });

  app.get("/polizas/:id_poliza", async (req, res) => {
    try {
      const polizas = await readPolizas();
      const poliza = polizas.find((p: any) => p.id_poliza === String(req.params.id_poliza).toUpperCase());
      if (!poliza) {
        return res.status(404).json({ error: "Póliza no encontrada" });
      }
      res.json(poliza);
    } catch (_error) {
      res.status(500).json({ error: "No se pudo consultar la póliza" });
    }
  });

  app.post("/polizas", async (req, res) => {
    try {
      const poliza = normalizePoliza(req.body);
      const validationError = validatePoliza(poliza);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const polizas = await readPolizas();
      if (polizas.some((p: any) => p.id_poliza === poliza.id_poliza)) {
        return res.status(409).json({ error: "Ya existe una póliza con ese id_poliza" });
      }
      if (polizas.some((p: any) => p.matricula === poliza.matricula)) {
        return res.status(409).json({ error: "Ya existe una póliza con esa matricula" });
      }

      polizas.push(poliza);
      await writePolizas(polizas);
      res.status(201).json(poliza);
    } catch (_error) {
      res.status(500).json({ error: "No se pudo crear la póliza" });
    }
  });

  app.put("/polizas", async (req, res) => {
    try {
      const poliza = normalizePoliza(req.body);
      const validationError = validatePoliza(poliza);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const polizas = await readPolizas();
      const index = polizas.findIndex((p: any) => p.id_poliza === poliza.id_poliza);
      if (index < 0) {
        return res.status(404).json({ error: "Póliza no encontrada" });
      }
      if (polizas[index].matricula !== poliza.matricula) {
        return res.status(400).json({ error: "No se permite modificar la matrícula" });
      }

      polizas[index] = poliza;
      await writePolizas(polizas);
      res.json(poliza);
    } catch (_error) {
      res.status(500).json({ error: "No se pudo actualizar la póliza" });
    }
  });

  app.delete("/polizas/:id_poliza", async (req, res) => {
    try {
      const idPoliza = String(req.params.id_poliza).toUpperCase();
      const polizas = await readPolizas();
      const next = polizas.filter((p: any) => p.id_poliza !== idPoliza);

      if (next.length === polizas.length) {
        return res.status(404).json({ error: "Póliza no encontrada" });
      }

      await writePolizas(next);
      res.status(204).send();
    } catch (_error) {
      res.status(500).json({ error: "No se pudo eliminar la póliza" });
    }
  });

  app.use(express.static(staticPath));

  // Handle client-side routing - serve index.html for all routes
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  const port = process.env.PORT || 3001;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
