const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const V2 = __dirname;
const ROOT = __dirname;
const CHROME_DIST = path.join(ROOT, 'dist');
const FIREFOX_DIST = path.join(ROOT, 'dist-firefox');
const FIREFOX_UPDATE_URL = 'https://github.com/huoyan1231/cor3-helper-v2/releases/latest/download/firefox-updates.json';
const pkg = JSON.parse(fs.readFileSync(path.join(V2, 'package.json'), 'utf8'));
const versionName = (process.env.COR3_VERSION_NAME || '').trim() || pkg.version;

const args = process.argv.slice(2);
const requestedTarget = args.find((arg) => arg === 'chrome' || arg === 'firefox' || arg === 'all');
const targets = !requestedTarget || requestedTarget === 'all' ? ['chrome', 'firefox'] : [requestedTarget];
const minify = process.env.MINIFY === '1' || args.includes('--minify');

function distFor(target) {
    return target === 'firefox' ? FIREFOX_DIST : CHROME_DIST;
}

const FIREFOX_PREACT_INNERHTML = '(t.innerHTML=h.__html)';

const firefoxPreactPlugin = {
    name: 'firefox-safe-preact-innerhtml',
    setup(build) {
        build.onLoad({ filter: /preact[\\/]dist[\\/]preact\.mjs$/ }, async (args) => {
            const contents = fs.readFileSync(args.path, 'utf8');
            if (!contents.includes(FIREFOX_PREACT_INNERHTML)) return { contents, loader: 'js' };
            return {
                contents: contents.replace(FIREFOX_PREACT_INNERHTML, '(t.textContent=h.__html??"")'),
                loader: 'js',
            };
        });
    },
};

function cleanDist(dist) {
    if (fs.existsSync(dist)) fs.rmSync(dist, { recursive: true, force: true });
    fs.mkdirSync(dist, { recursive: true });
}

function copyFile(relative, dist, destination) {
    const src = path.join(V2, relative);
    if (!fs.existsSync(src)) return;
    const dest = path.join(dist, destination || path.basename(relative));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
}

function copyRootFile(relative, dist, destination) {
    const src = path.join(ROOT, relative);
    if (!fs.existsSync(src)) return;
    const dest = path.join(dist, destination || path.basename(relative));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
}

function copyDir(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        const from = path.join(src, entry.name);
        const to = path.join(dest, entry.name);
        if (entry.isDirectory()) copyDir(from, to);
        else fs.copyFileSync(from, to);
    }
}

function writeManifest(target, dist) {
    const manifest = JSON.parse(fs.readFileSync(path.join(V2, 'manifest.json'), 'utf8'));
    manifest.version = pkg.version;

    if (target === 'firefox') {
        delete manifest.key;
        delete manifest.version_name;
        delete manifest.side_panel;
        manifest.permissions = manifest.permissions.filter((permission) => permission !== 'sidePanel');
        manifest.background = { scripts: ['background.js'] };
        manifest.browser_specific_settings = {
            gecko: {
                id: 'cor3-helper@huoyan1231.github.io',
                strict_min_version: '121.0',
                update_url: FIREFOX_UPDATE_URL,
                data_collection_permissions: {
                    required: ['none'],
                },
            },
        };
    } else {
        manifest.version_name = versionName;
    }

    fs.writeFileSync(path.join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}

function copyStaticAssets(dist) {
    copyFile('src/html/popup.html', dist);
    copyFile('src/html/sidepanel.html', dist);
    copyFile('src/html/popup.css', dist);
    copyFile('src/html/devtools.html', dist);
    copyFile('src/html/devtools-panel.html', dist);
    copyFile('src/html/devtools-log-viewer.html', dist);
    copyFile('src/html/devtools.css', dist);
    copyRootFile('src/libs/notepack.min.js', dist);
    copyRootFile('src/libs/msgpack-codec.js', dist);
    copyRootFile('catalog/item-catalog.json', dist);
    copyDir(path.join(ROOT, 'icon'), path.join(dist, 'icon'));
    copyDir(path.join(ROOT, 'factions'), path.join(dist, 'factions'));
}

function common(target, dist) {
    return {
        bundle: true,
        format: 'iife',
        target: ['chrome120'],
        sourcemap: false,
        minify,
        minifySyntax: true,
        legalComments: 'none',
        logLevel: 'info',
        jsx: 'automatic',
        jsxImportSource: 'preact',
        outdir: dist,
        define: {
            __COR3_BROWSER__: JSON.stringify(target),
            __COR3_VERSION_CODE__: JSON.stringify(pkg.cor3Fork?.versionCode ?? 0),
        },
        plugins: target === 'firefox' ? [firefoxPreactPlugin] : [],
    };
}

async function buildTarget(target) {
    const dist = distFor(target);
    cleanDist(dist);
    writeManifest(target, dist);
    copyStaticAssets(dist);

    const shared = common(target, dist);
    const entry = (source, output) => esbuild.build({
        ...shared,
        entryPoints: [path.join(V2, source)],
        outfile: path.join(dist, output),
        outdir: undefined,
    });

    await entry('src/contexts/background/index.ts', 'background.js');
    await entry('src/contexts/main-world/index.ts', 'main-world.js');
    await entry('src/contexts/content/index.ts', 'content.js');
    await entry('src/contexts/simple-hack/index.ts', 'simple-hack.js');
    await entry('src/contexts/popup/index.tsx', 'popup.js');
    await entry('src/contexts/sidepanel/index.tsx', 'sidepanel.js');
    await entry('src/contexts/devtools/index.ts', 'devtools.js');
    await entry('src/contexts/devtools/panel.tsx', 'devtools-panel.js');
    await entry('src/contexts/devtools/log-viewer.tsx', 'devtools-log-viewer.js');

    console.log(`Built ${versionName} (${target}) into ${dist}`);
}

async function build() {
    for (const target of targets) await buildTarget(target);
}

build().catch((err) => {
    console.error('v2 build failed:', err);
    process.exit(1);
});
