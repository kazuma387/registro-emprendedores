import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import type { EntrepreneurData } from "./types";

// Helper to generate a consistent file name
const generateFileName = (prefix: string, extension: string): string => {
  const now = new Date();
  const timestamp = now.toISOString().split("T")[0];
  return `${prefix}_${timestamp}.${extension}`;
};

// Fetches an image and converts it to a Base64 string
const getImageBase64 = async (url: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error(`Error fetching image ${url}:`, error);
    return null;
  }
};

// --- Common PDF Header ---
const addHeader = async (pdfInstance: jsPDF) => {
  const pdfWidth = pdfInstance.internal.pageSize.getWidth();
  const margin = 40;
  const leftLogoBase64 = await getImageBase64("https://i.imgur.com/ORK6EMJ.png");
  const rightLogoBase64 = await getImageBase64("https://i.imgur.com/u5F4twg.png");

  if (leftLogoBase64) pdfInstance.addImage(leftLogoBase64, "PNG", margin, 20, 60, 60);
  if (rightLogoBase64) pdfInstance.addImage(rightLogoBase64, "PNG", pdfWidth - margin - 60, 20, 60, 60);

  pdfInstance.setFontSize(12);
  pdfInstance.setTextColor(100);
  pdfInstance.text("República Bolivariana de Venezuela", pdfWidth / 2, 35, { align: "center" });
  pdfInstance.text("Alcaldía Bolivariana de Jesús Enrique Lossada", pdfWidth / 2, 50, { align: "center" });
  pdfInstance.text("Dirección de Desarrollo Social", pdfWidth / 2, 65, { align: "center" });
};

// --- Common PDF Footer ---
const addFooter = (pdfInstance: jsPDF) => {
  const pageCount = pdfInstance.getNumberOfPages();
  const pdfHeight = pdfInstance.internal.pageSize.getHeight();
  const margin = 40;
  for (let i = 1; i <= pageCount; i++) {
    pdfInstance.setPage(i);
    pdfInstance.setFontSize(8);
    pdfInstance.setTextColor(150);
    pdfInstance.text(`Página ${i} de ${pageCount}`, pdfInstance.internal.pageSize.getWidth() / 2, pdfHeight - 20, { align: "center" });
    pdfInstance.text(`Generado el: ${new Date().toLocaleDateString("es-VE")}`, margin, pdfHeight - 20);
  }
};

// Generates a statistical report from the data
const generateReport = (data: EntrepreneurData[]) => {
  const stats = {
    total: data.length,
    withEntrepreneurship: data.filter((e) => e.tiene_emprendimiento).length,
    byGender: {} as Record<string, number>,
  };
  data.forEach((e) => {
    stats.byGender[e.genero] = (stats.byGender[e.genero] || 0) + 1;
  });
  return stats;
};

// The one and only style block
const getStyles = () => `
  <style>
    body { font-family: Arial, sans-serif; color: #333; }
    h2 { font-size: 14px; text-align: center; margin-bottom: 15px; }
    h3 { font-size: 12px; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-bottom: 8px; margin-top: 12px; }
    p { margin: 0; padding: 0; font-size: 9px; }
    strong { font-weight: bold; }
    table { width: 100%; border-collapse: collapse; font-size: 8px; }
    th, td { border: 1px solid #888; padding: 5px; text-align: left; word-break: break-word; }
    th { background-color: #f2f2f2; }
    .card { border: 1px solid #ccc; border-radius: 8px; padding: 10px; margin-bottom: 10px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 10px; }
  </style>
`;

// Core function to render HTML in an iframe and run html2canvas
const renderInIframe = async (html: string, width: number): Promise<HTMLCanvasElement> => {
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = `${width}px`;
    iframe.style.height = '1px';
    iframe.style.left = '-9999px';
    document.body.appendChild(iframe);

    iframe.contentWindow.document.open();
    iframe.contentWindow.document.write(html);
    iframe.contentWindow.document.close();

    const onIframeLoad = async () => {
      const canvas = await html2canvas(iframe.contentWindow.document.body, { scale: 2 });
      document.body.removeChild(iframe);
      resolve(canvas);
    };

    if (iframe.contentWindow.document.readyState === 'complete') {
      onIframeLoad();
    } else {
      iframe.onload = onIframeLoad;
    }
  });
};

/**
 * EXPORT 1: Generates a PDF with a table of all filtered entrepreneurs.
 */
export const exportTableToPDF = async (data: EntrepreneurData[]) => {
  if (data.length === 0) throw new Error("No hay datos para exportar");

  const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "letter" });
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const margin = 40;

  // --- Page 1: Statistics Summary ---
  await addHeader(pdf);
  pdf.setFontSize(18);
  pdf.text("Resumen de Registros de Emprendedores", pdfWidth / 2, 110, { align: "center" });

  const stats = generateReport(data);
  const statsHtml = `<html><head>${getStyles()}</head><body>
    <h3>Resumen Estadístico</h3>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 10px;">
      <div style="padding: 8px; border: 1px solid #eee; border-radius: 5px;"><strong>Total:</strong> ${stats.total}</div>
      <div style="padding: 8px; border: 1px solid #eee; border-radius: 5px;"><strong>Con emprendimiento:</strong> ${stats.withEntrepreneurship}</div>
      <div style="padding: 8px; border: 1px solid #eee; border-radius: 5px;"><strong>Hombres:</strong> ${stats.byGender["masculino"] || 0}</div>
      <div style="padding: 8px; border: 1px solid #eee; border-radius: 5px;"><strong>Mujeres:</strong> ${stats.byGender["femenino"] || 0}</div>
    </div></body></html>`;

  const statsCanvas = await renderInIframe(statsHtml, pdfWidth - margin * 2);
  pdf.addImage(statsCanvas.toDataURL("image/png"), "PNG", margin, 140, pdfWidth - margin * 2, statsCanvas.height * ((pdfWidth - margin * 2) / statsCanvas.width));

  // --- Subsequent Pages: Entrepreneur Table ---
  const tableHtml = `<html><head>${getStyles()}</head><body>
    <h2>Listado de Emprendedores</h2>
    <table><thead><tr><th>Registro</th><th>Nombre y Apellido</th><th>Cédula</th><th>Teléfono</th></tr></thead>
    <tbody>${data.map(e => `<tr><td>${e.registrationNumber || "N/A"}</td><td>${e.fullName || "N/A"}</td><td>${e.cedula || "N/A"}</td><td>${e.telefono || "N/A"}</td></tr>`).join("")}</tbody>
    </table></body></html>`;

  pdf.addPage();
  await addHeader(pdf);

  const tableCanvas = await renderInIframe(tableHtml, pdfWidth - margin * 2);
  const tableImgData = tableCanvas.toDataURL("image/png");
  const imgProps = pdf.getImageProperties(tableImgData);
  const contentWidth = pdfWidth - margin * 2;
  const contentHeight = (imgProps.height * contentWidth) / imgProps.width;
  let heightLeft = contentHeight;
  let position = 100;

  pdf.addImage(tableImgData, "PNG", margin, position, contentWidth, contentHeight);
  heightLeft -= (pdfHeight - position - margin);

  while (heightLeft > 0) {
    position = heightLeft - contentHeight;
    pdf.addPage();
    await addHeader(pdf);
    pdf.addImage(tableImgData, "PNG", margin, position, contentWidth, contentHeight);
    heightLeft -= pdfHeight;
  }

  addFooter(pdf);
  pdf.save(generateFileName("registros_emprendedores", "pdf"));
};

/**
 * EXPORT 2: Generates a PDF ficha for a single entrepreneur.
 */
export const exportFichaToPDF = async (entrepreneur: EntrepreneurData | null) => {
  if (!entrepreneur) throw new Error("No hay datos del emprendedor para exportar");

  const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "letter" });
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const margin = 40;

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-VE", { timeZone: 'UTC' });
  };

  // --- HTML for Page 1 ---
  const page1Html = `<html><head>${getStyles()}</head><body>
    <h2>Ficha del Emprendedor</h2>
    <div class="card"><h3>Información Personal</h3><div class="grid">
      <p><strong>Nombre:</strong> ${entrepreneur.fullName}</p>
      <p><strong>Cédula:</strong> ${entrepreneur.cedula}</p>
      <p><strong>Fecha de Nac.:</strong> ${formatDate(entrepreneur.fecha_nacimiento)}</p>
      <p><strong>Género:</strong> ${entrepreneur.genero}</p>
      <p><strong>Estado Civil:</strong> ${entrepreneur.estado_civil}</p>
      <p><strong>Teléfono:</strong> ${entrepreneur.telefono}</p>
      <p><strong>Email:</strong> ${entrepreneur.email}</p>
      <p><strong>Nivel Educativo:</strong> ${entrepreneur.nivel_educativo}</p>
      <p><strong>Profesión:</strong> ${entrepreneur.profesion || "N/A"}</p>
      <p><strong>Discapacidad:</strong> ${entrepreneur.discapacidad ? "Sí" : "No"}</p>
      ${entrepreneur.discapacidad ? `<p><strong>Tipo:</strong> ${entrepreneur.tipo_discapacidad || "N/A"}</p>` : ''}
    </div></div>
    <div class="card"><h3>Ubicación</h3><div>
      <p><strong>Ubicación:</strong> ${entrepreneur.estado}, ${entrepreneur.municipio}, ${entrepreneur.parroquia}</p>
      <p><strong>Dirección:</strong> ${entrepreneur.direccion}</p>
    </div></div>
    <div class="card"><h3>Información del Emprendimiento</h3><div class="grid">
      <p><strong>Situación Legal:</strong> ${entrepreneur.situacion_legal}</p>
      <p><strong>Nombre Comercial:</strong> ${entrepreneur.nombre_empresa || "N/A"}</p>
      <p><strong>RIF:</strong> ${entrepreneur.rif || "N/A"}</p>
      <p><strong>Actividad:</strong> ${entrepreneur.actividad_economica}</p>
      <p><strong>Sector:</strong> ${entrepreneur.sector_economico}</p>
      <p><strong>Empleados:</strong> ${entrepreneur.numero_empleados}</p>
    </div></div>
    </body></html>`;

  // --- HTML for Page 2 ---
  const page2Html = `<html><head>${getStyles()}</head><body>
    <div class="card"><h3>Información Financiera</h3><div class="grid">
      <p><strong>Ingresos Mensuales:</strong> ${entrepreneur.ingresos_mensuales}</p>
      <p><strong>Fuente Financ.:</strong> ${entrepreneur.fuente_financiamiento}</p>
      <p><strong>Cuenta Bancaria:</strong> ${entrepreneur.has_bank_account ? "Sí" : "No"}</p>
      <p><strong>Créditos Activos:</strong> ${entrepreneur.has_active_credits ? "Sí" : "No"}</p>
      ${entrepreneur.banco ? `<p><strong>Banco:</strong> ${entrepreneur.banco}</p>` : ''}
      ${entrepreneur.numero_cuenta ? `<p><strong>Nº Cuenta:</strong> ${entrepreneur.numero_cuenta}</p>` : ''}
    </div><p style="margin-top: 5px;"><strong>Métodos de Pago:</strong> ${Array.isArray(entrepreneur.metodo_pago) ? entrepreneur.metodo_pago.join(", ") : entrepreneur.metodo_pago}</p></div>
    <div class="card"><h3>Evaluación de Necesidades</h3><div>
      <p><strong>Capacitación:</strong> ${Array.isArray(entrepreneur.necesidades_capacitacion) ? entrepreneur.necesidades_capacitacion.join(", ") : "N/A"}</p>
      <p><strong>Otras Necesidades:</strong> ${entrepreneur.otras_necesidades || "N/A"}</p>
      <p><strong>Observaciones:</strong> ${entrepreneur.observaciones || "N/A"}</p>
    </div></div>
    </body></html>`;

  // --- Render and Add Page 1 ---
  await addHeader(pdf);
  const canvas1 = await renderInIframe(page1Html, pdfWidth - margin * 2);
  const imgData1 = canvas1.toDataURL("image/png");
  const height1 = canvas1.height * ((pdfWidth - margin * 2) / canvas1.width);
  pdf.addImage(imgData1, "PNG", margin, 100, pdfWidth - margin * 2, height1);

  // --- Render and Add Page 2 ---
  pdf.addPage();
  await addHeader(pdf);
  const canvas2 = await renderInIframe(page2Html, pdfWidth - margin * 2);
  const imgData2 = canvas2.toDataURL("image/png");
  const height2 = canvas2.height * ((pdfWidth - margin * 2) / canvas2.width);
  pdf.addImage(imgData2, "PNG", margin, 100, pdfWidth - margin * 2, height2);

  addFooter(pdf);
  pdf.save(generateFileName(`Ficha_${entrepreneur.registrationNumber || 'emprendedor'}`, "pdf"));
};