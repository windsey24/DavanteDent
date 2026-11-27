// Clase que representa cada cita médica de la clínica
class Cita {
    constructor(id, dia, mes, anio, hora, minuto, nombre, dni, apellidos, telefono, fechaNacimiento, observaciones) {
        this.id = id;
        this.dia = dia;
        this.mes = mes;
        this.anio = anio;
        this.hora = hora;
        this.minuto = minuto;
        this.nombre = nombre;
        this.dni = dni;
        this.apellidos = apellidos;
        this.telefono = telefono;
        this.fechaNacimiento = fechaNacimiento;
        this.observaciones = observaciones;
    }

    // Devuelve la fecha y la hora con dos dígitos en cada campo
    obtenerFechaFormateada() {
        const d = String(this.dia).padStart(2, '0');
        const m = String(this.mes).padStart(2, '0');
        const h = String(this.hora).padStart(2, '0');
        const min = String(this.minuto).padStart(2, '0');
        return `${d}/${m}/${this.anio} - ${h}:${min}`;
    }
}

// Nombre de la cookie donde se guarda el listado de citas en el navegador
const NOMBRE_COOKIE = "davantedent_citas";

// Convierte el array de citas a JSON y lo guarda en una cookie durante 30 días
function guardarCitasEnCookie(listaCitas) {
    const jsonStr = JSON.stringify(listaCitas);
    const fechaExp = new Date();
    fechaExp.setTime(fechaExp.getTime() + (30 * 24 * 60 * 60 * 1000));
    document.cookie = `${NOMBRE_COOKIE}=${encodeURIComponent(jsonStr)};expires=${fechaExp.toUTCString()};path=/;SameSite=Lax`;
}

// Lee la cookie del navegador y reconstruye los objetos de tipo Cita
function obtenerCitasDeCookie() {
    const nombreEQ = NOMBRE_COOKIE + "=";
    const cookiesArray = document.cookie.split(';');
    for (let i = 0; i < cookiesArray.length; i++) {
        let c = cookiesArray[i].trim();
        if (c.indexOf(nombreEQ) === 0) {
            try {
                const valorDecodificado = decodeURIComponent(c.substring(nombreEQ.length, c.length));
                const datosCrudos = JSON.parse(valorDecodificado);
                return datosCrudos.map(item => new Cita(
                    item.id, item.dia, item.mes, item.anio, item.hora, item.minuto,
                    item.nombre, item.dni, item.apellidos, item.telefono, item.fechaNacimiento, item.observaciones
                ));
            } catch (e) {
                console.error("Error al leer la cookie: ", e);
                return [];
            }
        }
    }
    return [];
}

// Quita los bordes rojos y los mensajes de error anteriores del formulario
function limpiarErrores() {
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => input.classList.remove('input-error'));

    const spans = document.querySelectorAll('.error-msg');
    spans.forEach(span => span.textContent = '');
}

// Marca un campo como erróneo y muestra su aviso debajo sin borrar lo escrito
function mostrarError(idCampo, mensaje) {
    const input = document.getElementById(idCampo);
    const spanError = document.getElementById('error-' + idCampo);
    if (input) input.classList.add('input-error');
    if (spanError) spanError.textContent = mensaje;
}

// Comprueba que todos los datos introducidos en el formulario sean correctos
function validarFormulario() {
    limpiarErrores();
    let esValido = true;

    const dia = parseInt(document.getElementById('dia').value);
    const mes = parseInt(document.getElementById('mes').value);
    const anio = parseInt(document.getElementById('anio').value);
    const hora = parseInt(document.getElementById('hora').value);
    const minuto = parseInt(document.getElementById('minuto').value);

    const nombre = document.getElementById('nombre').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const dni = document.getElementById('dni').value.trim().toUpperCase();
    const telefono = document.getElementById('telefono').value.trim();
    const fechaNacimiento = document.getElementById('fechaNacimiento').value;

    // Validar rangos básicos de fecha y hora
    if (isNaN(dia) || dia < 1 || dia > 31) {
        mostrarError('dia', 'Día inválido (1-31)');
        esValido = false;
    }
    if (isNaN(mes) || mes < 1 || mes > 12) {
        mostrarError('mes', 'Mes inválido (1-12)');
        esValido = false;
    }
    if (isNaN(anio) || anio < 2026 || anio > 2030) {
        mostrarError('anio', 'Año inválido (2026-2030)');
        esValido = false;
    }

    // Comprobar que el día exista realmente en ese mes y año (ej. evitar 31 de febrero)
    if (!isNaN(dia) && !isNaN(mes) && !isNaN(anio)) {
        const fechaTest = new Date(anio, mes - 1, dia);
        if (fechaTest.getFullYear() !== anio || fechaTest.getMonth() !== mes - 1 || fechaTest.getDate() !== dia) {
            mostrarError('dia', 'Fecha inexistente');
            esValido = false;
        }
    }

    if (isNaN(hora) || hora < 0 || hora > 23) {
        mostrarError('hora', 'Hora inválida (0-23)');
        esValido = false;
    }
    if (isNaN(minuto) || minuto < 0 || minuto > 59) {
        mostrarError('minuto', 'Minutos inválidos (0-59)');
        esValido = false;
    }

    // Validar nombre y apellidos (solo letras y espacios, mínimo 2 caracteres)
    const regexTexto = /^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]{2,}$/;
    if (!regexTexto.test(nombre)) {
        mostrarError('nombre', 'Introduce un nombre válido (solo letras)');
        esValido = false;
    }
    if (!regexTexto.test(apellidos)) {
        mostrarError('apellidos', 'Introduce apellidos válidos (solo letras)');
        esValido = false;
    }

    // Validar formato de DNI o NIE español
    const regexDni = /^[0-9XYZ][0-9]{7}[TRWAGMYFPDXBNJZSQVHLCKE]$/;
    if (!regexDni.test(dni)) {
        mostrarError('dni', 'Formato DNI/NIE incorrecto (ej. 12345678Z)');
        esValido = false;
    }

    // Validar que el teléfono tenga exactamente 9 dígitos numéricos
    const regexTel = /^[0-9]{9}$/;
    if (!regexTel.test(telefono)) {
        mostrarError('telefono', 'El teléfono debe contener 9 dígitos numéricos');
        esValido = false;
    }

    // Validar que haya fecha de nacimiento y que no sea posterior a hoy
    if (!fechaNacimiento) {
        mostrarError('fechaNacimiento', 'Selecciona la fecha de nacimiento');
        esValido = false;
    } else if (new Date(fechaNacimiento) > new Date()) {
        mostrarError('fechaNacimiento', 'La fecha no puede ser futura');
        esValido = false;
    }

    return esValido;
}

// Dibuja las filas de la tabla leyendo las citas almacenadas en la cookie
function renderizarTabla() {
    const cuerpoTabla = document.getElementById('cuerpo-tabla');
    const citas = obtenerCitasDeCookie();
    cuerpoTabla.innerHTML = '';

    // Si no hay citas guardadas, muestra la fila única con "dato vacío"
    if (citas.length === 0) {
        const filaVacia = document.createElement('tr');
        filaVacia.innerHTML = `<td colspan="8" class="dato-vacio">dato vacío</td>`;
        cuerpoTabla.appendChild(filaVacia);
        return;
    }

    // Recorre las citas y muestra su orden en la tabla manteniendo el ID oculto
    citas.forEach((cita, index) => {
        const fila = document.createElement('tr');
        fila.setAttribute('data-id', cita.id);

        fila.innerHTML = `
            <td><strong>${index + 1}</strong></td>
            <td>${cita.obtenerFechaFormateada()}</td>
            <td>${cita.dni}</td>
            <td>${cita.nombre} ${cita.apellidos}</td>
            <td>${cita.telefono}</td>
            <td>${cita.fechaNacimiento}</td>
            <td>${cita.observaciones || '-'}</td>
            <td>
                <button type="button" class="btn-editar" onclick="cargarCitaParaEditar(${cita.id})">Modificar</button>
                <button type="button" class="btn-eliminar" onclick="eliminarCita(${cita.id})">Eliminar</button>
            </td>
        `;
        cuerpoTabla.appendChild(fila);
    });
}

// Crea una cita nueva o actualiza una existente tras validar el formulario
function guardarOActualizarCita(evento) {
    evento.preventDefault();

    // Si hay algún error, corta el guardado manteniendo los datos en pantalla
    if (!validarFormulario()) {
        return;
    }

    const idOculto = document.getElementById('cita-id').value;
    const citas = obtenerCitasDeCookie();

    // Si es nueva cita, asigna como ID único el instante actual en milisegundos
    const idCita = idOculto ? Number(idOculto) : Date.now();

    const nuevaCita = new Cita(
        idCita,
        parseInt(document.getElementById('dia').value),
        parseInt(document.getElementById('mes').value),
        parseInt(document.getElementById('anio').value),
        parseInt(document.getElementById('hora').value),
        parseInt(document.getElementById('minuto').value),
        document.getElementById('nombre').value.trim(),
        document.getElementById('dni').value.trim().toUpperCase(),
        document.getElementById('apellidos').value.trim(),
        document.getElementById('telefono').value.trim(),
        document.getElementById('fechaNacimiento').value,
        document.getElementById('observaciones').value.trim()
    );

    if (idOculto) {
        const indice = citas.findIndex(c => c.id === idCita);
        if (indice !== -1) {
            citas[indice] = nuevaCita;
        }
    } else {
        citas.push(nuevaCita);
    }

    guardarCitasEnCookie(citas);
    resetearFormulario();
    renderizarTabla();
}

// Recupera los datos de la cita desde la cookie usando su ID y los carga en el formulario
function cargarCitaParaEditar(id) {
    const citas = obtenerCitasDeCookie();
    const citaEncontrada = citas.find(c => c.id === id);

    if (!citaEncontrada) return;

    limpiarErrores();
    document.getElementById('cita-id').value = citaEncontrada.id;
    document.getElementById('dia').value = citaEncontrada.dia;
    document.getElementById('mes').value = citaEncontrada.mes;
    document.getElementById('anio').value = citaEncontrada.anio;
    document.getElementById('hora').value = citaEncontrada.hora;
    document.getElementById('minuto').value = citaEncontrada.minuto;
    document.getElementById('nombre').value = citaEncontrada.nombre;
    document.getElementById('dni').value = citaEncontrada.dni;
    document.getElementById('apellidos').value = citaEncontrada.apellidos;
    document.getElementById('telefono').value = citaEncontrada.telefono;
    document.getElementById('fechaNacimiento').value = citaEncontrada.fechaNacimiento;
    document.getElementById('observaciones').value = citaEncontrada.observaciones;

    document.getElementById('titulo-formulario').textContent = "Modificar Cita";
    document.getElementById('btn-guardar').textContent = "Actualizar Cita";
    document.getElementById('btn-cancelar').classList.remove('oculto');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Elimina la cita seleccionada por su ID y actualiza la cookie y la tabla
function eliminarCita(id) {
    let citas = obtenerCitasDeCookie();
    citas = citas.filter(c => c.id !== id);
    guardarCitasEnCookie(citas);

    // Si se estaba editando justo la cita borrada, limpia el formulario
    if (Number(document.getElementById('cita-id').value) === id) {
        resetearFormulario();
    }
    renderizarTabla();
}

// Devuelve el formulario a su estado inicial de "Nueva Cita"
function resetearFormulario() {
    document.getElementById('form-cita').reset();
    document.getElementById('cita-id').value = '';
    limpiarErrores();
    document.getElementById('titulo-formulario').textContent = "Nueva Cita";
    document.getElementById('btn-guardar').textContent = "Guardar Cita";
    document.getElementById('btn-cancelar').classList.add('oculto');
}

// Inicializa la tabla y asigna los eventos principales al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    renderizarTabla();
    document.getElementById('form-cita').addEventListener('submit', guardarOActualizarCita);
    document.getElementById('btn-cancelar').addEventListener('click', resetearFormulario);
});