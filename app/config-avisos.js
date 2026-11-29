/* VERTIKA · configuración compartida de la pantalla y la app de avisos */
window.VERTIKA = {
  // URL de la aplicación web de Apps Script (termina en /exec)
  API: 'https://script.google.com/macros/s/AKfycbyewr2lvlF4QwB-dmMJOC0qxb8cYi7WwPLLNLM9zHATUKCGwuDPq1_76FGtkOFxMzqA-A/exec',
  // Configuración web de Firebase (Configuración del proyecto › General › Tus apps)
  FIREBASE: {
    apiKey: 'AIzaSyBlXvlgdlKYUa23-mk0nAykF0u0WQ1MveM',
    authDomain: 'vertika-avisos.firebaseapp.com',
    projectId: 'vertika-avisos',
    messagingSenderId: '468922697138',
    appId: '1:468922697138:web:62f110b7859aa42e8890ab'
  },
  // Clave VAPID pública (Configuración del proyecto › Cloud Messaging › Certificados push web)
  VAPID: 'BP_INheZdLfjjunzvP5Jnp_zRq_N5hO5eNLucL9RkZghTCNS3TRoXvGzcdzkAO1ribk-QU7fT_jrlZ1ZnH-OMjo'
};

/* Llamadas a la API (texto plano para evitar bloqueos entre sitios) */
window.vkApi = {
  async estado(clave) {
    const r = await fetch(VERTIKA.API + '?clave=' + encodeURIComponent(clave), { cache: 'no-store' });
    return r.json();
  },
  async enviar(datos) {
    const r = await fetch(VERTIKA.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(datos) });
    return r.json();
  }
};
