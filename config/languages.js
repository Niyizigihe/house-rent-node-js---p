const i18n = require('i18n');
const path = require('path');

i18n.configure({
  locales: ['en', 'fr', 'sw', 'rw'],
  defaultLocale: 'en',
  directory: path.join(__dirname, '../locales'),
  autoReload: true,
  updateFiles: false,
  objectNotation: true,
  cookie: 'lang',
  queryParameter: 'lang',
  register: global // Make i18n available globally
});

// Language names in their native form
const languageNames = {
  en: 'English',
  fr: 'Français',
  sw: 'Kiswahili',
  rw: 'Kinyarwanda'
};

// Language detection middleware
const detectLanguage = (req, res, next) => {
  // 1. Check URL parameter first
  if (req.query.lang && i18n.getLocales().includes(req.query.lang)) {
    i18n.setLocale(req, req.query.lang);
    res.cookie('lang', req.query.lang, { maxAge: 900000, httpOnly: true });
  }
  // 2. Check cookie
  else if (req.cookies.lang && i18n.getLocales().includes(req.cookies.lang)) {
    i18n.setLocale(req, req.cookies.lang);
  }
  // 3. Check browser preference
  else {
    const acceptLanguage = req.headers['accept-language'];
    if (acceptLanguage) {
      const preferredLang = acceptLanguage.split(',')[0].split('-')[0];
      if (i18n.getLocales().includes(preferredLang)) {
        i18n.setLocale(req, preferredLang);
      }
    }
  }
  
  // Make language data available to views
  res.locals.currentLocale = i18n.getLocale(req);
  res.locals.languageNames = languageNames;
  res.locals.availableLocales = i18n.getLocales();
  res.locals.__ = i18n.__; // Make translation function available in views
  
  next();
};

module.exports = { i18n, detectLanguage, languageNames };