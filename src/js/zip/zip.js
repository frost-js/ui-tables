import CRC32 from './crc32.js';
import { encode, encodeUint16, encodeUint32 } from './helpers.js';
import RawDeflate from './raw-deflate.js';

const compressionThreshold = 256;

/**
 * Builds ZIP archives from UTF-8 files.
 * Adapted from https://github.com/shuchkin/simplexlsxgen/blob/master/src/SimpleXLSXGen.php
 */
export default class Zip {
    #directory = [];
    #entries = 0;
    #files = [];
    #offset = 0;
    #type;

    /**
     * @param {string} [type=octet/stream] The MIME type of the generated Blob.
     */
    constructor(type = 'octet/stream') {
        this.#type = type;
    }

    /**
     * Adds a file to the Zip.
     * @param {string} filename The filename.
     * @param {string} data The data.
     */
    addFile(filename, data) {
        const bytes = encode(data);
        this.#writeFile(filename, bytes, bytes.byteLength >= compressionThreshold ? RawDeflate.compress(bytes) : null);
    }

    /**
     * Adds one entry using the browser's raw DEFLATE stream when available.
     * @param {string} filename The filename.
     * @param {string} data The data.
     * @returns {Promise<void>} Resolves after the entry has been written.
     */
    async addFileAsync(filename, data) {
        const bytes = encode(data);
        let compressed = null;

        if (bytes.byteLength >= compressionThreshold) {
            if (typeof CompressionStream === 'function') {
                try {
                    // ZIP carries its own headers and CRC, so the zlib wrapper is invalid here.
                    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
                    compressed = new Uint8Array(await new Response(stream).arrayBuffer());
                } catch {
                    // Some browsers expose CompressionStream without supporting raw DEFLATE.
                }
            }

            compressed ??= RawDeflate.compress(bytes);
        }

        this.#writeFile(filename, bytes, compressed);
    }

    /**
     * Creates the zip file.
     * @returns {Blob} The zip file.
     */
    zip() {
        const directoryLength = this.#directory.reduce((size, part) => size + part.byteLength, 0);

        return new Blob(
            [
                ...this.#files,
                ...this.#directory,
                encode('\x50\x4b\x05\x06'), // end of central directory
                encodeUint16(0), // number of this disk
                encodeUint16(0), // number of the disk with the start of the central directory
                encodeUint16(this.#entries), // total entries on this disk
                encodeUint16(this.#entries), // total entries
                encodeUint32(directoryLength), // size of central directory
                encodeUint32(this.#offset), // offset to start of central directory
                encodeUint16(0), // file comment length
            ],
            { type: this.#type },
        );
    }

    /**
     * Writes the entry and its directory record after compression has finished.
     * @param {string} filename The filename.
     * @param {Uint8Array} bytes The original UTF-8 bytes.
     * @param {Uint8Array|null} compressed The raw DEFLATE payload or null for stored data.
     */
    #writeFile(filename, bytes, compressed) {
        const versionNeeded = 20;
        const name = encode(filename);
        const filenameLength = name.byteLength;
        const uncompressedSize = bytes.byteLength;
        const crc32 = CRC32.calc(bytes);
        const data = compressed ?? bytes;
        const compressedSize = data.byteLength;
        const compressionMethod = compressed ? 8 : 0;

        const now = new Date();

        const year = Math.min(2107, Math.max(1980, now.getFullYear()));
        // ZIP stores dates as DOS bit fields, with years from 1980 and two-second precision.
        const modifiedTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
        const modifiedDate = ((year - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

        // The central directory indexes each entry by its local header offset.
        const directory = [
            encode('\x50\x4b\x01\x02'), // dir signature
            encodeUint16(0), // version made by
            encodeUint16(versionNeeded),
            encodeUint16(0x0800), // UTF-8 filenames
            encodeUint16(compressionMethod),
            encodeUint16(modifiedTime),
            encodeUint16(modifiedDate),
            encodeUint32(crc32),
            encodeUint32(compressedSize),
            encodeUint32(uncompressedSize),
            encodeUint16(filenameLength),
            encodeUint16(0), // extra field length
            encodeUint16(0), // file comment length
            encodeUint16(0), // disk number start
            encodeUint16(0), // internal file attributes
            encodeUint32(32), // external file attributes
            encodeUint32(this.#offset), // offset of local header
            name,
        ];

        this.#directory.push(...directory);

        const file = [
            encode('\x50\x4b\x03\x04'), // zip signature
            encodeUint16(versionNeeded),
            encodeUint16(0x0800), // UTF-8 filenames
            encodeUint16(compressionMethod),
            encodeUint16(modifiedTime),
            encodeUint16(modifiedDate),
            encodeUint32(crc32),
            encodeUint32(compressedSize),
            encodeUint32(uncompressedSize),
            encodeUint16(filenameLength),
            encodeUint16(0), // extra field length
            name,
            data,
        ];

        this.#files.push(...file);

        this.#offset += file.reduce((size, part) => size + part.byteLength, 0);
        this.#entries++;
    }
}
