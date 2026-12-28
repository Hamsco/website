import type { ConsentProviderOptions } from 'c15t/next'

export const consentI18n = {
  locale: 'es',
  detectBrowserLanguage: false,
  messages: {
    es: {
      common: {
        acceptAll: 'Aceptar todas',
        rejectAll: 'Rechazar opcionales',
        customize: 'Personalizar',
        save: 'Guardar preferencias',
        close: 'Cerrar',
        acknowledge: 'Entendido',
        dismiss: 'Entendido',
        securedBy: 'Privacidad con',
      },
      cookieBanner: {
        title: 'Valoramos tu privacidad',
        description:
          'Usamos cookies esenciales para operar el sitio y, solo con tu permiso, cookies de analítica (Google Analytics / gtag) y contenido insertado de redes sociales y mapas.',
        noticeTitle: 'Uso de cookies en HAMSCO®',
        noticeDescription:
          'Utilizamos cookies necesarias y tecnologías opcionales para mejorar tu experiencia. Puedes administrar tus preferencias en cualquier momento.',
      },
      consentManagerDialog: {
        title: 'Preferencias de privacidad y cookies',
        description:
          'Administra qué categorías de cookies y servicios de terceros permites en Hamsco Store México. Puedes cambiar tu elección cuando quieras.',
      },
      consentTypes: {
        necessary: {
          title: 'Estrictamente necesarias',
          description:
            'Indispensables para la navegación segura, formularios de cotización y recordar tu elección de privacidad.',
        },
        functionality: {
          title: 'Funcionalidad y mapas',
          description:
            'Permiten cargar mapas interactivos de ubicación y funciones de comodidad de terceros.',
        },
        experience: {
          title: 'Experiencia',
          description:
            'Ayudan a recordar preferencias de visualización y mejorar la experiencia del sitio.',
        },
        measurement: {
          title: 'Analítica y medición (gtag)',
          description:
            'Nos ayudan a entender qué categorías y lotes interesan más mediante Google Analytics (gtag.js) con Google Consent Mode v2.',
        },
        marketing: {
          title: 'Redes sociales y marketing',
          description:
            'Habilitan incrustaciones interactivas de Instagram, Facebook, TikTok, YouTube y etiquetas publicitarias.',
        },
      },
      consentGate: {
        title: 'Este contenido requiere tu permiso de {category}.',
        actionButton: 'Activar {category}',
        policyBlocked: 'Este contenido está deshabilitado por la política de privacidad vigente.',
      },
      legalLinks: {
        privacyPolicy: 'Política de Privacidad',
        cookiePolicy: 'Aviso de Cookies',
        termsOfService: 'Términos y Condiciones',
      },
      rights: {
        optOut: 'No vender ni compartir mis datos',
        preferences: 'Preferencias de cookies',
      },
    },
  },
} satisfies ConsentProviderOptions['i18n']
