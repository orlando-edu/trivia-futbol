// ============================================================
// CONFIGURACIÓN DE CLAVES Y CÓDIGOS VIGENTES - SIMULADOR EXACTAS
// ============================================================

const STORAGE_KEY = 'trivia_futbol_licencia';

// 1. Lista de 100 códigos individuales de Pago Único (365 días de acceso)
const CODIGOS_INDIVIDUALES = [
  'TF27-23J8', 'TF27-28VX', 'TF27-299S', 'TF27-2CMB', 'TF27-2EF8',
  'TF27-2GJ8', 'TF27-2JAW', 'TF27-37KF', 'TF27-3ABC', 'TF27-3GLE',
  'TF27-3K6D', 'TF27-4EQ5', 'TF27-4NZZ', 'TF27-4XHW', 'TF27-5CME',
  'TF27-6K2C', 'TF27-6SE5', 'TF27-7DPQ', 'TF27-7WJ3', 'TF27-7WYC',
  'TF27-7YD3', 'TF27-89F7', 'TF27-8E6N', 'TF27-8JAP', 'TF27-94TB',
  'TF27-94TM', 'TF27-9AMF', 'TF27-9JQ7', 'TF27-9QP6', 'TF27-A3KN',
  'TF27-AEK8', 'TF27-AK2F', 'TF27-AKKK', 'TF27-ATBR', 'TF27-ATEW',
  'TF27-B8G8', 'TF27-BW3H', 'TF27-C9W5', 'TF27-C9WT', 'TF27-CF38',
  'TF27-CFA6', 'TF27-CSJD', 'TF27-CYXX', 'TF27-DEM7', 'TF27-DG2F',
  'TF27-DTST', 'TF27-DW3L', 'TF27-DZUC', 'TF27-E688', 'TF27-E8M7',
  'TF27-E9NS', 'TF27-EP22', 'TF27-ERGE', 'TF27-FFJ5', 'TF27-FJ3R',
  'TF27-FJRH', 'TF27-FWYX', 'TF27-G7WG', 'TF27-GBAY', 'TF27-GYFB',
  'TF27-HD9F', 'TF27-HSPZ', 'TF27-J5J5', 'TF27-JAQ5', 'TF27-JYTS',
  'TF27-K3Y5', 'TF27-KAWK', 'TF27-KY7R', 'TF27-KYG7', 'TF27-KYP4',
  'TF27-L8RW', 'TF27-LEXW', 'TF27-MDH8', 'TF27-NHHK', 'TF27-NHTB',
  'TF27-P8W9', 'TF27-PPEZ', 'TF27-R5HJ', 'TF27-R7J3', 'TF27-RG7V',
  'TF27-RM6D', 'TF27-S9YL', 'TF27-T8Q8', 'TF27-TECD', 'TF27-TUBZ',
  'TF27-UFRN', 'TF27-UM99', 'TF27-UVMW', 'TF27-UZV9', 'TF27-VMPP',
  'TF27-VR46', 'TF27-WDHW', 'TF27-WHC9', 'TF27-X44E', 'TF27-XFC7',
  'TF27-XPD3', 'TF27-YXJL', 'TF27-ZCEK', 'TF27-ZE6S', 'TF27-ZTAL',
  'PROFE-VIP'
];


// 2. Códigos institucionales para Cooperadoras / Escuelas
const CODIGOS_COOPERADORA = {
  'TECNICA463-2027': { dias: 365, escuela: 'E.E.T.P. N° 463' },
  'POLITECNICO-2027': { dias: 365, escuela: 'Instituto Politécnico' },
  'PRUEBA15': { dias: 15, escuela: 'Prueba Piloto Escolar' }
};

// ============================================================
// FUNCIONES DE ACTIVACIÓN Y VALIDACIÓN MANUAL
// ============================================================

function canjearCodigoManual(codigoIngresado) {
  if (!codigoIngresado) {
    return { exito: false, mensaje: 'Por favor, ingresá un código.' };
  }

  const codigoLimpio = codigoIngresado.trim().toUpperCase();

  if (CODIGOS_INDIVIDUALES.includes(codigoLimpio)) {
    activarLicencia(365, 'Pase Individual Anual');
    return { 
      exito: true, 
      mensaje: '✅ ¡Acceso Completo activado por 1 año (1º a 6º Año)!' 
    };
  }

  const planEscuela = CODIGOS_COOPERADORA[codigoLimpio];
  if (planEscuela) {
    activarLicencia(planEscuela.dias, `Convenio ${planEscuela.escuela}`);
    return { 
      exito: true, 
      mensaje: `✅ ¡Acceso activado para ${planEscuela.escuela}!` 
    };
  }

  return { 
    exito: false, 
    mensaje: '❌ Código inválido o vencido. Verificalo e intentá nuevamente.' 
  };
}

function canjearCodigoEscuela(codigoIngresado) {
  return canjearCodigoManual(codigoIngresado);
}

function activarLicencia(diasValidez, origen) {
  const ahora = new Date();
  const vencimiento = new Date(ahora.getTime() + diasValidez * 24 * 60 * 60 * 1000);
  
  const datosLicencia = {
    activa: true,
    origen: origen,
    expira: vencimiento.getTime()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(datosLicencia));

  if (typeof actualizarBotonLicencia === 'function') {
    actualizarBotonLicencia();
  }

  const pantallaBloqueo = document.getElementById('pantalla-bloqueo-pro');
  if (pantallaBloqueo) {
    pantallaBloqueo.style.display = 'none';
  }
}

function tieneAccesoPremium() {
  const guardado = localStorage.getItem(STORAGE_KEY);
  if (!guardado) return false;

  try {
    const datos = JSON.parse(guardado);
    const ahora = new Date().getTime();
    
    if (datos.activa && ahora < datos.expira) {
      return true;
    } else {
      localStorage.removeItem(STORAGE_KEY);
      return false;
    }
  } catch (e) {
    return false;
  }
}
