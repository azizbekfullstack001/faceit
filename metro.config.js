const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// react-native-svg src papkasini resolve qilish uchun
// "source" fieldni ignore qilish
config.resolver.resolverMainFields = ['react-native', 'browser', 'main', 'module'];

module.exports = config;
