'use strict';

/* =====================================================================
   CitasYA - Demo académica
   Todo funciona en el navegador: los datos se guardan en localStorage.
   Las contraseñas se guardan en texto plano SOLO porque es una demo.

   Estados de una cita:
   - pendiente:  el paciente la solicitó; espera aprobación del admin (ocupa la hora)
   - aprobada:   el admin la aprobó (ocupa la hora)
   - rechazada:  el admin la rechazó (libera la hora)
   - cancelada:  la canceló el paciente o el admin (libera la hora)
   ===================================================================== */

/* ---------- 1. Datos iniciales ---------- */
const DB_KEY = 'citasya_demo_db_v3';
const SESSION_KEY = 'citasya_demo_sesion';
const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']; // índice = getDay()
const HOSPITAL_REFERENCIA = 'Hospital José Soto Cadenillas de Chota';
const DISTRITOS_CHOTA = [
  {
    id: 'pion', nombre: 'Pión', comunidades: [
      { id: 'pion', nombre: 'Pión', establecimiento: 'Puesto de Salud Pión', categoria: 'I-2' },
    ],
  },
  {
    id: 'chimban', nombre: 'Chimbán', comunidades: [
      { id: 'susangate', nombre: 'Susangate', establecimiento: 'Puesto de Salud Susangate' },
      { id: 'el-pande', nombre: 'El Pande', establecimiento: 'Puesto de Salud El Pande', categoria: 'I-1' },
      { id: 'chimban', nombre: 'Chimbán (capital distrital)', establecimiento: 'Puesto de Salud Chimbán' },
    ],
  },
  {
    id: 'choropampa', nombre: 'Choropampa', comunidades: [
      { id: 'palco-la-capilla', nombre: 'Palco La Capilla', establecimiento: 'Puesto de salud rural' },
      { id: 'mangalpa', nombre: 'Mangalpa', establecimiento: 'Puesto de salud rural' },
      { id: 'choropampa', nombre: 'Choropampa', establecimiento: 'Puesto de Salud Choropampa' },
    ],
  },
  {
    id: 'paccha', nombre: 'Paccha', comunidades: [
      { id: 'unigan', nombre: 'Uñigán', establecimiento: 'Puesto de Salud Uñigán' },
      { id: 'paccha', nombre: 'Paccha (capital distrital)', establecimiento: 'Centro de Salud Paccha', categoria: 'I-4' },
    ],
  },
  {
    id: 'miracosta', nombre: 'Miracosta', comunidades: [
      { id: 'sangana', nombre: 'Sangana', establecimiento: 'Centro de Salud Sangana' },
      { id: 'andanga', nombre: 'Andanga', establecimiento: 'Puesto de Salud Andanga' },
    ],
  },
];

const DATOS_INICIALES = {
  usuarios: [
    { id: 'u-admin', nombre: 'Administrador', dni: '00000001', email: 'admin@citasya.com', telefono: '000000000', password: 'admin123', rol: 'admin' },
    { id: 'u-doctor', nombre: 'Doctor Demo', dni: '00000002', email: 'doctor@citasya.com', telefono: '000000001', password: 'doctor123', rol: 'doctor' },
    { id: 'u-demo', nombre: 'Paciente Demo', dni: '12345678', email: 'paciente@demo.com', telefono: '999999999', password: '123456', rol: 'paciente' },
  ],
  centros: [
    { id: 'c1', nombre: 'Centro Médico Salud Central', direccion: 'Av. Principal 123', ciudad: 'Ciudad Demo', especialidades: ['Medicina general', 'Pediatría', 'Cardiología'] },
    { id: 'c2', nombre: 'Clínica Vida Sana', direccion: 'Calle de los Olivos 45', ciudad: 'Ciudad Demo', especialidades: ['Medicina general', 'Dermatología', 'Traumatología'] },
    { id: 'c3', nombre: 'Policlínico San Rafael', direccion: 'Av. del Parque 780', ciudad: 'Ciudad Demo', especialidades: ['Ginecología', 'Oftalmología', 'Pediatría'] },
  ],
  medicos: [
    { id: 'm1', nombre: 'Dra. Ana Torres', especialidad: 'Medicina general', centroId: 'c1', dias: [1, 2, 3, 4, 5], inicio: '09:00', fin: '13:00', duracion: 30 },
    { id: 'm2', nombre: 'Dr. Luis Morales', especialidad: 'Cardiología', centroId: 'c1', dias: [1, 3, 5], inicio: '14:00', fin: '18:00', duracion: 30 },
    { id: 'm3', nombre: 'Dra. Carla Ruiz', especialidad: 'Pediatría', centroId: 'c1', dias: [2, 4], inicio: '09:00', fin: '12:00', duracion: 20 },
    { id: 'm4', nombre: 'Dra. Lucía Herrera', especialidad: 'Medicina general', centroId: 'c2', dias: [1, 2, 3, 4, 5], inicio: '10:00', fin: '14:00', duracion: 30 },
    { id: 'm5', nombre: 'Dr. Pablo Mendoza', especialidad: 'Dermatología', centroId: 'c2', dias: [1, 2, 3, 4, 5], inicio: '10:00', fin: '14:00', duracion: 30 },
    { id: 'm6', nombre: 'Dr. Jorge Vega', especialidad: 'Traumatología', centroId: 'c2', dias: [1, 3, 5], inicio: '15:00', fin: '19:00', duracion: 60 },
    { id: 'm7', nombre: 'Dra. Elena Castro', especialidad: 'Ginecología', centroId: 'c3', dias: [1, 2, 3, 4, 5], inicio: '08:00', fin: '12:00', duracion: 30 },
    { id: 'm8', nombre: 'Dr. Marcos Ríos', especialidad: 'Oftalmología', centroId: 'c3', dias: [2, 4, 6], inicio: '09:00', fin: '13:00', duracion: 30 },
    { id: 'm9', nombre: 'Dr. Diego Soto', especialidad: 'Pediatría', centroId: 'c3', dias: [1, 3, 5], inicio: '10:00', fin: '13:00', duracion: 20 },
  ],
  citas: [],
  solicitudesAtencion: [],
  notificaciones: [],
};

/* ---------- 2. Almacenamiento ---------- */
function cargarDB() {
  const guardado = localStorage.getItem(DB_KEY);
  if (guardado) {
    try {
      const datos = JSON.parse(guardado);
      if (!Array.isArray(datos.solicitudesAtencion)) datos.solicitudesAtencion = [];
      if (Array.isArray(datos.usuarios) && !datos.usuarios.some((u) => u.id === 'u-doctor')) {
        datos.usuarios.push({ ...DATOS_INICIALES.usuarios.find((u) => u.id === 'u-doctor') });
        localStorage.setItem(DB_KEY, JSON.stringify(datos));
      }
      return datos;
    } catch (e) { /* si está dañado, se reinicia */ }
  }
  const inicial = JSON.parse(JSON.stringify(DATOS_INICIALES));
  localStorage.setItem(DB_KEY, JSON.stringify(inicial));
  return inicial;
}
let db = cargarDB();
function guardarDB() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }

/* ---------- 3. Utilidades ---------- */
const $ = (sel) => document.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');

function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function ahoraHHMM() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function formatoFecha(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
function diaSemana(iso) { return new Date(iso + 'T00:00:00').getDay(); }

function toast(mensaje) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = mensaje;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('visible'), 10);
  setTimeout(() => { t.classList.remove('visible'); setTimeout(() => t.remove(), 300); }, 3500);
}

function ir(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

/* ---------- 4. Consultas ---------- */
const centroPorId = (id) => db.centros.find((c) => c.id === id);
const medicoPorId = (id) => db.medicos.find((m) => m.id === id);
const usuarioPorId = (id) => db.usuarios.find((u) => u.id === id);
const citaPorId = (id) => db.citas.find((c) => c.id === id);
const usuarioActual = () => db.usuarios.find((u) => u.id === localStorage.getItem(SESSION_KEY)) || null;
const todasEspecialidades = () => [...new Set(
  db.medicos.map((m) => m.especialidad).concat(db.centros.flatMap((c) => c.especialidades))
)].sort();

// Una cita "activa" ocupa la hora: pendiente o aprobada
const esActiva = (c) => c.estado === 'pendiente' || c.estado === 'aprobada' || c.estado === 'programada';
const claveCita = (c) => `${c.fecha} ${c.hora}`;

function notificar(userId, mensaje) {
  db.notificaciones.unshift({ id: uid(), userId, mensaje, fecha: new Date().toISOString(), leida: false });
  guardarDB();
}

// Aviso del día de la cita: se crea una sola vez por cita y por día
function sincronizarRecordatorioHoy(u) {
  if (u?.rol !== 'paciente') return;
  const hoy = hoyISO();
  let cambio = false;
  datosCalendarioPaciente(u.id).citas
    .filter((c) => (c.estado === 'aprobada' || c.estado === 'programada') && c.fecha === hoy)
    .forEach((c) => {
      const ref = `recordatorio-${c.id}-${hoy}`;
      if (db.notificaciones.some((n) => n.ref === ref)) return;
      const profesional = c.medicoNombre || medicoPorId(c.medicoId)?.nombre || 'tu médico';
      db.notificaciones.unshift({
        id: uid(), userId: u.id, ref, fecha: new Date().toISOString(), leida: false,
        mensaje: `Hoy tienes tu cita de ${c.especialidad} a las ${c.hora} con ${profesional}. ¡No olvides asistir!`,
      });
      cambio = true;
    });
  if (cambio) guardarDB();
}

// Globos de chat con los avisos no leídos del usuario (máximo 3)
function renderAvisos() {
  const cont = $('#avisos');
  if (!cont) return;
  const u = usuarioActual();
  const avisos = u ? db.notificaciones.filter((n) => n.userId === u.id && !n.leida).slice(0, 3) : [];
  cont.innerHTML = avisos.map((n) => `
    <div class="burbuja" role="status">
      <span class="burbuja-autor">CitasYA</span>
      <div class="burbuja-texto">${esc(n.mensaje)}</div>
      <div class="burbuja-pie">
        <small>${new Date(n.fecha).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</small>
        <button class="burbuja-cerrar" data-action="cerrarAviso" data-id="${n.id}">Entendido</button>
      </div>
    </div>`).join('');
}

// Cancela citas activas que cumplan el filtro y avisa al paciente
function cancelarCitas(filtro, motivo) {
  db.citas.forEach((c) => {
    if (esActiva(c) && filtro(c)) {
      c.estado = 'cancelada';
      notificar(c.pacienteId, motivo);
    }
  });
  guardarDB();
}

// Horas libres de un médico en una fecha (YYYY-MM-DD)
function horasDisponibles(medico, fecha) {
  if (!medico || !fecha || !medico.dias.includes(diaSemana(fecha))) return [];
  const aMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const ini = aMin(medico.inicio);
  const fin = aMin(medico.fin);
  const ocupadas = new Set(
    db.citas.filter((c) => esActiva(c) && c.medicoId === medico.id && c.fecha === fecha).map((c) => c.hora)
  );
  const ahora = fecha === hoyISO() ? ahoraHHMM() : null;
  const libres = [];
  for (let t = ini; t + medico.duracion <= fin; t += medico.duracion) {
    const hh = `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
    if (ocupadas.has(hh)) continue;
    if (ahora && hh <= ahora) continue;
    libres.push(hh);
  }
  return libres;
}

/* ---------- 5. Navegación superior ---------- */
function renderNav() {
  const u = usuarioActual();
  let html = '<a href="#/centros">Cita virtual</a>';
  if (u) {
    const pendientes = db.notificaciones.filter((n) => n.userId === u.id && !n.leida).length;
    html += `<a href="#/mis-citas">Mis citas${pendientes ? ` <span class="badge">${pendientes}</span>` : ''}</a>`;
    if (u.rol === 'paciente') html += '<a href="#/recordatorios">Recordatorios</a>';
    if (u.rol === 'doctor') {
      const solicitudes = db.solicitudesAtencion.filter((s) => s.estado !== 'programada').length;
      html += `<a href="#/doctor">Atención médica${solicitudes ? ` <span class="badge">${solicitudes}</span>` : ''}</a>`;
    }
    if (u.rol === 'admin') {
      const solicitudes = db.citas.filter((c) => c.estado === 'pendiente').length;
      html += `<a href="#/admin">Administración${solicitudes ? ` <span class="badge">${solicitudes}</span>` : ''}</a>`;
    }
    html += `<span class="saludo">Hola, ${esc(u.nombre.split(' ')[0])}</span>`;
    html += '<button class="btn btn-sm btn-outline" data-action="logout">Salir</button>';
  } else {
    html += '<a href="#/login" class="btn btn-sm btn-outline">Iniciar sesión</a>';
    html += '<a href="#/registro" class="btn btn-sm">Registrarse</a>';
  }
  $('#nav').innerHTML = html;
}

/* ---------- 6. Vistas ---------- */
function vistaInicio() {
  const pasos = [
    ['Ingresar', 'Inicia sesión con tu cuenta de paciente.'],
    ['Elegir distrito', 'Selecciona uno de los cinco distritos disponibles de Chota.'],
    ['Seleccionar comunidad', 'Consulta el establecimiento de salud correspondiente.'],
    ['Enviar solicitud', 'Indica tus datos, la especialidad y el motivo de atención.'],
    ['Destino hospitalario', `La solicitud se dirige al ${HOSPITAL_REFERENCIA}.`],
    ['Mis citas', 'Consulta las solicitudes que registraste.'],
  ];
  return `
    <section class="hero">
      <h1>Reserva tu cita médica sin hacer colas</h1>
      <p>Elige tu distrito y comunidad, consulta el establecimiento de salud y registra tu solicitud para el hospital de Chota.</p>
      <div class="acciones">
        <a class="btn" href="#/centros">Buscar centros</a>
        <a class="btn btn-outline" href="#/registro">Crear cuenta</a>
      </div>
    </section>
    <section>
      <h2 class="titulo-seccion">¿Cómo funciona?</h2>
      <div class="pasos">
        ${pasos.map(([t, d], i) => `
          <div class="paso"><span class="num">${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
    </section>
    <section class="nota" style="margin-top:2rem">
      <strong>Versión demo:</strong> registros y reservas son ficticios y se guardan solo en tu navegador.
      <br>Cuentas de prueba: <code>paciente@demo.com</code> / <code>123456</code> ·
      Doctor: <code>doctor@citasya.com</code> / <code>doctor123</code> ·
      Admin: <code>admin@citasya.com</code> / <code>admin123</code>
    </section>`;
}

function tarjetasCentros(texto = '') {
  const q = texto.trim().toLowerCase();
  const lista = db.centros.filter((c) =>
    !q || [c.nombre, c.ciudad, c.direccion, ...c.especialidades].join(' ').toLowerCase().includes(q)
  );
  if (!lista.length) return '<p class="vacio">No se encontraron centros.</p>';
  return lista.map((c) => {
    const nMedicos = db.medicos.filter((m) => m.centroId === c.id).length;
    return `
      <article class="card">
        <h3>${esc(c.nombre)}</h3>
        <p class="muted">📍 ${esc(c.direccion)}, ${esc(c.ciudad)}</p>
        <div class="chips">${c.especialidades.map((e) => `<span class="chip">${esc(e)}</span>`).join('')}</div>
        <p class="muted">${nMedicos} médico(s)</p>
        <a class="btn" href="#/reservar/${c.id}">Reservar cita</a>
      </article>`;
  }).join('');
}

function vistaCentros(partes = []) {
  const distrito = DISTRITOS_CHOTA.find((d) => d.id === partes[0]);
  const comunidad = distrito?.comunidades.find((c) => c.id === partes[1]);
  const migas = (seleccionada = null) => `
    <nav class="breadcrumbs" aria-label="Ruta de navegación">
      <a href="#/centros">Distritos</a>
      ${distrito ? `<span aria-hidden="true">›</span>${seleccionada
        ? `<a href="#/centros/${distrito.id}">Distrito de ${esc(distrito.nombre)}</a>`
        : `<span aria-current="page">Distrito de ${esc(distrito.nombre)}</span>`}` : ''}
      ${seleccionada ? `<span aria-hidden="true">›</span><span aria-current="page">${esc(seleccionada.nombre)}</span>` : ''}
    </nav>`;

  if (!distrito) {
    return `
      <h1 class="titulo">Centros de salud</h1>
      <p class="muted">Selecciona tu distrito para consultar sus comunidades y establecimientos.</p>
      <div class="grid distritos-grid">${DISTRITOS_CHOTA.map((d) => `
        <a class="card distrito-card" href="#/centros/${d.id}">
          <span class="icono-salud" aria-hidden="true">📍</span>
          <h2>Distrito de ${esc(d.nombre)}</h2>
          <p class="muted">${d.comunidades.length} comunidad(es)</p>
          <span class="btn btn-sm">Ver comunidades</span>
        </a>`).join('')}
      </div>`;
  }

  if (!comunidad) {
    return `
      ${migas()}
      <h1 class="titulo">Comunidades de ${esc(distrito.nombre)}</h1>
      <p class="muted">Selecciona la comunidad que te corresponde.</p>
      <div class="grid">${distrito.comunidades.map((c) => `
        <a class="card comunidad-card" href="#/centros/${distrito.id}/${c.id}">
          <span class="icono-salud" aria-hidden="true">🏥</span>
          <h2>${esc(c.nombre)}</h2>
          <p class="muted">${esc(c.establecimiento)}</p>
          <span class="btn btn-sm">Ver establecimiento</span>
        </a>`).join('')}
      </div>
      <a class="btn btn-outline" href="#/centros">← Regresar a distritos</a>`;
  }

  return `
    ${migas(comunidad)}
    <h1 class="titulo">${esc(comunidad.establecimiento)}</h1>
    <p class="muted">📍 Comunidad de ${esc(comunidad.nombre)}, distrito de ${esc(distrito.nombre)}</p>
    <article class="card establecimiento-card">
      <span class="icono-salud" aria-hidden="true">🏥</span>
      <h2>Información del establecimiento</h2>
      <p><strong>Establecimiento:</strong> ${esc(comunidad.establecimiento)}</p>
      <p><strong>Comunidad:</strong> ${esc(comunidad.nombre)}</p>
      <p><strong>Distrito:</strong> ${esc(distrito.nombre)}</p>
      ${comunidad.categoria ? `<p><strong>Categoría:</strong> ${esc(comunidad.categoria)}</p>` : ''}
      <div class="nota">
        <strong>Solicitud de atención:</strong> indica la especialidad y el profesional que deseas consultar.
        La solicitud será dirigida al ${HOSPITAL_REFERENCIA}; la disponibilidad se confirma en el hospital.
      </div>
      <div class="acciones">
        <a class="btn" href="#/solicitud/${distrito.id}/${comunidad.id}">Solicitar atención hospitalaria</a>
        <a class="btn btn-outline" href="#/centros/${distrito.id}">← Regresar a comunidades</a>
      </div>
    </article>`;
}

function vistaSolicitudAtencion(distritoId, comunidadId) {
  const distrito = DISTRITOS_CHOTA.find((d) => d.id === distritoId);
  const comunidad = distrito?.comunidades.find((c) => c.id === comunidadId);
  if (!distrito || !comunidad) {
    return '<p class="vacio">No se encontró la comunidad seleccionada. <a href="#/centros">Volver a distritos</a></p>';
  }
  const paciente = usuarioActual();
  return `
    <nav class="breadcrumbs" aria-label="Ruta de navegación">
      <a href="#/centros">Distritos</a><span aria-hidden="true">›</span>
      <a href="#/centros/${distrito.id}">Distrito de ${esc(distrito.nombre)}</a><span aria-hidden="true">›</span>
      <a href="#/centros/${distrito.id}/${comunidad.id}">${esc(comunidad.nombre)}</a><span aria-hidden="true">›</span>
      <span aria-current="page">Solicitud</span>
    </nav>
    <h1 class="titulo">Solicitud de atención médica</h1>
    <p class="muted">Destino de la solicitud: <strong>${HOSPITAL_REFERENCIA}</strong></p>
    <form class="form card solicitud-form" data-form="solicitudAtencion"
      data-distrito="${distrito.id}" data-comunidad="${comunidad.id}">
      <fieldset>
        <legend>Procedencia</legend>
        <p><strong>Distrito:</strong> ${esc(distrito.nombre)}</p>
        <p><strong>Comunidad:</strong> ${esc(comunidad.nombre)}</p>
        <p><strong>Centro o puesto de salud:</strong> ${esc(comunidad.establecimiento)}</p>
      </fieldset>
      <fieldset>
        <legend>Datos del paciente</legend>
        <div class="grid-2">
          <label>Nombre completo<input name="nombre" required value="${esc(paciente?.nombre ?? '')}"></label>
          <label>Correo electrónico<input type="email" name="email" required value="${esc(paciente?.email ?? '')}"></label>
          <label>Teléfono<input type="tel" name="telefono" required value="${esc(paciente?.telefono ?? '')}"></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Información médica adicional (opcional)</legend>
        <p class="muted small">Incluye solo la información que consideres relevante. En esta demo se guarda localmente en este navegador.</p>
        <div class="grid-2">
          <label>Fecha de nacimiento<input type="date" name="fechaNacimiento" max="${hoyISO()}"></label>
          <label>Estatura (cm)<input type="number" name="estaturaCm" min="30" max="250" step="0.1" placeholder="Ej. 165"></label>
          <label>Peso (kg)<input type="number" name="pesoKg" min="1" max="500" step="0.1" placeholder="Ej. 68.5"></label>
          <label>Alergias conocidas<textarea name="alergias" rows="2" maxlength="500" placeholder="Si no tienes, puedes dejarlo en blanco"></textarea></label>
          <label>Enfermedades o antecedentes relevantes<textarea name="antecedentes" rows="2" maxlength="1000" placeholder="Enfermedades crónicas, cirugías u otros antecedentes"></textarea></label>
          <label>Medicamentos actuales<textarea name="medicamentos" rows="2" maxlength="500" placeholder="Medicamentos que utilizas actualmente"></textarea></label>
        </div>
      </fieldset>
      <label>Especialidad que solicita
        <input name="especialidad" required maxlength="100" placeholder="Escribe la especialidad que necesitas">
      </label>
      <label>Profesional que desea consultar (opcional)
        <input name="doctor" maxlength="100" placeholder="Nombre del doctor, si lo conoce">
      </label>
      <label>Motivo de atención
        <textarea name="motivo" rows="4" maxlength="1000" required placeholder="Describe brevemente el motivo de tu solicitud"></textarea>
      </label>
      <div class="acciones">
        <button class="btn" type="submit">Enviar solicitud al hospital</button>
        <a class="btn btn-outline" href="#/centros/${distrito.id}/${comunidad.id}">← Regresar al establecimiento</a>
      </div>
      <p class="muted small">La solicitud y los datos médicos se guardan solo en este navegador; no se envían realmente al hospital.</p>
    </form>`;
}

function resumenDatosMedicos(solicitud) {
  const datos = [
    solicitud.fechaNacimiento && `Nacimiento: ${new Date(`${solicitud.fechaNacimiento}T00:00:00`).toLocaleDateString('es-ES')}`,
    solicitud.estaturaCm && `Estatura: ${solicitud.estaturaCm} cm`,
    solicitud.pesoKg && `Peso: ${solicitud.pesoKg} kg`,
    solicitud.alergias && `Alergias: ${solicitud.alergias}`,
    solicitud.antecedentes && `Antecedentes: ${solicitud.antecedentes}`,
    solicitud.medicamentos && `Medicamentos: ${solicitud.medicamentos}`,
  ].filter(Boolean);
  return datos.length ? datos.map(esc).join('<br>') : 'No proporcionados';
}

function tarjetaSolicitudDoctor(solicitud) {
  const fechaMinima = hoyISO();
  return `
    <article class="card solicitud-doctor">
      <h3>${esc(solicitud.nombre)}</h3>
      <p class="muted">${esc(solicitud.email)} · ${esc(solicitud.telefono)}</p>
      <p><strong>Solicita:</strong> ${esc(solicitud.especialidad)}${solicitud.doctor ? ` · Profesional solicitado: ${esc(solicitud.doctor)}` : ''}</p>
      <p><strong>Procedencia:</strong> ${esc(solicitud.distrito)}, ${esc(solicitud.comunidad)} · ${esc(solicitud.establecimiento)}</p>
      <p><strong>Destino:</strong> ${esc(solicitud.hospital)}</p>
      <p><strong>Motivo:</strong> ${esc(solicitud.motivo)}</p>
      <p><strong>Información médica:</strong><br>${resumenDatosMedicos(solicitud)}</p>
      ${solicitud.estado === 'programada' ? `<p class="badge-estado programada">Programada para ${formatoFecha(solicitud.fechaAsignada)} · ${esc(solicitud.horaAsignada)}</p>` : ''}
      <form class="form" data-form="programarReferencia" data-id="${esc(solicitud.id)}">
        <div class="grid-2">
          <label>Fecha de atención
            <input type="date" name="fecha" min="${fechaMinima}" required value="${esc(solicitud.fechaAsignada ?? '')}">
          </label>
          <label>Hora de atención
            <input type="time" name="hora" required value="${esc(solicitud.horaAsignada ?? '')}">
          </label>
        </div>
        <button class="btn" type="submit">${solicitud.estado === 'programada' ? 'Actualizar cita' : 'Asignar fecha y hora'}</button>
      </form>
    </article>`;
}

function vistaDoctor() {
  const pendientes = db.solicitudesAtencion.filter((s) => s.estado !== 'programada');
  const programadas = db.solicitudesAtencion.filter((s) => s.estado === 'programada');
  return `
    <h1 class="titulo">Atención médica</h1>
    <p class="muted">Revisa las solicitudes y asigna una fecha y hora para la atención hospitalaria.</p>
    <section class="seccion">
      <h2 class="titulo-seccion">Solicitudes por programar</h2>
      <div class="grid">${pendientes.map(tarjetaSolicitudDoctor).join('')
        || '<p class="vacio">No hay solicitudes pendientes de programación.</p>'}</div>
    </section>
    <section class="seccion">
      <h2 class="titulo-seccion">Citas programadas</h2>
      <div class="grid">${programadas.map(tarjetaSolicitudDoctor).join('')
        || '<p class="vacio">Aún no has programado citas.</p>'}</div>
    </section>`;
}

function opcionesMedicos(centroId, especialidad) {
  return db.medicos
    .filter((m) => m.centroId === centroId && m.especialidad === especialidad)
    .map((m) => `<option value="${m.id}">${esc(m.nombre)}</option>`)
    .join('');
}

function vistaReservar(centroId) {
  const c = centroPorId(centroId);
  if (!c) return '<p class="vacio">Centro no encontrado. <a href="#/centros">Volver a centros</a></p>';

  const especialidades = [...new Set(db.medicos.filter((m) => m.centroId === c.id).map((m) => m.especialidad))];
  const hoy = hoyISO();
  return `
    <h1 class="titulo">Reservar en ${esc(c.nombre)}</h1>
    <form class="form card reserva" data-form="reservar" data-centro="${c.id}">
      <div class="grid-2">
        <label>Especialidad
          <select name="especialidad">${especialidades.map((e) => `<option>${esc(e)}</option>`).join('')}</select>
        </label>
        <label>Médico
          <select name="medico">${opcionesMedicos(c.id, especialidades[0])}</select>
        </label>
        <label>Fecha
          <input type="date" name="fecha" min="${hoy}" value="${hoy}" required>
        </label>
      </div>
      <fieldset>
        <legend>Horarios disponibles</legend>
        <div id="horas" class="horas"></div>
      </fieldset>
      <div><button class="btn" type="submit">Solicitar cita</button></div>
      <p class="muted small">La cita quedará pendiente hasta que el centro la apruebe.</p>
    </form>`;
}

// Muestra los horarios libres según médico y fecha
function actualizarHoras() {
  const form = document.querySelector('form[data-form="reservar"]');
  if (!form) return;
  const cont = $('#horas');
  const medico = medicoPorId(form.elements.medico.value);
  const fecha = form.elements.fecha.value;

  if (!medico) { cont.innerHTML = '<p class="muted">Este centro no tiene médicos para esa especialidad.</p>'; return; }
  if (!fecha) { cont.innerHTML = '<p class="muted">Elige una fecha.</p>'; return; }
  if (!medico.dias.includes(diaSemana(fecha))) {
    cont.innerHTML = `<p class="muted">${esc(medico.nombre)} no atiende ese día. Elige otra fecha.</p>`;
    return;
  }
  const libres = horasDisponibles(medico, fecha);
  if (!libres.length) { cont.innerHTML = '<p class="muted">No hay horarios libres para este día.</p>'; return; }
  cont.innerHTML = libres.map((h, i) => `
    <label class="slot"><input type="radio" name="hora" value="${h}" ${i === 0 ? 'checked' : ''} required><span>${h}</span></label>`
  ).join('');
}

const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente de aprobación',
  aprobada: 'Aprobada',
  programada: 'Cita programada',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
  realizada: 'Realizada',
};

function tarjetaCita(c, esProxima) {
  const m = medicoPorId(c.medicoId);
  const ce = centroPorId(c.centroId);
  const estado = esProxima ? c.estado : (c.estado === 'aprobada' || c.estado === 'programada' ? 'realizada' : c.estado);
  const motivo = c.motivoRechazo ? `<div class="motivo">Motivo: ${esc(c.motivoRechazo)}</div>` : '';

  return `
    <article class="card cita">
      <div><strong>${esc(c.especialidad)}</strong> · ${esc(c.medicoNombre ?? m?.nombre ?? 'Médico no disponible')}</div>
      <div class="muted">🏥 ${esc(c.centroNombre ?? ce?.nombre ?? '—')}</div>
      <div>📅 ${formatoFecha(c.fecha)} · 🕒 ${c.hora}</div>
      ${motivo}
      <div class="fila">
        <span class="badge-estado ${estado}">${ETIQUETAS_ESTADO[estado]}</span>
        ${esProxima && !c.esReferenciaHospital ? `<button class="btn btn-sm btn-danger" data-action="cancelarCita" data-id="${c.id}">Cancelar</button>` : ''}
      </div>
    </article>`;
}

function calendarioCitas(citas, citasProximas) {
  const referenciaCita = citasProximas[0] || citas[0];
  const referencia = referenciaCita ? new Date(`${referenciaCita.fecha}T00:00:00`) : new Date();
  const anio = referencia.getFullYear();
  const mes = referencia.getMonth();
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();
  const desplazamiento = (new Date(anio, mes, 1).getDay() + 6) % 7;
  const citasPorDia = new Map();
  citas.forEach((c) => citasPorDia.set(c.fecha, (citasPorDia.get(c.fecha) || 0) + 1));
  const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const celdasVacias = Array.from({ length: desplazamiento }, () => '<span class="dia-vacio" aria-hidden="true"></span>').join('');
  const celdasDias = Array.from({ length: diasEnMes }, (_, indice) => {
    const dia = indice + 1;
    const fecha = `${anio}-${pad(mes + 1)}-${pad(dia)}`;
    const cantidad = citasPorDia.get(fecha) || 0;
    return `<div class="dia-calendario ${cantidad ? 'dia-con-cita' : ''}" ${cantidad ? `aria-label="${fecha}: ${cantidad} cita(s)"` : ''}>
      <span class="numero-dia">${dia}</span>
      ${cantidad ? `<span class="marca-cita">${cantidad} cita${cantidad > 1 ? 's' : ''}</span>` : ''}
    </div>`;
  }).join('');
  const citasDelMes = citas.filter((c) => {
    const fecha = new Date(`${c.fecha}T00:00:00`);
    return fecha.getFullYear() === anio && fecha.getMonth() === mes;
  });

  return `
    <div class="agenda-calendario">
      <h3>${referencia.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</h3>
      <div class="calendario-grid dias-semana">${diasSemana.map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="calendario-grid">${celdasVacias}${celdasDias}</div>
      <div class="calendario-leyenda"><span aria-hidden="true"></span>Día con cita</div>
      ${citasDelMes.length ? `<div class="calendario-agenda">
        ${citasDelMes.map((c) => {
          const medico = medicoPorId(c.medicoId);
          return `<div class="evento-calendario">
            <strong>${formatoFecha(c.fecha)} · ${esc(c.hora)}</strong>
            <span>${esc(c.especialidad)}${c.medicoNombre ? ` · ${esc(c.medicoNombre)}` : medico ? ` · ${esc(medico.nombre)}` : ''}</span>
            ${c.centroNombre ? `<span class="muted">${esc(c.centroNombre)}</span>` : ''}
          </div>`;
        }).join('')}
      </div>` : '<p class="muted small">Cuando reserves una cita, aparecerá aquí su día y horario.</p>'}
      ${citasProximas.length ? `<aside class="recordatorio-demo">
        <strong>🔔 Recordatorio de demostración</strong>
        <span>El día de tu cita recibirás un aviso tipo chat en pantalla. Es solo dentro de la web, no llega al celular ni al correo.</span>
      </aside>` : ''}
    </div>`;
}

function datosCalendarioPaciente(pacienteId) {
  const citasRegistradas = db.citas.filter((c) => c.pacienteId === pacienteId);
  const citasHospitalarias = db.solicitudesAtencion
    .filter((s) => s.pacienteId === pacienteId && s.estado === 'programada' && s.fechaAsignada && s.horaAsignada)
    .map((s) => ({
      id: `referencia-${s.id}`,
      pacienteId,
      especialidad: s.especialidad,
      fecha: s.fechaAsignada,
      hora: s.horaAsignada,
      estado: 'programada',
      centroNombre: s.hospital,
      medicoNombre: s.doctorAsignado || 'Equipo médico del hospital',
      esReferenciaHospital: true,
    }));
  const citas = citasRegistradas.concat(citasHospitalarias);
  const ahora = `${hoyISO()} ${ahoraHHMM()}`;
  const proximas = citas
    .filter((c) => esActiva(c) && claveCita(c) >= ahora)
    .sort((a, b) => claveCita(a).localeCompare(claveCita(b)));
  const citasCalendario = citas.filter((c) => c.estado !== 'cancelada' && c.estado !== 'rechazada');
  return { citas, proximas, citasCalendario };
}

function vistaRecordatorios() {
  const u = usuarioActual();
  const { proximas, citasCalendario } = datosCalendarioPaciente(u.id);
  return `
    <h1 class="titulo">Recordatorios</h1>
    <p class="muted">Consulta las fechas de tus citas y los recordatorios visuales previstos.</p>
    <section class="seccion">
      <h2 class="titulo-seccion">Calendario de citas</h2>
      ${calendarioCitas(citasCalendario, proximas)}
    </section>
    <section class="seccion">
      <h2 class="titulo-seccion">Próximos recordatorios</h2>
      ${proximas.length ? `<div class="grid">${proximas.map((c) => {
        const medico = medicoPorId(c.medicoId);
        const centro = centroPorId(c.centroId);
        return `<article class="card recordatorio-cita">
          <strong>${formatoFecha(c.fecha)} · ${esc(c.hora)}</strong>
          <span>${esc(c.especialidad)}${c.medicoNombre ? ` · ${esc(c.medicoNombre)}` : medico ? ` · ${esc(medico.nombre)}` : ''}</span>
          <span class="muted">${esc(c.centroNombre ?? centro?.nombre ?? 'Establecimiento no disponible')}</span>
          <span class="badge-estado pendiente">Recordatorio visual</span>
        </article>`;
      }).join('')}</div>` : '<p class="vacio">No tienes citas próximas para recordar.</p>'}
    </section>`;
}

function vistaMisCitas() {
  const u = usuarioActual();
  const { citas: mias, proximas } = datosCalendarioPaciente(u.id);
  const misSolicitudes = db.solicitudesAtencion.filter((s) => s.pacienteId === u.id)
    .sort((a, b) => b.creada.localeCompare(a.creada));
  const historial = mias
    .filter((c) => !proximas.includes(c))
    .sort((a, b) => claveCita(b).localeCompare(claveCita(a)));
  const notifs = db.notificaciones.filter((n) => n.userId === u.id).slice(0, 8);

  return `
    <h1 class="titulo">Mis citas</h1>
    <section class="seccion">
      <h2 class="titulo-seccion">Próximas citas</h2>
      <div class="grid">${proximas.map((c) => tarjetaCita(c, true)).join('')
        || '<p class="vacio">No tienes citas próximas. <a href="#/centros">Solicita una aquí</a>.</p>'}</div>
    </section>
    <section class="seccion">
      <h2 class="titulo-seccion">Historial</h2>
      <div class="grid">${historial.map((c) => tarjetaCita(c, false)).join('')
        || '<p class="vacio">Aún no tienes historial.</p>'}</div>
    </section>
    <section class="seccion">
      <h2 class="titulo-seccion">Solicitudes al ${HOSPITAL_REFERENCIA}</h2>
      <div class="grid">${misSolicitudes.map((s) => `
        <article class="card cita">
          <div><strong>${esc(s.especialidad)}</strong>${s.doctor ? ` · ${esc(s.doctor)}` : ''}</div>
          <div class="muted">🏥 ${esc(s.hospital)}</div>
          <div>📍 ${esc(s.distrito)}, ${esc(s.comunidad)} · ${esc(s.establecimiento)}</div>
          <div><strong>Motivo:</strong> ${esc(s.motivo)}</div>
          <div><strong>Información médica:</strong><br>${resumenDatosMedicos(s)}</div>
          ${s.fechaAsignada && s.horaAsignada ? `<div><strong>Cita asignada:</strong> ${formatoFecha(s.fechaAsignada)} · ${esc(s.horaAsignada)}</div>` : ''}
          <span class="badge-estado ${s.estado === 'programada' ? 'programada' : 'pendiente'}">${s.estado === 'programada' ? 'Cita programada' : 'Registrada'}</span>
        </article>`).join('') || '<p class="vacio">Aún no has enviado solicitudes de atención hospitalaria.</p>'}
      </div>
    </section>
    <section class="seccion">
      <h2 class="titulo-seccion">Notificaciones</h2>
      ${notifs.length
        ? notifs.map((n) => `
            <div class="notif ${n.leida ? '' : 'nueva'}">
              <span>${esc(n.mensaje)}</span>
              <small>${new Date(n.fecha).toLocaleString('es-ES')}</small>
            </div>`).join('')
          + '<button class="btn btn-sm btn-outline" data-action="leerNotifs">Marcar como leídas</button>'
        : '<p class="muted">Sin notificaciones.</p>'}
    </section>`;
}

function vistaLogin() {
  return `
    <div class="auth card">
      <h1 class="titulo">Iniciar sesión</h1>
      <form class="form" data-form="login">
        <label>DNI<input name="dni" required inputmode="numeric" pattern="[0-9]{8}" maxlength="8" placeholder="8 dígitos"></label>
        <label>Contraseña<input type="password" name="password" required></label>
        <button class="btn" type="submit">Entrar</button>
      </form>
      <p class="muted">¿No tienes cuenta? <a href="#/registro">Regístrate</a></p>
      <p class="muted small">Paciente demo: DNI 12345678 / 123456<br>Doctor demo: DNI 00000002 / doctor123<br><em>DNI ficticios, solo para el proyecto académico.</em></p>
    </div>`;
}

function vistaRegistro() {
  return `
    <div class="auth card">
      <h1 class="titulo">Crear cuenta</h1>
      <form class="form" data-form="registro">
        <label>Nombre completo<input name="nombre" required></label>
        <label>DNI<input name="dni" required inputmode="numeric" pattern="[0-9]{8}" maxlength="8" placeholder="8 dígitos"></label>
        <label>Correo (opcional)<input type="email" name="email"></label>
        <label>Teléfono<input type="tel" name="telefono"></label>
        <label>Contraseña (mín. 6 caracteres)<input type="password" name="password" minlength="6" required></label>
        <label>Repite la contraseña<input type="password" name="password2" minlength="6" required></label>
        <button class="btn" type="submit">Registrarme</button>
      </form>
      <p class="muted">¿Ya tienes cuenta? <a href="#/login">Inicia sesión</a></p>
    </div>`;
}

/* ---------- 6.1 Administración ---------- */
let adminTab = 'resumen';
let editMedicoId = null;
let editCentroId = null;

function tablaHTML(columnas, filas) {
  return `<div class="tabla-wrap"><table>
    <thead><tr>${columnas.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
    <tbody>${filas || `<tr><td colspan="${columnas.length}" class="muted">Sin registros.</td></tr>`}</tbody>
  </table></div>`;
}
const tarjetaStat = (n, l) => `<div class="stat"><strong>${n}</strong><span>${l}</span></div>`;

function adminResumen() {
  const pacientes = db.usuarios.filter((u) => u.rol === 'paciente').length;
  const pendientes = db.citas.filter((c) => c.estado === 'pendiente').length;
  const aprobadas = db.citas.filter((c) => c.estado === 'aprobada').length;
  const referencias = db.solicitudesAtencion.length;
  return `<div class="stats">
    ${tarjetaStat(pacientes, 'Pacientes')}
    ${tarjetaStat(db.medicos.length, 'Médicos')}
    ${tarjetaStat(db.centros.length, 'Establecimientos')}
    ${tarjetaStat(pendientes, 'Solicitudes pendientes')}
    ${tarjetaStat(referencias, 'Referencias al hospital')}
    ${tarjetaStat(aprobadas, 'Citas aprobadas')}
  </div>`;
}

function adminReferencias() {
  const filas = db.solicitudesAtencion.slice().sort((a, b) => b.creada.localeCompare(a.creada))
    .map((s) => `<tr>
      <td>${esc(s.nombre)}<br><small class="muted">${esc(s.email)} · ${esc(s.telefono)}</small></td>
      <td>${esc(s.especialidad)}${s.doctor ? `<br><small class="muted">Solicita: ${esc(s.doctor)}</small>` : ''}</td>
      <td>${esc(s.distrito)} · ${esc(s.comunidad)}<br><small class="muted">${esc(s.establecimiento)}</small></td>
      <td>${resumenDatosMedicos(s)}</td>
      <td>${esc(s.motivo)}</td>
      <td>${s.estado === 'programada' ? `Programada<br>${formatoFecha(s.fechaAsignada)} · ${esc(s.horaAsignada)}` : 'Por programar'}</td>
      <td>${new Date(s.creada).toLocaleString('es-ES')}</td>
    </tr>`).join('');
  return tablaHTML(['Paciente', 'Especialidad', 'Procedencia', 'Información médica', 'Motivo', 'Atención', 'Fecha de solicitud'], filas);
}

function adminSolicitudes() {
  const pendientes = db.citas
    .filter((c) => c.estado === 'pendiente')
    .sort((a, b) => claveCita(a).localeCompare(claveCita(b)));
  const filas = pendientes.map((c) => {
    const p = usuarioPorId(c.pacienteId);
    const m = medicoPorId(c.medicoId);
    const ce = centroPorId(c.centroId);
    return `<tr>
      <td>${esc(p?.nombre ?? '—')}</td>
      <td>${esc(m?.nombre ?? '—')}<br><small class="muted">${esc(c.especialidad)}</small></td>
      <td>${esc(ce?.nombre ?? '—')}</td>
      <td>${formatoFecha(c.fecha)}<br>${c.hora}</td>
      <td class="acc">
        <button class="btn btn-sm btn-ok" data-action="aprobarCita" data-id="${c.id}">Aprobar</button>
        <button class="btn btn-sm btn-danger" data-action="rechazarCita" data-id="${c.id}">Rechazar</button>
      </td></tr>`;
  }).join('');
  return tablaHTML(['Paciente', 'Médico', 'Establecimiento', 'Fecha y hora', ''], filas);
}

function adminPacientes() {
  const filas = db.usuarios.filter((u) => u.rol === 'paciente').map((u) => `
    <tr>
      <td>${esc(u.nombre)}</td>
      <td>${esc(u.email)}</td>
      <td>${esc(u.telefono)}</td>
      <td>${db.citas.filter((c) => c.pacienteId === u.id && esActiva(c)).length}</td>
      <td class="acc"><button class="btn btn-sm btn-danger" data-action="delPaciente" data-id="${u.id}">Eliminar</button></td>
    </tr>`).join('');
  return tablaHTML(['Nombre', 'Correo', 'Teléfono', 'Citas activas', ''], filas);
}

function adminMedicos() {
  const ed = editMedicoId ? medicoPorId(editMedicoId) : null;
  const diasSel = ed?.dias ?? [1, 2, 3, 4, 5];
  const checks = [1, 2, 3, 4, 5, 6, 0].map((d) => `
    <label class="check"><input type="checkbox" name="dias" value="${d}" ${diasSel.includes(d) ? 'checked' : ''}> ${DIAS_SEMANA[d]}</label>`).join('');
  const centroOpts = db.centros.map((c) => `<option value="${c.id}" ${ed?.centroId === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');
  const espOpts = todasEspecialidades().map((e) => `<option ${ed?.especialidad === e ? 'selected' : ''}>${esc(e)}</option>`).join('');
  const durOpts = [15, 20, 30, 45, 60].map((d) => `<option value="${d}" ${(ed?.duracion ?? 30) === d ? 'selected' : ''}>${d} min</option>`).join('');

  const filas = db.medicos.map((m) => {
    const ce = centroPorId(m.centroId);
    const dias = m.dias.slice().sort((a, b) => (a || 7) - (b || 7)).map((d) => DIAS_SEMANA[d]).join(', ');
    return `<tr>
      <td>${esc(m.nombre)}</td>
      <td>${esc(m.especialidad)}</td>
      <td>${esc(ce?.nombre ?? '—')}</td>
      <td>${dias}</td>
      <td>${m.inicio} – ${m.fin} (${m.duracion} min)</td>
      <td class="acc">
        <button class="btn btn-sm btn-outline" data-action="editMedico" data-id="${m.id}">Editar</button>
        <button class="btn btn-sm btn-danger" data-action="delMedico" data-id="${m.id}">Eliminar</button>
      </td></tr>`;
  }).join('');

  return `
    <h3 class="titulo-seccion">${ed ? 'Editar médico y horario' : 'Agregar médico'}</h3>
    <form class="form card" data-form="medico">
      <input type="hidden" name="id" value="${ed?.id ?? ''}">
      <div class="grid-2">
        <label>Nombre<input name="nombre" required value="${esc(ed?.nombre ?? '')}"></label>
        <label>Especialidad<select name="especialidad">${espOpts}</select></label>
        <label>Establecimiento<select name="centroId">${centroOpts}</select></label>
        <label>Duración de cada cita<select name="duracion">${durOpts}</select></label>
        <label>Inicio de atención<input type="time" name="inicio" required value="${ed?.inicio ?? '09:00'}"></label>
        <label>Fin de atención<input type="time" name="fin" required value="${ed?.fin ?? '13:00'}"></label>
      </div>
      <fieldset><legend>Días de atención</legend><div class="checks">${checks}</div></fieldset>
      <div class="fila">
        <button class="btn" type="submit">${ed ? 'Guardar cambios' : 'Agregar médico'}</button>
        ${ed ? '<button type="button" class="btn btn-outline" data-action="cancelarEdicion">Cancelar edición</button>' : ''}
      </div>
    </form>
    <div class="admin-bloque"></div>
    ${tablaHTML(['Nombre', 'Especialidad', 'Establecimiento', 'Días', 'Horario', ''], filas)}`;
}

function adminCentros() {
  const ed = editCentroId ? centroPorId(editCentroId) : null;
  const filas = db.centros.map((c) => `<tr>
      <td>${esc(c.nombre)}</td>
      <td>${esc(c.direccion)}, ${esc(c.ciudad)}</td>
      <td>${c.especialidades.map((e) => esc(e)).join(', ')}</td>
      <td>${db.medicos.filter((m) => m.centroId === c.id).length}</td>
      <td class="acc">
        <button class="btn btn-sm btn-outline" data-action="editCentro" data-id="${c.id}">Editar</button>
        <button class="btn btn-sm btn-danger" data-action="delCentro" data-id="${c.id}">Eliminar</button>
      </td></tr>`).join('');

  return `
    <h3 class="titulo-seccion">${ed ? 'Editar establecimiento' : 'Agregar establecimiento'}</h3>
    <form class="form card" data-form="centro">
      <input type="hidden" name="id" value="${ed?.id ?? ''}">
      <div class="grid-2">
        <label>Nombre<input name="nombre" required value="${esc(ed?.nombre ?? '')}"></label>
        <label>Dirección<input name="direccion" value="${esc(ed?.direccion ?? '')}"></label>
        <label>Ciudad<input name="ciudad" value="${esc(ed?.ciudad ?? '')}"></label>
        <label>Especialidades (separadas por coma)<input name="especialidades" required value="${esc(ed?.especialidades.join(', ') ?? '')}"></label>
      </div>
      <div class="fila">
        <button class="btn" type="submit">${ed ? 'Guardar cambios' : 'Agregar establecimiento'}</button>
        ${ed ? '<button type="button" class="btn btn-outline" data-action="cancelarEdicion">Cancelar edición</button>' : ''}
      </div>
    </form>
    <div class="admin-bloque"></div>
    ${tablaHTML(['Nombre', 'Dirección', 'Especialidades', 'Médicos', ''], filas)}`;
}

function adminReservas() {
  const filas = [...db.citas]
    .sort((a, b) => claveCita(b).localeCompare(claveCita(a)))
    .map((c) => {
      const p = usuarioPorId(c.pacienteId);
      const m = medicoPorId(c.medicoId);
      const ce = centroPorId(c.centroId);
      let acciones = '';
      if (c.estado === 'pendiente') {
        acciones = `<button class="btn btn-sm btn-ok" data-action="aprobarCita" data-id="${c.id}">Aprobar</button>
                    <button class="btn btn-sm btn-danger" data-action="rechazarCita" data-id="${c.id}">Rechazar</button>`;
      } else if (c.estado === 'aprobada') {
        acciones = `<button class="btn btn-sm btn-danger" data-action="adminCancelarCita" data-id="${c.id}">Cancelar</button>`;
      }
      return `<tr>
        <td>${esc(p?.nombre ?? '—')}</td>
        <td>${esc(m?.nombre ?? '—')}<br><small class="muted">${esc(c.especialidad)}</small></td>
        <td>${esc(ce?.nombre ?? '—')}</td>
        <td>${c.fecha}<br>${c.hora}</td>
        <td><span class="badge-estado ${c.estado}">${ETIQUETAS_ESTADO[c.estado]}</span></td>
        <td class="acc">${acciones}</td>
      </tr>`;
    }).join('');
  return tablaHTML(['Paciente', 'Médico', 'Establecimiento', 'Fecha y hora', 'Estado', ''], filas);
}

const CONTENIDO_ADMIN = {
  resumen: adminResumen,
  solicitudes: adminSolicitudes,
  referencias: adminReferencias,
  pacientes: adminPacientes,
  medicos: adminMedicos,
  centros: adminCentros,
  reservas: adminReservas,
};

function vistaAdmin() {
  const pendientes = db.citas.filter((c) => c.estado === 'pendiente').length;
  const tabsAdmin = [
    ['resumen', 'Resumen'],
    ['solicitudes', `Solicitudes${pendientes ? ` (${pendientes})` : ''}`],
    ['referencias', `Referencias al hospital${db.solicitudesAtencion.length ? ` (${db.solicitudesAtencion.length})` : ''}`],
    ['pacientes', 'Pacientes'],
    ['medicos', 'Médicos y horarios'],
    ['centros', 'Establecimientos'],
    ['reservas', 'Reservas'],
  ];
  const tabs = `<nav class="tabs">${tabsAdmin.map(([k, l]) =>
    `<button class="tab ${adminTab === k ? 'activa' : ''}" data-action="adminTab" data-tab="${k}">${l}</button>`).join('')}</nav>`;
  return `<h1 class="titulo">Panel de administración</h1>${tabs}${CONTENIDO_ADMIN[adminTab]()}`;
}

const vistas = {
  inicio: vistaInicio,
  centros: vistaCentros,
  solicitud: vistaSolicitudAtencion,
  reservar: vistaReservar,
  login: vistaLogin,
  registro: vistaRegistro,
  'mis-citas': vistaMisCitas,
  recordatorios: vistaRecordatorios,
  doctor: vistaDoctor,
  admin: vistaAdmin,
};
const RUTAS_PROTEGIDAS = ['reservar', 'solicitud', 'mis-citas', 'recordatorios', 'doctor', 'admin'];

/* ---------- 7. Render y enrutado (hash) ---------- */
function render() {
  const partes = location.hash.replace(/^#\/?/, '').split('/');
  let ruta = partes[0] || 'inicio';
  if (!(ruta in vistas)) ruta = 'inicio';
  const u = usuarioActual();

  if (RUTAS_PROTEGIDAS.includes(ruta) && !u) {
    if (ruta === 'solicitud') localStorage.setItem('citasya_ruta_pendiente', location.hash);
    toast('Inicia sesión para continuar.');
    return ir('#/login');
  }
  if ((ruta === 'admin' && u.rol !== 'admin')
    || (ruta === 'recordatorios' && u.rol !== 'paciente')
    || (ruta === 'doctor' && u.rol !== 'doctor')) {
    const mensaje = ruta === 'admin' ? 'Acceso solo para administradores.'
      : ruta === 'doctor' ? 'Acceso solo para doctores.'
        : 'Acceso solo para pacientes.';
    toast(mensaje);
    return ir('#/inicio');
  }
  if ((ruta === 'login' || ruta === 'registro') && u) {
    return ir(u.rol === 'admin' ? '#/admin' : u.rol === 'doctor' ? '#/doctor' : '#/mis-citas');
  }

  sincronizarRecordatorioHoy(u);
  renderNav();
  $('#app').innerHTML = vistas[ruta](ruta === 'centros' ? partes.slice(1) : partes[1], partes[2]);
  renderAvisos();
  if (ruta === 'reservar') actualizarHoras();
  window.scrollTo(0, 0);
}

/* ---------- 8. Acciones de botones (data-action) ---------- */
const acciones = {
  logout() {
    localStorage.removeItem(SESSION_KEY);
    toast('Sesión cerrada.');
    ir('#/inicio');
  },

  // El paciente cierra un globo de aviso (queda marcado como leído)
  cerrarAviso(el) {
    const n = db.notificaciones.find((x) => x.id === el.dataset.id);
    if (n) { n.leida = true; guardarDB(); }
    render();
  },

  // Paciente cancela su propia cita (pendiente o aprobada)
  cancelarCita(el) {
    const c = citaPorId(el.dataset.id);
    if (!c || !esActiva(c) || !confirm('¿Seguro que quieres cancelar esta cita?')) return;
    c.estado = 'cancelada';
    guardarDB();
    notificar(c.pacienteId, `Cancelaste tu cita de ${c.especialidad} del ${formatoFecha(c.fecha)} a las ${c.hora}.`);
    toast('Cita cancelada.');
    render();
  },

  leerNotifs() {
    const u = usuarioActual();
    db.notificaciones.forEach((n) => { if (n.userId === u.id) n.leida = true; });
    guardarDB();
    render();
  },

  adminTab(el) {
    adminTab = el.dataset.tab;
    editMedicoId = null;
    editCentroId = null;
    render();
  },

  // Admin aprueba una solicitud pendiente
  aprobarCita(el) {
    const c = citaPorId(el.dataset.id);
    if (!c || c.estado !== 'pendiente') return;
    c.estado = 'aprobada';
    guardarDB();
    const m = medicoPorId(c.medicoId);
    notificar(c.pacienteId, `Tu cita de ${c.especialidad} con ${m?.nombre ?? 'el médico'} el ${formatoFecha(c.fecha)} a las ${c.hora} fue APROBADA.`);
    toast('Cita aprobada.');
    render();
  },

  // Admin rechaza una solicitud pendiente (libera la hora)
  rechazarCita(el) {
    const c = citaPorId(el.dataset.id);
    if (!c || c.estado !== 'pendiente') return;
    const motivo = prompt('Motivo del rechazo (opcional):', '');
    if (motivo === null) return; // el admin canceló el diálogo
    c.estado = 'rechazada';
    c.motivoRechazo = motivo.trim();
    guardarDB();
    notificar(c.pacienteId, `Tu solicitud de cita de ${c.especialidad} del ${formatoFecha(c.fecha)} a las ${c.hora} fue RECHAZADA.` +
      (c.motivoRechazo ? ` Motivo: ${c.motivoRechazo}` : ''));
    toast('Solicitud rechazada.');
    render();
  },

  // Admin cancela una cita ya aprobada (o pendiente)
  adminCancelarCita(el) {
    const c = citaPorId(el.dataset.id);
    if (!c || !esActiva(c) || !confirm('¿Cancelar esta cita?')) return;
    c.estado = 'cancelada';
    guardarDB();
    notificar(c.pacienteId, 'El centro canceló una de tus citas. Revisa tu sección "Mis citas".');
    toast('Cita cancelada.');
    render();
  },

  delPaciente(el) {
    const u = usuarioPorId(el.dataset.id);
    if (!u || !confirm(`¿Eliminar a ${u.nombre}? Se borrarán también sus citas.`)) return;
    db.citas = db.citas.filter((c) => c.pacienteId !== u.id);
    db.solicitudesAtencion = db.solicitudesAtencion.filter((s) => s.pacienteId !== u.id);
    db.notificaciones = db.notificaciones.filter((n) => n.userId !== u.id);
    db.usuarios = db.usuarios.filter((x) => x.id !== u.id);
    guardarDB();
    toast('Paciente eliminado.');
    render();
  },

  editMedico(el) { editMedicoId = el.dataset.id; render(); },

  delMedico(el) {
    const m = medicoPorId(el.dataset.id);
    if (!m || !confirm(`¿Eliminar a ${m.nombre}? Sus citas activas se cancelarán.`)) return;
    cancelarCitas((c) => c.medicoId === m.id,
      `Tu cita con ${m.nombre} fue cancelada porque el médico ya no atiende.`);
    db.medicos = db.medicos.filter((x) => x.id !== m.id);
    guardarDB();
    editMedicoId = null;
    toast('Médico eliminado.');
    render();
  },

  editCentro(el) { editCentroId = el.dataset.id; render(); },

  delCentro(el) {
    const c = centroPorId(el.dataset.id);
    if (!c || !confirm(`¿Eliminar "${c.nombre}"? Se borrarán sus médicos y se cancelarán sus citas activas.`)) return;
    cancelarCitas((ci) => ci.centroId === c.id,
      'Tu cita fue cancelada porque el establecimiento ya no está disponible.');
    db.medicos = db.medicos.filter((m) => m.centroId !== c.id);
    db.centros = db.centros.filter((x) => x.id !== c.id);
    guardarDB();
    editCentroId = null;
    toast('Establecimiento eliminado.');
    render();
  },

  cancelarEdicion() { editMedicoId = null; editCentroId = null; render(); },
};

/* ---------- 9. Formularios (data-form) ---------- */
const formularios = {
  login(f) {
    const dni = String(f.get('dni')).trim();
    if (!/^\d{8}$/.test(dni)) return toast('El DNI debe tener 8 dígitos.');
    const u = db.usuarios.find((x) => x.dni === dni && x.password === String(f.get('password')));
    if (!u) return toast('DNI o contraseña incorrectos.');
    localStorage.setItem(SESSION_KEY, u.id);
    toast(`Bienvenido, ${u.nombre}`);
    const rutaPendiente = localStorage.getItem('citasya_ruta_pendiente');
    localStorage.removeItem('citasya_ruta_pendiente');
    ir(u.rol === 'admin' ? '#/admin' : u.rol === 'doctor' ? '#/doctor' : (rutaPendiente || '#/mis-citas'));
  },

  registro(f) {
    const nombre = String(f.get('nombre')).trim();
    const dni = String(f.get('dni')).trim();
    const email = String(f.get('email')).trim().toLowerCase();
    const password = String(f.get('password'));
    if (!/^\d{8}$/.test(dni)) return toast('El DNI debe tener 8 dígitos.');
    if (password.length < 6) return toast('La contraseña debe tener al menos 6 caracteres.');
    if (password !== String(f.get('password2'))) return toast('Las contraseñas no coinciden.');
    if (db.usuarios.some((x) => x.dni === dni)) return toast('Ya existe una cuenta con ese DNI.');
    const nuevo = { id: uid(), nombre, dni, email, telefono: String(f.get('telefono')).trim(), password, rol: 'paciente' };
    db.usuarios.push(nuevo);
    notificar(nuevo.id, '¡Bienvenido a CitasYA! Ya puedes buscar y solicitar citas.');
    guardarDB();
    localStorage.setItem(SESSION_KEY, nuevo.id);
    toast('Cuenta creada con éxito.');
    ir('#/mis-citas');
  },

  // El paciente solicita la cita: queda "pendiente" hasta que el admin la apruebe
  reservar(f) {
    const u = usuarioActual();
    if (!u) return ir('#/login');
    const medico = medicoPorId(f.get('medico'));
    const fecha = f.get('fecha');
    const hora = f.get('hora');
    if (!medico || !fecha || !hora) return toast('Completa todos los campos y elige un horario.');
    if (!horasDisponibles(medico, fecha).includes(hora)) {
      toast('Ese horario ya no está disponible.');
      return actualizarHoras();
    }
    if (db.citas.some((c) => esActiva(c) && c.pacienteId === u.id && c.fecha === fecha && c.hora === hora)) {
      return toast('Ya tienes otra cita a esa misma hora.');
    }
    db.citas.push({
      id: uid(), pacienteId: u.id, centroId: medico.centroId, medicoId: medico.id,
      especialidad: medico.especialidad, fecha, hora, estado: 'pendiente', creada: new Date().toISOString(),
    });
    const centro = centroPorId(medico.centroId);
    notificar(u.id, `Solicitud enviada: ${medico.nombre} (${medico.especialidad}) en ${centro.nombre}, el ${formatoFecha(fecha)} a las ${hora}. Queda pendiente de aprobación.`);
    toast('Solicitud enviada. Te avisaremos cuando sea aprobada.');
    ir('#/mis-citas');
  },

  solicitudAtencion(f, formulario) {
    const paciente = usuarioActual();
    if (!paciente) return ir('#/login');
    const distrito = DISTRITOS_CHOTA.find((d) => d.id === formulario.dataset.distrito);
    const comunidad = distrito?.comunidades.find((c) => c.id === formulario.dataset.comunidad);
    if (!distrito || !comunidad) return toast('No se encontró el establecimiento seleccionado.');

    const nombre = String(f.get('nombre')).trim();
    const email = String(f.get('email')).trim();
    const telefono = String(f.get('telefono')).trim();
    const fechaNacimiento = String(f.get('fechaNacimiento')).trim();
    const estaturaCm = String(f.get('estaturaCm')).trim();
    const pesoKg = String(f.get('pesoKg')).trim();
    const alergias = String(f.get('alergias')).trim();
    const antecedentes = String(f.get('antecedentes')).trim();
    const medicamentos = String(f.get('medicamentos')).trim();
    const especialidad = String(f.get('especialidad')).trim();
    const doctor = String(f.get('doctor')).trim();
    const motivo = String(f.get('motivo')).trim();
    if (!nombre || !email || !telefono || !especialidad || !motivo) {
      return toast('Completa los datos del paciente, la especialidad y el motivo de atención.');
    }

    db.solicitudesAtencion.push({
      id: uid(), pacienteId: paciente.id, nombre, email, telefono,
      distrito: distrito.nombre, comunidad: comunidad.nombre,
      establecimiento: comunidad.establecimiento, hospital: HOSPITAL_REFERENCIA,
      fechaNacimiento, estaturaCm, pesoKg, alergias, antecedentes, medicamentos,
      especialidad, doctor, motivo, estado: 'registrada', creada: new Date().toISOString(),
    });
    guardarDB();
    notificar(paciente.id, `Tu solicitud de ${especialidad} fue registrada para ${HOSPITAL_REFERENCIA}.`);
    toast('Solicitud registrada para el hospital.');
    ir('#/mis-citas');
  },

  programarReferencia(f, formulario) {
    const doctor = usuarioActual();
    if (!doctor || doctor.rol !== 'doctor') return ir('#/login');
    const solicitud = db.solicitudesAtencion.find((s) => s.id === formulario.dataset.id);
    if (!solicitud) return toast('No se encontró la solicitud seleccionada.');

    const fecha = String(f.get('fecha')).trim();
    const hora = String(f.get('hora')).trim();
    if (!fecha || !hora) return toast('Selecciona la fecha y la hora de atención.');
    if (fecha < hoyISO() || (fecha === hoyISO() && hora <= ahoraHHMM())) {
      return toast('La atención debe programarse para una fecha y hora futuras.');
    }

    const actualizada = solicitud.estado === 'programada';
    solicitud.fechaAsignada = fecha;
    solicitud.horaAsignada = hora;
    solicitud.doctorAsignado = doctor.nombre;
    solicitud.doctorId = doctor.id;
    solicitud.estado = 'programada';
    guardarDB();
    notificar(solicitud.pacienteId,
      `El doctor ${doctor.nombre} ${actualizada ? 'actualizó' : 'programó'} tu cita para el ${formatoFecha(fecha)} a las ${hora} en ${solicitud.hospital}.`);
    toast(actualizada ? 'Cita actualizada.' : 'Fecha y hora asignadas.');
    render();
  },

  medico(f) {
    const dias = f.getAll('dias').map(Number);
    const inicio = f.get('inicio');
    const fin = f.get('fin');
    if (!dias.length) return toast('Selecciona al menos un día de atención.');
    if (inicio >= fin) return toast('La hora de fin debe ser posterior a la de inicio.');
    const datos = {
      nombre: String(f.get('nombre')).trim(),
      especialidad: f.get('especialidad'),
      centroId: f.get('centroId'),
      duracion: Number(f.get('duracion')),
      inicio, fin, dias,
    };
    const id = f.get('id');
    if (id) Object.assign(medicoPorId(id), datos);
    else db.medicos.push({ id: uid(), ...datos });
    guardarDB();
    editMedicoId = null;
    toast('Médico guardado.');
    render();
  },

  centro(f) {
    const nombre = String(f.get('nombre')).trim();
    if (!nombre) return toast('El nombre es obligatorio.');
    const especialidades = [...new Set(String(f.get('especialidades')).split(',').map((s) => s.trim()).filter(Boolean))];
    if (!especialidades.length) return toast('Indica al menos una especialidad.');
    const datos = {
      nombre,
      direccion: String(f.get('direccion')).trim(),
      ciudad: String(f.get('ciudad')).trim(),
      especialidades,
    };
    const id = f.get('id');
    if (id) Object.assign(centroPorId(id), datos);
    else db.centros.push({ id: uid(), ...datos });
    guardarDB();
    editCentroId = null;
    toast('Establecimiento guardado.');
    render();
  },
};

/* ---------- 10. Eventos globales ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = acciones[el.dataset.action];
  if (fn) fn(el);
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const fn = formularios[e.target.dataset.form];
  if (fn) fn(new FormData(e.target), e.target);
});

// Al cambiar la especialidad se actualizan los médicos; al cambiar médico/fecha, las horas
document.addEventListener('change', (e) => {
  if (e.target.form?.dataset.form !== 'reservar') return;
  if (e.target.name === 'especialidad') {
    const centro = centroPorId(e.target.form.dataset.centro);
    e.target.form.elements.medico.innerHTML = opcionesMedicos(centro.id, e.target.value);
  }
  actualizarHoras();
});

// Búsqueda de centros en vivo
document.addEventListener('input', (e) => {
  if (e.target.dataset.input === 'buscarCentros') {
    $('#lista-centros').innerHTML = tarjetasCentros(e.target.value);
  }
});

window.addEventListener('hashchange', render);
render();
