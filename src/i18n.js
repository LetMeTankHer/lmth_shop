
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en/translation.json'
import my from './locales/my/translation.json'
import myExtra from './locales/my/extra.json'

const savedLanguage = localStorage.getItem('lmth-language') || 'en'
const myTranslation = {
    ...my,
    ...myExtra,
    nav: { ...my.nav, ...myExtra.nav },
    navbar: { ...my.navbar, ...myExtra.navbar },
    common: { ...my.common, ...myExtra.common },
    diamondsSection: {
        ...my.diamondsSection,
        ...myExtra.diamondsSection,
    },
    trackOrder: {
        ...my.trackOrder,
        ...myExtra.trackOrder,
        messages: { ...my.trackOrder.messages, ...myExtra.trackOrder.messages },
    },
}

document.documentElement.lang = savedLanguage

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            my: { translation: myTranslation },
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
