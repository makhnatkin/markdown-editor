import {join} from 'node:path';

import {beforeAll, expect, it} from 'vitest';

import {EDITOR_PACKAGE, packagesAt} from '../src/extension-pages/packages.mjs';
import {createGenerator, renderExtensionPages} from '../src/generate-extension-pages.mjs';

const FIXTURE_PACKAGES = packagesAt(join(import.meta.dirname, 'fixtures'), [
    {...EDITOR_PACKAGE, dir: 'editor'},
]);

let pages;

beforeAll(() => {
    pages = renderExtensionPages(createGenerator(FIXTURE_PACKAGES));
});

it('should find every extension of the fixture', () => {
    expect([...pages.keys()]).toEqual(['Empty', 'Helper', 'Sample']);
});

it.each(['Empty', 'Sample'])('should render the %s page', async (name) => {
    await expect(pages.get(name)).toMatchFileSnapshot(`__snapshots__/${name}.md`);
});

it('should keep Not recognized out of the complete fixture', () => {
    expect(pages.get('Sample')).not.toContain('Not recognized');
});

it('should import the only extension function of a directory under its own name', () => {
    expect(pages.get('Helper')).toContain(
        "import {helperExtension} from '@gravity-ui/markdown-editor/extensions/additional/Helper/index.js';",
    );
});
