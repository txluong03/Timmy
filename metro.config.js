const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Tắt phân giải theo "package exports" — tránh Metro chọn nhầm bản ESM (.mjs) của một số thư viện
// (vd. zustand) khi build cho web, gây lỗi "Cannot use 'import.meta' outside a module".
config.resolver.unstable_enablePackageExports = false;

module.exports = withNativeWind(config, { input: './global.css' });
