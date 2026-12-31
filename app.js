/* ==========================================================================
   SOLFICAD — Interactividad Editorial
   ========================================================================== */

document.documentElement.classList.add("js-anim");

const WHATSAPP_NUMBER = "523326207908";
const CONTACT_EMAIL = "solficad@gmail.com";
const FIREBASE_VERSION = "11.6.1";
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDNWr2agnM34wW-6PXqvXM5xUURfytgY80",
  authDomain: "solficad-os.firebaseapp.com",
  projectId: "solficad-os",
  storageBucket: "solficad-os.firebasestorage.app",
  messagingSenderId: "795255332175",
  appId: "1:795255332175:web:520cd988124059ac02b93a"
};

let fsClientPromise = null;

function detectLeadOrigin() {
  try {
    const qs = new URLSearchParams(location.search);
    const raw = (qs.get("utm_source") || qs.get("src") || qs.get("ref") || "").trim().toLowerCase();
    if (raw === "instagram" || raw === "ig") return "Instagram";
    if (raw === "facebook" || raw === "fb") return "Facebook";
    if (raw === "google_maps" || raw === "maps" || raw === "gmb") return "Google Maps";
    if (raw === "whatsapp" || raw === "wa") return "WhatsApp";
  } catch {}
  return "Web";
}

async function getFirestoreIntake() {
  if (!fsClientPromise) {
    fsClientPromise = Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-firestore.js`)
    ]).then(([appMod, fsMod]) => {
      const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
      return { db: fsMod.getFirestore(app), fsMod };
    });
  }
  return fsClientPromise;
}

async function sendLeadToCRM(payload) {
  const { db, fsMod } = await getFirestoreIntake();
  await fsMod.addDoc(fsMod.collection(db, "incoming_leads"), {
    empresa: String(payload.empresa || "").slice(0, 140),
    contacto: String(payload.contacto || "").slice(0, 120),
    telefono: String(payload.telefono || "").slice(0, 40),
    regimen: String(payload.regimen || "").slice(0, 80),
    empleados: String(payload.empleados || "").slice(0, 60),
    origen: payload.origen,
    mensaje: String(payload.mensaje || "").slice(0, 800),
    processed: false,
    createdAt: fsMod.serverTimestamp()
  });
}

/* --------------------------------------------------------------------------
   1. Menú móvil
   -------------------------------------------------------------------------- */
const menuToggle = document.getElementById("menuToggle");
const mobileDrawer = document.getElementById("mobileDrawer");

if (menuToggle && mobileDrawer) {
  menuToggle.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "Cerrar" : "Menú";
  });

  mobileDrawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      mobileDrawer.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "Menú";
    });
  });
}

/* --------------------------------------------------------------------------
   2. Rotador cálido de nicho en el Hero
   -------------------------------------------------------------------------- */
const NICHES = [
  "tu PyME en Guadalajara",
  "tu comercializadora",
  "tu clínica o consultorio",
  "tu empresa de servicios",
  "tu taller o fábrica"
];
const rotatingNiche = document.getElementById("rotatingNiche");
if (rotatingNiche) {
  let idx = 0;
  setInterval(() => {
    rotatingNiche.style.opacity = "0";
    rotatingNiche.style.transform = "translateY(4px)";
    setTimeout(() => {
      idx = (idx + 1) % NICHES.length;
      rotatingNiche.textContent = NICHES[idx];
      rotatingNiche.style.opacity = "1";
      rotatingNiche.style.transform = "translateY(0)";
    }, 280);
  }, 3600);
}

/* --------------------------------------------------------------------------
   3. Índice de Pliegos — Acordeón editorial (#frentes)
   -------------------------------------------------------------------------- */
const pliegos = document.querySelectorAll(".pliego");
pliegos.forEach((pliego) => {
  const trigger = pliego.querySelector(".pliego-trigger");
  const sign = pliego.querySelector(".pliego-toggle-sign");
  trigger?.addEventListener("click", () => {
    const willOpen = !pliego.classList.contains("open");
    pliegos.forEach((other) => {
      other.classList.remove("open");
      other.querySelector(".pliego-trigger")?.setAttribute("aria-expanded", "false");
      const os = other.querySelector(".pliego-toggle-sign");
      if (os) os.textContent = "+";
    });
    if (willOpen) {
      pliego.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
      if (sign) sign.textContent = "−";
    }
  });
});

/* --------------------------------------------------------------------------
   4. Hoja Física de Pre-Cierre Contable (#entregable)
   -------------------------------------------------------------------------- */
const CASES = {
  resico: {
    name: "Consultorio / Servicios Independientes",
    regime: "RESICO · FOLIO EJ. 010",
    rows: [
      { label: "Ingresos facturados y conciliados (CFDI 4.0)", val: "$128,400.00" },
      { label: "Egresos y gastos deducibles del mes", val: "$49,200.00" },
      { label: "Nómina e impuestos locales (IMSS / ISN)", val: "No aplica" },
      { label: "Flujo operativo libre antes de impuestos", val: "$79,200.00", cls: "row-total" },
      { label: "Provisión SAT estimada (pre-cierre día 10)", val: "$2,568.00 ISR", cls: "row-provision" }
    ],
    docs: "Opinión 32-D positiva · Acuse declaración mensual · Carpeta CFDI emitidos y recibidos · Resumen bancario.",
    note: "Todo cuadró contra tus estados de cuenta sin diferencias en CFDI. Tienes siete días de margen para programar el pago sin tocar tu fondo de operación."
  },
  comercial: {
    name: "Comercializadora Tapatía (5 empleados)",
    regime: "PFAE / PM · FOLIO EJ. 024",
    rows: [
      { label: "Ingresos facturados y conciliados (CFDI 4.0)", val: "$482,500.00" },
      { label: "Egresos, compras y costos deducibles", val: "$256,300.00" },
      { label: "Nómina timbrada, IMSS, INFONAVIT e ISN", val: "$62,600.00" },
      { label: "Flujo operativo libre del mes", val: "$163,600.00", cls: "row-total" },
      { label: "Provisión SAT estimada (pre-cierre día 10)", val: "$34,120.00", cls: "row-provision" }
    ],
    docs: "Opinión 32-D positiva · Balanza CONTPAQi Multi RFC · SUA / IDSE e ISN Jalisco · Reporte de cobranza pendiente.",
    note: "Todo cuadrado con tus dos cuentas bancarias. Hay dos facturas de clientes por cobrar antes del día 20; conviene confirmarlas para cubrir el provisional sin usar caja chica."
  },
  moral: {
    name: "Servicios Industriales Zapopan, S.A. de C.V.",
    regime: "PERSONA MORAL · 18 EMPLEADOS · FOLIO EJ. 041",
    rows: [
      { label: "Ingresos facturados y conciliados (3 bancos)", val: "$1,340,000.00" },
      { label: "Costos directos y gastos de operación", val: "$732,400.00" },
      { label: "Nómina (18 emp.), IMSS, INFONAVIT e ISN", val: "$254,000.00" },
      { label: "Utilidad operativa estimada", val: "$353,600.00", cls: "row-total" },
      { label: "Provisión SAT estimada (ISR / IVA día 10)", val: "$118,450.00", cls: "row-provision" }
    ],
    docs: "Opinión 32-D positiva · Estados financieros mensuales · Balanza CONTPAQi · Cumplimiento REPSE · Control de costos y presupuesto.",
    note: "La nómina y el ISN Jalisco cerraron en tiempo y tu expediente REPSE sigue en regla. Recomendamos revisar juntos la partida de compras antes del cierre del próximo mes."
  }
};

const folderTabs = document.querySelectorAll(".folder-tab");
const sheetName = document.getElementById("sheetName");
const sheetRegime = document.getElementById("sheetRegime");
const sheetTable = document.getElementById("sheetTable");
const sheetDocs = document.getElementById("sheetDocs");
const sheetNote = document.getElementById("sheetNote");

function renderCase(key) {
  const c = CASES[key];
  if (!c || !sheetTable) return;

  if (sheetName) sheetName.textContent = c.name;
  if (sheetRegime) sheetRegime.textContent = c.regime;
  sheetTable.innerHTML = c.rows
    .map(
      (r) => `<tr class="${r.cls || ""}"><td>${r.label}</td><td>${r.val}</td></tr>`
    )
    .join("");
  if (sheetDocs) {
    sheetDocs.innerHTML = `<strong>Archivado en tu carpeta del mes:</strong> ${c.docs}`;
  }
  if (sheetNote) sheetNote.textContent = c.note;
}

folderTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    folderTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    renderCase(tab.dataset.case);
  });
});

renderCase("resico");

/* --------------------------------------------------------------------------
   5. Carta Conversacional Mad-Libs (#contacto) + Botones de #etapas
   -------------------------------------------------------------------------- */
const lName = document.getElementById("lName");
const lBiz = document.getElementById("lBiz");
const lZone = document.getElementById("lZone");
const lRegime = document.getElementById("lRegime");
const lEmployees = document.getElementById("lEmployees");
const lStage = document.getElementById("lStage");
const lPhone = document.getElementById("lPhone");
const letterForm = document.getElementById("letterForm");
const letterSubmitBtn = document.getElementById("letterSubmitBtn");
const letterStatus = document.getElementById("letterStatus");
const letterMailto = document.getElementById("letterMailto");
const selectedTopics = new Set();

document.querySelectorAll("#topicChips .topic-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const topic = chip.dataset.topic;
    if (selectedTopics.has(topic)) {
      selectedTopics.delete(topic);
      chip.classList.remove("active");
    } else {
      selectedTopics.add(topic);
      chip.classList.add("active");
    }
    updateMailtoLink();
  });
});

document.querySelectorAll(".pick-stage").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (lStage && btn.dataset.stage) lStage.value = btn.dataset.stage;
    if (lRegime && btn.dataset.regime) lRegime.value = btn.dataset.regime;
    if (lEmployees && btn.dataset.employees) lEmployees.value = btn.dataset.employees;
    updateMailtoLink();
    document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
  });
});

function buildLetterText() {
  const name = lName?.value.trim() || "[tu nombre]";
  const biz = lBiz?.value.trim() || "mi empresa";
  const zone = lZone?.value || "Guadalajara";
  const regime = lRegime?.value || "Persona Moral";
  const employees = lEmployees?.value || "1 a 5 empleados";
  const stage = lStage?.value || "Etapa 02 · PyME en Crecimiento";
  const phone = lPhone?.value.trim() || "";
  const topics = Array.from(selectedTopics);

  const lines = [
    `Hola Luis Manuel y Emmanuel:`,
    `Soy ${name}, al frente de ${biz} en ${zone}.`,
    `Hoy tributamos bajo ${regime}, contamos con ${employees} y buscamos apoyo con ${stage}.`
  ];
  if (phone) lines.push(`Mi WhatsApp de contacto: ${phone}.`);
  if (topics.length) {
    lines.push(`También me interesa revisar: ${topics.join(", ")}.`);
  }
  lines.push(`¿Cuándo podemos platicar?`);
  return lines.join("\n");
}

function updateMailtoLink() {
  if (!letterMailto) return;
  const biz = lBiz?.value.trim() || "SOLFICAD";
  const subject = encodeURIComponent(`Nota de presentación — ${biz}`);
  const body = encodeURIComponent(buildLetterText());
  letterMailto.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

[lName, lBiz, lZone, lRegime, lEmployees, lStage, lPhone].forEach((el) => {
  el?.addEventListener("input", updateMailtoLink);
  el?.addEventListener("change", updateMailtoLink);
});

letterForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const contacto = lName?.value.trim() || "";
  if (!contacto) {
    lName?.focus();
    return;
  }
  const empresa = lBiz?.value.trim() || `PyME · ${contacto}`;
  const telefono = lPhone?.value.trim() || "";
  const origen = detectLeadOrigin();
  const text = buildLetterText();
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  if (letterSubmitBtn) {
    letterSubmitBtn.disabled = true;
    letterSubmitBtn.textContent = "Enviando nota...";
  }
  if (letterStatus) {
    letterStatus.textContent = "Registrando tu nota para Luis Manuel y Emmanuel...";
    letterStatus.classList.remove("is-warn");
  }

  let savedToCrm = false;
  try {
    const savePromise = sendLeadToCRM({
      empresa,
      contacto,
      telefono,
      regimen: lRegime?.value || "",
      empleados: lEmployees?.value || "",
      origen,
      mensaje: text
    }).then(() => true);
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(false), 4500));
    savedToCrm = await Promise.race([savePromise, timeoutPromise]);
  } catch {
    savedToCrm = false;
  } finally {
    if (letterSubmitBtn) {
      letterSubmitBtn.disabled = false;
      letterSubmitBtn.textContent = "Enviar nota por WhatsApp · 33 2620 7908";
    }
  }

  if (letterStatus) {
    if (savedToCrm) {
      letterStatus.innerHTML = `✓ Nota registrada en SOLFICAD. Abriendo WhatsApp... <a href="${waUrl}" target="_blank" rel="noopener noreferrer">Abrir manualmente aquí</a>`;
    } else {
      letterStatus.classList.add("is-warn");
      letterStatus.innerHTML = `Abriendo WhatsApp directo... <a href="${waUrl}" target="_blank" rel="noopener noreferrer">Abrir WhatsApp aquí</a>`;
    }
  }

  window.open(waUrl, "_blank", "noopener,noreferrer");
});

updateMailtoLink();

/* --------------------------------------------------------------------------
   6. Navegación activa en Masthead
   -------------------------------------------------------------------------- */
const mastLinks = document.querySelectorAll(".mast-link");
const sections = Array.from(document.querySelectorAll("main section[id]"));

function highlightNav() {
  const probe = window.scrollY + Math.min(240, window.innerHeight * 0.28);
  let activeId = "";
  sections.forEach((s) => {
    if (probe >= s.offsetTop) activeId = s.id;
  });
  mastLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  });
}

window.addEventListener("scroll", highlightNav, { passive: true });
highlightNav();

/* --------------------------------------------------------------------------
   7. Modal Aviso de Privacidad
   -------------------------------------------------------------------------- */
const privacyModal = document.getElementById("privacyModal");
const openPrivacy = document.getElementById("openPrivacy");
const closePrivacy = document.getElementById("closePrivacy");

if (privacyModal && openPrivacy && closePrivacy) {
  openPrivacy.addEventListener("click", () => privacyModal.showModal());
  closePrivacy.addEventListener("click", () => privacyModal.close());
  privacyModal.addEventListener("click", (e) => {
    if (e.target === privacyModal) privacyModal.close();
  });
}

/* --------------------------------------------------------------------------
   8. Reveal seguro (jamás deja secciones en blanco)
   -------------------------------------------------------------------------- */
const revealEls = document.querySelectorAll(".reveal");

function forceVisibleInView() {
  const vh = window.innerHeight || document.documentElement.clientHeight;
  revealEls.forEach((el) => {
    if (el.getBoundingClientRect().top < vh + 140) {
      el.classList.add("visible");
    }
  });
}

if ("IntersectionObserver" in window) {
  const revObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px -20px 0px" }
  );
  revealEls.forEach((el) => revObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

window.addEventListener("scroll", forceVisibleInView, { passive: true });
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", () => {
    setTimeout(forceVisibleInView, 180);
    setTimeout(forceVisibleInView, 600);
  });
});
setTimeout(forceVisibleInView, 800);
forceVisibleInView();

/* --------------------------------------------------------------------------
   9. Ocultar botón flotante WhatsApp en #contacto y footer
   -------------------------------------------------------------------------- */
const waFloat = document.getElementById("waFloat");
const hideTargets = [
  document.getElementById("contacto"),
  document.querySelector(".footer-editorial")
].filter(Boolean);

if (waFloat && hideTargets.length && "IntersectionObserver" in window) {
  const visibleBottom = new Set();
  const waObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleBottom.add(entry.target);
        } else {
          visibleBottom.delete(entry.target);
        }
      });
      waFloat.classList.toggle("is-hidden", visibleBottom.size > 0);
    },
    { threshold: 0.02 }
  );
  hideTargets.forEach((el) => waObserver.observe(el));
}
