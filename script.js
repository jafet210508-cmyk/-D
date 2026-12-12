/* ==========================================================
    IMÁGENES (hasta 6, en bucle)
    ----------------------------------------------------------
    Forma fácil: guarda tus fotos en la carpeta "img" con los
    nombres 1, 2, 3, 4, 5 y 6 (jpg, jpeg, png o webp).
    Ejemplo: img/1.jpg, img/2.png ... Puedes poner menos de 6.

    Forma manual (opcional): escribe tus rutas aquí, máximo 6:
    const IMAGENES_PROPIAS = ["img/foto-a.jpg", "img/foto-b.png"];
   ========================================================== */
const IMAGENES_PROPIAS = [];
const MAX_IMAGENES = 6;
const EXTENSIONES = ["jpg", "jpeg", "png", "webp"];

/* =====================================================================
    TEXTOS (puedes editarlos a tu gusto)
   ===================================================================== */
const PREGUNTA_INICIAL = "¿Quieres quedarte conmigo, amor?";

const FRASES_SECUENCIA = [
    "Segura, puelca? Mira que el botón de sí ya está creciendo...",
    "Última oportunidad... ¿en serio le vas a dar al no?",
    "Ese era de prueba nomás, puelca. Inténtalo otra vez.",
    "Estás segura? Si los dos nos queremos mucho.",
];

const FRASES_BUCLE = [
    "Ay, puelca... dale al sí ya, no me hagas sufrir.",
    "El no ya casi ni se ve y el sí ya es gigante, amor.",
    "No crees que ya es momento de poner si?",
];

/* ==========================================================
    ELEMENTOS Y ESTADO
   ========================================================== */
const $ = (id) => document.getElementById(id);
const portada = $("portada"), sobre = $("sobre"), carta = $("carta");
const imagen = $("imagen"), pregunta = $("pregunta");
const juego = $("juego"), final = $("final");
const acciones = $("acciones"), btnSi = $("si"), btnNo = $("no");

let intentos = 0;
let imagenes = [];          // rutas que sí existen
let imagenActual = -1;

/* ---------- Carga de imágenes (solo se usan las que existen) ---------- */
function probar(src) {
    return new Promise((ok) => {
    const img = new Image();
    img.onload = () => ok(src);
    img.onerror = () => ok(null);
    img.src = src;
    });
}

async function cargarImagenes() {
    if (IMAGENES_PROPIAS.length) {
    const r = await Promise.all(IMAGENES_PROPIAS.slice(0, MAX_IMAGENES).map(probar));
    imagenes = r.filter(Boolean);
    return;
    }
    for (let n = 1; n <= MAX_IMAGENES; n++) {
    const r = await Promise.all(EXTENSIONES.map((e) => probar(`img/${n}.${e}`)));
    const hallada = r.find(Boolean);
    if (hallada) imagenes.push(hallada);
    }
}
const cargando = cargarImagenes();

/* Muestra la imagen número "n" (en bucle). Si no hay imágenes, un corazón suave */
function mostrarImagen(n) {
    if (!imagenes.length) {
    if (imagenActual === -2) return;
    imagenActual = -2;
    imagen.innerHTML = `<svg viewBox="-30 -22 60 50" role="img" aria-label="Corazón">
        <path d="M0 -3 C-8 -12 -20 0 0 14 C20 0 8 -12 0 -3Z" transform="scale(1.9) translate(0 2)" fill="#fb7185" opacity=".85"/></svg>`;
    return;
    }
    const i = n % imagenes.length;
    if (i === imagenActual && imagen.firstChild) return;
    imagenActual = i;
    imagen.innerHTML = `<img src="${imagenes[i]}" alt="">`;
}

/* ---------- Frases ---------- */
function fraseDe(n) {
    if (n === 0) return PREGUNTA_INICIAL;
    if (n <= FRASES_SECUENCIA.length) return FRASES_SECUENCIA[n - 1];
    return FRASES_BUCLE[(n - FRASES_SECUENCIA.length - 1) % FRASES_BUCLE.length];
}

/* ==========================================================
    ABRIR LA CARTA
   ========================================================== */
sobre.addEventListener("click", () => {
    if (sobre.classList.contains("abierto")) return;
    sobre.classList.add("abierto");
    document.querySelector(".toca").style.visibility = "hidden";
    setTimeout(() => portada.classList.add("sale"), 1300);
    setTimeout(async () => {
    await cargando;
    portada.hidden = true;
    carta.hidden = false;
    iniciar();
    }, 2000);
});

/* ==========================================================
    JUEGO: Sí a la izquierda, No a la derecha
   ========================================================== */
const FILA_Y = 0.42; // altura de los botones dentro de la zona (42%)

function colocarSi(escala) {
  // Mantiene el Sí dentro de la zona aunque crezca
    const zw = acciones.clientWidth;
  const sw = btnSi.offsetWidth * escala;
  const x = Math.min(Math.max(zw * 0.27, sw / 2 + 6), zw - sw / 2 - 6);
    btnSi.style.left = x + "px";
  btnSi.style.top = FILA_Y * 100 + "%";
}

function iniciar() {
    intentos = 0;
    final.hidden = true;
    juego.hidden = false;
    pregunta.textContent = fraseDe(0);
    imagenActual = -1;
    mostrarImagen(0);
    btnSi.style.setProperty("--s", 1);
    btnNo.style.setProperty("--s", 1);
    colocarSi(1);
  btnNo.style.left = acciones.clientWidth * 0.73 + "px";
  btnNo.style.top = FILA_Y * 100 + "%";
}

/* Mueve el "No" a un lugar aleatorio de la zona, sin tapar el "Sí".
   Se calcula con el tamaño FINAL del Sí (aunque aún esté creciendo). */
function moverNo() {
    const zw = acciones.clientWidth, zh = acciones.clientHeight;
    const sS = parseFloat(btnSi.style.getPropertyValue("--s"));
    const sN = parseFloat(btnNo.style.getPropertyValue("--s"));
  const sw = btnSi.offsetWidth * sS, sh = btnSi.offsetHeight * sS;
  const w = btnNo.offsetWidth * sN, h = btnNo.offsetHeight * sN;
  const siX = parseFloat(btnSi.style.left) - sw / 2, siY = zh * FILA_Y - sh / 2;
    const margen = 8;

    for (let i = 0; i < 60; i++) {
    const cx = margen + w / 2 + Math.random() * (zw - w - margen * 2);
    const cy = margen + h / 2 + Math.random() * (zh - h - margen * 2);
    const x0 = cx - w / 2, y0 = cy - h / 2;
    const choca = x0 < siX + sw + 6 && x0 + w > siX - 6 && y0 < siY + sh + 6 && y0 + h > siY - 6;
    if (!choca) {
        btnNo.style.left = cx + "px";
        btnNo.style.top = cy + "px";
        return;
    }
    }
  // Si no hay espacio, se va a la esquina derecha
    btnNo.style.left = zw - w / 2 - margen + "px";
    btnNo.style.top = zh - h / 2 - margen + "px";
}

btnNo.addEventListener("click", () => {
    intentos++;

  // El Sí crece más rápido (+0.45 por clic), sin pasarse de la zona
    const maxAncho = (acciones.clientWidth - 16) / btnSi.offsetWidth;
    const maxAlto = (acciones.clientHeight - 16) / btnSi.offsetHeight;
  const escalaSi = Math.min(3.2, maxAncho, maxAlto, 1 + intentos * 0.45);
    btnSi.style.setProperty("--s", escalaSi.toFixed(2));
    colocarSi(escalaSi);

  // El No se encoge hasta un mínimo legible
  btnNo.style.setProperty("--s", Math.max(0.6, 1 - intentos * 0.1).toFixed(2));

    pregunta.textContent = fraseDe(intentos);
  mostrarImagen(intentos);   // pasa a la siguiente imagen y vuelve al inicio (bucle)

    carta.classList.remove("sacude");
    void carta.offsetWidth;
    carta.classList.add("sacude");

    moverNo();
});

btnSi.addEventListener("click", () => {
    juego.hidden = true;
    final.hidden = false;
    lluviaDeCorazones();
});

$("reiniciar").addEventListener("click", iniciar);

/* ==========================================================
    CELEBRACIÓN
   ========================================================== */
function lluviaDeCorazones() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 18; i++) {
    const c = document.createElement("span");
    c.className = "corazon";
    c.textContent = "♥";
    c.style.left = Math.random() * 100 + "vw";
    c.style.fontSize = 16 + Math.random() * 22 + "px";
    c.style.animationDuration = 3 + Math.random() * 3 + "s";
    c.style.animationDelay = Math.random() * 1.2 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 7000);
    }
}