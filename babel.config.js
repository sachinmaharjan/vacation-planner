// ── babel.config.js ──────────────────────────────────────────
module.exports = function (api) {
  api.cache(true);
  const isWeb = process.env.BABEL_ENV === 'web' || process.env.RN_SRC_EXT === '.web.js';
  
  return {
    presets: [
      ['babel-preset-expo', isWeb ? { lazyImports: true } : {}]
    ],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: { '@': './src' },
        },
      ],
      '@babel/plugin-transform-runtime',
      // Pre-process source code to replace import.meta BEFORE parsing
      [
        function stripImportMetaPreprocessor() {
          return {
            name: 'strip-import-meta-preprocessor',
            // Use manipulateOptions to modify the source BEFORE babel parsing
            manipulateOptions(opts, parserOpts) {
              // This runs very early in the pipeline
              const origCode = opts.code;
              if (origCode && origCode.includes('import.meta')) {
                // Replace import.meta patterns
                opts.code = origCode
                  // Replace (import.meta.env ? import.meta.env.MODE : void 0)
                  .replace(/\(\s*import\.meta\.env\s*\?\s*import\.meta\.env\.[A-Z_]+\s*:\s*void\s+0\s*\)/g, 'undefined')
                  // Replace import.meta.env with empty object
                  .replace(/import\.meta\.env/g, '{}')
                  // Replace import.meta with empty object  
                  .replace(/import\.meta/g, '{}');
              }
            },
            visitor: {},
          };
        },
      ],
    ],
    env: {
      production: {
        plugins: ['transform-remove-console'],
      },
    },
  };
};