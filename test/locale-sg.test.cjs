const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const mainSource = fs.readFileSync(path.join(ROOT, 'main.user.js'), 'utf8');

test('all Simplified Chinese userscript variants use zh-SG', () => {
    const mirrorSource = fs.readFileSync(path.join(ROOT, 'main(nju.edu).user.js'), 'utf8');
    const stableSource = fs.readFileSync(path.join(ROOT, 'main(greasyfork).user.js'), 'utf8');
    const context = vm.createContext({ window: {}, document: {}, console });
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'locals.js'), 'utf8'), context);

    assert.match(mainSource, /LANG:\s*'zh-SG'/);
    assert.match(mirrorSource, /LANG:\s*'zh-SG'/);
    assert.match(stableSource, /const lang = 'zh-SG'/);
    assert.equal(context.I18N['zh-SG'], context.I18N['zh-CN']);
    assert.equal(context.I18N['zh-SG'].public.static, context.I18N['zh-CN'].public.static);
});

test('main script supplies the zh-SG alias when the remote dictionary has only zh-CN', () => {
    const match = mainSource.match(/function checkI18NLoaded\(\) \{[\s\S]*?\n    \}/);
    assert.ok(match, 'checkI18NLoaded should be present');

    const context = vm.createContext({
        I18N: { 'zh-CN': { public: {} } },
        alert() {},
    });
    vm.runInContext(`${match[0]}\nthis.checkI18NLoaded = checkI18NLoaded;`, context);

    context.checkI18NLoaded();
    assert.equal(context.I18N['zh-SG'], context.I18N['zh-CN']);
});
