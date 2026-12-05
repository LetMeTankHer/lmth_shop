
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en/translation.json'
import my from './locales/my/translation.json'

const savedLanguage = localStorage.getItem('lmth-language') || 'en'

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            my: { translation: my },
        },
        lng: savedLanguage,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
    })

i18n.on('languageChanged', (language) => {
    localStorage.setItem('lmth-language', language)
    document.documentElement.lang = language
})

export default i18n
