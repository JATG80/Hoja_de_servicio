
// Múltiples Refacciones
function agregarRefaccion() {
    const contenedor = document.getElementById('contenedorRefacciones');

    const nuevaFila = document.createElement('div');
    nuevaFila.classList.add('row', 'refaccion', 'mb-2');

    nuevaFila.innerHTML = `
        <div class="col-md-4">
            <input name="codigoref[]" class="form-control" placeholder="Código de Refacción">
        </div>

        <div class="col-md-4">
            <input name="descref[]" class="form-control" placeholder="Descripción de Refacción">
        </div>

        <div class="col-md-2 d-flex align-items-end">
            <button type="button" class="btn btn-danger" onclick="eliminarRefaccion(this)">-</button>
        </div>
    `;

    contenedor.appendChild(nuevaFila);
}

function eliminarRefaccion(boton) {
    boton.closest('.refaccion').remove();
}

// Inicialización y manejo de firmas
const pads = {};

function inicializarFirma(canvasId, labelId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext("2d");
    const label = document.getElementById(labelId);

    // Ajuste de tamaño al cargar (width/height del canvas físico)
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let dibujando = false;

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        let x, y;
        if (e.touches) {
            x = e.touches[0].clientX - rect.left;
            y = e.touches[0].clientY - rect.top;
        } else {
            x = e.offsetX;
            y = e.offsetY;
        }
        return { x, y };
    }

    function startDraw(e) {
        dibujando = true;
        label.style.display = "none";
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        e.preventDefault();
    }

    function draw(e) {
        if (!dibujando) return;
        const pos = getPos(e);
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#000";
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        e.preventDefault();
    }

    function endDraw() {
        dibujando = false;
        ctx.beginPath();
    }

    // Eventos mouse
    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseup", endDraw);
    canvas.addEventListener("mouseout", endDraw);

    // Eventos touch
    canvas.addEventListener("touchstart", startDraw);
    canvas.addEventListener("touchmove", draw);
    canvas.addEventListener("touchend", endDraw);
    canvas.addEventListener("touchcancel", endDraw);

    pads[canvasId] = { ctx, canvas, label };
}

function limpiarFirma(canvasId, labelId) {
    const pad = pads[canvasId];
    if (!pad) return;
    pad.ctx.clearRect(0, 0, pad.canvas.width, pad.canvas.height);
    pad.label.style.display = "block";
}

// Inicializar firmas al cargar la página
window.onload = () => {
    inicializarFirma("firma-tecnico", "label-firma-tecnico");
    inicializarFirma("firma-sala", "label-firma-sala");
};

// Imagen BASE64 desde URL
async function cargarImagenBase64(url) {
    const res = await fetch(url);
    const blob = await res.blob();
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
    });
}

// Abreviaturas para regiones
const abreviaturasRegion = {
    "Tijuana": "TIJ",
    "Centro": "CEN",
    "Monterrey": "MTY",
    "Pacifico": "PAC",
    "Guadalajara": "GDL",
    "Peninsula": "PEN",
    "CDMX1": "DF1",
    "CDMX2": "DF2",
    "Puebla/Veracruz": "P-V"
};

// Función para generar nombre de archivo (folio)
function generarNombreArchivo() {
    const region = document.getElementById("region").value || "XXX";
    const abreviatura = abreviaturasRegion[region] || "XXX";

    const ahora = new Date();

    const yyyy = ahora.getFullYear();
    const mm = String(ahora.getMonth() + 1).padStart(2, "0");
    const dd = String(ahora.getDate()).padStart(2, "0");
    const hh = String(ahora.getHours()).padStart(2, "0");
    const min = String(ahora.getMinutes()).padStart(2, "0");
    const ss = String(ahora.getSeconds()).padStart(2, "0");

    return `${abreviatura}_${yyyy}${mm}${dd}${hh}${min}${ss}`;
}

function generarNombreArchivoSimple() {
    const region = document.getElementById("region").value || "XXX";
    const sisco = document.getElementById("sisco").value || "SIN-FOLIO";

    const abreviatura = abreviaturasRegion[region] || "XXX";

    return `${abreviatura}_${sisco}`;
}

// Construir el contenido HTML para el reporte PDF/JPG
function construirReporte(logoBase64) {
    const folio = generarNombreArchivo();

    const nombre = document.getElementById("nombre").value || "";
    const sala = document.getElementById("sala").value || "";
    const operadora = document.getElementById("operadora").value || "";
    const region = document.getElementById("region").value || "";
    const sisco = document.getElementById("sisco").value || "";
    const fcliente = document.getElementById("fcliente").value || "";
    const licencia = document.getElementById("licencia").value || "";
    const tmaquina = document.getElementById("tmaquina").value || "";
    const fecha = document.getElementById("fecha").value || "";
    const llegada = document.getElementById("llegada").value || "";
    const salida = document.getElementById("salida").value || "";

    const origenSelect = document.querySelector('[data-id="origen"]');
    const origen = origenSelect ? origenSelect.value : "";

    const diagnostico = document.getElementById("diagnostico").value || "";
    const actividades = document.getElementById("actividades").value || "";
    const observaciones = document.getElementById("observaciones").value || "";

    const contadoresSelect = document.querySelector('[data-id="contadores"]');
    const contadores = contadoresSelect ? contadoresSelect.value : "";

    const operativaSelect = document.querySelector('[data-id="operativa"]');
    const operativa = operativaSelect ? operativaSelect.value : "";

    // Refacciones
    const codigoref = Array.from(document.getElementsByName("codigoref[]")).map(i => i.value);
    const descref = Array.from(document.getElementsByName("descref[]")).map(i => i.value);

    // Firmas a base64 (imagen)
    const firmaTecnicoCanvas = document.getElementById("firma-tecnico");
    const firmaSalaCanvas = document.getElementById("firma-sala");
    const firmaTecnicoImg = firmaTecnicoCanvas.toDataURL("image/png");
    const firmaSalaImg = firmaSalaCanvas.toDataURL("image/png");

    const nombreSala = document.getElementById("rsala").value || "";
    const puestoSala = document.getElementById("psala").value || "";

    // Construcción HTML del reporte
    let html = `
    <div style="
    font-family: Arial, sans-serif;
    font-size: 10px;
    color: black;
    width: 550px;
    padding: 10px;
    background: white;
">
        <div style="font-weight:bold; text-align:center; font-size: 14px;">HOJA DE SERVICIO</div>

        <div style="display:flex; justify-content:space-between; ">
            <div style="font-weight:bold; font-size: 12px;"><img src="${logoBase64}" style="height:50px;"></div>
            <div style="color: red; font-weight: bold; font-size: 12px;">FOLIO: ${folio}</div>
        </div>


        <div style="display:flex; gap: 10px; margin-bottom: 6px;">
            <div style="flex: 1;"><b>TÉCNICO:</b> ${nombre}</div>
            <div style="flex: 1;"><b>REGIÓN:</b> ${region}</div>
            <div style="flex: 1;"><b>LICENCIA:</b> ${licencia}</div>
            <div style="flex: 1;"><b>FECHA:</b> ${fecha}</div>
        </div>

        <div style="display:flex; gap: 10px; margin-bottom: 6px;">
            <div style="flex: 1;"><b>SALA:</b> ${sala}</div>
            <div style="flex: 1;"><b>FOLIO SISCO:</b> ${sisco}</div>
            <div style="flex: 1;"><b>TIPO DE MÁQUINA:</b> ${tmaquina}</div>
            <div style="flex: 1;"><b>HORA DE LLEGADA:</b> ${llegada}</div>
        </div>

        <div style="display:flex; gap: 10px; margin-bottom: 6px;">
            <div style="flex: 1;"><b>OPERADORA DE CASINO:</b> ${operadora}</div>
            <div style="flex: 1;"><b>FOLIO CLIENTE:</b> ${fcliente}</div>
            <div style="flex: 1;"></div>
            <div style="flex: 1;"><b>HORA DE SALIDA:</b> ${salida}</div>
        </div>

        <div style="margin-top: 10px; margin-bottom: 6px;"><b>ORIGEN DEL SERVICIO:</b> ${origen}</div>

        <div style="margin-top: 10px; margin-bottom: 6px;">
            <b>DIAGNÓSTICO:</b><br>
            <div style="width:100%; border: 1px solid #ccc; padding: 5px; font-size: 12px;">${diagnostico.replace(/\n/g, "<br>")}</div>
        </div>

        <div style="display:flex; gap: 10px; margin-bottom: 6px;">
            <div style="flex: 3;">
                <b>CÓDIGO DE REFACCIÓN</b><br>
                ${codigoref.length ? codigoref.map(c => c || '-').join("<br>") : '-'}
            </div>
            <div style="flex: 3;">
                <b>DESCRIPCIÓN DE REFACCIÓN</b><br>
                ${descref.length ? descref.map(d => d || '-').join("<br>") : '-'}
            </div>
        </div>

        <div style="margin-top: 10px; margin-bottom: 6px;">
            <b>ACTIVIDADES REALIZADAS:</b><br>
            <div style="width:100%; border: 1px solid #ccc; padding: 5px; font-size: 12px;">${actividades.replace(/\n/g, "<br>")}</div>
        </div>

        <div style="display:flex; gap: 20px; margin-bottom: 6px;">
            <div><b>BORRADO DE CONTADORES:</b> ${contadores || '-'}</div>
            <div><b>MÁQUINA OPERATIVA:</b> ${operativa || '-'}</div>
        </div>

        <div style="margin-top: 10px; margin-bottom: 6px;">
            <b>OBSERVACIONES DE SALA:</b><br>
            <div style="width:100%;  border: 1px solid #ccc; padding: 5px; font-size: 12px;">${observaciones.replace(/\n/g, "<br>")}</div>
        </div>

        <div style="display:flex; justify-content: space-between;">
            <div style="text-align:center; width: 40%;">
                <div><b>TÉCNICO</b></div>
                <div style="border:1px solid #999; width: 200px; height: 80px; margin: 8px auto;">
                    <img src="${firmaTecnicoImg}" alt="Firma Técnico" style="width: 100%; height: 100%; object-fit: contain;">
                </div>
                <div>${nombre}</div>
            </div>

            <div style="text-align:center; width: 40%;">
                <div><b>Vo.Bo. RESPONSABLE DE SALA</b></div>
                <div style="border:1px solid #999; width: 200px; height: 80px; margin: 8px auto;">
                    <img src="${firmaSalaImg}" alt="Firma Responsable de Sala" style="width: 100%; height: 100%; object-fit: contain;">
                </div>
                <div>${nombreSala} - ${puestoSala}</div>
            </div>
        </div>
    </div>
    `;

    return html;
}

function formularioValido() {

    let valido = validarCamposVisual();

    if (!valido) {
        mostrarAlerta("Por favor completa todos los campos");
        return false;
    }

    // Validar firmas
    if (firmaVacia("firma-tecnico")) {
        mostrarAlerta("Falta la firma del técnico");
        return false;
    }

    if (firmaVacia("firma-sala")) {
        mostrarAlerta("Falta la firma del responsable de sala");
        return false;
    }

    return true;
}

function mostrarAlerta(mensaje, tipo = "danger") {
    const alerta = document.getElementById("alerta");
    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;
    alerta.classList.remove("d-none");

    // Ocultar después de 4 segundos
    setTimeout(() => {
        alerta.classList.add("d-none");
    }, 4000);
}

function validarCamposVisual() {
    let valido = true;
    let primerError = null;

    const campos = document.querySelectorAll("input, textarea, select");

    campos.forEach(campo => {
        campo.classList.remove("campo-error");

        // SOLO validar si tiene required
        if (campo.hasAttribute("required")) {
            if (!campo.value || campo.value.trim() === "") {
                campo.classList.add("campo-error");

                if (!primerError) {
                    primerError = campo;
                }

                valido = false;
            }
        }
    });

    // SCROLL AL PRIMER ERROR
    if (primerError) {
        primerError.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        primerError.focus();
    }

    return valido;
}

document.querySelectorAll("input, textarea, select").forEach(campo => {
    campo.addEventListener("input", () => {
        if (campo.value) {
            campo.classList.remove("campo-error");
        }
    });
});

function firmaVacia(canvasId) {
    const canvas = document.getElementById(canvasId);
    const blank = document.createElement("canvas");

    blank.width = canvas.width;
    blank.height = canvas.height;

    return canvas.toDataURL() === blank.toDataURL();
}

// Evento para generar PDF
document.getElementById("btn-pdf").addEventListener("click", async () => {

    if (!formularioValido()) return;
    // Construir el reporte y asignar al contenedor
     const logoBase64 = await cargarImagenBase64("odn.png");
    const reporteHTML = construirReporte(logoBase64);
    const contenedor = document.getElementById("reporte-checklist");
    contenedor.innerHTML = reporteHTML;

    // Esperar renderizado
    await new Promise(resolve => setTimeout(resolve, 150));

    const nombreArchivo = generarNombreArchivoSimple();

    const doc = new jspdf.jsPDF("p", "pt", "a4");

    await html2canvas(contenedor, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const imgProps = doc.getImageProperties(imgData);
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        doc.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    });

    doc.save(`${nombreArchivo}.pdf`);
});

// Evento para generar JPG
document.getElementById("btn-jpg").addEventListener("click", async () => {

    if (!formularioValido()) return;
    // Construir el reporte y asignar al contenedor
     const logoBase64 = await cargarImagenBase64("odn.png");
    const reporteHTML = construirReporte(logoBase64);
    const contenedor = document.getElementById("reporte-checklist");
    contenedor.innerHTML = reporteHTML;

    // Esperar renderizado
    await new Promise(resolve => setTimeout(resolve, 150));

    const nombreArchivo = generarNombreArchivoSimple();

    await html2canvas(contenedor, { scale: 2 }).then(canvas => {
        const link = document.createElement("a");
        link.download = `${nombreArchivo}.jpg`;
        link.href = canvas.toDataURL("image/jpeg", 1.0);
        link.click();
    });
});

// Botón TXT
document.getElementById("btn-txt").addEventListener("click", () => {

    if (!formularioValido()) return;

    const licencia = document.getElementById("licencia").value || "";
    const sisco = document.getElementById("sisco").value || "";
    const sala = document.getElementById("sala").value || "";
    const diagnostico = document.getElementById("diagnostico").value || "";
    const actividades = document.getElementById("actividades").value || "";
    const observaciones = document.getElementById("observaciones").value || "";
    const responsable = document.getElementById("rsala").value || "";
    const puesto = document.getElementById("psala").value || "";
    const operativaSelect = document.querySelector('[data-id="operativa"]');
    const operativa = operativaSelect ? operativaSelect.value : "";
    
    const codigoref = Array.from(document.getElementsByName("codigoref[]")).map(i => i.value || "-");
    const descref = Array.from(document.getElementsByName("descref[]")).map(i => i.value || "-");

    const listaRefacciones = codigoref.map((codigo, index) => {
        return `${codigo} - ${descref[index] || "-"}`;
    }).join("\n");
    
    const contenido = `
LICENCIA: ${licencia}
FOLIO SISCO: ${sisco}
SALA: ${sala}

DIAGNOSTICO:
${diagnostico}

ACTIVIDADES REALIZADAS:
${actividades}

OBSERVACIONES DE SALA:
${observaciones}

CODIGO Y DESCRIPCION DE REFACCION:
${listaRefacciones}

MAQUINA OPERATIVA:
${operativa}

RESPONSABLE DE SALA:
${responsable} - ${puesto}
`;
    
    const nombreArchivo =
        generarNombreArchivoSimple() + ".txt";

    const blob = new Blob(
        [contenido],
        { type: "text/plain;charset=utf-8;" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = nombreArchivo;

    link.click();

});

// ==========================================
// ABRIR CORREO
// ==========================================

document.getElementById("btn-correo").addEventListener("click", () => {

    const sisco = document.getElementById("sisco").value || "SIN-FOLIO";

    const sala = document.getElementById("sala").value || "SIN-SALA";

    const region = document.getElementById("region").value || "SIN-REGION";

    // ASUNTO
    const asunto = `HS - ${sisco} // ${sala} // ${region}`;

    // CUERPO OPCIONAL
    const cuerpo = `
Buen día,

Adjunto hoja de servicio.

Folio SISCO: ${sisco}
Sala: ${sala}
Región: ${region}
`;

    // DESTINATARIO OPCIONAL
    const destinatario = "";

    // ABRIR CLIENTE DE CORREO
    window.location.href =
        `mailto:${destinatario}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

});