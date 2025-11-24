const i18n = require('i18n');
const path = require('path');

i18n.configure({
    locales: ['en', 'fr', 'rw', 'sw'],
    defaultLocale: 'en',
    directory: path.join(__dirname, '../locales'),
    objectNotation: true,
    updateFiles: false,
    cookie: 'language',
    queryParameter: 'lang',
    autoReload: true,
    syncFiles: true
});

module.exports = i18n;