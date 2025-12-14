module.exports = function (api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            ['module-resolver', {
                root: ['./'],
                alias: {
                    '@': './src',
                    '@components': './src/components',
                    '@screens': './src/screens',
                    '@hooks': './src/hooks',
                    '@api': './src/api',
                    '@services': './src/services',
                    '@styles': './src/styles',
                    '@types': './src/types',
                    '@store': './src/store',
                    '@contexts': './src/contexts',
                    '@navigation': './src/navigation',
                },
            }],
        ],
    };
};
