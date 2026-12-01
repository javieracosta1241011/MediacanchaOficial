// =====================================================
// CONVERSOR DE MONEDA - Mediacancha Beer Bar
// Consume la API pública de ExchangeRate-API para
// mostrar los precios del menú en dólares (USD).
// Documentación: https://www.exchangerate-api.com/docs/free
// =====================================================

// Endpoint de la API: tasas de cambio con base en lempiras (HNL)
const URL_API = "https://open.er-api.com/v6/latest/HNL";

// Elementos de la página
const botonMoneda = document.getElementById("btn-moneda");
const textoTasa = document.getElementById("tasa");
const precios = document.querySelectorAll(".precio");

let tasaUSD = null;     // Cuántos dólares vale 1 lempira (se pide a la API una sola vez)
let enDolares = false;  // Moneda que se está mostrando

// Guardar el precio original en lempiras de cada producto
precios.forEach(function (precio) {
    precio.dataset.original = precio.textContent.trim();
    precio.dataset.lempiras = precio.textContent.replace("L.", "").replace(/,/g, "").trim();
});

// Pide la tasa del día a la API y devuelve cuántos dólares vale 1 lempira
async function obtenerTasa() {
    const respuesta = await fetch(URL_API);

    if (!respuesta.ok) {
        throw new Error("La API respondió con el código " + respuesta.status);
    }

    const datos = await respuesta.json();

    if (datos.result !== "success" || !datos.rates.USD) {
        throw new Error("La API no devolvió la tasa de cambio");
    }

    return datos.rates.USD;
}

// Muestra los precios en dólares
function mostrarDolares() {
    precios.forEach(function (precio) {
        const dolares = Number(precio.dataset.lempiras) * tasaUSD;
        precio.textContent = "US$ " + dolares.toFixed(2);
    });

    botonMoneda.textContent = "VER PRECIOS EN LEMPIRAS";
    enDolares = true;
}

// Regresa los precios a lempiras
function mostrarLempiras() {
    precios.forEach(function (precio) {
        precio.textContent = precio.dataset.original;
    });

    botonMoneda.textContent = "VER PRECIOS EN DÓLARES";
    enDolares = false;
}

// Cada clic alterna entre lempiras y dólares
botonMoneda.addEventListener("click", async function () {
    if (enDolares) {
        mostrarLempiras();
        return;
    }

    // La tasa se pide solo la primera vez; después se reutiliza
    if (tasaUSD === null) {
        botonMoneda.disabled = true;
        botonMoneda.textContent = "CARGANDO TASA...";

        try {
            tasaUSD = await obtenerTasa();
            // \u00a0 es un espacio que no se corta: así "(1 US$ ≈ L. 26.88)" no se parte en dos líneas
            textoTasa.textContent = "Precios aproximados en dólares (1\u00a0US$\u00a0≈\u00a0L.\u00a0" + (1 / tasaUSD).toFixed(2) + ")";
        } catch (error) {
            console.error(error);
            textoTasa.textContent = "No se pudo obtener la tasa de cambio. Revisa tu conexión a internet.";
            botonMoneda.textContent = "VER PRECIOS EN DÓLARES";
            return;
        } finally {
            botonMoneda.disabled = false;
        }
    }

    mostrarDolares();
});
