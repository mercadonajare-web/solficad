/* ==========================================================================
   SOLFICAD — Interactividad Editorial
   ========================================================================== */

document.documentElement.classList.add("js-anim");

const WHATSAPP_NUMBER = "523326207908";
const CONTACT_EMAIL = "solficad@gmail.com";
const SUBMIT_COOLDOWN_MS = 45000;
let lastLetterSubmitAt = 0;
let lastDiagSubmitAt = 0;

function safeHref(raw, fallback = "#") {
  try {
    const u = new URL(String(raw || ""), location.href);
    if (u.protocol === "https:") return u.href;
    if (u.protocol === "http:" && ["127.0.0.1", "localhost"].includes(u.hostname)) return u.href;
  } catch {}
  return fallback;
}
const escHref = (s) => String(safeHref(s)).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const FIREBASE_VERSION = "11.6.1";
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDNWr2agnM34wW-6PXqvXM5xUURfytgY80",
  authDomain: "solficad-os.firebaseapp.com",
  projectId: "solficad-os",
  storageBucket: "solficad-os.firebasestorage.app",
  messagingSenderId: "795255332175",
  appId: "1:795255332175:web:520cd988124059ac02b93a"
};
const APP_CHECK_SITE_KEY = "6LdwuVYuAAAAAKJxx4IWJuoQ4oF3lITK-5xm3SCD";

let fsClientPromise = null;
let appCheckReady = false;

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
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-firestore.js`),
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app-check.js`).catch(() => null)
    ]).then(([appMod, fsMod, appCheckMod]) => {
      const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
      if (
        appCheckMod &&
        !appCheckReady &&
        APP_CHECK_SITE_KEY &&
        (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))
      ) {
        try {
          appCheckMod.initializeAppCheck(app, {
            provider: new appCheckMod.ReCaptchaEnterpriseProvider(APP_CHECK_SITE_KEY),
            isTokenAutoRefreshEnabled: true
          });
          appCheckReady = true;
        } catch {}
      }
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
    telefono: String(payload.telefono || "").replace(/[^0-9 +().-]/g, "").slice(0, 40),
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
    stamp: "Opinión 32-D · Positiva",
    health: [
      { label: "Opinión 32-D", val: "Positiva", tone: "ok" },
      { label: "Buzón SAT", val: "Al día", tone: "ok" },
      { label: "e.firma / CSD", val: "Vigentes", tone: "ok" },
      { label: "IMSS / ISN", val: "No aplica", tone: "ok" }
    ],
    kpis: [
      { label: "Ingresos del mes", val: "$128,400", sub: "Gastos: $49,200", cls: "" },
      { label: "Flujo libre est.", val: "$79,200", sub: "Margen est.: 62%", cls: "is-sage" },
      { label: "Provisión Día 10", val: "$2,568", sub: "ISR mensual RESICO", cls: "is-ink" }
    ],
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
    stamp: "Opinión 32-D · Positiva",
    health: [
      { label: "Opinión 32-D", val: "Positiva", tone: "ok" },
      { label: "Buzón SAT", val: "Al día", tone: "ok" },
      { label: "e.firma / CSD", val: "Vigentes (210d)", tone: "ok" },
      { label: "ISN Jalisco", val: "Pagar día 12", tone: "warn" }
    ],
    kpis: [
      { label: "Ingresos del mes", val: "$482,500", sub: "Gastos: $256,300", cls: "" },
      { label: "Flujo libre est.", val: "$163,600", sub: "Margen est.: 34%", cls: "is-sage" },
      { label: "Provisión Día 10", val: "$34,120", sub: "Carga fiscal: 7.1%", cls: "is-ink" }
    ],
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
    stamp: "Opinión 32-D · Positiva",
    health: [
      { label: "Opinión 32-D", val: "Positiva", tone: "ok" },
      { label: "Buzón SAT", val: "Al día", tone: "ok" },
      { label: "e.firma / CSD", val: "Renovar (42d)", tone: "warn" },
      { label: "IMSS / ISN", val: "Al corriente", tone: "ok" }
    ],
    kpis: [
      { label: "Ingresos del mes", val: "$1,340,000", sub: "Costos: $732,400", cls: "" },
      { label: "Utilidad op. est.", val: "$353,600", sub: "Margen est.: 26%", cls: "is-sage" },
      { label: "Provisión Día 10", val: "$118,450", sub: "Carga fiscal: 8.8%", cls: "is-ink" }
    ],
    rows: [
      { label: "Ingresos facturados y conciliados (3 bancos)", val: "$1,340,000.00" },
      { label: "Costos directos y gastos de operación", val: "$732,400.00" },
      { label: "Nómina (18 emp.), IMSS, INFONAVIT e ISN", val: "$254,000.00" },
      { label: "Utilidad operativa estimada", val: "$353,600.00", cls: "row-total" },
      { label: "Provisión SAT estimada (ISR / IVA día 10)", val: "$118,450.00", cls: "row-provision" }
    ],
    docs: "Opinión 32-D positiva · Estados financieros mensuales · Balanza CONTPAQi · Cumplimiento REPSE · Control de costos y presupuesto.",
    note: "La nómina y el ISN Jalisco cerraron en tiempo y tu expediente REPSE sigue en regla. Recomendamos agendar la renovación de e.firma en las próximas 3 semanas para no frenar facturación."
  }
};

const folderTabs = document.querySelectorAll(".folder-tab");
const sheetName = document.getElementById("sheetName");
const sheetRegime = document.getElementById("sheetRegime");
const sheetStamp = document.getElementById("sheetStamp");
const sheetHealth = document.getElementById("sheetHealth");
const sheetKpis = document.getElementById("sheetKpis");
const sheetTable = document.getElementById("sheetTable");
const sheetDocs = document.getElementById("sheetDocs");
const sheetNote = document.getElementById("sheetNote");

function renderCase(key) {
  const c = CASES[key];
  if (!c || !sheetTable) return;

  if (sheetName) sheetName.textContent = c.name;
  if (sheetRegime) sheetRegime.textContent = c.regime;
  if (sheetStamp && c.stamp) sheetStamp.textContent = c.stamp;
  if (sheetHealth && Array.isArray(c.health)) {
    sheetHealth.innerHTML = c.health
      .map((h) => `<div class="sheet-health-pill ${h.tone === "warn" ? "is-warn" : ""}"><span>${h.label}</span><strong><em>${h.tone === "warn" ? "▲" : "●"}</em> ${h.val}</strong></div>`)
      .join("");
  }
  if (sheetKpis && Array.isArray(c.kpis)) {
    sheetKpis.innerHTML = c.kpis
      .map((k) => `<div class="sheet-kpi-item ${k.cls || ""}"><span>${k.label}</span><strong>${k.val}</strong><small>${k.sub}</small></div>`)
      .join("");
  }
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
   4B. Calculadora SAT por 6° dígito numérico del RFC (#satCalc)
   -------------------------------------------------------------------------- */
const RFC_DEADLINES = {
  "1-2": { title: "Día 17 + 1 día hábil", sub: "Corte SOLFICAD: Día 05 · Pre-Cierre: Día 10 · ISN Jalisco: Día 12 · Acuses: Día 15." },
  "3-4": { title: "Día 17 + 2 días hábiles", sub: "Corte SOLFICAD: Día 05 · Pre-Cierre: Día 10 · ISN Jalisco: Día 12 · Acuses: Día 15." },
  "5-6": { title: "Día 17 + 3 días hábiles", sub: "Corte SOLFICAD: Día 05 · Pre-Cierre: Día 10 · ISN Jalisco: Día 12 · Acuses: Día 15." },
  "7-8": { title: "Día 17 + 4 días hábiles", sub: "Corte SOLFICAD: Día 05 · Pre-Cierre: Día 10 · ISN Jalisco: Día 12 · Acuses: Día 15." },
  "9-0": { title: "Día 17 + 5 días hábiles", sub: "Corte SOLFICAD: Día 05 · Pre-Cierre: Día 10 · ISN Jalisco: Día 12 · Acuses: Día 15." }
};

const rfcBtns = document.querySelectorAll(".rfc-digit-btn");
const rfcDeadlineTitle = document.getElementById("rfcDeadlineTitle");
const rfcDeadlineSub = document.getElementById("rfcDeadlineSub");

rfcBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const grp = btn.getAttribute("data-rfc-group");
    const info = RFC_DEADLINES[grp];
    if (!info) return;
    rfcBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    if (rfcDeadlineTitle) rfcDeadlineTitle.textContent = info.title;
    if (rfcDeadlineSub) rfcDeadlineSub.textContent = info.sub;
  });
});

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

function openWhatsAppSafe(waUrl) {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  if (isMobile) {
    window.location.href = waUrl;
    return;
  }
  const win = window.open(waUrl, "_blank", "noopener,noreferrer");
  if (!win) {
    window.location.href = waUrl;
  }
}

letterMailto?.addEventListener("click", async (e) => {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  if (!isMobile) e.preventDefault();
  const contacto = lName?.value.trim() || "";
  const empresa = lBiz?.value.trim() || (contacto ? `PyME · ${contacto}` : "Consulta Correo Web");
  const text = buildLetterText();
  const subject = `Nota de presentación — ${empresa}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;

  if (!isMobile) {
    if (letterStatus) {
      letterStatus.classList.remove("is-warn");
      letterStatus.innerHTML = `Abriendo Gmail con tu nota lista · <a href="${escHref(gmailUrl)}" target="_blank" rel="noopener noreferrer">Abrir Gmail manualmente</a> · <a href="${mailtoUrl.replace(/"/g, "&quot;")}">App de correo</a>`;
    }
    if (contacto && !(document.getElementById("lHp")?.value)) {
      try {
        await Promise.race([
          sendLeadToCRM({
            empresa,
            contacto,
            telefono: lPhone?.value.trim() || "",
            regimen: lRegime?.value || "",
            empleados: lEmployees?.value || "",
            origen: detectLeadOrigin(),
            mensaje: `[Vía correo] ${text}`
          }),
          new Promise((resolve) => setTimeout(resolve, 2500))
        ]);
      } catch {}
    }
    const win = window.open(gmailUrl, "_blank", "noopener,noreferrer");
    if (!win && letterStatus) {
      letterStatus.classList.add("is-warn");
      letterStatus.innerHTML = `Tu navegador bloqueó la pestaña nueva · <a href="${escHref(gmailUrl)}" target="_blank" rel="noopener noreferrer">Haz clic aquí para abrir Gmail</a> · <a href="${mailtoUrl.replace(/"/g, "&quot;")}">App de correo</a>`;
    }
    return;
  }

  if (contacto && !(document.getElementById("lHp")?.value)) {
    try {
      await Promise.race([
        sendLeadToCRM({
          empresa,
          contacto,
          telefono: lPhone?.value.trim() || "",
          regimen: lRegime?.value || "",
          empleados: lEmployees?.value || "",
          origen: detectLeadOrigin(),
          mensaje: `[Vía correo] ${text}`
        }),
        new Promise((resolve) => setTimeout(resolve, 2500))
      ]);
    } catch {}
  }
});

letterForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (document.getElementById("lHp")?.value) return;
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
  const nowMs = Date.now();
  const inCooldown = nowMs - lastLetterSubmitAt < SUBMIT_COOLDOWN_MS;
  if (inCooldown) {
    if (letterSubmitBtn) {
      letterSubmitBtn.disabled = false;
      letterSubmitBtn.textContent = "Enviar nota por WhatsApp · 33 2620 7908";
    }
  } else {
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
      const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(false), 6000));
      savedToCrm = await Promise.race([savePromise, timeoutPromise]);
      if (savedToCrm) lastLetterSubmitAt = Date.now();
    } catch {
      savedToCrm = false;
    } finally {
      if (letterSubmitBtn) {
        letterSubmitBtn.disabled = false;
        letterSubmitBtn.textContent = "Enviar nota por WhatsApp · 33 2620 7908";
      }
    }
  }

  if (letterStatus) {
    if (savedToCrm) {
      letterStatus.innerHTML = `✓ Nota registrada en SOLFICAD. Abriendo WhatsApp... <a href="${escHref(waUrl)}" target="_blank" rel="noopener noreferrer">Abrir manualmente aquí</a>`;
    } else {
      letterStatus.classList.add("is-warn");
      letterStatus.innerHTML = `${inCooldown ? "Ya recibimos tu nota hace un momento. " : ""}Abriendo WhatsApp directo... <a href="${escHref(waUrl)}" target="_blank" rel="noopener noreferrer">Abrir WhatsApp aquí</a>`;
    }
  }

  openWhatsAppSafe(waUrl);
});

updateMailtoLink();

/* --------------------------------------------------------------------------
   6. Navegación activa en Masthead + Barra de progreso de lectura
   -------------------------------------------------------------------------- */
const mastLinks = document.querySelectorAll(".mast-link");
const sections = Array.from(document.querySelectorAll("main section[id]"));
const readProgress = document.getElementById("readProgress");

function highlightNav() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  if (readProgress) {
    readProgress.style.width = `${Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)).toFixed(1)}%`;
  }
  const probe = scrollTop + Math.min(240, window.innerHeight * 0.28);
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
  document.getElementById("diagnostico"),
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

/* --------------------------------------------------------------------------
   10. Diagnóstico Fiscal Express 60s (#diagnostico) -> Firestore + WhatsApp
   -------------------------------------------------------------------------- */
const DIAG_QUESTIONS = [
  {
    q: "¿Cuándo te avisa tu contador cuánto pagarás de impuestos?",
    hint: "La anticipación define si proteges tu flujo o pagas con prisas.",
    opts: [
      { score: 2, label: "Antes del día 10, con una hoja clara de pre-cierre.", finding: "" },
      { score: 1, label: "Entre el día 12 y el 15, con poco margen.", finding: "Pre-cierre ajustado: conviene adelantar el corte al Día 10." },
      { score: 0, label: "El día 16 o 17, ya con la línea de captura encima.", finding: "Avisos tardíos: riesgo de desbalancear tu flujo antes del día 17." }
    ]
  },
  {
    q: "¿Cómo está hoy tu Opinión 32-D y tu Buzón Tributario?",
    hint: "Una 32-D negativa frena contratos con clientes grandes y bancos.",
    opts: [
      { score: 2, label: "Opinión 32-D positiva y Buzón revisado cada mes.", finding: "" },
      { score: 1, label: "Hace varios meses no la reviso, creo que todo bien.", finding: "Revisión de 32-D y Buzón Tributario sin hábito mensual." },
      { score: 0, label: "Está negativa, hay atrasos o recibí carta invitación.", finding: "Prioridad fiscal: atender estatus de 32-D, atrasos o cartas invitación." }
    ]
  },
  {
    q: "¿Qué tan cuadrados están tus CFDI 4.0 contra tus bancos?",
    hint: "Las diferencias entre lo facturado y lo cobrado disparan alertas del SAT.",
    opts: [
      { score: 2, label: "Conciliados cada mes, incluyendo complementos de pago (REP).", finding: "" },
      { score: 1, label: "Solo facturo y mando el estado de cuenta, sin revisar REP.", finding: "Complementos de pago (REP) y cancelaciones sin conciliación fina." },
      { score: 0, label: "Hay facturas canceladas tarde o depósitos sin identificar.", finding: "Conciliación CFDI vs bancos pendiente (alto foco de revisión SAT)." }
    ]
  },
  {
    q: "Si tienes equipo, ¿cómo llevan nómina, IMSS e ISN Jalisco?",
    hint: "Las obligaciones patronales vencen cada mes sin tolerancia.",
    opts: [
      { score: 2, label: "Timbrada al día, SUA/IDSE e ISN (día 12) siempre en regla.", finding: "" },
      { score: 1, label: "Al corriente en nómina, pero tengo dudas con ISN o IMSS.", finding: "Validar cálculo mensual de ISN Jalisco (día 12) y cuotas IMSS." },
      { score: 0, label: "Pagos sin timbrar, atrasos en IMSS o sin padrón estatal.", finding: "Regularización patronal urgente (nómina, IMSS o ISN Jalisco)." }
    ]
  },
  {
    q: "¿Sabes cuándo vencen tu e.firma y tus sellos digitales (CSD)?",
    hint: "Un sello vencido detiene por completo tu facturación.",
    opts: [
      { score: 2, label: "Sí, están vigentes y tengo alerta antes de vencer.", finding: "" },
      { score: 1, label: "Están vigentes, pero no recuerdo la fecha exacta.", finding: "Agendar alerta preventiva de vigencia para e.firma y CSD." },
      { score: 0, label: "Están por vencer, vencidos o perdí acceso a los archivos.", finding: "Trámite inmediato de renovación de e.firma / CSD para no frenar facturación." }
    ]
  },
  {
    q: "¿Cada mes sabes con claridad cuánto ganó realmente tu negocio?",
    hint: "La contabilidad debe ayudarte a decidir, no solo a pagar impuestos.",
    opts: [
      { score: 2, label: "Sí, reviso resultados, costos y cobranza en español claro.", finding: "" },
      { score: 1, label: "Me mandan PDFs o balanzas, pero no me los explican.", finding: "Traducir cierres de CONTPAQi a un reporte claro para decisiones." },
      { score: 0, label: "Solo veo lo que queda en la cuenta bancaria.", finding: "Orden administrativo básico: separar utilidad real, costos y cobranza." }
    ]
  }
];

const diagStepLabel = document.getElementById("diagStepLabel");
const diagProgressFill = document.getElementById("diagProgressFill");
const diagQuizPane = document.getElementById("diagQuizPane");
const diagResultPane = document.getElementById("diagResultPane");
const diagQuestionTitle = document.getElementById("diagQuestionTitle");
const diagQuestionHint = document.getElementById("diagQuestionHint");
const diagOptions = document.getElementById("diagOptions");
const diagBackBtn = document.getElementById("diagBackBtn");
const diagAnsweredHint = document.getElementById("diagAnsweredHint");
const diagTrafficBox = document.getElementById("diagTrafficBox");
const diagBadge = document.getElementById("diagBadge");
const diagScoreNum = document.getElementById("diagScoreNum");
const diagVerdictTitle = document.getElementById("diagVerdictTitle");
const diagVerdictText = document.getElementById("diagVerdictText");
const diagFindingsList = document.getElementById("diagFindingsList");
const diagLeadForm = document.getElementById("diagLeadForm");
const diagName = document.getElementById("diagName");
const diagBiz = document.getElementById("diagBiz");
const diagPhone = document.getElementById("diagPhone");
const diagRegime = document.getElementById("diagRegime");
const diagSubmitBtn = document.getElementById("diagSubmitBtn");
const diagStatus = document.getElementById("diagStatus");
const diagResetBtn = document.getElementById("diagResetBtn");
const diagCopyBtn = document.getElementById("diagCopyBtn");
const diagGoLetterBtn = document.getElementById("diagGoLetterBtn");

if (diagQuizPane && diagResultPane && diagOptions) {
  let diagIdx = 0;
  let diagAnswers = new Array(DIAG_QUESTIONS.length).fill(null);
  let lastDiagSummary = { level: "", score: 0, findings: [], recommendedStage: "Etapa 02 · PyME en Crecimiento" };

  const renderDiagQuestion = () => {
    const total = DIAG_QUESTIONS.length;
    const item = DIAG_QUESTIONS[diagIdx];
    const answered = diagAnswers.filter((a) => a !== null).length;

    diagQuizPane.hidden = false;
    diagResultPane.hidden = true;
    if (diagStepLabel) diagStepLabel.textContent = `PREGUNTA ${diagIdx + 1} DE ${total}`;
    if (diagProgressFill) diagProgressFill.style.width = `${Math.round(((diagIdx + 1) / total) * 100)}%`;
    if (diagQuestionTitle) diagQuestionTitle.textContent = item.q;
    if (diagQuestionHint) diagQuestionHint.textContent = item.hint;
    if (diagBackBtn) diagBackBtn.disabled = diagIdx === 0;
    if (diagAnsweredHint) diagAnsweredHint.textContent = `${answered} de ${total} respondidas`;

    diagOptions.innerHTML = "";
    item.opts.forEach((opt, optIdx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `diag-opt${diagAnswers[diagIdx] === optIdx ? " is-selected" : ""}`;
      btn.innerHTML = `<span class="diag-opt-dot" aria-hidden="true"></span><span>${opt.label}</span>`;
      btn.addEventListener("click", () => {
        diagAnswers[diagIdx] = optIdx;
        diagOptions.querySelectorAll(".diag-opt").forEach((el, i) => {
          el.classList.toggle("is-selected", i === optIdx);
        });
        setTimeout(() => {
          if (diagIdx < total - 1) {
            diagIdx++;
            renderDiagQuestion();
          } else {
            showDiagResult();
          }
        }, 140);
      });
      diagOptions.appendChild(btn);
    });
  };

  const showDiagResult = () => {
    let score = 0;
    const redFindings = [];
    const amberFindings = [];

    DIAG_QUESTIONS.forEach((q, qIdx) => {
      const choice = q.opts[diagAnswers[qIdx] ?? 1];
      score += choice.score;
      if (choice.score === 0 && choice.finding) redFindings.push(choice.finding);
      if (choice.score === 1 && choice.finding) amberFindings.push(choice.finding);
    });

    const topFindings = [...redFindings, ...amberFindings].slice(0, 3);
    if (!topFindings.length) {
      topFindings.push("Mantener tu calendario preventivo de Pre-Cierre Día 10 y vigencia de sellos.");
      topFindings.push("Evaluar si tu régimen actual sigue siendo el óptimo para tu utilidad.");
    }

    let tone = "tone-green";
    let level = "Verde · Orden Sólido";
    let verdictTitle = "Tu operación tiene buenas bases preventivas";
    let verdictText = "Solo conviene afinar detalles de planeación, reportes claros y blindaje preventivo ante el SAT.";
    let recommendedStage = "Etapa 02 · PyME en Crecimiento";

    if (score <= 5) {
      tone = "tone-red";
      level = "Rojo · Atención Prioritaria";
      verdictTitle = "Hay focos rojos que conviene atender pronto";
      verdictText = "Antes de que llegue una multa o bloqueo de sellos, te sugerimos una revisión técnica confidencial de 15 min con Luis Manuel.";
      recommendedStage = "Regularizar atrasos con el SAT";
    } else if (score <= 9) {
      tone = "tone-amber";
      level = "Ámbar · Riesgo Silencioso";
      verdictTitle = "Tienes margen de mejora antes del próximo cierre";
      verdictText = "Con ritmo fijo (Pre-Cierre Día 10 + conciliación mensual) evitas sorpresas el día 17 y cuidas tu flujo.";
      recommendedStage = "Etapa 02 · PyME en Crecimiento";
    }

    lastDiagSummary = { level, score, findings: topFindings, recommendedStage };

    diagQuizPane.hidden = true;
    diagResultPane.hidden = false;
    if (diagStepLabel) diagStepLabel.textContent = "DIAGNÓSTICO COMPLETADO";
    if (diagProgressFill) diagProgressFill.style.width = "100%";
    if (diagTrafficBox) diagTrafficBox.className = `diag-traffic ${tone}`;
    if (diagBadge) diagBadge.textContent = level;
    if (diagScoreNum) diagScoreNum.textContent = `${score} / 12 pts`;
    if (diagVerdictTitle) diagVerdictTitle.textContent = verdictTitle;
    if (diagVerdictText) diagVerdictText.textContent = verdictText;
    if (diagFindingsList) {
      diagFindingsList.innerHTML = topFindings.map((f) => `<li>${f}</li>`).join("");
    }
    if (diagStatus) {
      diagStatus.textContent = "";
      diagStatus.classList.remove("is-warn");
    }
  };

  diagBackBtn?.addEventListener("click", () => {
    if (diagIdx > 0) {
      diagIdx--;
      renderDiagQuestion();
    }
  });

  diagResetBtn?.addEventListener("click", () => {
    diagIdx = 0;
    diagAnswers = new Array(DIAG_QUESTIONS.length).fill(null);
    renderDiagQuestion();
  });

  diagCopyBtn?.addEventListener("click", async () => {
    const summaryText = [
      `Diagnóstico Fiscal Express — SOLFICAD`,
      `• Resultado: ${lastDiagSummary.level} (${lastDiagSummary.score}/12 pts)`,
      `• Hallazgos clave:`,
      ...lastDiagSummary.findings.map((f) => `  - ${f}`),
      `Revisión de 15 min sin costo: https://wa.me/${WHATSAPP_NUMBER}`
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = summaryText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    const prev = diagCopyBtn.textContent;
    diagCopyBtn.textContent = "✓ Resultado copiado";
    setTimeout(() => { diagCopyBtn.textContent = prev; }, 2200);
  });

  diagGoLetterBtn?.addEventListener("click", () => {
    if (lStage && lastDiagSummary.recommendedStage) lStage.value = lastDiagSummary.recommendedStage;
    if (lRegime && diagRegime?.value && diagRegime.value !== "Por definir") lRegime.value = diagRegime.value;
    if (lName && diagName?.value.trim()) lName.value = diagName.value.trim();
    if (lBiz && diagBiz?.value.trim()) lBiz.value = diagBiz.value.trim();
    if (lPhone && diagPhone?.value.trim()) lPhone.value = diagPhone.value.trim();
    updateMailtoLink();
    document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
  });

  diagLeadForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (document.getElementById("diagHp")?.value) return;
    const contacto = diagName?.value.trim() || "";
    const empresa = diagBiz?.value.trim() || "";
    const telefono = diagPhone?.value.trim() || "";
    const regimen = diagRegime?.value || "Por definir";
    if (!contacto || !empresa || !telefono) return;

    const origen = detectLeadOrigin();
    const resumen = `[Diagnóstico 60s · Semáforo ${lastDiagSummary.level} (${lastDiagSummary.score}/12)] Hallazgos: ${lastDiagSummary.findings.join(" | ")}. Régimen: ${regimen}.`.slice(0, 760);
    const waText = [
      `Hola Luis Manuel y Emmanuel, acabo de completar el Diagnóstico Fiscal Express:`,
      `• Empresa: ${empresa} (${regimen})`,
      `• Nombre: ${contacto} · WhatsApp: ${telefono}`,
      `• Resultado: ${lastDiagSummary.level} (${lastDiagSummary.score}/12 pts)`,
      `• Puntos a revisar: ${lastDiagSummary.findings.join(" / ")}`,
      `¿Cuándo podemos platicar 15 min?`
    ].join("\n");
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

    if (diagSubmitBtn) {
      diagSubmitBtn.disabled = true;
      diagSubmitBtn.textContent = "Registrando diagnóstico...";
    }
    if (diagStatus) {
      diagStatus.textContent = "Guardando tu diagnóstico para Luis Manuel y Emmanuel...";
      diagStatus.classList.remove("is-warn");
    }

    let saved = false;
    const nowDiagMs = Date.now();
    const diagCooldown = nowDiagMs - lastDiagSubmitAt < SUBMIT_COOLDOWN_MS;
    if (diagCooldown) {
      if (diagSubmitBtn) {
        diagSubmitBtn.disabled = false;
        diagSubmitBtn.textContent = "Recibir revisión de 15 min con Luis Manuel →";
      }
    } else {
      try {
        const savePromise = sendLeadToCRM({
          empresa,
          contacto,
          telefono,
          regimen,
          empleados: "Por confirmar",
          origen,
          mensaje: resumen
        }).then(() => true);
        const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(false), 6000));
        saved = await Promise.race([savePromise, timeoutPromise]);
        if (saved) lastDiagSubmitAt = Date.now();
      } catch {
        saved = false;
      } finally {
        if (diagSubmitBtn) {
          diagSubmitBtn.disabled = false;
          diagSubmitBtn.textContent = "Recibir revisión de 15 min con Luis Manuel →";
        }
      }
    }

    if (diagStatus) {
      if (saved) {
        diagStatus.innerHTML = `✓ Diagnóstico registrado en SOLFICAD. Abriendo WhatsApp... <a href="${escHref(waUrl)}" target="_blank" rel="noopener noreferrer">Abrir manualmente aquí</a>`;
      } else {
        diagStatus.classList.add("is-warn");
        diagStatus.innerHTML = `${diagCooldown ? "Ya registramos tu diagnóstico hace un momento. " : ""}Abriendo WhatsApp directo... <a href="${escHref(waUrl)}" target="_blank" rel="noopener noreferrer">Abrir WhatsApp aquí</a>`;
      }
    }
    openWhatsAppSafe(waUrl);
  });

  renderDiagQuestion();
}
