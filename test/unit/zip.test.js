import { expect, test } from '#unit';
import RawDeflate from '../../src/js/zip/raw-deflate.js';
import Zip from '../../src/js/zip/zip.js';
import { readZip } from '../support/exports.js';

test.describe('Zip', () => {
    for (const mode of ['native', 'missing', 'unsupported', 'failed stream']) {
        test(`compresses asynchronous entries in order (${mode})`, async () => {
            const NativeStream = globalThis.CompressionStream;
            const compress = RawDeflate.compress;
            const formats = [];
            let fallbacks = 0;

            try {
                globalThis.CompressionStream = mode === 'missing' ? undefined : class extends NativeStream {
                    constructor(format) {
                        formats.push(format);
                        if (mode === 'unsupported') {
                            throw new TypeError('Unsupported format');
                        }
                        super(format);
                        if (mode === 'failed stream') {
                            return new TransformStream({
                                transform() {
                                    throw new Error('Failed compression');
                                },
                            });
                        }
                    }
                };
                RawDeflate.compress = function(bytes) {
                    fallbacks++;
                    return compress.call(this, bytes);
                };

                const zip = new Zip();
                const text = 'Résumé 😀'.repeat(3000);
                await zip.addFileAsync('one.txt', 'a'.repeat(255));
                await zip.addFileAsync('données.txt', text);
                await zip.addFileAsync('last.txt', 'b'.repeat(256));
                const files = readZip(new Uint8Array(await zip.zip().arrayBuffer()));

                expect([...files.keys()]).toEqual(['one.txt', 'données.txt', 'last.txt']);
                expect(files.get('one.txt').method).toBe(0);
                expect(files.get('données.txt').text).toBe(text);
                expect(files.get('last.txt').method).toBe(8);
                expect(formats).toEqual(mode === 'missing' ? [] : ['deflate-raw', 'deflate-raw']);
                expect(fallbacks).toBe(mode === 'native' ? 0 : 2);
            } finally {
                globalThis.CompressionStream = NativeStream;
                RawDeflate.compress = compress;
            }
        });
    }

    for (const { name, filename, text, method } of [
        { name: 'stored', filename: 'café.txt', text: '123456789', method: 0 },
        {
            name: 'compressed',
            filename: 'compressed.txt',
            text: 'abcdefghijklmnopqrstuvwxyz'.repeat(3000),
            method: 8,
        },
    ]) {
        test(`round-trips ${name} entries with UTF-8 names and DOS dates`, async () => {
            const zip = new Zip();

            zip.addFile(filename, text);
            zip.addFile('readme.txt', 'A second entry');

            const bytes = new Uint8Array(await zip.zip().arrayBuffer());
            const files = readZip(bytes);
            const file = files.get(filename);

            expect(files.size).toBe(2);
            expect(file.text).toBe(text);
            expect(file.flags & 0x0800).toBe(0x0800);
            expect(file.method).toBe(method);
            expect((file.date >> 9) + 1980).toBe(new Date().getFullYear());
            expect(files.get('readme.txt').text).toBe('A second entry');
            expect(files.get('readme.txt').method).toBe(0);
        });
    }
});
