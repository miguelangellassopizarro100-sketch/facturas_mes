import { useState, useEffect, useRef } from "react";
import {
  Upload, FileSpreadsheet, Database, Code, FileText,
  CheckCircle, AlertCircle, RefreshCw, Trash2, Edit3,
  FileDown, Check, Info, Car, Cpu, Layers
} from "lucide-react";
import logoImg from "./logo imtarac.png";

// ─────────────────────────────────────────────
//  DATOS DE EJEMPLO INICIALES
// ─────────────────────────────────────────────
const DEMO_INVOICES = [
  {
    id: "1",
    numero_factura: "FAC-2026-089",
    fecha: "2026-05-12",
    concepto: "Mantenimiento preventivo camión turbo y cambio de pastillas",
    tipo: "Placa",
    valor: 450000,
  },
  {
    id: "2",
    numero_factura: "GEN-99021",
    fecha: "2026-06-01",
    concepto: "Alquiler mensual de Generador Eléctrico diésel de 50KW",
    tipo: "Generador",
    valor: 1250000,
  },
  {
    id: "3",
    numero_factura: "OF-4412",
    fecha: "2026-06-15",
    concepto: "Suministro de resmas de papel carta e insumos de papelería",
    tipo: "Otro",
    valor: 185000,
  },
];

// ─────────────────────────────────────────────
//  CÓDIGO DE REFERENCIA (PYTHON / C++ / SQL)
// ─────────────────────────────────────────────
const CODE = {
  python: `import os, json, sqlite3, base64
import anthropic
import pandas as pd

# Configura tu clave: export ANTHROPIC_API_KEY="tu-clave"
client = anthropic.Anthropic()

def extraer_datos_factura(ruta_imagen: str) -> dict:
    with open(ruta_imagen, "rb") as f:
        b64 = base64.standard_b64encode(f.read()).decode("utf-8")

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=512,
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": "image/jpeg",
                        "data": b64,
                    },
                },
                {
                    "type": "text",
                    "text": (
                        "Analiza esta factura y devuelve ÚNICAMENTE un JSON con "
                        "numero_factura, fecha (AAAA-MM-DD), valor (número), "
                        "concepto (texto corto) y tipo ('Placa'|'Generador'|'Otro')."
                    )
                }
            ],
        }],
    )
    raw = response.content[0].text
    clean = raw.strip().removeprefix("\`\`\`json").removesuffix("\`\`\`").strip()
    return json.loads(clean)

def guardar_en_sql(datos: dict):
    conn = sqlite3.connect("facturas_empresa.db")
    cur = conn.cursor()
    cur.execute("""CREATE TABLE IF NOT EXISTS facturas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        numero_factura TEXT UNIQUE, fecha TEXT,
        concepto TEXT, tipo TEXT, valor REAL)""")
    cur.execute("""INSERT INTO facturas (numero_factura,fecha,concepto,tipo,valor)
        VALUES (?,?,?,?,?)
        ON CONFLICT(numero_factura) DO UPDATE SET
          fecha=excluded.fecha, concepto=excluded.concepto,
          tipo=excluded.tipo, valor=excluded.valor""",
        (datos["numero_factura"], datos["fecha"],
         datos["concepto"], datos["tipo"], datos["valor"]))
    conn.commit(); conn.close()
    print("[✓] Guardado en SQLite")

def exportar_a_excel():
    conn = sqlite3.connect("facturas_empresa.db")
    df = pd.read_sql_query("SELECT * FROM facturas", conn)
    df.to_excel("Facturas_Organizadas.xlsx", index=False)
    conn.close()
    print("[✓] Excel exportado")

if __name__ == "__main__":
    datos = extraer_datos_factura("factura.jpg")
    print(json.dumps(datos, indent=2, ensure_ascii=False))
    guardar_en_sql(datos)
    exportar_a_excel()`,

  cpp: `#include <iostream>
#include <string>
#include <sqlite3.h>

struct Factura {
    std::string numero_factura;
    std::string fecha;
    std::string concepto;
    std::string tipo; // "Placa" | "Generador" | "Otro"
    double valor;
};

static int cb(void*, int argc, char** argv, char** col) {
    for (int i = 0; i < argc; i++)
        std::cout << col[i] << ": " << (argv[i]?argv[i]:"NULL") << "  |  ";
    std::cout << "\\n"; return 0;
}

class GestorFacturas {
    sqlite3* db; char* err = nullptr;
public:
    GestorFacturas() {
        sqlite3_open("facturas.db", &db);
        const char* sql =
          "CREATE TABLE IF NOT EXISTS facturas("
          "id INTEGER PRIMARY KEY AUTOINCREMENT,"
          "numero_factura TEXT UNIQUE, fecha TEXT,"
          "concepto TEXT, tipo TEXT, valor REAL);";
        sqlite3_exec(db, sql, nullptr, 0, &err);
    }
    ~GestorFacturas() { sqlite3_close(db); }

    void insertar(const Factura& f) {
        std::string sql =
          "INSERT OR REPLACE INTO facturas "
          "(numero_factura,fecha,concepto,tipo,valor) VALUES('"
          + f.numero_factura + "','" + f.fecha + "','"
          + f.concepto + "','" + f.tipo + "',"
          + std::to_string(f.valor) + ");";
        sqlite3_exec(db, sql.c_str(), nullptr, 0, &err);
        std::cout << "[✓] Insertada: " << f.numero_factura << "\\n";
    }

    void consultarPorTipo(const std::string& tipo) {
        std::string sql =
          "SELECT * FROM facturas WHERE tipo='" + tipo + "';";
        sqlite3_exec(db, sql.c_str(), cb, nullptr, &err);
    }
};

int main() {
    GestorFacturas g;
    Factura f{"FAC-001","2026-06-18","Cambio de aceite - Placa ABC123","Placa",320000};
    g.insertar(f);
    g.consultarPorTipo("Placa");
}
// Compila: g++ main.cpp -lsqlite3 -o gestor_facturas`,

  sql: `-- Esquema de la base de datos de facturas
CREATE TABLE IF NOT EXISTS facturas (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_factura   VARCHAR(50)    UNIQUE NOT NULL,
    fecha_emision    DATE           NOT NULL,
    concepto         TEXT           NOT NULL,
    tipo             VARCHAR(20)    CHECK(tipo IN ('Placa','Generador','Otro')) NOT NULL,
    valor_total      DECIMAL(12,2)  NOT NULL,
    creado_en        TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tipo  ON facturas(tipo);
CREATE INDEX IF NOT EXISTS idx_fecha ON facturas(fecha_emision);

-- Insertar / actualizar una factura (Upsert)
INSERT INTO facturas (numero_factura, fecha_emision, concepto, tipo, valor_total)
VALUES ('FAC-001', '2026-06-18', 'Cambio de aceite Placa ABC-123', 'Placa', 320000)
ON CONFLICT(numero_factura) DO UPDATE SET
    concepto    = excluded.concepto,
    tipo        = excluded.tipo,
    valor_total = excluded.valor_total;

-- Resumen por categoría
SELECT tipo, COUNT(*) facturas, SUM(valor_total) total, AVG(valor_total) promedio
FROM facturas GROUP BY tipo;

-- Generadores en el año 2026
SELECT numero_factura, fecha_emision, concepto, valor_total
FROM facturas
WHERE tipo='Generador'
  AND fecha_emision BETWEEN '2026-01-01' AND '2026-12-31'
ORDER BY valor_total DESC;`,
};

// ─────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────
const TIPO_STYLE = {
  Placa:     "bg-sky-950 text-sky-300 border-sky-800/40",
  Generador: "bg-emerald-950 text-emerald-300 border-emerald-800/40",
  Otro:      "bg-slate-800 text-slate-300 border-slate-700/40",
};

function Badge({ tipo }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${TIPO_STYLE[tipo] || TIPO_STYLE.Otro}`}>
      {tipo === "Placa" && <Car className="h-3 w-3" />}
      {tipo === "Generador" && <Cpu className="h-3 w-3" />}
      {tipo === "Otro" && <Layers className="h-3 w-3" />}
      {tipo}
    </span>
  );
}

// ─────────────────────────────────────────────
//  LLAMADA A LA API DE CLAUDE (Anthropic)
// ─────────────────────────────────────────────
async function callClaudeWithImage(base64Data, mimeType) {
  const prompt = `Analiza esta imagen de factura con detalle.
Extrae los siguientes campos y responde ÚNICAMENTE con un objeto JSON puro (sin bloques de código markdown, sin texto adicional):

{
  "numero_factura": "El número, ticket o ID de referencia de la factura",
  "fecha": "Fecha de emisión en formato AAAA-MM-DD",
  "valor": 0,
  "concepto": "Descripción corta del servicio o producto",
  "tipo": "Placa | Generador | Otro"
}

Reglas para 'tipo':
- "Placa": mantenimiento, repuestos, lavado o gastos de un vehículo con placa.
- "Generador": gastos, alquiler, combustible o mantenimiento de generadores eléctricos o plantas.
- "Otro": cualquier otro concepto (papelería, servicios públicos, alimentos, etc.).

Si no puedes leer algún campo, usa "No detectado" para textos y 0 para valor.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: mimeType === "application/pdf" ? "document" : "image",
              source: { type: "base64", media_type: mimeType, data: base64Data },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const raw = data.content?.[0]?.text || "";
  const cleaned = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
}

// ─────────────────────────────────────────────
//  SIMULADOR SQL EN MEMORIA
// ─────────────────────────────────────────────
function runSQL(query, invoices) {
  const q = query.toLowerCase().trim();
  if (!q.startsWith("select"))
    throw new Error("Solo se admiten consultas SELECT en esta consola de visualización.");

  let rows = [...invoices];

  if (q.includes("where tipo = 'placa'") || q.includes("where tipo='placa'"))
    rows = rows.filter((r) => r.tipo === "Placa");
  else if (q.includes("where tipo = 'generador'") || q.includes("where tipo='generador'"))
    rows = rows.filter((r) => r.tipo === "Generador");
  else if (q.includes("where tipo = 'otro'") || q.includes("where tipo='otro'"))
    rows = rows.filter((r) => r.tipo === "Otro");
  else if (q.includes("where valor >")) {
    const m = q.match(/valor\s*>\s*(\d+)/);
    if (m) rows = rows.filter((r) => r.valor > parseFloat(m[1]));
  }

  if (q.includes("order by valor desc")) rows.sort((a, b) => b.valor - a.valor);
  else if (q.includes("order by valor")) rows.sort((a, b) => a.valor - b.valor);
  else if (q.includes("order by fecha desc"))
    rows.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  return rows;
}

// ─────────────────────────────────────────────
//  COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("extractor");
  const [invoices, setInvoices] = useState(() => {
    const saved = localStorage.getItem("imtarac_facturas_v2");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEMO_INVOICES;
  });
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    localStorage.setItem("imtarac_facturas_v2", JSON.stringify(invoices));
  }, [invoices]);
  const [status, setStatus] = useState(null);
  const [preview, setPreview] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [sqlQuery, setSqlQuery] = useState("SELECT * FROM facturas ORDER BY valor DESC;");
  const [sqlResult, setSqlResult] = useState([]);
  const [sqlError, setSqlError] = useState(null);
  const [lang, setLang] = useState("python");
  const canvasRef = useRef(null);

  useEffect(() => {
    try {
      setSqlResult(runSQL(sqlQuery, invoices));
      setSqlError(null);
    } catch (e) {
      setSqlError(e.message);
      setSqlResult([]);
    }
  }, [invoices]);

  // ── Procesar imagen con Claude ──────────────
  const processImage = async (base64Data, mimeType) => {
    setLoading(true);
    setStatus({ t: "info", msg: "Analizando factura con Claude AI…" });
    try {
      const parsed = await callClaudeWithImage(base64Data, mimeType);
      setInvoices((prev) => [
        {
          id: Date.now().toString(),
          numero_factura: parsed.numero_factura || "No detectado",
          fecha: parsed.fecha || new Date().toISOString().split("T")[0],
          concepto: parsed.concepto || "Compra/Servicio general",
          tipo: ["Placa", "Generador", "Otro"].includes(parsed.tipo) ? parsed.tipo : "Otro",
          valor: parsed.valor || 0,
        },
        ...prev,
      ]);
      setStatus({ t: "ok", msg: `¡Factura procesada! Tipo detectado: ${parsed.tipo}` });
    } catch (e) {
      setStatus({ t: "err", msg: `Error al procesar: ${e.message}` });
    } finally {
      setLoading(false);
    }
  };

  // ── Subida de archivo ───────────────────────
  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const full = ev.target.result;
      setPreview(full);
      processImage(full.split(",")[1], file.type);
    };
    reader.readAsDataURL(file);
  };

  // ── Generar factura de prueba ───────────────
  const generateTest = (themeType) => {
    setLoading(true);
    setStatus({ t: "info", msg: "Generando factura de prueba…" });
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 600, 800);
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(0, 0, 600, 110);
      ctx.fillStyle = "#000000";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("INSTITUTO MUNICIPAL DE TRÁNSITO", 30, 45);
      ctx.fillText("DE ARACATACA - IMTARAC", 30, 70);
      ctx.fillStyle = "#333333";
      ctx.font = "13px sans-serif";
      ctx.fillText("Nit: 800.123.456-7  |  Aracataca, Magdalena", 30, 95);
      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 17px sans-serif";
      ctx.fillText("FACTURA DE VENTA", 30, 160);
      ctx.font = "13px sans-serif";
      ctx.fillStyle = "#475569";

      const map = {
        Placa:     { no: "FAC-MANT-3810", c: "Mantenimiento General Suspensión y Motor", v: 854000 },
        Generador: { no: "FAC-GEN-1102",  c: "Servicio Técnico Generador Cummins 100KVA", v: 2450000 },
        Otro:      { no: "FAC-ADM-7789",  c: "Compra Resmas Papel y Material de Archivo", v: 145000 },
      };
      const { no, c, v } = map[themeType];
      ctx.fillText(`Factura No: ${no}`, 30, 190);
      ctx.fillText("Fecha Emisión: 2026-06-18", 30, 210);
      ctx.fillStyle = "#1E293B";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("Descripción:", 30, 260);
      ctx.font = "13px sans-serif";
      ctx.fillStyle = "#334155";
      ctx.fillText(c, 30, 285);
      ctx.fillStyle = "#1E293B";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText("TOTAL A PAGAR:", 350, 430);
      ctx.fillText(`$ ${v.toLocaleString()}`, 490, 430);
      ctx.strokeStyle = "#10B981";
      ctx.lineWidth = 2;
      ctx.strokeRect(400, 600, 160, 55);
      ctx.fillStyle = "#10B981";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("PROCESADO", 445, 625);

      const dataURL = canvas.toDataURL("image/jpeg");
      setPreview(dataURL);
      processImage(dataURL.split(",")[1], "image/jpeg");
    }, 500);
  };

  // ── Descargar CSV ───────────────────────────
  const downloadCSV = () => {
    let csv = "\uFEFFNúmero de Factura,Fecha,Concepto,Tipo,Valor\n";
    invoices.forEach((inv) => {
      csv += `"${inv.numero_factura}","${inv.fecha}","${inv.concepto.replace(/,/g, " ")}","${inv.tipo}",${inv.valor}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Facturas_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startEdit = (inv) => { setEditId(inv.id); setEditForm({ ...inv }); };
  const saveEdit = () => {
    setInvoices((p) => p.map((i) => i.id === editId ? { ...i, ...editForm, valor: parseFloat(editForm.valor) } : i));
    setEditId(null);
    setStatus({ t: "ok", msg: "Factura actualizada correctamente." });
  };
  const deleteInv = (id) => { setInvoices((p) => p.filter((i) => i.id !== id)); };

  const execSQL = (q) => {
    try { setSqlResult(runSQL(q, invoices)); setSqlError(null); }
    catch (e) { setSqlError(e.message); setSqlResult([]); }
  };

  // ── UI ──────────────────────────────────────
  const statusBg = status?.t === "ok" ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300"
    : status?.t === "err" ? "bg-rose-950/40 border-rose-800/60 text-rose-300"
    : "bg-yellow-950/40 border-yellow-800/60 text-yellow-300";

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col">
      {/* HEADER */}
      <header className="border-b border-yellow-500/20 bg-slate-950 px-4 py-3 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1 rounded-xl shadow-[0_0_15px_rgba(250,204,21,0.15)] flex items-center justify-center h-11 w-11">
              <img src={logoImg} alt="IMTARAC Logo" className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500 uppercase tracking-wide">IMTARAC</h1>
              <p className="text-[11px] text-yellow-500/60 font-medium">Sistema Inteligente de Facturas</p>
            </div>
          </div>
          <nav className="flex bg-slate-900/80 p-1 rounded-xl border border-yellow-500/10 text-xs">
            {[
              { id: "extractor", label: "Extractor IA",    Icon: FileText  },
              { id: "sql",       label: "Consola SQL",     Icon: Database  },
              { id: "codigo",    label: "Código Backend",  Icon: Code      },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all ${
                  tab === id ? "bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 shadow-md shadow-yellow-500/20" : "text-slate-400 hover:text-yellow-400"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-5">

        {/* Banner de estado */}
        {status && (
          <div className={`p-3 rounded-xl border flex items-start gap-3 ${statusBg}`}>
            {status.t === "ok"   && <CheckCircle  className="h-4 w-4 mt-0.5 shrink-0" />}
            {status.t === "err"  && <AlertCircle  className="h-4 w-4 mt-0.5 shrink-0" />}
            {status.t === "info" && <RefreshCw    className="h-4 w-4 mt-0.5 shrink-0 animate-spin" />}
            <p className="text-sm flex-1">{status.msg}</p>
            <button onClick={() => setStatus(null)} className="text-xs underline opacity-70 hover:opacity-100">Cerrar</button>
          </div>
        )}

        {/* ═══════ TAB: EXTRACTOR ═══════ */}
        {tab === "extractor" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* Panel izquierdo */}
            <div className="space-y-5">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl">
                <h3 className="text-base font-bold mb-1 flex items-center gap-2">
                  <Upload className="h-4 w-4 text-yellow-400" /> Cargar Factura
                </h3>
                <p className="text-xs text-slate-400 mb-4">Sube foto o PDF de tu factura para extraer sus datos automáticamente.</p>

                {/* Drop zone */}
                <label className="block border-2 border-dashed border-slate-700 hover:border-yellow-500 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-900/40">
                  <input type="file" accept="image/*,application/pdf" onChange={handleUpload} className="hidden" />
                  <Upload className="h-8 w-8 mx-auto mb-2 text-slate-500 hover:text-yellow-400 transition-colors" />
                  <span className="block text-sm font-semibold text-slate-300">Sube imagen o PDF</span>
                  <span className="block text-xs text-slate-500 mt-1">JPG · PNG · WEBP · PDF</span>
                </label>

                {/* Facturas de prueba */}
                <div className="mt-5 pt-5 border-t border-slate-800">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">¿Sin factura a mano? Prueba:</p>
                  {[
                    { type: "Placa",     label: "Factura Taller (Placa)",      Icon: Car,    col: "sky" },
                    { type: "Generador", label: "Mantenimiento Generador",     Icon: Cpu,    col: "emerald" },
                    { type: "Otro",      label: "Compra Papelería (Otro)",     Icon: Layers, col: "purple" },
                  ].map(({ type, label, Icon, col }) => (
                    <button
                      key={type}
                      onClick={() => generateTest(type)}
                      disabled={loading}
                      className="w-full flex items-center justify-between p-3 mb-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs transition-all disabled:opacity-50"
                    >
                      <span className="flex items-center gap-2 text-slate-300">
                        <Icon className={`h-4 w-4 text-${col}-400`} /> {label}
                      </span>
                      <span className={`text-[10px] bg-${col}-900/40 text-${col}-300 px-2 py-0.5 rounded-full`}>Probar</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              {preview && (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow-xl">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Previsualización</p>
                  <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 max-h-72 flex items-center justify-center">
                    {preview.startsWith("data:application/pdf") ? (
                      <embed src={preview} type="application/pdf" className="w-full h-72" />
                    ) : (
                      <img src={preview} alt="Factura" className="max-h-72 w-auto object-contain opacity-90" />
                    )}
                    {loading && (
                      <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center gap-3">
                        <RefreshCw className="h-9 w-9 text-yellow-400 animate-spin" />
                        <span className="text-sm font-semibold text-yellow-400">Analizando con Claude AI…</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              <canvas ref={canvasRef} width="600" height="800" className="hidden" />
            </div>

            {/* Panel derecho: tabla */}
            <div className="lg:col-span-2">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-base font-bold flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4 text-yellow-400" /> Planilla de Facturas Organizadas
                    </h2>
                    <p className="text-xs text-slate-400">Visualiza, edita y exporta al formato CSV (Excel).</p>
                  </div>
                  <button
                    onClick={downloadCSV}
                    disabled={invoices.length === 0}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-40"
                  >
                    <FileDown className="h-4 w-4" /> Exportar Excel (.CSV)
                  </button>
                </div>

                <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-900/20">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-900 text-slate-400 uppercase tracking-wide border-b border-slate-800">
                      <tr>
                        {["N° Factura","Fecha","Concepto","Tipo","Valor","Acciones"].map((h) => (
                          <th key={h} className="py-3 px-4 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {invoices.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="text-center py-10 text-slate-500">
                            No hay facturas. Sube una imagen o usa los botones de prueba.
                          </td>
                        </tr>
                      ) : invoices.map((inv) => {
                        const isE = editId === inv.id;
                        return (
                          <tr key={inv.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-slate-200">
                              {isE ? <input className="bg-slate-950 border border-slate-700 rounded px-2 py-1 w-full" value={editForm.numero_factura} onChange={(e) => setEditForm({ ...editForm, numero_factura: e.target.value })} /> : inv.numero_factura}
                            </td>
                            <td className="py-3 px-4 text-slate-300">
                              {isE ? <input type="date" className="bg-slate-950 border border-slate-700 rounded px-2 py-1 w-full" value={editForm.fecha} onChange={(e) => setEditForm({ ...editForm, fecha: e.target.value })} /> : inv.fecha}
                            </td>
                            <td className="py-3 px-4 text-slate-300 max-w-[200px] truncate" title={inv.concepto}>
                              {isE ? <input className="bg-slate-950 border border-slate-700 rounded px-2 py-1 w-full" value={editForm.concepto} onChange={(e) => setEditForm({ ...editForm, concepto: e.target.value })} /> : inv.concepto}
                            </td>
                            <td className="py-3 px-4">
                              {isE ? (
                                <select className="bg-slate-950 border border-slate-700 rounded px-2 py-1 w-full" value={editForm.tipo} onChange={(e) => setEditForm({ ...editForm, tipo: e.target.value })}>
                                  <option>Placa</option><option>Generador</option><option>Otro</option>
                                </select>
                              ) : <Badge tipo={inv.tipo} />}
                            </td>
                            <td className="py-3 px-4 font-mono font-semibold text-right">
                              {isE ? <input type="number" className="bg-slate-950 border border-slate-700 rounded px-2 py-1 w-full text-right" value={editForm.valor} onChange={(e) => setEditForm({ ...editForm, valor: e.target.value })} /> : `$ ${inv.valor.toLocaleString()}`}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex gap-2 justify-center">
                                {isE ? (
                                  <button onClick={saveEdit} className="p-1.5 bg-emerald-600 rounded-lg hover:bg-emerald-500 transition-colors"><Check className="h-3.5 w-3.5" /></button>
                                ) : (
                                  <button onClick={() => startEdit(inv)} className="p-1.5 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><Edit3 className="h-3.5 w-3.5 text-slate-300" /></button>
                                )}
                                <button onClick={() => deleteInv(inv.id)} className="p-1.5 bg-rose-900/40 rounded-lg hover:bg-rose-900 transition-colors"><Trash2 className="h-3.5 w-3.5 text-rose-400" /></button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════ TAB: SQL ═══════ */}
        {tab === "sql" && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2 mb-1">
                <Database className="h-4 w-4 text-yellow-400" /> Consola SQL Interactiva
              </h2>
              <p className="text-xs text-slate-400">Consulta las facturas en tiempo real con sintaxis SQL estándar.</p>
            </div>

            <div className="space-y-3">
              <textarea
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-yellow-500 resize-none"
              />
              <div className="flex flex-wrap gap-2">
                <button onClick={() => execSQL(sqlQuery)} className="flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-[0_0_10px_rgba(250,204,21,0.2)]">
                  ▶ Ejecutar consulta
                </button>
                {[
                  ["SELECT * FROM facturas ORDER BY valor DESC;", "Todas ↓ valor"],
                  ["SELECT * FROM facturas WHERE tipo = 'Placa';", "Placa"],
                  ["SELECT * FROM facturas WHERE tipo = 'Generador';", "Generador"],
                  ["SELECT * FROM facturas WHERE valor > 500000;", "Valor > 500k"],
                ].map(([q, lbl]) => (
                  <button key={lbl} onClick={() => { setSqlQuery(q); execSQL(q); }} className="bg-slate-800 border border-slate-700 hover:border-slate-600 px-3 py-2 rounded-lg text-[11px] font-mono text-slate-300 transition-all">
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Resultado</span>
                <span className="text-[10px] text-slate-500 font-mono">{sqlError ? "ERROR" : `${sqlResult.length} fila(s)`}</span>
              </div>
              {sqlError ? (
                <p className="p-4 text-rose-400 text-xs font-mono">ERROR: {sqlError}</p>
              ) : sqlResult.length === 0 ? (
                <p className="p-6 text-center text-slate-500 text-xs">Sin resultados.</p>
              ) : (
                <div className="overflow-x-auto p-4">
                  <table className="w-full text-left text-xs font-mono">
                    <thead><tr className="border-b border-slate-800 text-slate-500">
                      {["numero_factura","fecha","concepto","tipo","valor"].map((c) => <th key={c} className="pb-2 pr-4">{c}</th>)}
                    </tr></thead>
                    <tbody>
                      {sqlResult.map((r, i) => (
                        <tr key={i} className="border-b border-slate-900 last:border-0 hover:bg-slate-900/50">
                          <td className="py-2 pr-4 text-yellow-400 font-bold">{r.numero_factura}</td>
                          <td className="py-2 pr-4 text-slate-400">{r.fecha}</td>
                          <td className="py-2 pr-4 max-w-[200px] truncate">{r.concepto}</td>
                          <td className="py-2 pr-4"><Badge tipo={r.tipo} /></td>
                          <td className="py-2 pr-4 text-right font-bold">$ {r.valor.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══════ TAB: CÓDIGO ═══════ */}
        {tab === "codigo" && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Code className="h-4 w-4 text-yellow-400" /> Código para tu Sistema Local
                </h2>
                <p className="text-xs text-slate-400">Scripts listos para copiar y ejecutar en tu entorno local.</p>
              </div>
              <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
                {[["python","Python Script"],["cpp","C++ Native"],["sql","Base de Datos SQL"]].map(([id,lbl]) => (
                  <button key={id} onClick={() => setLang(id)} className={`px-4 py-1.5 rounded-lg font-semibold transition-all ${lang === id ? "bg-yellow-500 text-slate-950 shadow-md shadow-yellow-500/20" : "text-slate-400 hover:text-yellow-400"}`}>{lbl}</button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
              <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  {lang === "python" ? "extractor_facturas.py" : lang === "cpp" ? "gestor_facturas.cpp" : "schema_facturas.sql"}
                </span>
                <div className="flex gap-1.5">
                  {["rose","amber","emerald"].map((c) => <span key={c} className={`w-3 h-3 rounded-full bg-${c}-500/20 border border-${c}-500/40`} />)}
                </div>
              </div>
              <pre className="p-5 overflow-x-auto text-xs font-mono text-slate-300 leading-relaxed max-h-[480px] overflow-y-auto">
                <code>{CODE[lang]}</code>
              </pre>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex gap-3">
              <Info className="h-5 w-5 text-yellow-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-400 space-y-1">
                <span className="font-bold text-slate-200 block">¿Cómo usarlo?</span>
                {lang === "python" && <p>Instala dependencias: <code className="text-yellow-300 bg-yellow-950 px-1 rounded">pip install anthropic pandas openpyxl</code>. Configura <code className="text-yellow-300 bg-yellow-950 px-1 rounded">ANTHROPIC_API_KEY</code> como variable de entorno.</p>}
                {lang === "cpp" && <p>Compila con: <code className="text-yellow-300 bg-yellow-950 px-1 rounded">g++ gestor_facturas.cpp -lsqlite3 -o gestor</code>. Requiere SQLite3 instalado.</p>}
                {lang === "sql" && <p>Ejecuta en SQLite, MySQL o PostgreSQL para crear el esquema completo de base de datos.</p>}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 py-3 text-center text-xs text-slate-500">
        © 2026 IMTARAC Sistema de Facturas · Claude AI (Anthropic) · Python · C++ · SQL
      </footer>
    </div>
  );
}
