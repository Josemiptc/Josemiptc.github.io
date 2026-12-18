document.addEventListener("DOMContentLoaded", () => {
  iniciarEfectoZelda();
  iniciarMaquinaEscribir();
  cargarRepositoriosGitHub();
  configurarSelectorTema();
  animarBarrasAlHacerScroll();
});

/* =========================================
   1. ANIMACIÓN RUPIAS DE ZELDA (LETRAS + RUPIAS)
   ========================================= */
function iniciarEfectoZelda() {
  const nombreEl = document.getElementById("zelda-name");
  const userEl = document.getElementById("zelda-user");
  let indiceGlobal = 0;

  function dividirEnLetras(elemento) {
    if (!elemento) return;
    const texto = elemento.textContent;
    elemento.innerHTML = "";

    for (const letra of texto) {
      if (letra === " ") {
        elemento.appendChild(document.createTextNode(" "));
      } else {
        const span = document.createElement("span");
        span.className = "zelda-char";
        span.style.setProperty("--i", indiceGlobal);
        span.textContent = letra;
        elemento.appendChild(span);
        indiceGlobal++;
      }
    }
  }

  dividirEnLetras(nombreEl);
  dividirEnLetras(userEl);
}

/* =========================================
   2. EFECTO MÁQUINA DE ESCRIBIR
   ========================================= */
function iniciarMaquinaEscribir() {
  const phrases = [
    "💻 Estudiante de 1º de Desarrollo de Aplicaciones Web (DAW)",
    "🎧 DJ Profesional y Productor Musical",
    "⚡ Desarrollador en Java, Python, HTML5, PHP y SQL",
    "🎮 Apasionado por la tecnología, la música y los videojuegos"
  ];

  let phraseIndex = 0;
  let letterIndex = 0;
  let isDeleting = false;
  const typedElement = document.getElementById("typed-text");

  if (!typedElement) return;

  function typeEffect() {
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      typedElement.textContent = currentPhrase.substring(0, letterIndex - 1);
      letterIndex--;
    } else {
      typedElement.textContent = currentPhrase.substring(0, letterIndex + 1);
      letterIndex++;
    }

    let speed = isDeleting ? 40 : 75;

    if (!isDeleting && letterIndex === currentPhrase.length) {
      speed = 1800;
      isDeleting = true;
    } else if (isDeleting && letterIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      speed = 400;
    }

    setTimeout(typeEffect, speed);
  }

  typeEffect();
}

/* =========================================
   3. CARGA AUTOMÁTICA DE REPOSITORIOS (API GITHUB)
   ========================================= */
let todosLosRepos = [];

async function cargarRepositoriosGitHub() {
  const usuario = "Josemiptc";
  const contenedor = document.getElementById("repos-container");
  const filtrosContenedor = document.getElementById("filtros-container");

  if (!contenedor) return;

  try {
    const respuesta = await fetch(`https://api.github.com/users/${usuario}/repos?sort=updated&per_page=12`);
    if (!respuesta.ok) throw new Error("No se pudieron cargar los repositorios");

    const datos = await respuesta.json();

    todosLosRepos = datos.filter(
      (repo) => repo.name.toLowerCase() !== "josemiptc" && repo.name.toLowerCase() !== "josemiptc.github.io"
    );

    generarBotonesFiltro(todosLosRepos, filtrosContenedor);
    pintarRepositorios(todosLosRepos, contenedor);
  } catch (error) {
    contenedor.innerHTML = `
      <div class="card">
        <p>⚠️ No se pudieron cargar los proyectos en este momento. Puedes verlos directamente en mi <a href="https://github.com/Josemiptc" target="_blank" class="project-link">perfil de GitHub →</a></p>
      </div>
    `;
  }
}

function generarBotonesFiltro(repos, contenedorFiltros) {
  if (!contenedorFiltros) return;

  const lenguajes = ["Todos", ...new Set(repos.map((r) => r.language).filter(Boolean))];

  contenedorFiltros.innerHTML = lenguajes
    .map(
      (lang, index) => `
      <button class="filter-btn ${index === 0 ? "active" : ""}" data-lang="${lang}">
        ${lang === "Todos" ? "✨ Todos" : `🔹 ${lang}`}
      </button>
    `
    )
    .join("");

  contenedorFiltros.querySelectorAll(".filter-btn").forEach((boton) => {
    boton.addEventListener("click", () => {
      contenedorFiltros.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      boton.classList.add("active");

      const langSeleccionado = boton.getAttribute("data-lang");
      const reposFiltrados =
        langSeleccionado === "Todos"
          ? todosLosRepos
          : todosLosRepos.filter((r) => r.language === langSeleccionado);

      pintarRepositorios(reposFiltrados, document.getElementById("repos-container"));
    });
  });
}

function pintarRepositorios(listaRepos, contenedor) {
  if (listaRepos.length === 0) {
    contenedor.innerHTML = `<div class="card"><p>📂 No hay repositorios públicos en esta categoría todavía.</p></div>`;
    return;
  }

  contenedor.innerHTML = listaRepos
    .map((repo) => {
      const lenguaje = repo.language || "Código";
      const descripcion = repo.description || "Proyecto de desarrollo y prácticas de programación en GitHub.";
      const fecha = new Date(repo.updated_at).toLocaleDateString("es-ES", {
        year: "numeric",
        month: "short"
      });

      return `
        <div class="card project-card fade-in-card">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.2rem;">
              <span class="tag">⚡ ${lenguaje}</span>
              <span style="font-size:0.85rem; color:var(--text-muted);">📅 ${fecha}</span>
            </div>
            <h3>📁 ${repo.name}</h3>
            <p>${descripcion}</p>
          </div>
          <a href="${repo.html_url}" target="_blank" class="project-link">🔗 Ver código en GitHub →</a>
        </div>
      `;
    })
    .join("");
}

/* =========================================
   4. CAMBIADOR DE AMBIENTE (ZELDA / MODO DJ)
   ========================================= */
function configurarSelectorTema() {
  const btnTema = document.getElementById("theme-toggle");
  if (!btnTema) return;

  btnTema.addEventListener("click", () => {
    document.body.classList.toggle("dj-mode");
    const esModoDJ = document.body.classList.contains("dj-mode");
    btnTema.textContent = esModoDJ ? "▲ Modo Hyrule" : "🎧 Modo Cabina DJ";
  });
}

/* =========================================
   5. ANIMAR BARRAS AL HACER SCROLL
   ========================================= */
function animarBarrasAlHacerScroll() {
  const seccionTech = document.getElementById("tecnologias");
  const barras = document.querySelectorAll(".bar-fill");

  if (!seccionTech || barras.length === 0) return;

  barras.forEach((b) => (b.style.animationPlayState = "paused"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          barras.forEach((b) => (b.style.animationPlayState = "running"));
          observer.unobserve(seccionTech);
        }
      });
    },
    { threshold: 0.3 }
  );

  observer.observe(seccionTech);
}
