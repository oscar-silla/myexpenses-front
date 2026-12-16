# Seguridad (OWASP para SPA Angular)

- **XSS**: nunca `innerHTML` con datos no confiables; prohibido `bypassSecurityTrust*`, `eval`, `new Function`, `document.write`, `ElementRef.nativeElement.innerHTML`. Deja que Angular sanee.
- **Secretos**: ningún token, clave ni credencial en el código, `environment`, `index.html` o git. Todo lo del bundle es público.
- **Almacenamiento**: no guardes tokens/datos sensibles en `localStorage`/`sessionStorage`; preferible cookie `HttpOnly; Secure; SameSite` gestionada por el back.
- **HTTP**: solo `https` fuera de local; URLs base desde `API_BASE_URL`; no construyas URLs concatenando entrada del usuario sin `encodeURIComponent`/`HttpParams`.
- **Autenticación/autorización**: la autorización real es del back; los guards solo mejoran UX. Interceptor único para credenciales y manejo de 401/403.
- **Validación**: valida entrada en formularios, pero nunca confíes en ella como control de seguridad. Trata las respuestas de la API como no confiables (mappers defensivos).
- **Navegación**: valida `returnUrl`/redirecciones contra rutas internas (open redirect).
- **Datos sensibles**: no los registres en consola ni en mensajes de error mostrados al usuario.
- **Dependencias**: `npm audit` sin vulnerabilidades high/critical; lockfile commiteado; no añadas paquetes sin justificarlo y comprobar mantenimiento/licencia; evita scripts `postinstall` desconocidos.
- **CSP/cabeceras**: `index.html` sin scripts ni estilos inline injustificados; sin recursos de terceros (CDN) sin SRI.
- **Enlaces externos**: `target="_blank"` siempre con `rel="noopener noreferrer"`.
