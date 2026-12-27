(function(global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ?  factory(exports, require("@fr0st/ui"), require("@fr0st/query")) :
  typeof define === 'function' && define.amd ? define(['exports', "@fr0st/ui", "@fr0st/query"], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory((global.UI = global.UI || {}), global.UI,global.fQuery));
})(this, function(exports, _fr0st_ui, _fr0st_query) {
Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") {
			for (let key of __getOwnPropNames(from)) {
				if (!__hasOwnProp.call(to, key) && key !== except) {
					desc = __getOwnPropDesc(from, key);
					__defProp(to, key, {
						get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
						enumerable: !desc || desc.enumerable
					});
				}
			}
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));

_fr0st_query = __toESM(_fr0st_query, 1);

// src/js/dom.js
	var document$2 = _fr0st_query.default.getContext();
	var window$2 = _fr0st_query.default.getWindow();
	/**
	* Builds a text-only table from export data.
	* @param {string[]} headings The column headings.
	* @param {Array<Array<*>>} rows The selected rows.
	* @param {string} direction The table direction.
	* @returns {HTMLTableElement} The table element.
	*/
	function buildTable(headings, rows, direction) {
		const table = _fr0st_query.default.create("table");
		_fr0st_query.default.setProperty(table, "dir", direction);
		const thead = _fr0st_query.default.create("thead");
		const tr = _fr0st_query.default.create("tr");
		for (const heading of headings) {
			const th = _fr0st_query.default.create("th", { text: heading });
			_fr0st_query.default.append(tr, th);
		}
		_fr0st_query.default.append(thead, tr);
		_fr0st_query.default.append(table, thead);
		const tbody = _fr0st_query.default.create("tbody");
		for (const row of rows) {
			const tr = _fr0st_query.default.create("tr");
			for (const value of row) {
				const td = _fr0st_query.default.create("td", { text: value });
				_fr0st_query.default.append(tr, td);
			}
			_fr0st_query.default.append(tbody, tr);
		}
		_fr0st_query.default.append(table, tbody);
		return table;
	}
	/**
	* Builds a data array from a DOM element.
	* @param {HTMLTableElement} element The table to parse.
	* @param {WeakMap<string[], Map<string, {value: string, sort: string, filter: string, export: string}>>} values The cell metadata, keyed by source row.
	* @returns {string[][]} The parsed rows.
	*/
	function getDomData(element, values) {
		const tbody = _fr0st_query.default.findOne("tbody", element);
		return _fr0st_query.default.children(tbody, "tr").map((row) => {
			const cells = _fr0st_query.default.children(row, "td");
			const data = cells.map((cell) => _fr0st_query.default.getHtml(cell));
			const metadata = new Map(cells.map((cell, index) => {
				const text = _fr0st_query.default.getText(cell);
				return [String(index), {
					value: data[index],
					sort: _fr0st_query.default.getAttribute(cell, "data-order") ?? text,
					filter: _fr0st_query.default.getAttribute(cell, "data-search") ?? text,
					export: _fr0st_query.default.getAttribute(cell, "data-export") ?? text
				}];
			}));
			values.set(data, metadata);
			return data;
		});
	}
	/**
	* Builds a heading array from a DOM element.
	* @param {HTMLTableElement} element The table to parse.
	* @returns {Array<{text: string, class: string|null}>} The parsed headings.
	*/
	function getDomHeadings(element) {
		const thead = _fr0st_query.default.getProperty(element, "tHead");
		if (!thead) return [];
		const rows = _fr0st_query.default.getProperty(thead, "rows");
		if (rows.length > 1 || _fr0st_query.default.find("th", thead).some((cell) => _fr0st_query.default.getProperty(cell, "colSpan") !== 1 || _fr0st_query.default.getProperty(cell, "rowSpan") !== 1)) throw new RangeError("Table supports one heading row without spanning cells.");
		const row = rows[0];
		return _fr0st_query.default.children(row, "th").map((cell) => ({
			text: _fr0st_query.default.getHtml(cell),
			class: _fr0st_query.default.getAttribute(cell, "class")
		}));
	}
	/**
	* Maps footer cells to original data columns, accounting for spanning cells.
	* @param {HTMLTableSectionElement} footer The cloned footer.
	* @returns {Array<{cell: HTMLTableCellElement, columns: number[], hidden: boolean}>} The cell metadata.
	*/
	function getFooterCells(footer) {
		const cells = [];
		const occupied = [];
		const rows = _fr0st_query.default.getProperty(footer, "rows");
		for (const [rowIndex, row] of [...rows].entries()) {
			let index = 0;
			for (const cell of _fr0st_query.default.getProperty(row, "cells")) {
				while (occupied[index] > rowIndex) index++;
				const colSpan = _fr0st_query.default.getProperty(cell, "colSpan");
				const rowSpan = _fr0st_query.default.getProperty(cell, "rowSpan");
				const columns = Array.from({ length: colSpan }, (_, offset) => index + offset);
				const end = rowSpan ? rowIndex + rowSpan : rows.length;
				for (const column of columns) occupied[column] = end;
				cells.push({
					cell,
					columns,
					hidden: _fr0st_query.default.getProperty(cell, "hidden")
				});
				index += colSpan;
			}
		}
		return cells;
	}
	/**
	* Extracts plain text from sanitized HTML, preserving whitespace.
	* @param {string} html The HTML to convert.
	* @returns {string} The plain text.
	*/
	function getTextFromHtml(html) {
		const container = _fr0st_query.default.create("div");
		_fr0st_query.default.setHtml(container, _fr0st_query.default.sanitize(String(html)));
		return _fr0st_query.default.getText(container);
	}
	/**
	* Downloads a blob.
	* @param {Blob} blob The blob to save.
	* @param {string} filename The filename.
	*/
	function saveBlob(blob, filename) {
		const url = URL.createObjectURL(blob);
		const link = _fr0st_query.default.create("a", { attributes: {
			href: url,
			download: filename
		} });
		try {
			_fr0st_query.default.append(document$2.body, link);
			_fr0st_query.default.click(link);
		} finally {
			_fr0st_query.default.detach(link);
			window$2.setTimeout(() => URL.revokeObjectURL(url), 0);
		}
	}

// src/js/zip/helpers.js
	var encoder = new TextEncoder();
	var bitReverseTable = null;
	var crc32Table = null;
	/**
	* Encodes a string as UTF-8 bytes.
	* @param {string} string The string.
	* @returns {Uint8Array} The encoded string.
	*/
	function encode(string) {
		return encoder.encode(string);
	}
	/**
	* Encodes an unsigned 16-bit integer in little-endian byte order.
	* @param {number} number The number.
	* @returns {Uint8Array} The encoded bytes.
	*/
	function encodeUint16(number) {
		const bytes = /* @__PURE__ */ new Uint8Array(2);
		new DataView(bytes.buffer).setUint16(0, number, true);
		return bytes;
	}
	/**
	* Encodes an unsigned 32-bit integer in little-endian byte order.
	* @param {number} number The number.
	* @returns {Uint8Array} The encoded bytes.
	*/
	function encodeUint32(number) {
		const bytes = /* @__PURE__ */ new Uint8Array(4);
		new DataView(bytes.buffer).setUint32(0, number, true);
		return bytes;
	}
	/**
	* Gets the cached bit reversal table for all possible byte values.
	* @returns {Uint8Array} The bit reversal table.
	*/
	function getBitReverseTable() {
		if (bitReverseTable === null) {
			bitReverseTable = /* @__PURE__ */ new Uint8Array(256);
			for (let byte = 0; byte < 256; byte++) {
				let remaining = byte;
				let reversed = remaining;
				let shift = 7;
				for (remaining >>>= 1; remaining; remaining >>>= 1) {
					reversed <<= 1;
					reversed |= remaining & 1;
					shift--;
				}
				bitReverseTable[byte] = (reversed << shift & 255) >>> 0;
			}
		}
		return bitReverseTable;
	}
	/**
	* Gets the cached CRC32 table for the polynomial used by ZIP.
	* @returns {Uint32Array} The CRC32 table.
	*/
	function getCrc32Table() {
		if (!crc32Table) {
			crc32Table = /* @__PURE__ */ new Uint32Array(256);
			for (let i = 0; i < 256; i++) {
				let checksum = i;
				for (let j = 0; j < 8; j++) checksum = checksum & 1 ? 0xedb88320 ^ checksum >>> 1 : checksum >>> 1;
				crc32Table[i] = checksum >>> 0;
			}
		}
		return crc32Table;
	}
	/**
	* Reverses the bits within a byte.
	* @param {number} byte The byte to reverse.
	* @returns {number} The reversed number.
	*/
	function reverseByte(byte) {
		return getBitReverseTable()[byte];
	}
	/**
	* Reverses all 32 bits of an integer.
	* @param {number} number The number to reverse.
	* @returns {number} The reversed number.
	*/
	function reverseUint32(number) {
		const table = getBitReverseTable();
		return table[number & 255] << 24 | table[number >>> 8 & 255] << 16 | table[number >>> 16 & 255] << 8 | table[number >>> 24 & 255];
	}

// src/js/zip/crc32.js
/**
	* Calculates and updates ZIP CRC32 checksums.
	* Adapted from https://github.com/imaya/zlib.js/blob/develop/src/crc32.js
	*/
	var CRC32 = class {
		/**
		* Gets the CRC32 hash value.
		* @param {Uint8Array} data The data to hash.
		* @param {number} [position] The data position.
		* @param {number} [length] The data length.
		* @returns {number} The CRC32 hash.
		*/
		static calc(data, position = 0, length = null) {
			return this.update(data, 0, position, length);
		}
		/**
		* Updates the CRC32 hash value.
		* @param {Uint8Array} data The data to hash.
		* @param {number} checksum The CRC32 hash.
		* @param {number} [position] The data position.
		* @param {number} [length] The data length.
		* @returns {number} The CRC32 hash.
		*/
		static update(data, checksum, position = 0, length = null) {
			if (length === null) length = data.length;
			checksum ^= 0xffffffff;
			const table = getCrc32Table();
			for (let i = length & 7; i--; ++position) checksum = checksum >>> 8 ^ table[(checksum ^ data[position]) & 255];
			for (let i = length >> 3; i--; position += 8) {
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position]) & 255];
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position + 1]) & 255];
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position + 2]) & 255];
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position + 3]) & 255];
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position + 4]) & 255];
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position + 5]) & 255];
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position + 6]) & 255];
				checksum = checksum >>> 8 ^ table[(checksum ^ data[position + 7]) & 255];
			}
			return (checksum ^ 0xffffffff) >>> 0;
		}
	};

// src/js/zip/bit-stream.js
/**
	* Writes the bit stream used by DEFLATE.
	* Adapted from https://github.com/imaya/zlib.js/blob/develop/src/bitstream.js
	*/
	var BitStream = class {
		#bitIndex;
		#buffer;
		#index;
		/**
		* Creates a BitStream.
		* @param {Uint8Array} buffer The buffer to write to.
		* @param {number} [index=0] The index to start writing at.
		*/
		constructor(buffer, index = 0) {
			this.#buffer = buffer;
			this.#index = index;
			this.#bitIndex = 0;
			if (this.#buffer.length <= this.#index) this.#expandBuffer();
		}
		/**
		* Finishes writing and returns the buffer.
		* @returns {Uint8Array} The buffer.
		*/
		finish() {
			let index = this.#index;
			if (this.#bitIndex > 0) {
				this.#buffer[index] <<= 8 - this.#bitIndex;
				this.#buffer[index] = reverseByte(this.#buffer[index]);
				index++;
			}
			return this.#buffer.subarray(0, index);
		}
		/**
		* Writes bits to the buffer.
		* @param {number} number The number to write.
		* @param {number} bitCount The number of bits to write.
		* @param {boolean} [reverse] Whether to write in reverse order.
		*/
		writeBits(number, bitCount, reverse) {
			if (reverse && bitCount > 1) number = bitCount > 8 ? reverseUint32(number) >> 32 - bitCount : reverseByte(number) >> 8 - bitCount;
			let current = this.#buffer[this.#index];
			if (bitCount + this.#bitIndex < 8) {
				current = current << bitCount | number;
				this.#bitIndex += bitCount;
			} else for (let i = 0; i < bitCount; i++) {
				current = current << 1 | number >> bitCount - i - 1 & 1;
				if (++this.#bitIndex === 8) {
					this.#bitIndex = 0;
					this.#buffer[this.#index++] = reverseByte(current);
					current = 0;
					if (this.#index === this.#buffer.length) this.#expandBuffer();
				}
			}
			this.#buffer[this.#index] = current;
		}
		/**
		* Expands the buffer size.
		*/
		#expandBuffer() {
			const oldBuffer = this.#buffer;
			const oldLength = oldBuffer.length;
			this.#buffer = new Uint8Array(oldLength << 1);
			this.#buffer.set(oldBuffer);
		}
	};

// src/js/zip/heap.js
/**
	* Stores symbol frequencies in a max heap.
	* Adapted from https://github.com/imaya/zlib.js/blob/develop/src/heap.js
	*/
	var Heap = class {
		#buffer;
		#length;
		/**
		* Creates a Heap.
		* @param {number} length The size of the heap.
		*/
		constructor(length) {
			this.#buffer = new Uint16Array(length * 2);
			this.#length = 0;
		}
		/**
		* Gets the current length.
		* @returns {number} The length.
		*/
		get length() {
			return this.#length;
		}
		/**
		* Pops the top value off the heap.
		* @returns {{index: number, value: number}} The symbol index and frequency.
		*/
		pop() {
			const value = this.#buffer[0];
			const index = this.#buffer[1];
			this.#length -= 2;
			this.#buffer[0] = this.#buffer[this.#length];
			this.#buffer[1] = this.#buffer[this.#length + 1];
			let parent = 0;
			while (true) {
				let current = 2 * parent + 2;
				if (current >= this.#length) break;
				if (current + 2 < this.#length && this.#buffer[current + 2] > this.#buffer[current]) current += 2;
				if (this.#buffer[current] > this.#buffer[parent]) {
					let swap = this.#buffer[parent];
					this.#buffer[parent] = this.#buffer[current];
					this.#buffer[current] = swap;
					swap = this.#buffer[parent + 1];
					this.#buffer[parent + 1] = this.#buffer[current + 1];
					this.#buffer[current + 1] = swap;
				} else break;
				parent = current;
			}
			return {
				index,
				value
			};
		}
		/**
		* Pushes a value onto the heap.
		* @param {number} index The index.
		* @param {number} value The value to push.
		*/
		push(index, value) {
			let current = this.#length;
			this.#buffer[this.#length++] = value;
			this.#buffer[this.#length++] = index;
			while (current > 0) {
				const parent = ((current - 2) / 4 | 0) * 2;
				if (this.#buffer[current] > this.#buffer[parent]) {
					let swap = this.#buffer[current];
					this.#buffer[current] = this.#buffer[parent];
					this.#buffer[parent] = swap;
					swap = this.#buffer[current + 1];
					this.#buffer[current + 1] = this.#buffer[parent + 1];
					this.#buffer[parent + 1] = swap;
					current = parent;
				} else break;
			}
		}
	};

// src/js/zip/huffman.js
/**
	* Gets the Huffman codes from the code lengths.
	* @param {Uint8Array} lengths The code lengths.
	* @returns {Uint16Array} The Huffman codes.
	*/
	function getCodesFromLengths(lengths) {
		const codes = new Uint16Array(lengths.length);
		const count = [];
		const startCode = [];
		let code = 0;
		for (let i = 0; i < lengths.length; i++) count[lengths[i]] = (count[lengths[i]] | 0) + 1;
		for (let i = 1; i <= 16; i++) {
			startCode[i] = code;
			code += count[i] | 0;
			code <<= 1;
		}
		for (let i = 0; i < lengths.length; i++) {
			code = startCode[lengths[i]];
			startCode[lengths[i]] += 1;
			codes[i] = 0;
			for (let j = 0; j < lengths[i]; j++) {
				codes[i] = codes[i] << 1 | code & 1;
				code >>>= 1;
			}
		}
		return codes;
	}
	/**
	* Gets the lengths of a Huffman code.
	* @param {Uint32Array} frequencies The frequency counts.
	* @param {number} limit The code length limit.
	* @returns {Uint8Array} The code lengths.
	*/
	function getCodeLengths(frequencies, limit) {
		const heap = new Heap(572);
		const length = new Uint8Array(frequencies.length);
		for (let i = 0; i < frequencies.length; i++) if (frequencies[i] > 0) heap.push(i, frequencies[i]);
		const nodes = new Array(heap.length / 2);
		const values = new Uint32Array(heap.length / 2);
		if (nodes.length === 1) {
			length[heap.pop().index] = 1;
			return length;
		}
		for (let i = 0; i < nodes.length; i++) {
			nodes[i] = heap.pop();
			values[i] = nodes[i].value;
		}
		const codeLengths = reversePackageMerge(values, values.length, limit);
		for (let i = 0; i < nodes.length; i++) length[nodes[i].index] = codeLengths[i];
		return length;
	}
	/**
	* Encodes runs of code lengths for the dynamic Huffman tree header.
	* @param {number} literalCount The number of literal and length symbols.
	* @param {Uint8Array} literalCodeLengths The literal lengths and length codes.
	* @param {number} distanceCount The number of distance symbols.
	* @param {Uint8Array} distanceCodeLengths The distance code lengths.
	* @returns {{codes: Uint32Array, frequencies: Uint8Array}} The encoded symbols and their frequencies.
	*/
	function getTreeSymbols(literalCount, literalCodeLengths, distanceCount, distanceCodeLengths) {
		const lengths = new Uint32Array(literalCount + distanceCount);
		const result = /* @__PURE__ */ new Uint32Array(316);
		const frequencies = /* @__PURE__ */ new Uint8Array(19);
		let j = 0;
		for (let i = 0; i < literalCount; i++) lengths[j++] = literalCodeLengths[i];
		for (let i = 0; i < distanceCount; i++) lengths[j++] = distanceCodeLengths[i];
		let resultCount = 0;
		for (let i = 0; i < lengths.length; i += j) {
			for (j = 1; i + j < lengths.length && lengths[i + j] === lengths[i]; j++);
			let runLength = j;
			if (lengths[i] === 0) {
				if (runLength < 3) while (runLength-- > 0) {
					result[resultCount++] = 0;
					frequencies[0]++;
				}
				else while (runLength > 0) {
					let repeatCount = Math.min(runLength, 138);
					if (repeatCount > runLength - 3 && repeatCount < runLength) repeatCount = runLength - 3;
					if (repeatCount <= 10) {
						result[resultCount++] = 17;
						result[resultCount++] = repeatCount - 3;
						frequencies[17]++;
					} else {
						result[resultCount++] = 18;
						result[resultCount++] = repeatCount - 11;
						frequencies[18]++;
					}
					runLength -= repeatCount;
				}
			} else {
				result[resultCount++] = lengths[i];
				frequencies[lengths[i]]++;
				runLength--;
				if (runLength < 3) while (runLength-- > 0) {
					result[resultCount++] = lengths[i];
					frequencies[lengths[i]]++;
				}
				else while (runLength > 0) {
					let repeatCount = Math.min(runLength, 6);
					if (repeatCount > runLength - 3 && repeatCount < runLength) repeatCount = runLength - 3;
					result[resultCount++] = 16;
					result[resultCount++] = repeatCount - 3;
					frequencies[16]++;
					runLength -= repeatCount;
				}
			}
		}
		return {
			codes: result.subarray(0, resultCount),
			frequencies
		};
	}
	/**
	* Finds Huffman code lengths within a bit limit using reverse package merge.
	* @param {Uint32Array} frequencies The value frequencies.
	* @param {number} symbolCount The number of symbols.
	* @param {number} limit The code length limit.
	* @returns {Uint8Array} The code lengths.
	*/
	function reversePackageMerge(frequencies, symbolCount, limit) {
		const minimumCost = new Uint16Array(limit);
		const mergeFlags = new Uint8Array(limit);
		const codeLengths = new Uint8Array(symbolCount);
		const weights = new Array(limit);
		const symbolIndexes = new Array(limit);
		const currentPosition = new Array(limit);
		let excess = (1 << limit) - symbolCount;
		const half = 1 << limit - 1;
		minimumCost[limit - 1] = symbolCount;
		for (let i = 0; i < limit; i++) {
			if (excess < half) mergeFlags[i] = 0;
			else {
				mergeFlags[i] = 1;
				excess -= half;
			}
			excess <<= 1;
			minimumCost[limit - 2 - i] = (minimumCost[limit - 1 - i] / 2 | 0) + symbolCount;
		}
		minimumCost[0] = mergeFlags[0];
		weights[0] = new Array(minimumCost[0]);
		symbolIndexes[0] = new Array(minimumCost[0]);
		for (let i = 0; i < limit; i++) {
			if (minimumCost[i] > 2 * minimumCost[i - 1] + mergeFlags[i]) minimumCost[i] = 2 * minimumCost[i - 1] + mergeFlags[i];
			weights[i] = new Array(minimumCost[i]);
			symbolIndexes[i] = new Array(minimumCost[i]);
		}
		for (let i = 0; i < symbolCount; i++) codeLengths[i] = limit;
		for (let i = 0; i < minimumCost[limit - 1]; i++) {
			weights[limit - 1][i] = frequencies[i];
			symbolIndexes[limit - 1][i] = i;
		}
		for (let i = 0; i < limit; i++) currentPosition[i] = 0;
		if (mergeFlags[limit - 1] === 1) {
			codeLengths[0]--;
			currentPosition[limit - 1]++;
		}
		function takePackage(level) {
			const symbolIndex = symbolIndexes[level][currentPosition[level]];
			if (symbolIndex === symbolCount) {
				takePackage(level + 1);
				takePackage(level + 1);
			} else codeLengths[symbolIndex]--;
			currentPosition[level]++;
		}
		for (let i = limit - 2; i >= 0; i--) {
			let symbolIndex = 0;
			let next = currentPosition[i + 1];
			for (let j = 0; j < minimumCost[i]; j++) {
				const weight = weights[i + 1][next] + weights[i + 1][next + 1];
				if (weight > frequencies[symbolIndex]) {
					weights[i][j] = weight;
					symbolIndexes[i][j] = symbolCount;
					next += 2;
				} else {
					weights[i][j] = frequencies[symbolIndex];
					symbolIndexes[i][j] = symbolIndex;
					symbolIndex++;
				}
			}
			currentPosition[i] = 0;
			if (mergeFlags[i] === 1) takePackage(i);
		}
		return codeLengths;
	}

// src/js/zip/lz77-helpers.js
	var lengthCodeTable = null;
	/**
	* Gets the DEFLATE symbol, extra-bit value, and bit count for a match length.
	* @param {number} length The length.
	* @returns {[number, number, number]} The length symbol, extra-bit value, and bit count.
	*/
	function generateLengthCodes(length) {
		switch (true) {
			case length === 3: return [
				257,
				length - 3,
				0
			];
			case length === 4: return [
				258,
				length - 4,
				0
			];
			case length === 5: return [
				259,
				length - 5,
				0
			];
			case length === 6: return [
				260,
				length - 6,
				0
			];
			case length === 7: return [
				261,
				length - 7,
				0
			];
			case length === 8: return [
				262,
				length - 8,
				0
			];
			case length === 9: return [
				263,
				length - 9,
				0
			];
			case length === 10: return [
				264,
				length - 10,
				0
			];
			case length <= 12: return [
				265,
				length - 11,
				1
			];
			case length <= 14: return [
				266,
				length - 13,
				1
			];
			case length <= 16: return [
				267,
				length - 15,
				1
			];
			case length <= 18: return [
				268,
				length - 17,
				1
			];
			case length <= 22: return [
				269,
				length - 19,
				2
			];
			case length <= 26: return [
				270,
				length - 23,
				2
			];
			case length <= 30: return [
				271,
				length - 27,
				2
			];
			case length <= 34: return [
				272,
				length - 31,
				2
			];
			case length <= 42: return [
				273,
				length - 35,
				3
			];
			case length <= 50: return [
				274,
				length - 43,
				3
			];
			case length <= 58: return [
				275,
				length - 51,
				3
			];
			case length <= 66: return [
				276,
				length - 59,
				3
			];
			case length <= 82: return [
				277,
				length - 67,
				4
			];
			case length <= 98: return [
				278,
				length - 83,
				4
			];
			case length <= 114: return [
				279,
				length - 99,
				4
			];
			case length <= 130: return [
				280,
				length - 115,
				4
			];
			case length <= 162: return [
				281,
				length - 131,
				5
			];
			case length <= 194: return [
				282,
				length - 163,
				5
			];
			case length <= 226: return [
				283,
				length - 195,
				5
			];
			case length <= 257: return [
				284,
				length - 227,
				5
			];
			case length === 258: return [
				285,
				length - 258,
				0
			];
		}
	}
	/**
	* Gets the distance code.
	* @param {number} distance The distance.
	* @returns {[number, number, number]} The distance symbol, extra-bit value, and bit count.
	*/
	function getDistanceCode(distance) {
		switch (true) {
			case distance === 1: return [
				0,
				distance - 1,
				0
			];
			case distance === 2: return [
				1,
				distance - 2,
				0
			];
			case distance === 3: return [
				2,
				distance - 3,
				0
			];
			case distance === 4: return [
				3,
				distance - 4,
				0
			];
			case distance <= 6: return [
				4,
				distance - 5,
				1
			];
			case distance <= 8: return [
				5,
				distance - 7,
				1
			];
			case distance <= 12: return [
				6,
				distance - 9,
				2
			];
			case distance <= 16: return [
				7,
				distance - 13,
				2
			];
			case distance <= 24: return [
				8,
				distance - 17,
				3
			];
			case distance <= 32: return [
				9,
				distance - 25,
				3
			];
			case distance <= 48: return [
				10,
				distance - 33,
				4
			];
			case distance <= 64: return [
				11,
				distance - 49,
				4
			];
			case distance <= 96: return [
				12,
				distance - 65,
				5
			];
			case distance <= 128: return [
				13,
				distance - 97,
				5
			];
			case distance <= 192: return [
				14,
				distance - 129,
				6
			];
			case distance <= 256: return [
				15,
				distance - 193,
				6
			];
			case distance <= 384: return [
				16,
				distance - 257,
				7
			];
			case distance <= 512: return [
				17,
				distance - 385,
				7
			];
			case distance <= 768: return [
				18,
				distance - 513,
				8
			];
			case distance <= 1024: return [
				19,
				distance - 769,
				8
			];
			case distance <= 1536: return [
				20,
				distance - 1025,
				9
			];
			case distance <= 2048: return [
				21,
				distance - 1537,
				9
			];
			case distance <= 3072: return [
				22,
				distance - 2049,
				10
			];
			case distance <= 4096: return [
				23,
				distance - 3073,
				10
			];
			case distance <= 6144: return [
				24,
				distance - 4097,
				11
			];
			case distance <= 8192: return [
				25,
				distance - 6145,
				11
			];
			case distance <= 12288: return [
				26,
				distance - 8193,
				12
			];
			case distance <= 16384: return [
				27,
				distance - 12289,
				12
			];
			case distance <= 24576: return [
				28,
				distance - 16385,
				13
			];
			case distance <= 32768: return [
				29,
				distance - 24577,
				13
			];
		}
	}
	/**
	* Gets the length code.
	* @param {number} length The length.
	* @returns {number} The length code.
	*/
	function getLengthCode(length) {
		return getLengthCodeTable()[length];
	}
	/**
	* Gets the cached length codes for DEFLATE matches of 3 to 258 bytes.
	* @returns {number[]} The packed length code table.
	*/
	function getLengthCodeTable() {
		if (!lengthCodeTable) {
			lengthCodeTable = [];
			for (let i = 3; i <= 258; i++) {
				const codes = generateLengthCodes(i);
				lengthCodeTable[i] = codes[2] << 24 | codes[1] << 16 | codes[0];
			}
		}
		return lengthCodeTable;
	}

// src/js/zip/lz77-match.js
/**
	* Encodes a repeated byte sequence as DEFLATE length and distance symbols.
	* Adapted from https://github.com/imaya/zlib.js/blob/develop/src/rawdeflate.js
	*/
	var Lz77Match = class {
		#backwardDistance;
		#length;
		/**
		* Creates a Lz77Match.
		* @param {number} length The length of the match.
		* @param {number} backwardDistance The distance to the matching sequence.
		*/
		constructor(length, backwardDistance) {
			this.#length = length;
			this.#backwardDistance = backwardDistance;
		}
		/**
		* Gets the current length.
		* @returns {number} The length.
		*/
		get length() {
			return this.#length;
		}
		/**
		* Gets the LZ77 coded array.
		* @returns {number[]} The encoded length and distance symbols with their extra-bit values and bit counts.
		*/
		toLz77Array() {
			const lengthCode = getLengthCode(this.#length);
			const distanceCode = getDistanceCode(this.#backwardDistance);
			return [
				lengthCode & 65535,
				lengthCode >> 16 & 255,
				lengthCode >> 24,
				...distanceCode
			];
		}
	};

// src/js/zip/raw-deflate.js
/**
	* @typedef {object} RawDeflateOptions
	* @property {number} [lazy=0] Defers shorter matches to compare the next byte's match; zero disables deferral.
	* @property {number} [lz77MinLength=3] The minimum match length.
	* @property {number} [lz77MaxLength=258] The maximum match length.
	*/
	/**
	* Compresses bytes into a DEFLATE block with dynamic Huffman codes.
	* Adapted from https://github.com/imaya/zlib.js/blob/develop/src/rawdeflate.js
	*/
	var RawDeflate = class {
		#distanceFrequencies;
		#input;
		#lazyThreshold;
		#literalFrequencies;
		#maxMatchLength;
		#minMatchLength;
		#output;
		#outputIndex;
		/**
		* Compresses the data.
		* @param {Uint8Array} data The input data.
		* @param {RawDeflateOptions} [options] The compression options.
		* @returns {Uint8Array} The compressed data.
		*/
		static compress(data, options) {
			return new this(data, options).compress();
		}
		/**
		* Creates a RawDeflate.
		* @param {Uint8Array} input The input data.
		* @param {RawDeflateOptions} [options] The compression options.
		*/
		constructor(input, options) {
			options = {
				lazy: 0,
				lz77MinLength: 3,
				lz77MaxLength: 258,
				...options
			};
			this.#input = input;
			this.#lazyThreshold = options.lazy;
			this.#minMatchLength = options.lz77MinLength;
			this.#maxMatchLength = options.lz77MaxLength;
			this.#outputIndex = 0;
			this.#output = /* @__PURE__ */ new Uint8Array(32768);
		}
		/**
		* Compresses the data.
		* @returns {Uint8Array} The compressed data.
		*/
		compress() {
			const stream = new BitStream(new Uint8Array(this.#output.buffer), this.#outputIndex);
			const finalBlock = 1;
			const blockType = 2;
			stream.writeBits(finalBlock, 1, true);
			stream.writeBits(blockType, 2, true);
			const tokens = this.#getLz77Tokens();
			const literalCodeLengths = getCodeLengths(this.#literalFrequencies, 15);
			const literalCodes = getCodesFromLengths(literalCodeLengths);
			const distanceCodeLengths = getCodeLengths(this.#distanceFrequencies, 7);
			const distanceCodes = getCodesFromLengths(distanceCodeLengths);
			let literalCount = 286;
			let distanceCount = 30;
			while (literalCount > 257 && literalCodeLengths[literalCount - 1] === 0) literalCount--;
			while (distanceCount > 1 && distanceCodeLengths[distanceCount - 1] === 0) distanceCount--;
			const treeSymbols = getTreeSymbols(literalCount, literalCodeLengths, distanceCount, distanceCodeLengths);
			const treeLengths = getCodeLengths(treeSymbols.frequencies, 7);
			const orderedCodeLengths = [
				16,
				17,
				18,
				0,
				8,
				7,
				9,
				6,
				10,
				5,
				11,
				4,
				12,
				3,
				13,
				2,
				14,
				1,
				15
			].map((code) => treeLengths[code]);
			let codeLengthCount = 19;
			while (codeLengthCount > 4 && orderedCodeLengths[codeLengthCount - 1] === 0) codeLengthCount--;
			const treeCodes = getCodesFromLengths(treeLengths);
			stream.writeBits(literalCount - 257, 5, true);
			stream.writeBits(distanceCount - 1, 5, true);
			stream.writeBits(codeLengthCount - 4, 4, true);
			for (let i = 0; i < codeLengthCount; i++) stream.writeBits(orderedCodeLengths[i], 3, true);
			for (let i = 0; i < treeSymbols.codes.length; i++) {
				const code = treeSymbols.codes[i];
				stream.writeBits(treeCodes[code], treeLengths[code], true);
				if (code >= 16) {
					i++;
					let bitLength;
					switch (code) {
						case 16:
							bitLength = 2;
							break;
						case 17:
							bitLength = 3;
							break;
						case 18: bitLength = 7;
					}
					stream.writeBits(treeSymbols.codes[i], bitLength, true);
				}
			}
			for (let i = 0; i < tokens.length; i++) {
				const literal = tokens[i];
				stream.writeBits(literalCodes[literal], literalCodeLengths[literal], true);
				if (literal > 256) {
					const lengthExtra = tokens[++i];
					const lengthBitCount = tokens[++i];
					const distanceCode = tokens[++i];
					const distanceExtra = tokens[++i];
					const distanceBitCount = tokens[++i];
					stream.writeBits(lengthExtra, lengthBitCount, true);
					stream.writeBits(distanceCodes[distanceCode], distanceCodeLengths[distanceCode], true);
					stream.writeBits(distanceExtra, distanceBitCount, true);
				} else if (literal === 256) break;
			}
			this.#output = stream.finish();
			this.#outputIndex = this.#output.length;
			return this.#output;
		}
		/**
		* Finds the longest match from the list of matches.
		* @param {number} position The array position.
		* @param {number[]} matchList The earlier positions with the same prefix.
		* @returns {Lz77Match} The longest match.
		*/
		#findLongestMatch(position, matchList) {
			let matchPosition;
			let longestLength = 0;
			const length = matchList.length;
			candidate: for (let i = 0; i < length; i++) {
				const match = matchList[length - i - 1];
				let matchLength = this.#minMatchLength;
				if (longestLength > this.#minMatchLength) {
					for (let j = longestLength; j > this.#minMatchLength; j--) if (this.#input[match + j - 1] !== this.#input[position + j - 1]) continue candidate;
					matchLength = longestLength;
				}
				while (matchLength < this.#maxMatchLength && position + matchLength < this.#input.length && this.#input[match + matchLength] === this.#input[position + matchLength]) matchLength++;
				if (matchLength > longestLength) {
					matchPosition = match;
					longestLength = matchLength;
				}
				if (matchLength === this.#maxMatchLength) break;
			}
			return new Lz77Match(longestLength, position - matchPosition);
		}
		/**
		* Builds literal and match tokens while counting their Huffman symbol frequencies.
		* @returns {Uint16Array} The literal and match tokens.
		*/
		#getLz77Tokens() {
			const tokens = new Uint16Array(this.#input.length * 2);
			const literalFrequencies = /* @__PURE__ */ new Uint32Array(286);
			const distanceFrequencies = /* @__PURE__ */ new Uint32Array(30);
			literalFrequencies[256] = 1;
			const matchesByKey = {};
			let tokenIndex = 0;
			let skipLength = 0;
			let previousMatch;
			const writeMatch = (match, offset) => {
				const matchTokens = match.toLz77Array();
				for (let i = 0; i < matchTokens.length; i++) tokens[tokenIndex++] = matchTokens[i];
				literalFrequencies[matchTokens[0]]++;
				distanceFrequencies[matchTokens[3]]++;
				skipLength = match.length + offset - 1;
				previousMatch = null;
			};
			for (let position = 0; position < this.#input.length; position++) {
				let matchKey = 0;
				for (let i = 0; i < this.#minMatchLength; i++) {
					if (position + i === this.#input.length) break;
					matchKey = matchKey << 8 | this.#input[position + i];
				}
				if (!(matchKey in matchesByKey)) matchesByKey[matchKey] = [];
				const matchList = matchesByKey[matchKey];
				if (skipLength-- > 0) {
					matchList.push(position);
					continue;
				}
				while (matchList.length > 0 && position - matchList[0] > 32768) matchList.shift();
				if (position + this.#minMatchLength >= this.#input.length) {
					if (previousMatch) writeMatch(previousMatch, -1);
					for (let i = 0; i < this.#input.length - position; i++) {
						const literal = this.#input[position + i];
						tokens[tokenIndex++] = literal;
						literalFrequencies[literal]++;
					}
					break;
				}
				if (matchList.length) {
					const longestMatch = this.#findLongestMatch(position, matchList);
					if (previousMatch) {
						if (previousMatch.length < longestMatch.length) {
							const literal = this.#input[position - 1];
							tokens[tokenIndex++] = literal;
							literalFrequencies[literal]++;
							writeMatch(longestMatch, 0);
						} else writeMatch(previousMatch, -1);
					} else if (longestMatch.length < this.#lazyThreshold) previousMatch = longestMatch;
					else writeMatch(longestMatch, 0);
				} else if (previousMatch) writeMatch(previousMatch, -1);
				else {
					const literal = this.#input[position];
					tokens[tokenIndex++] = literal;
					literalFrequencies[literal]++;
				}
				matchList.push(position);
			}
			tokens[tokenIndex++] = 256;
			literalFrequencies[256]++;
			this.#literalFrequencies = literalFrequencies;
			this.#distanceFrequencies = distanceFrequencies;
			return tokens.subarray(0, tokenIndex);
		}
	};

// src/js/zip/zip.js
	var compressionThreshold = 256;
	/**
	* Builds ZIP archives from UTF-8 files.
	* Adapted from https://github.com/shuchkin/simplexlsxgen/blob/master/src/SimpleXLSXGen.php
	*/
	var Zip = class {
		#directory = [];
		#entries = 0;
		#files = [];
		#offset = 0;
		#type;
		/**
		* Creates a Zip.
		* @param {string} [type=octet/stream] The file type.
		*/
		constructor(type = "octet/stream") {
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
				if (typeof CompressionStream === "function") try {
					const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
					compressed = new Uint8Array(await new Response(stream).arrayBuffer());
				} catch {}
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
			return new Blob([
				...this.#files,
				...this.#directory,
				encode("PK"),
				encodeUint16(0),
				encodeUint16(0),
				encodeUint16(this.#entries),
				encodeUint16(this.#entries),
				encodeUint32(directoryLength),
				encodeUint32(this.#offset),
				encodeUint16(0)
			], { type: this.#type });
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
			const now = /* @__PURE__ */ new Date();
			const year = Math.min(2107, Math.max(1980, now.getFullYear()));
			const modifiedTime = now.getHours() << 11 | now.getMinutes() << 5 | Math.floor(now.getSeconds() / 2);
			const modifiedDate = year - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate();
			const directory = [
				encode("PK"),
				encodeUint16(0),
				encodeUint16(versionNeeded),
				encodeUint16(2048),
				encodeUint16(compressionMethod),
				encodeUint16(modifiedTime),
				encodeUint16(modifiedDate),
				encodeUint32(crc32),
				encodeUint32(compressedSize),
				encodeUint32(uncompressedSize),
				encodeUint16(filenameLength),
				encodeUint16(0),
				encodeUint16(0),
				encodeUint16(0),
				encodeUint16(0),
				encodeUint32(32),
				encodeUint32(this.#offset),
				name
			];
			this.#directory.push(...directory);
			const file = [
				encode("PK"),
				encodeUint16(versionNeeded),
				encodeUint16(2048),
				encodeUint16(compressionMethod),
				encodeUint16(modifiedTime),
				encodeUint16(modifiedDate),
				encodeUint32(crc32),
				encodeUint32(compressedSize),
				encodeUint32(uncompressedSize),
				encodeUint16(filenameLength),
				encodeUint16(0),
				name,
				data
			];
			this.#files.push(...file);
			this.#offset += file.reduce((size, part) => size + part.byteLength, 0);
			this.#entries++;
		}
	};

// src/js/workbook/helpers.js
/**
	* Converts a one-based Excel column number to its letter name.
	* @param {number} num The column number.
	* @returns {string} The column name.
	*/
	function colName(num) {
		if (!Number.isInteger(num) || num < 1) throw new RangeError("Column must be a positive integer.");
		let result = "";
		while (num) {
			num--;
			result = String.fromCharCode(65 + num % 26) + result;
			num = Math.floor(num / 26);
		}
		return result;
	}
	/**
	* Escapes XML text and attributes, removing characters forbidden by XML 1.0.
	* @param {string} string The input text.
	* @returns {string} The escaped text.
	*/
	function escape(string) {
		return Array.from(String(string)).filter((character) => {
			const code = character.codePointAt(0);
			return (code >= 32 || [
				9,
				10,
				13
			].includes(code)) && code !== 65534 && code !== 65535;
		}).join("").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&apos;");
	}
	/**
	* Converts date parts to the Excel 1900 date system, including its leap-day convention.
	* @param {number|string} year The year.
	* @param {number|string} month The one-based month.
	* @param {number|string} day The day.
	* @param {number|string} [hours=0] The hours.
	* @param {number|string} [minutes=0] The minutes.
	* @param {number|string} [seconds=0] The seconds.
	* @returns {number} The Excel serial value.
	*/
	function formatDate(year, month, day, hours = 0, minutes = 0, seconds = 0) {
		[year, month, day] = [
			year,
			month,
			day
		].map(Number);
		const fraction = formatTime(hours, minutes, seconds);
		if (year === 1900 && month === 2 && day === 29) return 60 + fraction;
		const date = new Date(Date.UTC(year, month - 1, day));
		if (year < 1900 || year > 9999 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) throw new RangeError("Invalid date.");
		const days = (date.getTime() - Date.UTC(1899, 11, 31)) / 864e5;
		return days + (days >= 60 ? 1 : 0) + fraction;
	}
	/**
	* Converts a time of day to a fraction of an Excel day.
	* @param {number|string} hours The hours.
	* @param {number|string} minutes The minutes.
	* @param {number|string} seconds The seconds.
	* @returns {number} The day fraction.
	*/
	function formatTime(hours, minutes, seconds) {
		[hours, minutes, seconds] = [
			hours,
			minutes,
			seconds
		].map(Number);
		if (![
			hours,
			minutes,
			seconds
		].every(Number.isInteger) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59) throw new RangeError("Invalid time.");
		return (hours * 3600 + minutes * 60 + seconds) / 86400;
	}
	/**
	* Checks whether a numeric string fits Excel's 15 significant digits.
	* @param {string} text The numeric or percentage string.
	* @returns {boolean} Whether the value fits the precision limit.
	*/
	function hasExcelPrecision(text) {
		return text.replace(/\D/g, "").replace(/^0+/, "").length <= 15;
	}

// src/js/workbook/templates.js
	var templates = {
		"[Content_Types].xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Override PartName=\"/_rels/.rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Override PartName=\"/docProps/app.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.extended-properties+xml\"/><Override PartName=\"/docProps/core.xml\" ContentType=\"application/vnd.openxmlformats-package.core-properties+xml\"/><Override PartName=\"/xl/_rels/workbook.xml.rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>{sheets}<Override PartName=\"/xl/sharedStrings.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml\"/><Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/></Types>",
		"_rels/.rels": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/><Relationship Id=\"rId2\" Type=\"http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties\" Target=\"docProps/core.xml\"/><Relationship Id=\"rId3\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties\" Target=\"docProps/app.xml\"/></Relationships>",
		"docProps/app.xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Properties xmlns=\"http://schemas.openxmlformats.org/officeDocument/2006/extended-properties\"><TotalTime>0</TotalTime><Application>FrostUI-Tables</Application></Properties>",
		"docProps/core.xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><cp:coreProperties xmlns:cp=\"http://schemas.openxmlformats.org/package/2006/metadata/core-properties\" xmlns:dc=\"http://purl.org/dc/elements/1.1/\" xmlns:dcterms=\"http://purl.org/dc/terms/\" xmlns:dcmitype=\"http://purl.org/dc/dcmitype/\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\"><dcterms:created xsi:type=\"dcterms:W3CDTF\">{date}</dcterms:created><dc:language>en-US</dc:language><dcterms:modified xsi:type=\"dcterms:W3CDTF\">{date}</dcterms:modified><cp:revision>1</cp:revision></cp:coreProperties>",
		"xl/_rels/workbook.xml.rels": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/>{sheets}",
		"xl/worksheets/sheet1.xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><dimension ref=\"{ref}\"/><cols>{cols}</cols><sheetData>{rows}</sheetData></worksheet>",
		"xl/sharedStrings.xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><sst xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" count=\"{cnt}\" uniqueCount=\"{unique}\">{strings}</sst>",
		"xl/styles.xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><fonts count=\"2\"><font><name val=\"Calibri\"/><family val=\"2\"/></font><font><name val=\"Calibri\"/><family val=\"2\"/><b/></font></fonts><fills count=\"1\"><fill><patternFill patternType=\"none\"/></fill></fills><borders count=\"1\"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count=\"1\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\" /></cellStyleXfs><cellXfs count=\"9\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\"/><xf numFmtId=\"1\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/><xf numFmtId=\"9\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/><xf numFmtId=\"10\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/><xf numFmtId=\"14\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/><xf numFmtId=\"20\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/><xf numFmtId=\"22\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\" applyAlignment=\"1\"><alignment horizontal=\"right\"/></xf><xf numFmtId=\"0\" fontId=\"1\" fillId=\"0\" borderId=\"0\" applyFont=\"1\" applyFill=\"1\" applyBorder=\"1\"/></cellXfs><cellStyles count=\"1\"><cellStyle name=\"Normal\" xfId=\"0\" builtinId=\"0\"/></cellStyles></styleSheet>",
		"xl/workbook.xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"><fileVersion appName=\"FrostUI-Tables\"/><sheets>{sheets}</sheets></workbook>"
	};

// src/js/workbook/workbook.js
	var workbookType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
	var cellStyles = {
		percent: 2,
		decimalPercent: 3,
		date: 4,
		time: 5,
		dateTime: 6,
		heading: 8
	};
	/**
	* Builds Excel workbooks from rows, headings, and optional footers.
	* Adapted from https://github.com/shuchkin/simplexlsxgen/blob/master/src/SimpleXLSXGen.php
	*/
	var Workbook = class {
		#sheetCount = 0;
		#sheets = [];
		#stringCount = 0;
		#stringIndexes = /* @__PURE__ */ new Map();
		#strings = [];
		/**
		* Adds a sheet to the Workbook.
		* @param {{header?: Array<*>, rows?: Array<Array<*>>, footer?: Array<*>}} data The sheet rows and optional headings and footer.
		* @param {string|null} [name=null] The sheet name; null generates a name.
		*/
		addSheet(data, name = null) {
			this.#sheetCount++;
			if (!name) name = `Sheet${this.#sheetCount}`;
			name = String(name).replace(/[\\/?*[\]:]/g, "").replace(/^'+|'+$/g, "").slice(0, 31) || `Sheet${this.#sheetCount}`;
			const base = name;
			let suffix = 1;
			while (this.#sheets.some((sheet) => sheet.name.toLowerCase() === name.toLowerCase())) {
				const tail = ` (${suffix++})`;
				name = base.slice(0, 31 - tail.length) + tail;
			}
			this.#sheets.push({
				name,
				data
			});
		}
		/**
		* Creates an xlsx file.
		* @returns {Blob} The xlsx file.
		*/
		create() {
			const zip = new Zip(workbookType);
			for (const [filename, data] of this.#files()) zip.addFile(filename, data);
			return zip.zip();
		}
		/**
		* Creates an xlsx file with native compression where available.
		* @returns {Promise<Blob>} The xlsx file.
		*/
		async createAsync() {
			const zip = new Zip(workbookType);
			for (const [filename, data] of this.#files()) await zip.addFileAsync(filename, data);
			return zip.zip();
		}
		/**
		* Serializes a value without interpreting strings as spreadsheet formulas.
		* @param {*} value The cell value.
		* @param {string} reference The cell reference.
		* @param {number|null} defaultStyle The optional header/footer style.
		* @returns {string} The cell XML.
		*/
		#cellToXml(value, reference, defaultStyle) {
			if (value === null || value === void 0 || value === "") return "";
			let type = null;
			let style = defaultStyle;
			let content;
			const text = String(value);
			if (typeof value === "boolean") {
				type = "b";
				content = value ? 1 : 0;
			} else if (typeof value === "number" && Number.isFinite(value) || /^[-+]?(?:0|[1-9]\d{0,14})(?:\.\d+)?$/.test(text) && hasExcelPrecision(text)) content = Number(value);
			else if (/^[-+]?\d+(?:\.\d+)?%$/.test(text) && hasExcelPrecision(text)) {
				content = Number.parseFloat(text) / 100;
				style ??= text.includes(".") ? cellStyles.decimalPercent : cellStyles.percent;
			} else {
				const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}):(\d{2}))?$/);
				const dmy = text.match(/^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}):(\d{2}))?$/);
				const time = text.match(/^(\d{2}):(\d{2}):(\d{2})$/);
				try {
					if (iso || dmy) {
						const match = iso || dmy;
						const year = iso ? match[1] : match[3];
						const day = iso ? match[3] : match[1];
						content = formatDate(year, match[2], day, match[4] || 0, match[5] || 0, match[6] || 0);
						style ??= match[4] ? cellStyles.dateTime : cellStyles.date;
					} else if (time) {
						content = formatTime(...time.slice(1));
						style ??= cellStyles.time;
					}
				} catch {}
				if (content === void 0) {
					const escaped = escape(text);
					if (text.length > 160) {
						type = "inlineStr";
						content = escaped;
					} else {
						type = "s";
						this.#stringCount++;
						if (!this.#stringIndexes.has(escaped)) {
							this.#stringIndexes.set(escaped, this.#strings.length);
							this.#strings.push(escaped);
						}
						content = this.#stringIndexes.get(escaped);
					}
				}
			}
			let attributes = `r="${reference}"`;
			if (type) attributes += ` t="${type}"`;
			if (style !== null) attributes += ` s="${style}"`;
			const cellValue = type === "inlineStr" ? `<is><t xml:space="preserve">${content}</t></is>` : `<v>${content}</v>`;
			return `<c ${attributes}>${cellValue}</c>`;
		}
		/**
		* Snapshots all workbook parts before asynchronous compression starts.
		* @returns {Array<[string, string]>} Filename and XML pairs in archive order.
		*/
		#files() {
			if (!this.#sheets.length) this.addSheet({ rows: [] });
			this.#stringIndexes = /* @__PURE__ */ new Map();
			this.#strings = [];
			this.#stringCount = 0;
			const worksheetTemplate = templates["xl/worksheets/sheet1.xml"];
			const worksheets = this.#sheets.map((sheet) => this.#sheetToXml(sheet, worksheetTemplate));
			const files = [];
			for (const [filename, source] of Object.entries(templates)) {
				let template = source;
				switch (filename) {
					case "[Content_Types].xml": {
						const override = this.#sheets.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
						template = template.replace("{sheets}", override);
						break;
					}
					case "xl/_rels/workbook.xml.rels": {
						let relationships = this.#sheets.map((_, index) => `<Relationship Id="rId${index + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>\n`).join("");
						relationships += `<Relationship Id="rId${this.#sheets.length + 3}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>`;
						template = template.replace("{sheets}", relationships);
						break;
					}
					case "xl/workbook.xml": {
						const sheets = this.#sheets.map((sheet, index) => `<sheet name="${escape(sheet.name)}" sheetId="${index + 1}" state="visible" r:id="rId${index + 2}"/>`).join("");
						template = template.replace("{sheets}", () => sheets);
						break;
					}
					case "docProps/core.xml": {
						const date = (/* @__PURE__ */ new Date()).toISOString().substring(0, 19) + "Z";
						template = template.replaceAll("{date}", date);
						break;
					}
					case "xl/sharedStrings.xml": {
						const strings = this.#strings.map((string) => `<si><t xml:space="preserve">${string}</t></si>`).join("\r\n");
						template = template.replace("{cnt}", String(this.#stringCount)).replace("{unique}", String(this.#strings.length)).replace("{strings}", () => strings);
						break;
					}
					case "xl/worksheets/sheet1.xml":
						for (const [index, xml] of worksheets.entries()) files.push([`xl/worksheets/sheet${index + 1}.xml`, xml]);
						continue;
				}
				files.push([filename, template]);
			}
			return files;
		}
		/**
		* Converts a sheet object to an XML string.
		* @param {object} sheet The sheet.
		* @param {string} template The XML template.
		* @returns {string} The XML string.
		*/
		#sheetToXml(sheet, template) {
			const widths = [];
			const rows = [];
			const data = [];
			if (sheet.data.header) data.push({
				values: sheet.data.header,
				style: cellStyles.heading
			});
			for (const values of sheet.data.rows || []) data.push({
				values,
				style: null
			});
			if (sheet.data.footer) data.push({
				values: sheet.data.footer,
				style: cellStyles.heading
			});
			if (data.length > 1048576) throw new RangeError("Too many worksheet rows.");
			for (const [index, { values, style }] of data.entries()) {
				if (!Array.isArray(values) || values.length > 16384) throw new RangeError("Invalid worksheet row.");
				const cells = values.map((value, column) => {
					widths[column] = Math.max(widths[column] || 0, String(value ?? "").length);
					return this.#cellToXml(value, `${colName(column + 1)}${index + 1}`, style);
				}).join("");
				rows.push(`<row r="${index + 1}">${cells}</row>`);
			}
			const columns = widths.map((width, index) => {
				const column = index + 1;
				return `<col min="${column}" max="${column}" width="${Math.min(width + 5, 60)}"/>`;
			});
			const reference = rows.length && widths.length ? `A1:${colName(widths.length)}${rows.length}` : "A1";
			return template.replace("{ref}", reference).replace("{cols}", columns.join("")).replace("{rows}", () => rows.join(""));
		}
	};

// src/js/buttons.js
/** @import { TableButton } from './table.js'; */
	var document$1 = _fr0st_query.default.getContext();
	var window$1 = _fr0st_query.default.getWindow();
	/**
	* Downloads the selected rows as CSV, escaping delimiters, quotes and line breaks.
	* @param {TableButton} options The button options.
	* @param {object} data The export data.
	* @param {string[]} data.headings The headings.
	* @param {Array<Array<*>>} data.rows The selected rows.
	*/
	function csv(options, { headings, rows }) {
		const title = options.title || document$1.title;
		const lines = [headings, ...rows].map((row) => {
			return row.map((value) => {
				let text = String(value ?? "");
				if (options.escapeFormulae !== false && typeof value === "string" && /^[\s]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
				if (/[",\r\n]/.test(text)) return `"${text.replaceAll("\"", "\"\"")}"`;
				return text;
			}).join(",");
		});
		const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
		saveBlob(blob, `${title}.csv`);
	}
	/**
	* Downloads the selected rows as an Excel workbook.
	* @param {TableButton} options The button options.
	* @param {object} data The export data.
	* @param {string[]} data.headings The headings.
	* @param {Array<Array<*>>} data.rows The selected rows.
	* @returns {Promise<void>} Resolves when the download has been started.
	*/
	async function excel(options, { headings, rows }) {
		const filename = `${options.title || document$1.title}.xlsx`;
		const workbook = new Workbook();
		workbook.addSheet({
			header: headings,
			rows
		});
		saveBlob(await workbook.createAsync(), filename);
	}
	/**
	* Opens a text-only print view and waits for its styles and fonts.
	* @param {TableButton} options The button options.
	* @param {HTMLTableElement} table The table to print.
	* @param {string} classes The table classes.
	* @returns {Promise<void>} Completion of print preparation, or nothing when blocked.
	*/
	async function print(options, table, classes) {
		const win = window$1.open("", "_blank");
		if (!win) return;
		const title = options.title || document$1.title;
		win.document.title = title;
		win.document.documentElement.dir = _fr0st_query.default.getProperty(table, "dir") || document$1.documentElement.dir;
		const heading = win.document.createElement("h1");
		_fr0st_query.default.setText(heading, title);
		_fr0st_query.default.addClass(table, classes || "");
		_fr0st_query.default.append(win.document.body, [heading, table]);
		const loads = [];
		for (const element of _fr0st_query.default.find("link[rel=\"stylesheet\"], style")) {
			const clone = win.document.importNode(element, true);
			if (_fr0st_query.default.tagName(clone) === "link") {
				_fr0st_query.default.setProperty(clone, "href", _fr0st_query.default.getProperty(element, "href"));
				loads.push(new Promise((resolve) => {
					_fr0st_query.default.addEventOnce(clone, "load", resolve);
					_fr0st_query.default.addEventOnce(clone, "error", resolve);
				}));
			}
			_fr0st_query.default.append(win.document.head, clone);
		}
		try {
			await Promise.all(loads);
			await win.document.fonts.ready;
			if (win.closed) return;
			win.focus();
			win.print();
		} finally {
			if (!win.closed) win.close();
		}
	}

// src/js/data.js
/** @import { TableColumn, TableFilter, TableOptions, TableOrder, TableRow, TableState } from './table.js'; */
	/**
	* Copies only the branches affected by a dot-path write, including wildcards.
	* @param {TableRow} row The source row.
	* @param {string} key The data path.
	* @param {*} value The replacement value.
	* @returns {TableRow} The updated row without changing shared source objects.
	*/
	function copyRowValue(row, key, value) {
		const copyPath = (source, keys) => {
			const copy = Array.isArray(source) ? [...source] : { ...source };
			const [part, ...remaining] = keys;
			const targets = part === "*" ? Object.keys(copy) : [part];
			for (const target of targets) {
				const child = Object.hasOwn(copy, target) ? copy[target] : void 0;
				Object.defineProperty(copy, target, {
					configurable: true,
					enumerable: true,
					value: remaining.length ? copyPath(child, remaining) : value,
					writable: true
				});
			}
			return copy;
		};
		return copyPath(row, key.split("."));
	}
	/**
	* Matches a resolved cell value against a validated filter.
	* @param {*} value The resolved filter value.
	* @param {TableFilter} filter The column filter.
	* @param {string} type The column type.
	* @returns {boolean} Whether the value matches.
	*/
	function matchesFilter(value, filter, type) {
		const normalize = filter.operator !== "contains" && (type === "number" || type === "date") ? (value) => normalizeSortValue(value, type) : (value) => String(value ?? "").toLocaleLowerCase();
		const actual = normalize(value);
		const expected = Array.isArray(filter.value) ? filter.value.map(normalize) : normalize(filter.value);
		if (actual === null) return false;
		switch (filter.operator) {
			case "contains": return actual.includes(expected);
			case "equals": return actual === expected;
			case "gt": return actual > expected;
			case "gte": return actual >= expected;
			case "lt": return actual < expected;
			case "lte": return actual <= expected;
			case "between": return actual >= expected[0] && actual <= expected[1];
		}
	}
	/**
	* Applies column defaults and validates value options and alternate ordering.
	* @param {TableColumn[]|null} columns The configured columns.
	* @param {{text: string, class: string|null}[]} headings The parsed headings.
	* @returns {TableColumn[]} The normalized columns.
	*/
	function normalizeColumns(columns, headings) {
		columns ??= headings.map((_, data) => ({ data }));
		if (headings.length && columns.length !== headings.length) throw new RangeError("Column definitions must match the heading count.");
		const normalized = columns.map((column, index) => ({
			class: null,
			compare: null,
			data: index,
			dir: "asc",
			format: null,
			name: null,
			orderData: null,
			orderable: true,
			render: null,
			responsivePriority: 1e3,
			searchable: true,
			type: "auto",
			visible: true,
			createdCell: null,
			...column
		}));
		for (const column of normalized) {
			if (column.responsivePriority !== null && (!Number.isSafeInteger(column.responsivePriority) || column.responsivePriority < 0)) throw new TypeError("Responsive priority must be a nonnegative safe integer or null.");
			if (![
				"auto",
				"string",
				"number",
				"date"
			].includes(column.type)) throw new TypeError("Column type must be auto, string, number, or date.");
			for (const callback of [
				"compare",
				"format",
				"render"
			]) if (column[callback] !== null && column[callback] !== void 0 && typeof column[callback] !== "function") throw new TypeError(`Column ${callback} must be a function or null.`);
			if (column.format && column.render) throw new TypeError("Columns cannot define both format and render.");
			if (column.orderData !== null) for (const index of column.orderData) validateColumnIndex(index, normalized.length);
		}
		return normalized;
	}
	/**
	* Validates and copies structured filters before applying them.
	* @param {TableFilter[]} filters The requested filters.
	* @param {TableColumn[]} columns The normalized columns.
	* @returns {TableFilter[]} The copied filters.
	*/
	function normalizeFilters(filters, columns) {
		if (!Array.isArray(filters)) throw new TypeError("Filters must be an array.");
		const normalized = [];
		for (const filter of filters) {
			if (!_fr0st_query.default._isPlainObject(filter)) throw new TypeError("Filters must contain plain objects.");
			const { column, operator, value } = filter;
			validateColumnIndex(column, columns.length);
			if (!columns[column].searchable) throw new TypeError("Filters require a searchable column.");
			if (![
				"contains",
				"equals",
				"gt",
				"gte",
				"lt",
				"lte",
				"between"
			].includes(operator)) throw new TypeError("Filter operator is invalid.");
			if (operator === "between" && (!Array.isArray(value) || value.length !== 2)) throw new TypeError("Between filters require two bounds.");
			const values = operator === "between" ? [...value] : [value];
			if (values.some((value) => value !== null && typeof value !== "string" && typeof value !== "boolean" && (typeof value !== "number" || !Number.isFinite(value)))) throw new TypeError("Filter values must be JSON scalars.");
			const type = columns[column].type;
			const typed = type === "number" || type === "date";
			if (!typed && operator !== "contains" && operator !== "equals") throw new TypeError("Range filters require a number or date column.");
			if (typed && operator !== "contains") {
				const bounds = values.map((value) => normalizeSortValue(value, type));
				if (bounds.some((value) => value === null)) throw new TypeError("Filter values must match the column type.");
				if (operator === "between" && bounds[0] > bounds[1]) throw new RangeError("Filter bounds must be in ascending order.");
			}
			normalized.push({
				column,
				operator,
				value: operator === "between" ? [...value] : value
			});
		}
		return normalized;
	}
	/**
	* Validates and copies ordering, ignoring nonorderable columns.
	* @param {TableOrder[]} order The requested order.
	* @param {TableColumn[]} columns The normalized columns.
	* @returns {TableOrder[]} The normalized order.
	*/
	function normalizeOrder(order, columns) {
		if (!Array.isArray(order)) throw new TypeError("Order must be an array.");
		const normalized = [];
		for (const entry of order) {
			if (!Array.isArray(entry) || entry.length !== 2 || !["asc", "desc"].includes(entry[1])) throw new TypeError("Order entries must contain a column index and asc/desc direction.");
			const [index, direction] = entry;
			if (!columns.length && index === 0) continue;
			validateColumnIndex(index, columns.length);
			if (columns[index].orderable) normalized.push([index, direction]);
		}
		return normalized;
	}
	/**
	* Converts a page length to a positive integer for page offset calculations.
	* @param {number|string} length The requested page length.
	* @returns {number} The normalized length.
	*/
	function normalizePageLength(length) {
		length = Number(length);
		if (!Number.isSafeInteger(length) || length <= 0) throw new RangeError("Page length must be a positive integer.");
		return length;
	}
	/**
	* Converts an explicitly typed sort value, using null for missing values.
	* @param {*} value The resolved value.
	* @param {string} type The column type.
	* @returns {*} The normalized value.
	*/
	function normalizeSortValue(value, type) {
		if (type === "auto") return value;
		if (value === null || value === void 0 || typeof value === "string" && !value.trim()) return null;
		switch (type) {
			case "string": return String(value).toLocaleLowerCase();
			case "number":
				value = typeof value === "string" ? Number(value) : value;
				break;
			case "date": value = parseDate(value);
		}
		return typeof value === "number" && Number.isFinite(value) ? value : null;
	}
	/**
	* Validates and copies a complete state snapshot before restoration.
	* @param {TableState} state The supplied snapshot.
	* @param {TableColumn[]} columns The current column schema.
	* @param {TableOptions} options The enabled table features.
	* @returns {TableState} The normalized snapshot.
	*/
	function normalizeState(state, columns, options) {
		if (!_fr0st_query.default._isPlainObject(state) || state.version !== 1 || typeof state.search !== "string") throw new TypeError("State requires version 1 and a search string.");
		if (!Array.isArray(state.columns) || state.columns.length !== columns.length) throw new TypeError("State columns must match the table schema.");
		const schema = [];
		for (const [index, column] of state.columns.entries()) {
			if (!_fr0st_query.default._isPlainObject(column) || column.data !== columns[index].data || column.name !== (columns[index].name ?? null) || typeof column.visible !== "boolean") throw new TypeError("State column identity and visibility must match the table schema.");
			schema.push({
				data: column.data,
				name: column.name,
				visible: column.visible
			});
		}
		const filters = normalizeFilters(state.filters, columns);
		const order = normalizeOrder(state.order, columns);
		if (order.length !== state.order.length) throw new TypeError("State cannot order nonorderable columns.");
		if (!options.searching && (state.search || filters.length)) throw new TypeError("State requires searching to be enabled.");
		if (!options.ordering && order.length) throw new TypeError("State requires ordering to be enabled.");
		if (!Number.isSafeInteger(state.page) || state.page < 1) throw new RangeError("State page must be a positive safe integer.");
		if (options.paging) {
			if (!Number.isSafeInteger(state.length) || state.length < 1 || !Number.isSafeInteger((state.page - 1) * state.length)) throw new RangeError("State page length or offset is out of range.");
		} else if (state.length !== null || state.page !== 1) throw new TypeError("State requires paging to be enabled.");
		return {
			version: 1,
			search: state.search,
			filters,
			order,
			length: state.length,
			page: state.page,
			columns: schema
		};
	}
	/**
	* Parses a Date, epoch milliseconds, or an unambiguous ISO date string.
	* @param {*} value The date value.
	* @returns {number|null} The timestamp, or null for unsupported input.
	*/
	function parseDate(value) {
		if (value instanceof Date) return value.getTime();
		if (typeof value !== "string") return typeof value === "number" ? new Date(value).getTime() : null;
		const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(value);
		if (!match) return null;
		const date = /* @__PURE__ */ new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00Z`);
		if (date.getUTCMonth() + 1 !== Number(match[2]) || date.getUTCDate() !== Number(match[3])) return null;
		return Date.parse(value);
	}
	/**
	* Validates a data column index.
	* @param {number} index The column index.
	* @param {number} count The number of columns.
	*/
	function validateColumnIndex(index, count) {
		if (!Number.isInteger(index) || index < 0 || index >= count) throw new RangeError("Column index is out of range.");
	}
	/**
	* Validates a stable application row ID without coercing its type.
	* @param {*} id The row ID.
	*/
	function validateRowId(id) {
		if ((typeof id !== "string" || !id.length) && !Number.isSafeInteger(id)) throw new TypeError("Row IDs must be nonempty strings or safe integers.");
	}
	/**
	* Validates a local or remote row collection.
	* @param {Array<Array<*>|Record<string, *>>} rows The supplied rows.
	*/
	function validateRows(rows) {
		if (!Array.isArray(rows)) throw new TypeError("Results must be an array of arrays or plain objects.");
		for (const row of rows) if (!Array.isArray(row) && !_fr0st_query.default._isPlainObject(row)) throw new TypeError("Results must be an array of arrays or plain objects.");
	}

// src/js/pagination.js
/**
	* Gets the offset of the last page, including for empty results.
	* @param {number} count The number of matching rows.
	* @param {number} limit The page length.
	* @returns {number} The zero-based row offset.
	*/
	function getLastOffset(count, limit) {
		return (getPageCount(count, limit) - 1) * limit;
	}
	/**
	* Counts pages, keeping the first page available for empty results.
	* @param {number} count The number of matching rows.
	* @param {number} limit The page length.
	* @returns {number} The number of pages.
	*/
	function getPageCount(count, limit) {
		return Math.max(1, Math.ceil(count / limit));
	}
	/**
	* Gets the window of up to five numbered page links.
	* @param {number} page The current page.
	* @param {number} total The number of pages.
	* @returns {{startPage: number, endPage: number}} The inclusive page range.
	*/
	function getPageRange(page, total) {
		const startPage = Math.max(1, Math.min(page - 2, total - 4));
		return {
			startPage,
			endPage: Math.min(total, startPage + 4)
		};
	}

// src/js/responsive.js
/** @import { TableColumn } from './table.js'; */
	/**
	* Measures the existing cells and collapses lower-priority columns until the table fits.
	* @param {HTMLTableElement} table The rendered table.
	* @param {number} width The available container width.
	* @param {object} options The current render pass.
	* @param {TableColumn[]} options.columns The column definitions.
	* @param {number[]} options.visible The visible data column indexes.
	* @param {Array<{detail?: HTMLElement|null}>} options.rows The rendered rows.
	* @param {() => boolean} options.active Whether this draw is still current.
	* @param {(collapsed: Set<number>) => void} options.apply Applies each measurement step.
	*/
	function measureColumns(table, width, { columns, visible, rows, active, apply }) {
		const candidates = visible.filter((index) => columns[index].responsivePriority !== null).sort((a, b) => columns[b].responsivePriority - columns[a].responsivePriority || b - a);
		const releases = [];
		const collapsed = /* @__PURE__ */ new Set();
		try {
			for (const [property, value] of [
				["width", "max-content"],
				["max-width", "none"],
				["table-layout", "auto"]
			]) releases.push(_fr0st_query.default.setStyleLock(table, property, value, { important: true }));
			for (const entry of rows) if (entry.detail) _fr0st_query.default.setProperty(entry.detail, "hidden", true);
			apply(collapsed);
			for (const index of candidates) {
				if (!active() || visible.length - collapsed.size <= 1 || _fr0st_query.default.rect(table).width <= width + 1) break;
				collapsed.add(index);
				apply(collapsed);
			}
		} finally {
			for (const release of releases) release();
		}
	}

// src/js/rows.js
/** @import { TableColumn, TableFilter, TableOrder } from './table.js'; */
	/**
	* Filters local rows by search term, column filters and row predicate in order.
	* @param {number[]} indexes The source row indexes.
	* @param {object} options The filter settings.
	* @param {TableColumn[]} options.columns The normalized columns.
	* @param {string} options.term The lowercase search term.
	* @param {TableFilter[]} options.filters The column filters.
	* @param {function(number, number): *} options.getValue Resolves a filter value.
	* @param {(function(number): boolean)|null} options.rowFilter The optional row predicate.
	* @param {function(): boolean} options.active Whether the draw is still current.
	* @returns {number[]|null} The matching indexes, or null if interrupted.
	*/
	function filterIndexes(indexes, { columns, term, filters, getValue, rowFilter, active }) {
		if (term) {
			const matches = [];
			for (const rowIndex of indexes) for (const [index, column] of columns.entries()) {
				if (!column.searchable) continue;
				const value = getValue(rowIndex, index);
				if (!active()) return null;
				if (String(value ?? "").toLocaleLowerCase().includes(term)) {
					matches.push(rowIndex);
					break;
				}
			}
			indexes = matches;
		}
		for (const filter of filters) {
			const matches = [];
			const column = columns[filter.column];
			for (const rowIndex of indexes) {
				const value = getValue(rowIndex, filter.column);
				if (!active()) return null;
				if (matchesFilter(value, filter, column.type)) matches.push(rowIndex);
			}
			indexes = matches;
		}
		if (rowFilter) {
			const matches = [];
			for (const rowIndex of indexes) {
				const match = rowFilter(rowIndex);
				if (!active()) return null;
				if (typeof match !== "boolean") throw new TypeError("Row filters must return a boolean.");
				if (match) matches.push(rowIndex);
			}
			indexes = matches;
		}
		return indexes;
	}
	/**
	* Sorts local rows, resolving each sort key once per row.
	* @param {number[]} indexes The row indexes to sort in place.
	* @param {object} options The ordering settings.
	* @param {TableColumn[]} options.columns The normalized columns.
	* @param {TableOrder[]} options.order The expanded column ordering.
	* @param {function(number, number): *} options.getValue Resolves a sort value.
	* @param {function(number, *, *): number} options.compare Invokes a column's custom comparator.
	* @param {function(): boolean} options.active Whether the draw is still current.
	* @returns {number[]|null} The ordered indexes, or null if interrupted.
	*/
	function sortIndexes(indexes, { columns, order, getValue, compare, active }) {
		if (!order.length) return indexes;
		const values = /* @__PURE__ */ new Map();
		for (const rowIndex of indexes) {
			const row = [];
			for (const [index] of order) {
				const column = columns[index];
				const raw = getValue(rowIndex, index);
				if (!active()) return null;
				row.push({
					raw,
					value: normalizeSortValue(raw, column.type)
				});
			}
			values.set(rowIndex, row);
		}
		indexes.sort((a, b) => {
			if (!active()) return 0;
			for (const [key, [index, direction]] of order.entries()) {
				const column = columns[index];
				const aValue = values.get(a)[key];
				const bValue = values.get(b)[key];
				if (column.type !== "auto" && (aValue.value === null || bValue.value === null)) {
					if (aValue.value === bValue.value) continue;
					return aValue.value === null ? 1 : -1;
				}
				let difference;
				if (column.compare) {
					difference = compare(index, aValue.raw, bValue.raw);
					if (!active()) return 0;
					if (!Number.isFinite(difference)) throw new TypeError("Column compare must return a finite number.");
				} else if (column.type === "number" || column.type === "date" || column.type === "auto" && _fr0st_query.default._isNumeric(aValue.value) && _fr0st_query.default._isNumeric(bValue.value)) difference = Number(aValue.value) - Number(bValue.value);
				else {
					const aText = String(aValue.value ?? "").toLocaleLowerCase();
					const bText = String(bValue.value ?? "").toLocaleLowerCase();
					difference = aText.localeCompare(bText);
				}
				if (difference) return direction === "desc" ? -difference : difference;
			}
			return a - b;
		});
		if (!active()) return null;
		return indexes;
	}

// src/js/table.js
	var document = _fr0st_query.default.getContext();
	var window = _fr0st_query.default.getWindow();
	/** @typedef {Array<*>|Record<string, *>} TableRow */
	/** @typedef {string|number} TableRowId */
	/** @typedef {[number, 'asc'|'desc']} TableOrder */
	/**
	* @typedef {object} TableInfo
	* @property {number} end The exclusive end offset of the displayed rows.
	* @property {number} filtered The total number of rows after filtering.
	* @property {number} start The zero-based start offset of the displayed rows.
	* @property {number} total The total number of rows before filtering.
	*/
	/**
	* @typedef {object} TableState
	* @property {1} version The snapshot schema version.
	* @property {string} search The global search term.
	* @property {TableFilter[]} filters The structured column filters.
	* @property {TableOrder[]} order The active order, empty when ordering is disabled.
	* @property {number|null} length The page length, or null when paging is disabled.
	* @property {number} page The one-based page, or one when paging is disabled.
	* @property {Array<{data: string|number, name: string|null, visible: boolean}>} columns Column identity and visibility.
	*/
	/**
	* @typedef {object} TableFilter
	* @property {number} column The original column index.
	* @property {'contains'|'equals'|'gt'|'gte'|'lt'|'lte'|'between'} operator The comparison.
	* @property {string|number|boolean|null|Array<string|number>} value The scalar value or inclusive bounds.
	*/
	/**
	* @typedef {object} TableValueContext
	* @property {'display'|'sort'|'filter'|'export'} purpose The operation requesting a value.
	* @property {TableRow} row The source row.
	* @property {number} column The original column index.
	* @property {number} rowIndex The loaded-data index.
	*/
	/**
	* @typedef {object} TableColumn
	* @property {string|number} [data] The row key or dot path; defaults to the column index.
	* @property {string|null} [name=null] The remote column name.
	* @property {string|null} [class=null] The cell classes.
	* @property {'asc'|'desc'} [dir='asc'] The first sort direction.
	* @property {number[]|null} [orderData=null] Alternate sort column indexes.
	* @property {boolean} [orderable=true] Whether the column can be sorted.
	* @property {number|null} [responsivePriority=1000] Lower priorities remain visible longer; null prevents collapse.
	* @property {boolean} [searchable=true] Whether local searches include the column.
	* @property {boolean} [visible=true] Whether the column is displayed.
	* @property {TableFormatter} [format] Formats a cell value as HTML.
	* @property {TableRenderer} [render] Resolves a value for each operation; cannot accompany format.
	* @property {'auto'|'string'|'number'|'date'} [type='auto'] The local sort value type.
	* @property {TableCompareCallback} [compare] Compares resolved sort values in ascending order.
	* @property {TableCreatedCellCallback} [createdCell] Receives a created cell.
	*/
	/**
	* @typedef {object} TableDetailColumn
	* @property {number} column The original column index.
	* @property {string|number} data The column data key or dot path.
	* @property {string} title The plain heading text or localized fallback.
	* @property {string} html The sanitized display value.
	*/
	/**
	* @typedef {object} TableDetailContext
	* @property {number} rowIndex The loaded-data index.
	* @property {TableDetailColumn[]} columns The collapsed, configured-visible columns in original order.
	*/
	/**
	* @typedef {object} TableButton
	* @property {string} [type] The registered button type.
	* @property {string} [text] The button label.
	* @property {string} [title] The export title, defaulting to the document title.
	* @property {number[]} [columns] Export columns (visible by default), or picker entries (all by default).
	* @property {'page'|'filtered'|'all'} [scope='page'] The rows to export; remote data supports page only.
	* @property {boolean} [escapeFormulae=true] Prefixes formula-like CSV strings with an apostrophe.
	* @property {TableButtonCallback} [callback] Runs with the table as its receiver.
	*/
	/**
	* @typedef {object} TableRequest
	* @property {string} [term] The search term, omitted when empty.
	* @property {TableFilter[]} [filters] The structured filters, omitted when empty.
	* @property {Record<number, {column: number, dir: string}>} [order] Remote ordering.
	* @property {Record<number, {data: string|number, name?: string, orderable: boolean, searchable: boolean}>} columns The column definitions.
	* @property {number} [offset] The zero-based offset when paging is enabled.
	* @property {number} [limit] The page length when paging is enabled.
	*/
	/**
	* @typedef {object} TableResults
	* @property {TableRow[]} results The rows for the requested page.
	* @property {number} total The total number of rows before filtering.
	* @property {number} filtered The total number of matching rows.
	*/
	/**
	* @typedef {object} TableLanguage
	* @property {string} [column] The fallback heading label, containing {column}.
	* @property {string} [info] The result count, containing {start}, {end}, and {total}.
	* @property {string} [infoFiltered] The filtered result count, also containing {filtered}.
	* @property {string} [loading] The loading message.
	* @property {string} [noData] The empty dataset message.
	* @property {string} [noResults] The empty filtered results message.
	* @property {string} [page] The page label.
	* @property {string} [perPage] The page length label.
	* @property {string} [search] The search input label.
	* @property {object} [aria] The sorting accessibility labels.
	* @property {string} [aria.sortAscending] The ascending sort instruction.
	* @property {string} [aria.sortDescending] The descending sort instruction.
	* @property {object} [buttons] The built-in button labels.
	* @property {string} [buttons.columns] The column visibility picker label.
	* @property {string} [buttons.csv] The CSV export label.
	* @property {string} [buttons.excel] The Excel export label.
	* @property {string} [buttons.print] The print label.
	* @property {object} [paginate] The pagination labels.
	* @property {string} [paginate.first] The first page label.
	* @property {string} [paginate.last] The last page label.
	* @property {string} [paginate.next] The next page label.
	* @property {string} [paginate.previous] The previous page label.
	* @property {object} [responsive] The responsive detail labels.
	* @property {string} [responsive.details] The detail control heading.
	* @property {string} [responsive.hide] The collapse label, containing {row}.
	* @property {string} [responsive.show] The expand label, containing {row}.
	* @property {object} [selection] The row selection labels.
	* @property {string} [selection.clear] The clear selection label.
	* @property {string} [selection.count] The selection count, containing {count}.
	* @property {string} [selection.page] The select page label.
	* @property {string} [selection.row] The row selection label, containing {id}.
	*/
	/** @typedef {(TableResults|PromiseLike<TableResults>) & {cancel?: () => void}} TablePendingResults */
	/**
	* @callback TableGetResultsCallback
	* @this {Table}
	* @param {TableRequest} request The search, filter, ordering, and pagination state.
	* @returns {TablePendingResults} Results or a promise, optionally exposing a cancel method.
	*/
	/**
	* @callback TableRowIdCallback
	* @this {Table}
	* @param {TableRow} row The source row.
	* @returns {TableRowId} A stable, unique row ID.
	*/
	/**
	* @callback TableSanitizeCallback
	* @param {string} html The heading, cell, or custom detail HTML.
	* @returns {string} The sanitized HTML.
	*/
	/**
	* @callback TableFormatter
	* @this {Table}
	* @param {*} value The raw cell value.
	* @returns {*} The display value, converted to a string and sanitized.
	*/
	/**
	* @callback TableRenderer
	* @this {Table}
	* @param {*} value The raw cell value.
	* @param {TableValueContext} context The operation and source row information.
	* @returns {*} The operation-specific value; display values are converted to strings and sanitized.
	*/
	/**
	* @callback TableCompareCallback
	* @this {Table}
	* @param {*} a The first resolved sort value.
	* @param {*} b The second resolved sort value.
	* @param {{column: number}} context The original column index.
	* @returns {number} A negative number, zero, or a positive number for ascending ordering.
	*/
	/**
	* @callback TableCreatedCellCallback
	* @this {Table}
	* @param {HTMLTableCellElement} cell The created cell.
	* @param {*} value The raw cell value.
	* @param {TableRow} row The source row.
	* @param {number} rowIndex The zero-based page row index.
	* @param {number} columnIndex The original column index.
	* @returns {void} Nothing.
	*/
	/**
	* @callback TableDetailRenderer
	* @this {Table}
	* @param {TableRow} row The source row.
	* @param {TableDetailContext} context The collapsed columns and loaded-data index.
	* @returns {string} Synchronous detail HTML, sanitized before insertion.
	*/
	/**
	* @callback TableButtonCallback
	* @this {Table}
	* @returns {void|PromiseLike<void>} Optional completion of the button action.
	*/
	/**
	* @callback TableCreatedRowCallback
	* @this {Table}
	* @param {HTMLTableRowElement} row The inserted row element.
	* @param {TableRow} data The source row.
	* @param {number} rowIndex The zero-based page row index.
	* @returns {void} Nothing.
	*/
	/**
	* @callback TableRowCallback
	* @this {Table}
	* @param {HTMLTableRowElement} row The rendered row element.
	* @param {TableRow} data The source row.
	* @param {number} pageRowIndex The zero-based page row index.
	* @param {number} offsetRowIndex The row index including the page offset.
	* @param {number} dataRowIndex The loaded-data index.
	* @returns {void} Nothing.
	*/
	/**
	* @callback TableHeaderCallback
	* @this {Table}
	* @param {HTMLTableRowElement} row The heading row.
	* @param {TableRow[]} data The loaded dataset.
	* @param {number} start The zero-based display offset.
	* @param {number} end The exclusive end offset.
	* @param {number[]} indexes The loaded-data indexes of the displayed rows.
	* @returns {void} Nothing.
	*/
	/**
	* @callback TableFooterCallback
	* @this {Table}
	* @param {HTMLTableSectionElement} footer The cloned original footer.
	* @param {TableRow[]} data The loaded dataset.
	* @param {number} start The zero-based display offset.
	* @param {number} end The exclusive end offset.
	* @param {number[]} indexes The loaded-data indexes of the displayed rows.
	* @returns {void} Nothing.
	*/
	/**
	* @callback TableInfoCallback
	* @this {Table}
	* @param {number} start The one-based display start, or zero when empty.
	* @param {number} end The exclusive end offset.
	* @param {number} total The unfiltered row count.
	* @param {number} filtered The filtered row count.
	* @param {string} text The default result count text.
	* @returns {string} The result count text.
	*/
	/**
	* @callback TablePreDrawCallback
	* @this {Table}
	* @returns {boolean|void} False to retain the current DOM; otherwise continue drawing.
	*/
	/**
	* @callback TableDrawCallback
	* @this {Table}
	* @returns {void} Nothing.
	*/
	/**
	* @typedef {object} TableOptions
	* @property {TableRow[]|null} [data=null] Local data; otherwise read the table body.
	* @property {TableGetResultsCallback|null} [getResults=null] Loads remote rows.
	* @property {string|number|TableRowIdCallback|null} [rowId=null] The stable row identity accessor.
	* @property {false|'single'|'multiple'} [selection=false] The row selection mode; requires rowId.
	* @property {TableColumn[]|null} [columns=null] The column definitions.
	* @property {TableSanitizeCallback} [sanitize] Sanitizes HTML cells, headings, and custom details; defaults to query sanitization.
	* @property {TableButton[]} [buttons=[]] The export and custom buttons.
	* @property {{top?: string, bottom?: string}} [layout] Comma-separated columns containing pipe-separated controls.
	* @property {TableLanguage} [lang] The interface labels.
	* @property {Record<string, string>} [icons] The pagination icons.
	* @property {'filled'|'outline'} [inputStyle='filled'] The generated input style.
	* @property {TableOrder[]} [order] The initial ordering; defaults to column zero ascending.
	* @property {number[]} [lengths] Available page lengths; defaults to 10, 25, 50, and 100.
	* @property {number} [length=10] The initial page length.
	* @property {number} [debounce=250] The local search or remote request delay in milliseconds.
	* @property {boolean} [info=true] Whether to render result counts.
	* @property {boolean} [lengthChange=true] Whether users can change the page length.
	* @property {boolean} [ordering=true] Whether rows can be sorted.
	* @property {boolean} [paging=true] Whether rows are paginated.
	* @property {TableDetailRenderer|null} [renderDetails=null] Returns custom detail HTML synchronously.
	* @property {boolean} [responsive=false] Collapse columns into details when the container is too narrow.
	* @property {boolean} [searching=true] Whether rows can be searched.
	* @property {TableCreatedRowCallback|null} [createdRow=null] Receives an inserted row.
	* @property {TableRowCallback|null} [rowCallback=null] Receives a rendered row and its indexes.
	* @property {TableHeaderCallback|null} [headerCallback=null] Receives the heading row and data range.
	* @property {TableFooterCallback|null} [footerCallback=null] Receives the footer and data range.
	* @property {TableInfoCallback|null} [infoCallback=null] Formats the result count text.
	* @property {TablePreDrawCallback|null} [preDrawCallback=null] Runs before drawing; return false to keep the existing DOM.
	* @property {TableDrawCallback|null} [drawCallback=null] Runs after drawing rows.
	*/
	/**
	* Controls a sortable, searchable table with local or remote rows.
	* @augments {BaseComponent<TableOptions>}
	*/
	var Table = class extends _fr0st_ui.BaseComponent {
		static buttons = {
			columns(options, button) {
				_fr0st_ui.Dropdown.init(button).toggle();
			},
			csv(options) {
				const data = this.getExportData(options);
				if (data) csv(options, data);
			},
			excel(options) {
				const data = this.getExportData(options);
				if (data) return excel(options, data);
			},
			print(options) {
				const data = this.getExportData(options);
				if (!data) return;
				const { headings, rows } = data;
				const table = buildTable(headings, rows, _fr0st_query.default.css(this.node, "direction"));
				return print(options, table, _fr0st_query.default.getAttribute(this.node, "class"));
			}
		};
		static classes = {
			bottomRow: "d-md-flex align-items-center justify-content-between",
			button: "btn btn-table btn-sm",
			buttonGroup: "btn-group",
			column: "d-md-flex align-items-center",
			columnContainer: "d-flex align-items-center justify-content-center text-center px-2 mb-1",
			columnPicker: "dropdown-menu p-3",
			columnPickerButton: "dropdown-toggle",
			columnPickerGroup: "btn-group",
			columnPickerInput: "input-check",
			columnPickerLabel: "form-check mb-1",
			columnPickerText: "form-check-label",
			container: "position-relative mb-2",
			detailButton: "btn btn-table btn-sm table-details-toggle",
			detailCell: "table-details-control text-center",
			detailList: "table-details-list",
			detailRow: "table-details",
			emptyCell: "text-center py-3",
			hide: "visually-hidden",
			infoContainer: "text-center text-md-start w-100",
			lengthContainer: "d-flex justify-content-center justify-content-md-start w-100",
			lengthInputContainer: "form-input",
			lengthInputFilled: "input-filled input-sm",
			lengthInputOutline: "input-outline input-sm",
			lengthLabel: "d-inline-flex align-items-center mb-0",
			lengthLabelText: "me-2",
			loader: "position-absolute top-50 start-50 translate-middle z-1",
			loaderIcon: "spinner-border text-primary",
			pageActive: "active",
			pageDisabled: "disabled",
			pageItem: "page-item",
			pageLink: "page-link ripple",
			pagination: "pagination pagination-sm mx-auto me-md-0",
			paginationContainer: "d-flex w-100",
			searchContainer: "w-100",
			searchInputContainer: "form-input mx-auto me-md-0",
			searchInputFilled: "input-filled input-sm",
			searchInputOutline: "input-outline input-sm",
			selectedRow: "table-active",
			selectionCell: "text-center",
			selectionContainer: "d-flex align-items-center gap-2",
			selectionInput: "input-check",
			table: "table table-bordered",
			tableContainer: "table-responsive",
			tableHeading: "fw-bold",
			tableSort: "table-sort",
			tableSortAsc: "table-sort-asc",
			tableSortDesc: "table-sort-desc",
			topRow: "d-md-flex align-items-center justify-content-between mb-2"
		};
		/** @type {TableOptions} */
		static defaults = {
			buttons: [],
			layout: {
				top: "search,buttons|length",
				bottom: "info,pagination"
			},
			lang: {
				column: "Column {column}",
				info: "Showing results {start} to {end} of {total}",
				infoFiltered: "Showing results {start} to {end} of {filtered} (filtered from {total} total)",
				noData: "No data available",
				noResults: "No results to show",
				page: "Page",
				perPage: "Per Page",
				search: "Search",
				responsive: {
					details: "Details",
					hide: "Hide details for row {row}",
					show: "Show details for row {row}"
				},
				selection: {
					clear: "Clear selection",
					count: "{count} selected",
					page: "Select all rows on this page",
					row: "Select row {id}"
				},
				loading: "Loading results",
				paginate: {
					first: "First",
					last: "Last",
					next: "Next",
					previous: "Previous"
				},
				buttons: {
					columns: "Columns",
					csv: "CSV",
					excel: "Excel",
					print: "Print"
				},
				aria: {
					sortAscending: ": activate to sort column ascending",
					sortDescending: ": activate to sort column descending"
				}
			},
			icons: {
				first: "&laquo;",
				last: "&raquo;",
				next: "&gt;",
				previous: "&lt;"
			},
			sanitize: (html) => _fr0st_query.default.sanitize(html),
			inputStyle: "filled",
			data: null,
			getResults: null,
			createdRow: null,
			drawCallback: null,
			footerCallback: null,
			headerCallback: null,
			infoCallback: null,
			preDrawCallback: null,
			renderDetails: null,
			rowCallback: null,
			rowId: null,
			selection: false,
			columns: null,
			order: [[0, "asc"]],
			lengths: [
				10,
				25,
				50,
				100
			],
			length: 10,
			debounce: 250,
			info: true,
			lengthChange: true,
			ordering: true,
			paging: true,
			responsive: false,
			searching: true
		};
		static layout = {
			buttons(container) {
				this.#renderButtons(container);
			},
			search(container) {
				this.#renderSearch(container);
			},
			selection(container) {
				this.#renderSelection(container);
			},
			length(container) {
				this.#renderLengthSelect(container);
			},
			info(container) {
				this.#renderInfoContainer(container);
			},
			pagination(container) {
				this.#renderPaginationContainer(container);
			}
		};
		#addedClasses = [];
		#collapsedColumns = /* @__PURE__ */ new Set();
		#columnPickers = [];
		#columns = [];
		#container = null;
		#data = [];
		#domValues = /* @__PURE__ */ new WeakMap();
		#drawVersion = 0;
		#emptyCell = null;
		#expandedRows = /* @__PURE__ */ new Set();
		#filtered = 0;
		#filteredIndexes = [];
		#filters = [];
		#footerCells = [];
		#headings = [];
		#id = false;
		#infoContainer = null;
		#lengthSelect = null;
		#limit;
		#loader = null;
		#loadResults = null;
		#notifiedSelectedIds = /* @__PURE__ */ new Set();
		#offset = 0;
		#order;
		#original = null;
		#originalBusy;
		#originalClass;
		#originalDescription;
		#page;
		#pagination = null;
		#pending = null;
		#requestVersion = 0;
		#responsiveFooterCells = [];
		#responsiveFrame = null;
		#responsiveHeading = null;
		#responsiveObserver = null;
		#responsiveRows = [];
		#responsiveWidth = null;
		#rowFilter = null;
		#rowIdIndexes = /* @__PURE__ */ new Map();
		#rowIds = [];
		#rowIndexes = [];
		#searchHandler = null;
		#searchInput = null;
		#selectedIds = /* @__PURE__ */ new Set();
		#selectionClear = null;
		#selectionCount = null;
		#selectionHeading = null;
		#selectionInputs = /* @__PURE__ */ new WeakMap();
		#selectionName = null;
		#stateKey = null;
		#tableContainer = null;
		#tbody = null;
		#term = "";
		#tfoot = null;
		#theadRow = null;
		#total = 0;
		#totalPages;
		/**
		* Creates a Table.
		* @param {HTMLTableElement} node The input table.
		* @param {TableOptions} [options] The component options.
		* @throws {TypeError} When the input is not a table element or the configuration is invalid.
		*/
		constructor(node, options) {
			if (!_fr0st_query.default._isElement(node) || !_fr0st_query.default.is(node, "table")) throw new TypeError("Table must be created on a table element.");
			super(node, options);
			try {
				this.#originalClass = _fr0st_query.default.getAttribute(node, "class");
				this.#originalDescription = _fr0st_query.default.getAttribute(node, "aria-describedby");
				this.#originalBusy = _fr0st_query.default.getAttribute(node, "aria-busy");
				this.#limit = this.options.paging ? normalizePageLength(this.options.length) : 1e400;
				for (const length of this.options.lengths) normalizePageLength(length);
				const rowId = this.options.rowId;
				if (rowId !== null && typeof rowId !== "function" && (typeof rowId !== "string" || !rowId.length) && (!Number.isSafeInteger(rowId) || rowId < 0)) throw new TypeError("Row ID must be a data key, callback, or null.");
				if (![
					false,
					"single",
					"multiple"
				].includes(this.options.selection) || this.options.selection && rowId === null) throw new TypeError("Selection must be false, single, or multiple and requires rowId.");
				if (typeof this.options.responsive !== "boolean") throw new TypeError("Responsive must be a boolean.");
				if (this.options.renderDetails !== null && typeof this.options.renderDetails !== "function") throw new TypeError("Details renderer must be a function or null.");
				this.#selectionName = (0, _fr0st_ui.generateId)("table-selection");
				if (!this.options.getResults) {
					const data = this.options.data ?? getDomData(node, this.#domValues);
					validateRows(data);
					if (!this.#setData(data.slice())) return;
				}
				const headings = getDomHeadings(node);
				this.#columns = normalizeColumns(this.options.columns, headings);
				this.#headings = headings;
				if (!headings.length) this.#headings = this.#columns.map((column) => ({
					text: column.name ?? String(column.data),
					class: null
				}));
				this.#order = normalizeOrder(this.options.order, this.#columns);
				this.#stateKey = JSON.stringify(this.getState());
				if (!_fr0st_query.default.getProperty(node, "id")) {
					_fr0st_query.default.setProperty(node, "id", (0, _fr0st_ui.generateId)("table"));
					this.#id = true;
				}
				if (this.options.getResults) this.#loadResults = _fr0st_query.default._debounce((version) => this.#fetchResults(version), this.options.debounce);
				this.#render();
				if (!this.node) return;
				this.#events();
				_fr0st_query.default.triggerEvent(this.node, "init.ui.table");
				if (this.node) this.#load();
			} catch (error) {
				this.dispose();
				throw error;
			}
		}
		/**
		* Adds a row to the data array.
		* @param {TableRow} row The row to add.
		*/
		addRow(row) {
			if (!this.node) return;
			validateRows([row]);
			const data = [...this.#data, Array.isArray(row) ? [...row] : { ...row }];
			if (!this.#setData(data)) return;
			this.#mutated(1);
		}
		/**
		* Adds copied rows to a local dataset with one redraw.
		* @param {TableRow[]} rows The rows to append.
		*/
		addRows(rows) {
			if (!this.node) return;
			if (this.options.getResults) throw new TypeError("Bulk updates require local data.");
			validateRows(rows);
			if (!rows.length) return;
			const data = rows.map((row) => Array.isArray(row) ? [...row] : { ...row });
			if (!this.#setData(this.#data.concat(data))) return;
			this.#load();
		}
		/**
		* Clears all rows from the data array.
		*/
		clear() {
			if (!this.node) return;
			const requestVersion = this.#cancelRequest();
			if (!this.node || requestVersion !== this.#requestVersion) return;
			this.#searchHandler?.cancel();
			this.#data = [];
			this.#rowIdIndexes.clear();
			this.#rowIds = [];
			this.#selectedIds.clear();
			this.#domValues = /* @__PURE__ */ new WeakMap();
			this.#rowIndexes = [];
			this.#offset = 0;
			this.#total = 0;
			this.#filtered = 0;
			this.#filteredIndexes = [];
			this.#filters = [];
			this.#rowFilter = null;
			this.#term = "";
			if (this.#searchInput) _fr0st_query.default.setValue(this.#searchInput, "");
			this.#refreshResults();
			this.loading({ show: false });
			if (this.node) this.#renderResults();
		}
		/**
		* Removes selected IDs in a data scope without changing the view.
		* @param {object} [options] Options for selecting rows.
		* @param {'page'|'filtered'|'all'} [options.scope='page'] The row scope.
		*/
		deselectRows({ scope = "page" } = {}) {
			this.#selectScope(scope, false);
		}
		/** @inheritdoc */
		dispose() {
			if (!this.node) return;
			this.#drawVersion++;
			this.#searchHandler?.cancel();
			this.#cancelRequest();
			if (!this.node) return;
			this.#responsiveObserver?.disconnect();
			if (this.#responsiveFrame !== null) window.cancelAnimationFrame(this.#responsiveFrame);
			for (const { dropdown } of this.#columnPickers) dropdown.dispose();
			if (this.#id) _fr0st_query.default.removeAttribute(this.node, "id");
			_fr0st_query.default.removeClass(this.node, this.#addedClasses);
			if (this.#originalClass === null && !_fr0st_query.default.getAttribute(this.node, "class")) _fr0st_query.default.removeAttribute(this.node, "class");
			for (const [attribute, value] of [["aria-describedby", this.#originalDescription], ["aria-busy", this.#originalBusy]]) {
				if (value === void 0) continue;
				if (value === null) _fr0st_query.default.removeAttribute(this.node, attribute);
				else _fr0st_query.default.setAttribute(this.node, { [attribute]: value });
			}
			if (this.#container) {
				_fr0st_query.default.before(this.#container, this.node);
				_fr0st_query.default.remove(this.#container);
			}
			if (this.#original) {
				_fr0st_query.default.empty(this.node);
				_fr0st_query.default.append(this.node, this.#original);
			}
			this.#addedClasses = [];
			this.#collapsedColumns.clear();
			this.#columnPickers = [];
			this.#emptyCell = null;
			this.#expandedRows.clear();
			this.#footerCells = [];
			this.#responsiveFooterCells = [];
			this.#responsiveFrame = null;
			this.#responsiveHeading = null;
			this.#responsiveObserver = null;
			this.#responsiveRows = [];
			this.#responsiveWidth = null;
			this.#tableContainer = null;
			this.#original = null;
			this.#container = null;
			this.#loader = null;
			this.#theadRow = null;
			this.#tbody = null;
			this.#tfoot = null;
			this.#infoContainer = null;
			this.#pagination = null;
			this.#lengthSelect = null;
			this.#searchInput = null;
			this.#selectionClear = null;
			this.#selectionCount = null;
			this.#selectionHeading = null;
			this.#selectionInputs = /* @__PURE__ */ new WeakMap();
			this.#selectionName = null;
			this.#notifiedSelectedIds.clear();
			this.#columns = [];
			this.#headings = [];
			this.#data = [];
			this.#rowIdIndexes.clear();
			this.#rowIds = [];
			this.#selectedIds.clear();
			this.#domValues = /* @__PURE__ */ new WeakMap();
			this.#rowIndexes = [];
			this.#filteredIndexes = [];
			this.#filters = [];
			this.#rowFilter = null;
			this.#loadResults = null;
			this.#searchHandler = null;
			this.#stateKey = null;
			super.dispose();
		}
		/**
		* Gets values for a single column.
		* @param {string|number} key The key to retrieve.
		* @param {object} [options] Options for getting the column.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		* @returns {Array<*>} The column values.
		*/
		getColumn(key, { modified = true } = {}) {
			return modified ? this.#rowIndexes.map((rowIndex) => _fr0st_query.default._getDot(this.#data[rowIndex], `${key}`)) : this.#data.map((row) => _fr0st_query.default._getDot(row, `${key}`));
		}
		/**
		* Gets copied rows in the active order without changing the current view.
		* @param {object} [options] Options for selecting rows.
		* @param {'page'|'filtered'|'all'} [options.scope='page'] The row scope.
		* @returns {TableRow[]} Shallow copies of the selected source rows.
		*/
		getData({ scope = "page" } = {}) {
			return this.#getDataIndexes(scope).map((index) => {
				const row = this.#data[index];
				return Array.isArray(row) ? [...row] : { ...row };
			});
		}
		/**
		* Collects text headings and resolved export values without changing the view.
		* @param {object} [options] Options for collecting export data.
		* @param {'page'|'filtered'|'all'} [options.scope='page'] The row scope.
		* @param {number[]|null} [options.columns=null] Column indexes; defaults to visible columns.
		* @returns {{headings: string[], rows: Array<Array<*>>}|null} The export data, or null if interrupted.
		*/
		getExportData({ scope = "page", columns = null } = {}) {
			if (!this.node) return null;
			const version = this.#drawVersion;
			columns ??= this.#getVisibleColumns();
			if (!Array.isArray(columns)) throw new TypeError("Export columns must be an array.");
			columns = [...columns];
			for (const index of columns) validateColumnIndex(index, this.#columns.length);
			const indexes = this.#getDataIndexes(scope);
			if (!this.node || version !== this.#drawVersion) return null;
			const headings = columns.map((index) => getTextFromHtml(this.#headings[index].text));
			const rows = [];
			for (const rowIndex of indexes) {
				const row = [];
				for (const index of columns) {
					const value = this.#getValue(rowIndex, index, "export");
					if (!this.node || version !== this.#drawVersion) return null;
					row.push(value);
				}
				rows.push(row);
			}
			return {
				headings,
				rows
			};
		}
		/**
		* Gets values for a single row.
		* @param {number} index The row index to retrieve.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		* @returns {TableRow} A shallow copy of the row.
		*/
		getRow(index, { modified = true } = {}) {
			const rowIndex = this.#getIndex(index, { modified });
			return _fr0st_query.default._isPlainObject(this.#data[rowIndex]) ? { ...this.#data[rowIndex] } : [...this.#data[rowIndex]];
		}
		/**
		* Gets a loaded row by stable identity.
		* @param {TableRowId} id The row ID.
		* @returns {TableRow|null} A shallow row copy, or null when absent.
		*/
		getRowById(id) {
			const index = this.#getIdIndex(id);
			return index === void 0 ? null : this.getRow(index, { modified: false });
		}
		/**
		* Gets the stable identity for a positional row.
		* @param {number} index The row index.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		* @returns {TableRowId|null} The row ID, or null after disposal.
		*/
		getRowId(index, { modified = true } = {}) {
			if (!this.node) return null;
			if (this.options.rowId === null) throw new TypeError("Row identity requires rowId.");
			return this.#rowIds[this.#getIndex(index, { modified })];
		}
		/**
		* Gets an independent selection in insertion order, including unloaded IDs.
		* @returns {TableRowId[]} The selected IDs.
		*/
		getSelectedIds() {
			return [...this.#selectedIds];
		}
		/**
		* Gets an independent, serializable snapshot of the current view.
		* @returns {TableState|null} The snapshot, or null after disposal.
		*/
		getState() {
			if (!this.node) return null;
			return {
				version: 1,
				search: this.#term,
				filters: this.#filters.map((filter) => ({
					...filter,
					value: Array.isArray(filter.value) ? [...filter.value] : filter.value
				})),
				order: this.options.ordering ? this.#order.map((entry) => [...entry]) : [],
				length: this.options.paging ? this.#limit : null,
				page: this.options.paging ? 1 + this.#offset / this.#limit : 1,
				columns: this.#columns.map((column) => ({
					data: column.data,
					name: column.name ?? null,
					visible: Boolean(column.visible)
				}))
			};
		}
		/**
		* Gets a single value from a row.
		* @param {number} index The row index to retrieve.
		* @param {string|number} key The key to retrieve.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		* @returns {*} The value.
		*/
		getValue(index, key, { modified = true } = {}) {
			const rowIndex = this.#getIndex(index, { modified });
			return _fr0st_query.default._getDot(this.#data[rowIndex], `${key}`);
		}
		/**
		* Toggles a column as hidden.
		* @param {number} index The column index.
		*/
		hideColumn(index) {
			validateColumnIndex(index, this.#columns.length);
			this.#columns[index].visible = false;
			this.#renderResults();
		}
		/**
		* Gets the Table information.
		* @returns {TableInfo} The Table information.
		*/
		info() {
			return {
				end: this.#offset + this.#rowIndexes.length,
				filtered: this.#filtered,
				start: this.#offset,
				total: this.#total
			};
		}
		/**
		* Sets the Table length.
		* @param {number} length The length.
		*/
		length(length) {
			if (!this.node || !this.options.paging) return;
			length = normalizePageLength(length);
			this.#limit = length;
			this.#offset -= this.#offset % length;
			this.#syncLength();
			_fr0st_query.default.triggerEvent(this.node, "length.ui.table");
			if (this.node) this.#load();
		}
		/**
		* Triggers the loading indicator.
		* @param {object} [options] Options for the loading indicator.
		* @param {boolean} [options.show=true] Whether to show the loading indicator.
		*/
		loading({ show = true } = {}) {
			if (!this.node) return;
			_fr0st_query.default.setAttribute(this.node, { "aria-busy": String(show) });
			if (show) {
				_fr0st_query.default.show(this.#loader);
				_fr0st_query.default.triggerEvent(this.node, "processing.ui.table");
			} else {
				_fr0st_query.default.hide(this.#loader);
				_fr0st_query.default.triggerEvent(this.node, "processed.ui.table");
			}
		}
		/**
		* Sets the Table order data.
		* @param {TableOrder[]} order The column indexes and sort directions.
		*/
		order(order) {
			if (!this.node || !this.options.ordering) return;
			this.#order = normalizeOrder(order, this.#columns);
			_fr0st_query.default.triggerEvent(this.node, "order.ui.table");
			if (this.node) this.#load();
		}
		/**
		* Sets the Table page.
		* @param {number} page The one-based page number.
		*/
		page(page) {
			if (!this.node || !this.options.paging) return;
			page = Number(page);
			if (!Number.isSafeInteger(page)) throw new RangeError("Page must be an integer.");
			const pages = getPageCount(this.#filtered, this.#limit);
			this.#offset = (Math.min(pages, Math.max(1, page)) - 1) * this.#limit;
			_fr0st_query.default.triggerEvent(this.node, "page.ui.table");
			if (this.node) this.#load();
		}
		/**
		* Redraws the Table.
		*/
		refresh() {
			this.#renderResults();
		}
		/**
		* Reloads the Table data.
		* @param {object} [options] Options for reloading the data.
		* @param {boolean} [options.reset=false] Whether to reset the offset.
		*/
		reload({ reset = false } = {}) {
			if (!this.node) return;
			if (reset) this.#offset = 0;
			this.#load();
		}
		/**
		* Removes a row from the data array.
		* @param {number} index The row index to remove.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		*/
		removeRow(index, { modified = true } = {}) {
			const rowIndex = this.#getIndex(index, { modified });
			const id = this.#rowIds[rowIndex];
			const data = this.#data.filter((_, index) => index !== rowIndex);
			if (!this.#setData(data)) return;
			this.#selectedIds.delete(id);
			this.#mutated(-1);
		}
		/**
		* Removes a loaded row by stable identity.
		* @param {TableRowId} id The row ID.
		*/
		removeRowById(id) {
			if (this.node) this.removeRow(this.#getIdIndex(id), { modified: false });
		}
		/**
		* Searches the Table for a term.
		* @param {string} term The term to search for.
		*/
		search(term) {
			if (!this.node || !this.options.searching) return;
			this.#searchHandler?.cancel();
			this.#term = String(term ?? "");
			this.#offset = 0;
			if (this.#searchInput) _fr0st_query.default.setValue(this.#searchInput, this.#term);
			_fr0st_query.default.triggerEvent(this.node, "search.ui.table");
			if (this.node) this.#load();
		}
		/**
		* Adds selected IDs in a data scope without changing the view.
		* @param {object} [options] Options for selecting rows.
		* @param {'page'|'filtered'|'all'} [options.scope='page'] The row scope.
		*/
		selectRows({ scope = "page" } = {}) {
			this.#selectScope(scope, true);
		}
		/**
		* Sets values for a single column.
		* @param {string|number} key The key to set.
		* @param {Array<*>} column The replacement column values.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		*/
		setColumn(key, column, { modified = true } = {}) {
			const indexes = modified ? this.#rowIndexes : this.#data.map((_, index) => index);
			if (!Array.isArray(column) || column.length !== indexes.length) throw new RangeError("Column values must match the selected row count.");
			this.#setValues(indexes, String(key), column);
		}
		/**
		* Replaces a local dataset with copied rows and one redraw.
		* @param {TableRow[]} rows The replacement rows.
		* @param {object} [options] Options for replacing the dataset.
		* @param {boolean} [options.resetPage=true] Whether to reset to the first page.
		*/
		setData(rows, { resetPage = true } = {}) {
			if (!this.node) return;
			if (this.options.getResults) throw new TypeError("Bulk updates require local data.");
			validateRows(rows);
			const data = rows.map((row) => Array.isArray(row) ? [...row] : { ...row });
			if (!this.#setData(data)) return;
			this.#domValues = /* @__PURE__ */ new WeakMap();
			this.#filteredIndexes = [];
			this.#rowIndexes = [];
			if (resetPage) this.#offset = 0;
			this.#load();
		}
		/**
		* Replaces structured column filters and resets to the first page.
		* @param {TableFilter[]} filters The filters to apply together.
		*/
		setFilters(filters) {
			if (!this.node || !this.options.searching) return;
			this.#filters = normalizeFilters(filters, this.#columns);
			this.#offset = 0;
			_fr0st_query.default.triggerEvent(this.node, "filter.ui.table");
			if (this.node) this.#load();
		}
		/**
		* Sets values for a single row.
		* @param {number} index The row index to set.
		* @param {TableRow} row The row values.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		*/
		setRow(index, row, { modified = true } = {}) {
			const rowIndex = this.#getIndex(index, { modified });
			validateRows([row]);
			const data = [...this.#data];
			data[rowIndex] = Array.isArray(row) ? [...row] : { ...row };
			if (this.#setData(data, { preserveIds: true })) this.#mutated();
		}
		/**
		* Replaces a loaded row while preserving its identity.
		* @param {TableRowId} id The row ID.
		* @param {TableRow} row The replacement row.
		*/
		setRowById(id, row) {
			if (this.node) this.setRow(this.#getIdIndex(id), row, { modified: false });
		}
		/**
		* Sets a local row predicate and resets to the first page.
		* @param {((row: TableRow) => boolean)|null} predicate The predicate, or null to clear it.
		*/
		setRowFilter(predicate) {
			if (!this.node || !this.options.searching) return;
			if (predicate !== null && typeof predicate !== "function") throw new TypeError("Row filter must be a function or null.");
			if (predicate !== null && this.options.getResults) throw new TypeError("Row filters require local data.");
			this.#rowFilter = predicate;
			this.#offset = 0;
			_fr0st_query.default.triggerEvent(this.node, "filter.ui.table");
			if (this.node) this.#load();
		}
		/**
		* Replaces the selection atomically without drawing or requesting data.
		* @param {TableRowId[]} ids The selected IDs; an empty array clears selection.
		*/
		setSelectedIds(ids) {
			if (!this.node) return;
			if (!this.options.selection) throw new TypeError("Row selection is disabled.");
			if (!Array.isArray(ids)) throw new TypeError("Selected IDs must be an array.");
			const selected = new Set(ids);
			for (const id of selected) {
				validateRowId(id);
				if (!this.options.getResults && !this.#rowIdIndexes.has(id)) throw new RangeError("Selected row ID is not in the dataset.");
			}
			if (this.options.selection === "single" && selected.size > 1) throw new RangeError("Single selection accepts only one row.");
			if (selected.size === this.#selectedIds.size && [...selected].every((id) => this.#selectedIds.has(id))) return;
			this.#selectedIds = selected;
			this.#syncSelection();
			this.#notifySelectionChange();
		}
		/**
		* Restores a validated view with one recalculation or remote load.
		* @param {TableState} state The complete snapshot to restore.
		*/
		setState(state) {
			if (!this.node) return;
			const normalized = normalizeState(state, this.#columns, this.options);
			this.#searchHandler?.cancel();
			this.#term = normalized.search;
			this.#filters = normalized.filters;
			this.#order = normalized.order;
			this.#limit = normalized.length ?? 1e400;
			this.#offset = this.options.paging ? (normalized.page - 1) * this.#limit : 0;
			for (const [index, column] of normalized.columns.entries()) this.#columns[index].visible = column.visible;
			if (this.#searchInput) _fr0st_query.default.setValue(this.#searchInput, this.#term);
			this.#syncColumnPickers();
			this.#syncLength();
			this.#load();
		}
		/**
		* Sets a single value for a row.
		* @param {number} index The row index to set.
		* @param {string|number} key The key to set.
		* @param {*} value The value to set.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		*/
		setValue(index, key, value, { modified = true } = {}) {
			const rowIndex = this.#getIndex(index, { modified });
			this.#setValues([rowIndex], String(key), [value]);
		}
		/**
		* Toggles a column as visible.
		* @param {number} index The column index.
		*/
		showColumn(index) {
			validateColumnIndex(index, this.#columns.length);
			this.#columns[index].visible = true;
			this.#renderResults();
		}
		/**
		* Invalidates pending results before invoking an optional cancellation hook.
		* @returns {number} The invalidation generation.
		*/
		#cancelRequest() {
			const version = ++this.#requestVersion;
			this.#loadResults?.cancel();
			const pending = this.#pending;
			this.#pending = null;
			(0, _fr0st_ui.cancelResult)(pending);
			return version;
		}
		/**
		* Attaches events for the Table.
		*/
		#events() {
			if (this.#lengthSelect) _fr0st_query.default.addEvent(this.#lengthSelect, "change.ui.table", () => {
				const length = _fr0st_query.default.getValue(this.#lengthSelect);
				this.length(length);
			});
			if (this.#searchInput) {
				this.#searchHandler = _fr0st_query.default._debounce(() => {
					if (this.node) this.search(_fr0st_query.default.getValue(this.#searchInput));
				}, this.options.getResults ? 0 : this.options.debounce);
				_fr0st_query.default.addEvent(this.#searchInput, "input.ui.table", this.#searchHandler);
			}
			if (this.options.ordering) {
				const handleSort = (event) => {
					const index = Number(_fr0st_query.default.getDataset(event.currentTarget, "uiIndex"));
					if (!this.#columns[index].orderable) return;
					event.preventDefault();
					const defaultDir = this.#columns[index].dir;
					const currentDir = this.#order.find(([column]) => column === index)?.[1];
					let nextDir = defaultDir;
					if (currentDir === defaultDir) nextDir = defaultDir === "asc" ? "desc" : "asc";
					let order;
					if (event.shiftKey) {
						if (!currentDir) order = [...this.#order, [index, nextDir]];
						else if (currentDir === defaultDir) order = this.#order.map(([column, direction]) => [column, column === index ? nextDir : direction]);
						else order = this.#order.filter(([column]) => column !== index);
					} else order = [[index, nextDir]];
					this.order(order);
				};
				_fr0st_query.default.addEventDelegate(this.#theadRow, "click.ui.table", "th[data-ui-index]", handleSort);
				_fr0st_query.default.addEventDelegate(this.#theadRow, "keydown.ui.table", "th[data-ui-index]", (event) => {
					switch (event.code) {
						case "Enter":
						case "NumpadEnter":
						case "Space": handleSort(event);
					}
				});
			}
			if (this.options.responsive) {
				this.#responsiveObserver = new window.ResizeObserver(([entry]) => {
					if (entry.contentRect.width !== this.#responsiveWidth) {
						this.#responsiveWidth = entry.contentRect.width;
						this.#scheduleResponsive();
					}
				});
				this.#responsiveObserver.observe(this.#tableContainer);
				document.fonts.ready.then(() => this.#scheduleResponsive());
			}
			if (this.options.selection) {
				_fr0st_query.default.addEventDelegate(this.#theadRow, "change.ui.table", "[data-ui-select-page]", (event) => {
					const selected = _fr0st_query.default.getProperty(event.currentTarget, "checked");
					const ids = new Set(this.#selectedIds);
					for (const input of _fr0st_query.default.find("[data-ui-select-row]", this.#tbody)) {
						const id = this.#selectionInputs.get(input);
						if (!this.#rowIdIndexes.has(id)) continue;
						if (selected) ids.add(id);
						else ids.delete(id);
					}
					this.setSelectedIds([...ids]);
				});
				_fr0st_query.default.addEventDelegate(this.#tbody, "change.ui.table", "[data-ui-select-row]", (event) => {
					const id = this.#selectionInputs.get(event.currentTarget);
					const selected = this.options.selection === "single" ? /* @__PURE__ */ new Set() : new Set(this.#selectedIds);
					if (_fr0st_query.default.getProperty(event.currentTarget, "checked")) selected.add(id);
					else selected.delete(id);
					this.setSelectedIds([...selected]);
				});
			}
			if (this.#pagination) _fr0st_query.default.addEventDelegate(this.#pagination, "click.ui.table", "[data-ui-page]", (event) => {
				event.preventDefault();
				if (_fr0st_query.default.getProperty(event.currentTarget, "disabled")) return;
				let page = _fr0st_query.default.getDataset(event.currentTarget, "uiPage");
				switch (page) {
					case "first":
						page = 1;
						break;
					case "prev":
						page = this.#page - 1;
						break;
					case "next":
						page = this.#page + 1;
						break;
					case "last": page = this.#totalPages;
				}
				this.page(page);
			});
		}
		/**
		* Loads and validates the newest remote page.
		* @param {number} version The request generation.
		* @returns {Promise<void>} Completion of the request.
		*/
		async #fetchResults(version) {
			const active = () => this.node && version === this.#requestVersion;
			if (!active()) return;
			const request = { columns: {} };
			for (const [index, column] of this.#columns.entries()) {
				request.columns[index] = {
					data: column.data,
					orderable: column.orderable,
					searchable: column.searchable
				};
				if (column.name) request.columns[index].name = column.name;
			}
			if (this.#term) request.term = this.#term;
			if (this.#filters.length) request.filters = this.#filters.map((filter) => ({
				...filter,
				value: Array.isArray(filter.value) ? [...filter.value] : filter.value
			}));
			if (this.options.ordering) request.order = { ...this.#getOrder().map(([column, dir]) => ({
				column,
				dir
			})) };
			if (this.options.paging) {
				request.offset = this.#offset;
				request.limit = this.#limit;
			}
			let response;
			let identities;
			try {
				const pending = this.options.getResults.call(this, request);
				if (!active()) {
					Promise.resolve(pending).catch(() => {});
					(0, _fr0st_ui.cancelResult)(pending);
					return;
				}
				this.#pending = pending;
				response = await pending;
				if (!active()) return;
				validateRows(response?.results);
				if (!Number.isSafeInteger(response.total) || !Number.isSafeInteger(response.filtered) || response.total < 0 || response.filtered < 0 || response.filtered > response.total || response.results.length > response.filtered || this.options.paging && response.results.length > this.#limit) throw new TypeError("Remote counts and rows must describe a valid result page.");
				identities = this.#getRowIdentities(response.results);
				if (!identities || !active()) return;
			} catch (error) {
				if (active()) {
					this.#pending = null;
					this.loading({ show: false });
					if (active()) _fr0st_query.default.triggerEvent(this.node, "error.ui.table", { detail: { error } });
				}
				return;
			}
			this.#pending = null;
			this.#total = response.total;
			this.#filtered = response.filtered;
			if (this.options.paging && this.#offset >= this.#filtered && this.#offset > 0) {
				this.#offset = getLastOffset(this.#filtered, this.#limit);
				this.#load();
				return;
			}
			this.#data = response.results.slice();
			this.#rowIdIndexes = identities;
			this.#rowIds = [...identities.keys()];
			this.#refreshResults();
			this.loading({ show: false });
			if (active()) this.#renderResults();
		}
		/**
		* Selects ordered row indexes without changing the current view.
		* @param {'page'|'filtered'|'all'} scope The row scope.
		* @returns {number[]} The selected indexes.
		*/
		#getDataIndexes(scope) {
			if (![
				"page",
				"filtered",
				"all"
			].includes(scope)) throw new RangeError("Data scope must be page, filtered, or all.");
			if (!this.node) return [];
			if (scope !== "page" && this.options.getResults) throw new RangeError("Remote data supports only the page scope.");
			switch (scope) {
				case "page": return this.#rowIndexes;
				case "filtered": return this.#filteredIndexes;
				case "all": return this.#sortIndexes(this.#data.map((_, index) => index)) ?? [];
			}
		}
		/**
		* Looks up a loaded row without coercing application IDs.
		* @param {TableRowId} id The row ID.
		* @returns {number|undefined} The loaded index, or undefined when absent.
		*/
		#getIdIndex(id) {
			if (!this.node) return;
			if (this.options.rowId === null) throw new TypeError("Row identity requires rowId.");
			validateRowId(id);
			return this.#rowIdIndexes.get(id);
		}
		/**
		* Gets an index (optionally modified).
		* @param {number} index The index to get.
		* @param {object} [options] Options for getting the row index.
		* @param {boolean} [options.modified=true] Whether to use modified indexes.
		* @returns {number} The index.
		*/
		#getIndex(index, { modified = true } = {}) {
			const count = modified ? this.#rowIndexes.length : this.#data.length;
			if (!Number.isInteger(index) || index < 0 || index >= count) throw new RangeError("Row index is out of range.");
			return modified ? this.#rowIndexes[index] : index;
		}
		/**
		* Expands alternate sort columns, which were validated during initialization.
		* @returns {TableOrder[]} The column ordering data.
		*/
		#getOrder() {
			return this.#order.flatMap(([index, direction]) => {
				return (this.#columns[index].orderData ?? [index]).map((column) => [column, direction]);
			});
		}
		/**
		* Counts rendered data and utility columns for spanning cells.
		* @returns {number} The span, with a minimum of one for empty tables.
		*/
		#getRenderedColumnCount() {
			return Math.max(1, this.#getVisibleColumns().length - this.#collapsedColumns.size + Number(Boolean(this.options.selection)) + Number(this.#collapsedColumns.size > 0));
		}
		/**
		* Resolves and validates every identity before installing new data.
		* @param {TableRow[]} data The proposed dataset.
		* @returns {Map<TableRowId, number>|null} The identity map, or null if interrupted.
		*/
		#getRowIdentities(data) {
			const identities = /* @__PURE__ */ new Map();
			const accessor = this.options.rowId;
			const version = this.#drawVersion;
			const requestVersion = this.#requestVersion;
			if (accessor === null) return identities;
			for (const [index, row] of data.entries()) {
				const id = typeof accessor === "function" ? accessor.call(this, row) : _fr0st_query.default._getDot(row, String(accessor));
				if (!this.node || version !== this.#drawVersion || requestVersion !== this.#requestVersion) return null;
				validateRowId(id);
				if (identities.has(id)) throw new TypeError("Row IDs must be unique within the loaded dataset.");
				identities.set(id, index);
			}
			return identities;
		}
		/**
		* Resolves a source value for one table operation.
		* @param {number} rowIndex The loaded-data index.
		* @param {number} index The original column index.
		* @param {'display'|'sort'|'filter'|'export'} purpose The operation.
		* @returns {*} The resolved value.
		*/
		#getValue(rowIndex, index, purpose) {
			const row = this.#data[rowIndex];
			const column = this.#columns[index];
			const key = String(column.data);
			const value = _fr0st_query.default._getDot(row, key);
			if (column.render) return column.render.call(this, value, {
				purpose,
				row,
				column: index,
				rowIndex
			});
			if (purpose === "display") return column.format ? column.format.call(this, value) : value;
			const metadata = this.#domValues.get(row)?.get(key);
			return metadata && metadata.value === value ? metadata[purpose] : value;
		}
		/**
		* Gets the visible columns.
		* @returns {number[]} The visible column indexes.
		*/
		#getVisibleColumns() {
			const columns = [];
			for (const [index, column] of this.#columns.entries()) {
				if (!column.visible) continue;
				columns.push(index);
			}
			return columns;
		}
		/**
		* Loads the current page from local data or schedules a remote request.
		*/
		#load() {
			if (!this.node) return;
			const drawVersion = ++this.#drawVersion;
			if (this.options.getResults) {
				const requestVersion = this.#cancelRequest();
				if (!this.node || requestVersion !== this.#requestVersion) return;
				this.#syncSelection();
				this.#notifySelectionChange();
				if (!this.node || requestVersion !== this.#requestVersion) return;
				this.#notifyStateChange();
				if (!this.node || requestVersion !== this.#requestVersion) return;
				this.loading();
				if (this.node && requestVersion === this.#requestVersion) this.#loadResults(requestVersion);
				return;
			}
			this.loading();
			if (!this.node || drawVersion !== this.#drawVersion) return;
			try {
				this.#updateLocal();
				if (this.node && drawVersion === this.#drawVersion) {
					this.#syncSelection();
					this.#notifySelectionChange();
				}
				if (this.node && drawVersion === this.#drawVersion) this.#notifyStateChange();
			} finally {
				if (this.node && drawVersion === this.#drawVersion) this.loading({ show: false });
			}
			if (this.node && drawVersion === this.#drawVersion) this.#renderResults();
		}
		/**
		* Redraws after a row mutation; remote mutations affect the loaded page only.
		* @param {number} [change=0] The change in the remote row count.
		*/
		#mutated(change = 0) {
			if (!this.node) return;
			if (!this.options.getResults) {
				this.#load();
				return;
			}
			const version = this.#cancelRequest();
			if (!this.node || version !== this.#requestVersion) return;
			this.#total = Math.max(0, this.#total + change);
			this.#filtered = Math.max(0, this.#filtered + change);
			this.#refreshResults();
			if (!this.#data.length && this.#offset) {
				this.#offset = Math.max(0, this.#offset - this.#limit);
				this.#load();
				return;
			}
			this.loading({ show: false });
			if (this.node) this.#renderResults();
		}
		/**
		* Publishes effective selection changes with independent ID arrays.
		*/
		#notifySelectionChange() {
			if (!this.node || !this.options.selection) return;
			const selectedIds = [...this.#selectedIds];
			const addedIds = selectedIds.filter((id) => !this.#notifiedSelectedIds.has(id));
			const removedIds = [...this.#notifiedSelectedIds].filter((id) => !this.#selectedIds.has(id));
			if (!addedIds.length && !removedIds.length) return;
			this.#notifiedSelectedIds = new Set(selectedIds);
			_fr0st_query.default.triggerEvent(this.node, "selectionchange.ui.table", { detail: {
				selectedIds,
				addedIds,
				removedIds
			} });
		}
		/**
		* Publishes changed view configuration independently of request completion.
		*/
		#notifyStateChange() {
			if (!this.node) return;
			const state = this.getState();
			const key = JSON.stringify(state);
			if (key === this.#stateKey) return;
			this.#stateKey = key;
			_fr0st_query.default.triggerEvent(this.node, "statechange.ui.table", { detail: { state } });
		}
		/**
		* Refreshes pagination and remote row indexes.
		*/
		#refreshResults() {
			this.#page = this.options.paging ? 1 + this.#offset / this.#limit : 1;
			this.#totalPages = this.options.paging ? getPageCount(this.#filtered, this.#limit) : 1;
			if (this.options.getResults) this.#rowIndexes = this.#data.map((_, index) => index);
		}
		/**
		* Renders the Table.
		*/
		#render() {
			this.#original = _fr0st_query.default.createFragment();
			_fr0st_query.default.append(this.#original, _fr0st_query.default.contents(this.node));
			this.#container = _fr0st_query.default.create("div", { class: this.constructor.classes.container });
			this.#loader = _fr0st_query.default.create("div", {
				class: this.constructor.classes.loader,
				attributes: {
					"role": "progressbar",
					"aria-label": this.options.lang.loading
				}
			});
			const loaderIcon = _fr0st_query.default.create("span", { class: this.constructor.classes.loaderIcon });
			_fr0st_query.default.append(this.#loader, loaderIcon);
			const originalClasses = new Set(_fr0st_query.default.getProperty(this.node, "classList"));
			_fr0st_query.default.addClass(this.node, this.constructor.classes.table);
			this.#addedClasses = [..._fr0st_query.default.getProperty(this.node, "classList")].filter((name) => !originalClasses.has(name));
			const caption = _fr0st_query.default.findOne("caption", this.#original);
			if (caption) _fr0st_query.default.append(this.node, _fr0st_query.default.clone(caption));
			const thead = _fr0st_query.default.create("thead");
			_fr0st_query.default.append(this.node, thead);
			this.#theadRow = _fr0st_query.default.create("tr");
			_fr0st_query.default.append(thead, this.#theadRow);
			this.#tbody = _fr0st_query.default.create("tbody");
			_fr0st_query.default.append(this.node, this.#tbody);
			const tfoot = _fr0st_query.default.findOne("tfoot", this.#original);
			if (tfoot) {
				this.#tfoot = _fr0st_query.default.clone(tfoot)[0];
				this.#footerCells = getFooterCells(this.#tfoot);
				_fr0st_query.default.append(this.node, this.#tfoot);
			}
			if (this.options.selection) {
				this.#selectionHeading = _fr0st_query.default.create("th", { class: this.constructor.classes.selectionCell });
				if (this.options.selection === "multiple") _fr0st_query.default.append(this.#selectionHeading, _fr0st_query.default.create("input", {
					class: this.constructor.classes.selectionInput,
					attributes: {
						"type": "checkbox",
						"aria-label": this.options.lang.selection.page,
						"aria-controls": _fr0st_query.default.getAttribute(this.node, "id")
					},
					dataset: { uiSelectPage: "" }
				}));
				_fr0st_query.default.prepend(this.#theadRow, this.#selectionHeading);
				for (const row of _fr0st_query.default.find("tr", this.#tfoot ?? [])) _fr0st_query.default.prepend(row, _fr0st_query.default.create("td", { class: this.constructor.classes.selectionCell }));
			}
			if (this.options.responsive) {
				this.#responsiveHeading = _fr0st_query.default.create("th", {
					class: this.constructor.classes.detailCell,
					attributes: {
						"aria-label": this.options.lang.responsive.details,
						"hidden": true
					}
				});
				_fr0st_query.default.append(this.#theadRow, this.#responsiveHeading);
				for (const row of _fr0st_query.default.find("tr", this.#tfoot ?? [])) {
					const cell = _fr0st_query.default.create("td", { attributes: { hidden: true } });
					if (this.options.selection) _fr0st_query.default.insertAfter(cell, _fr0st_query.default.children(row)[0]);
					else _fr0st_query.default.prepend(row, cell);
					this.#responsiveFooterCells.push(cell);
				}
			}
			_fr0st_query.default.hide(this.#loader);
			_fr0st_query.default.after(this.node, this.#container);
			_fr0st_query.default.append(this.#container, this.#loader);
			if (this.options.layout.top) {
				this.#renderLayoutRow(this.options.layout.top, this.constructor.classes.topRow);
				if (!this.node) return;
			}
			this.#tableContainer = _fr0st_query.default.create("div", { class: this.constructor.classes.tableContainer });
			_fr0st_query.default.append(this.#tableContainer, this.node);
			_fr0st_query.default.append(this.#container, this.#tableContainer);
			if (this.options.layout.bottom) {
				this.#renderLayoutRow(this.options.layout.bottom, this.constructor.classes.bottomRow);
				if (!this.node) return;
			}
			if (this.#infoContainer) {
				const descriptions = [this.#originalDescription, _fr0st_query.default.getProperty(this.#infoContainer, "id")];
				_fr0st_query.default.setAttribute(this.node, { "aria-describedby": descriptions.filter(Boolean).join(" ") });
			}
		}
		/**
		* Renders the table buttons.
		* @param {HTMLElement} container The container to render in.
		*/
		#renderButtons(container) {
			const btnGroup = _fr0st_query.default.create("div", { class: this.constructor.classes.buttonGroup });
			for (const button of this.options.buttons) {
				const btn = _fr0st_query.default.create("button", {
					class: this.constructor.classes.button,
					text: !button.text && button.type in this.options.lang.buttons ? this.options.lang.buttons[button.type] : button.text,
					attributes: {
						"type": "button",
						"aria-controls": _fr0st_query.default.getAttribute(this.node, "id")
					}
				});
				_fr0st_query.default.addEvent(btn, "click.ui.table", async (event) => {
					event.preventDefault();
					try {
						if (button.callback) await button.callback.call(this);
						else if (Object.hasOwn(this.constructor.buttons, button.type)) {
							if (button.type === "columns") event.stopPropagation();
							await this.constructor.buttons[button.type].call(this, button, btn);
						}
					} catch (error) {
						if (this.node) _fr0st_query.default.triggerEvent(this.node, "buttonerror.ui.table", { detail: {
							error,
							button: btn
						} });
					}
				});
				if (button.type === "columns" && !button.callback) this.#renderColumnPicker(btnGroup, btn, button);
				else _fr0st_query.default.append(btnGroup, btn);
			}
			_fr0st_query.default.append(container, btnGroup);
		}
		/**
		* Renders a persistent column picker beside its trigger.
		* @param {HTMLElement} container The button group.
		* @param {HTMLButtonElement} button The trigger.
		* @param {TableButton} options The picker options.
		*/
		#renderColumnPicker(container, button, options) {
			const columns = options.columns ?? this.#columns.map((_, index) => index);
			if (!Array.isArray(columns)) throw new TypeError("Picker columns must be an array.");
			for (const index of columns) validateColumnIndex(index, this.#columns.length);
			if (new Set(columns).size !== columns.length) throw new RangeError("Picker columns must not contain duplicate indexes.");
			const id = (0, _fr0st_ui.generateId)("table-columns");
			const triggerId = (0, _fr0st_ui.generateId)("table-columns-button");
			const group = _fr0st_query.default.create("div", { class: this.constructor.classes.columnPickerGroup });
			const menu = _fr0st_query.default.create("div", {
				class: this.constructor.classes.columnPicker,
				attributes: {
					id,
					"role": "group",
					"aria-labelledby": triggerId
				}
			});
			_fr0st_query.default.addClass(button, this.constructor.classes.columnPickerButton);
			_fr0st_query.default.setAttribute(button, {
				"id": triggerId,
				"aria-controls": id,
				"aria-expanded": false
			});
			_fr0st_query.default.setDataset(button, { uiToggle: "dropdown" });
			_fr0st_query.default.append(group, [button, menu]);
			_fr0st_query.default.append(container, group);
			const inputs = /* @__PURE__ */ new Map();
			for (const index of columns) {
				const text = getTextFromHtml(this.#headings[index].text).trim() || this.options.lang.column.replace("{column}", index + 1);
				const label = _fr0st_query.default.create("label", { class: this.constructor.classes.columnPickerLabel });
				const input = _fr0st_query.default.create("input", {
					class: this.constructor.classes.columnPickerInput,
					attributes: {
						"type": "checkbox",
						"aria-controls": _fr0st_query.default.getAttribute(this.node, "id")
					}
				});
				const span = _fr0st_query.default.create("span", {
					class: this.constructor.classes.columnPickerText,
					text
				});
				_fr0st_query.default.setProperty(input, "checked", Boolean(this.#columns[index].visible));
				_fr0st_query.default.addEvent(input, "change.ui.table", () => {
					this[_fr0st_query.default.getProperty(input, "checked") ? "showColumn" : "hideColumn"](index);
				});
				_fr0st_query.default.append(label, [input, span]);
				_fr0st_query.default.append(menu, label);
				inputs.set(index, input);
			}
			const dropdown = _fr0st_ui.Dropdown.init(button, { autoClose: "outside" });
			this.#columnPickers.push({
				dropdown,
				inputs
			});
			_fr0st_query.default.addEvent(button, "keydown.ui.table", (event) => {
				if (!["ArrowDown", "ArrowUp"].includes(event.code)) return;
				event.preventDefault();
				event.stopPropagation();
				dropdown.show();
				if (this.node && _fr0st_query.default.hasClass(menu, "show")) _fr0st_query.default.focus(inputs.values().next().value);
			});
			this.listen(document, "keydown.ui.table", (event) => {
				if (event.code === "Escape" && _fr0st_query.default.hasDescendent(menu, event.target)) _fr0st_query.default.focus(button);
			}, { capture: true });
		}
		/**
		* Renders the table headings.
		*/
		#renderHeadings() {
			const version = this.#drawVersion;
			const children = _fr0st_query.default.children(this.#theadRow, "[data-ui-index]");
			const headings = {};
			for (const child of children) {
				const index = _fr0st_query.default.getDataset(child, "uiIndex");
				if (!this.#columns[index].visible) _fr0st_query.default.detach(child);
				else headings[index] = child;
			}
			let lastCell = this.#responsiveHeading ?? this.#selectionHeading;
			for (const [index, heading] of this.#headings.entries()) {
				if (!this.#columns[index].visible) continue;
				let cell;
				if (index in headings) cell = headings[index];
				else {
					const html = this.options.sanitize(String(heading.text));
					if (!this.node || version !== this.#drawVersion) return;
					cell = _fr0st_query.default.create("th", {
						class: this.constructor.classes.tableHeading,
						html,
						dataset: { uiIndex: index }
					});
					if (heading.class) _fr0st_query.default.addClass(cell, heading.class);
					if (this.options.ordering && this.#columns[index].orderable) {
						_fr0st_query.default.addClass(cell, this.constructor.classes.tableSort);
						_fr0st_query.default.setAttribute(cell, {
							"tabindex": 0,
							"aria-controls": _fr0st_query.default.getAttribute(this.node, "id")
						});
					}
					if (!this.node) return;
					if (!lastCell) _fr0st_query.default.prepend(this.#theadRow, cell);
					else _fr0st_query.default.insertAfter(cell, lastCell);
				}
				lastCell = cell;
				if (!this.options.ordering || !this.#columns[index].orderable) continue;
				const dir = this.#order.find(([column]) => column === index)?.[1];
				switch (dir) {
					case "asc":
						_fr0st_query.default.addClass(cell, this.constructor.classes.tableSortAsc);
						_fr0st_query.default.removeClass(cell, this.constructor.classes.tableSortDesc);
						_fr0st_query.default.setAttribute(cell, { "aria-sort": "ascending" });
						break;
					case "desc":
						_fr0st_query.default.addClass(cell, this.constructor.classes.tableSortDesc);
						_fr0st_query.default.removeClass(cell, this.constructor.classes.tableSortAsc);
						_fr0st_query.default.setAttribute(cell, { "aria-sort": "descending" });
						break;
					default:
						_fr0st_query.default.removeClass(cell, [this.constructor.classes.tableSortAsc, this.constructor.classes.tableSortDesc]);
						_fr0st_query.default.removeAttribute(cell, "aria-sort");
				}
				const text = _fr0st_query.default.getText(cell);
				if (dir === "asc" || !dir && this.#columns[index].dir === "desc") _fr0st_query.default.setAttribute(cell, { "aria-label": `${text}${this.options.lang.aria.sortDescending}` });
				else _fr0st_query.default.setAttribute(cell, { "aria-label": `${text}${this.options.lang.aria.sortAscending}` });
			}
		}
		/**
		* Renders the table info.
		*/
		#renderInfo() {
			const version = this.#drawVersion;
			_fr0st_query.default.empty(this.#infoContainer);
			const start = this.#rowIndexes.length ? this.#offset + 1 : 0;
			const end = this.#offset + this.#rowIndexes.length;
			let infoText = this.#filtered < this.#total ? this.options.lang.infoFiltered : this.options.lang.info;
			const replacements = {
				start,
				end,
				filtered: this.#filtered,
				total: this.#total
			};
			for (const [key, value] of Object.entries(replacements)) infoText = infoText.replace(`{${key}}`, value);
			if (this.options.infoCallback) infoText = this.options.infoCallback.call(this, start, end, this.#total, this.#filtered, infoText);
			if (!this.node || version !== this.#drawVersion) return;
			const text = _fr0st_query.default.create("small", { text: infoText });
			_fr0st_query.default.append(this.#infoContainer, text);
		}
		/**
		* Renders the table info container in a container.
		* @param {HTMLElement} container The container to render in.
		*/
		#renderInfoContainer(container) {
			if (!this.options.info) return;
			const id = (0, _fr0st_ui.generateId)("table-info");
			this.#infoContainer = _fr0st_query.default.create("div", {
				class: this.constructor.classes.infoContainer,
				attributes: {
					id,
					"role": "status",
					"aria-live": "polite"
				}
			});
			_fr0st_query.default.append(container, this.#infoContainer);
		}
		/**
		* Renders a layout row in a container.
		* @param {string} columns The comma-separated layout columns and pipe-separated controls.
		* @param {string} rowClass The row class.
		*/
		#renderLayoutRow(columns, rowClass) {
			const row = _fr0st_query.default.create("div", { class: rowClass });
			for (const elements of columns.split(",")) {
				const column = _fr0st_query.default.create("div", { class: this.constructor.classes.column });
				for (const element of elements.split("|")) {
					if (!Object.hasOwn(this.constructor.layout, element)) continue;
					const container = _fr0st_query.default.create("div", { class: this.constructor.classes.columnContainer });
					this.constructor.layout[element].call(this, container);
					if (!this.node) return;
					_fr0st_query.default.append(column, container);
				}
				_fr0st_query.default.append(row, column);
			}
			_fr0st_query.default.append(this.#container, row);
		}
		/**
		* Renders the length select in a container.
		* @param {HTMLElement} container The container to render in.
		*/
		#renderLengthSelect(container) {
			if (!this.options.lengthChange || !this.options.paging) return;
			const lengthContainer = _fr0st_query.default.create("div", { class: this.constructor.classes.lengthContainer });
			const label = _fr0st_query.default.create("label", { class: this.constructor.classes.lengthLabel });
			_fr0st_query.default.append(lengthContainer, label);
			const labelText = _fr0st_query.default.create("small", {
				class: this.constructor.classes.lengthLabelText,
				text: this.options.lang.perPage
			});
			_fr0st_query.default.append(label, labelText);
			const inputContainer = _fr0st_query.default.create("div", {
				class: this.constructor.classes.lengthInputContainer,
				style: { width: "initial" }
			});
			_fr0st_query.default.append(label, inputContainer);
			this.#lengthSelect = _fr0st_query.default.create("select", {
				class: this.options.inputStyle === "filled" ? this.constructor.classes.lengthInputFilled : this.constructor.classes.lengthInputOutline,
				attributes: { "aria-controls": _fr0st_query.default.getAttribute(this.node, "id") }
			});
			_fr0st_query.default.append(inputContainer, this.#lengthSelect);
			for (const length of this.options.lengths) {
				const option = _fr0st_query.default.create("option", {
					value: length,
					text: length
				});
				_fr0st_query.default.append(this.#lengthSelect, option);
			}
			this.#syncLength();
			_fr0st_query.default.append(container, lengthContainer);
		}
		/**
		* Renders a pagination item.
		* @param {object} options Options for rendering the pagination item.
		* @returns {HTMLElement} The pagination item.
		*/
		#renderPageItem(options) {
			const label = options.text ? `${options.text} ${this.options.lang.page}` : `${this.options.lang.page} ${options.page}`;
			const container = _fr0st_query.default.create("div", { class: this.constructor.classes.pageItem });
			const link = _fr0st_query.default.create("button", {
				html: options.icon || options.text || options.page,
				class: this.constructor.classes.pageLink,
				attributes: {
					"type": "button",
					"title": label,
					"aria-label": label,
					"aria-controls": _fr0st_query.default.getAttribute(this.node, "id")
				},
				dataset: { uiPage: options.page }
			});
			_fr0st_query.default.append(container, link);
			return container;
		}
		/**
		* Renders the pagination.
		*/
		#renderPagination() {
			const setDisabled = (container, disabled) => {
				const link = _fr0st_query.default.findOne(":scope > [data-ui-page]", container);
				_fr0st_query.default.setProperty(link, { disabled });
				if (disabled) {
					_fr0st_query.default.addClass(container, this.constructor.classes.pageDisabled);
					_fr0st_query.default.setAttribute(link, {
						"aria-disabled": true,
						"tabindex": -1
					});
				} else {
					_fr0st_query.default.removeClass(container, this.constructor.classes.pageDisabled);
					_fr0st_query.default.removeAttribute(link, "aria-disabled");
					_fr0st_query.default.removeAttribute(link, "tabindex");
				}
			};
			const children = _fr0st_query.default.children(this.#pagination);
			let firstPage;
			let prevPage;
			let nextPage;
			let lastPage;
			if (children.length) {
				firstPage = children.shift();
				prevPage = children.shift();
				lastPage = children.pop();
				nextPage = children.pop();
			} else {
				firstPage = this.#renderPageItem({
					text: this.options.lang.paginate.first,
					icon: this.options.icons.first,
					page: "first"
				});
				_fr0st_query.default.append(this.#pagination, firstPage);
				prevPage = this.#renderPageItem({
					text: this.options.lang.paginate.previous,
					icon: this.options.icons.previous,
					page: "prev"
				});
				_fr0st_query.default.append(this.#pagination, prevPage);
				nextPage = this.#renderPageItem({
					text: this.options.lang.paginate.next,
					icon: this.options.icons.next,
					page: "next"
				});
				_fr0st_query.default.append(this.#pagination, nextPage);
				lastPage = this.#renderPageItem({
					text: this.options.lang.paginate.last,
					icon: this.options.icons.last,
					page: "last"
				});
				_fr0st_query.default.append(this.#pagination, lastPage);
			}
			setDisabled(firstPage, this.#page === 1);
			setDisabled(prevPage, this.#page === 1);
			setDisabled(nextPage, this.#page === this.#totalPages);
			setDisabled(lastPage, this.#page === this.#totalPages);
			const { startPage, endPage } = getPageRange(this.#page, this.#totalPages);
			const pageLinks = {};
			for (const child of children) {
				const link = _fr0st_query.default.findOne(":scope > [data-ui-page]", child);
				const page = _fr0st_query.default.getDataset(link, "uiPage");
				if (page < startPage || page > endPage) _fr0st_query.default.detach(child);
				else pageLinks[page] = child;
			}
			let lastLink = prevPage;
			for (let current = startPage; current <= endPage; current++) {
				let pageItem;
				if (current in pageLinks) pageItem = pageLinks[current];
				else {
					pageItem = this.#renderPageItem({ page: current });
					_fr0st_query.default.insertAfter(pageItem, lastLink);
				}
				const pageButton = _fr0st_query.default.findOne("button", pageItem);
				if (current === this.#page) {
					_fr0st_query.default.setAttribute(pageButton, { "aria-current": "page" });
					_fr0st_query.default.addClass(pageItem, this.constructor.classes.pageActive);
				} else {
					_fr0st_query.default.removeAttribute(pageButton, "aria-current");
					_fr0st_query.default.removeClass(pageItem, this.constructor.classes.pageActive);
				}
				lastLink = pageItem;
			}
		}
		/**
		* Renders the pagination container in a container.
		* @param {HTMLElement} container The container to render in.
		*/
		#renderPaginationContainer(container) {
			if (!this.options.paging) return;
			const paginationContainer = _fr0st_query.default.create("div", { class: this.constructor.classes.paginationContainer });
			_fr0st_query.default.append(container, paginationContainer);
			this.#pagination = _fr0st_query.default.create("div", { class: this.constructor.classes.pagination });
			_fr0st_query.default.append(paginationContainer, this.#pagination);
		}
		/**
		* Creates the disclosure control without changing data column indexes.
		* @param {object} entry The rendered data row.
		*/
		#renderResponsiveControl(entry) {
			if (entry.button) return;
			entry.detailId = (0, _fr0st_ui.generateId)("table-details");
			entry.button = _fr0st_query.default.create("button", {
				class: this.constructor.classes.detailButton,
				attributes: {
					"type": "button",
					"title": this.options.lang.responsive.details,
					"aria-controls": entry.detailId,
					"aria-expanded": false
				}
			});
			_fr0st_query.default.append(entry.button, _fr0st_query.default.create("span", {
				class: this.constructor.classes.hide,
				text: this.options.lang.responsive.details
			}));
			_fr0st_query.default.addEvent(entry.button, "click.ui.table", () => {
				if (this.#data[entry.index] !== entry.data) return;
				if (this.#expandedRows.has(entry.key)) this.#expandedRows.delete(entry.key);
				else this.#expandedRows.add(entry.key);
				this.#renderResponsiveDetails(entry);
			});
			_fr0st_query.default.append(entry.control, entry.button);
		}
		/**
		* Renders display values for collapsed fields without invoking data-row callbacks.
		* @param {object} entry The rendered data row.
		*/
		#renderResponsiveDetails(entry) {
			if (this.#data[entry.index] !== entry.data) {
				_fr0st_query.default.setProperty(entry.button, "disabled", true);
				return;
			}
			const version = this.#drawVersion;
			const expanded = this.#expandedRows.has(entry.key);
			const label = this.options.lang.responsive[expanded ? "hide" : "show"];
			_fr0st_query.default.setAttribute(entry.button, {
				"aria-expanded": expanded,
				"aria-label": label.replace("{row}", String(this.options.rowId === null ? entry.pageIndex + 1 : entry.key))
			});
			if (!expanded) {
				if (entry.detail) {
					_fr0st_query.default.remove(entry.detail);
					entry.detail = null;
				}
				return;
			}
			const columns = [];
			for (const index of this.#getVisibleColumns()) {
				if (!this.#collapsedColumns.has(index)) continue;
				const text = getTextFromHtml(this.#headings[index].text).trim() || this.options.lang.column.replace("{column}", index + 1);
				const value = this.#getValue(entry.index, index, "display");
				if (!this.node || version !== this.#drawVersion) return;
				const html = this.options.sanitize(String(value ?? ""));
				if (!this.node || version !== this.#drawVersion) return;
				columns.push({
					column: index,
					data: this.#columns[index].data,
					title: text,
					html
				});
			}
			const cell = _fr0st_query.default.create("td", { attributes: { colspan: this.#getRenderedColumnCount() } });
			if (this.options.renderDetails) {
				const result = this.options.renderDetails.call(this, entry.data, {
					rowIndex: entry.index,
					columns
				});
				if (!this.node || version !== this.#drawVersion) return;
				if (typeof result !== "string") throw new TypeError("Details renderer must return an HTML string.");
				const html = this.options.sanitize(result);
				if (!this.node || version !== this.#drawVersion) return;
				_fr0st_query.default.setHtml(cell, html);
			} else {
				const list = _fr0st_query.default.create("dl", { class: this.constructor.classes.detailList });
				for (const { title, html } of columns) _fr0st_query.default.append(list, [_fr0st_query.default.create("dt", { text: title }), _fr0st_query.default.create("dd", { html })]);
				_fr0st_query.default.append(cell, list);
			}
			if (!entry.detail) {
				entry.detail = _fr0st_query.default.create("tr", {
					class: this.constructor.classes.detailRow,
					attributes: { id: entry.detailId }
				});
				_fr0st_query.default.insertAfter(entry.detail, entry.row);
			}
			_fr0st_query.default.empty(entry.detail);
			_fr0st_query.default.append(entry.detail, cell);
			_fr0st_query.default.setProperty(entry.detail, "hidden", false);
		}
		/**
		* Renders the table results.
		*/
		#renderResults() {
			if (!this.node) return;
			const version = ++this.#drawVersion;
			const active = () => this.node && version === this.#drawVersion;
			this.#syncColumnPickers();
			this.#syncSelection();
			this.#notifySelectionChange();
			if (!active()) return;
			this.#notifyStateChange();
			if (!active()) return;
			_fr0st_query.default.triggerEvent(this.node, "preDraw.ui.table");
			if (!active()) return;
			const proceed = this.options.preDrawCallback?.call(this);
			if (!active() || proceed === false) return;
			_fr0st_query.default.empty(this.#tbody);
			this.#emptyCell = null;
			this.#responsiveRows = [];
			this.#collapsedColumns.clear();
			if (this.options.rowId === null) this.#expandedRows.clear();
			else {
				const ids = new Set(this.#rowIndexes.map((index) => this.#rowIds[index]));
				this.#expandedRows = new Set([...this.#expandedRows].filter((id) => ids.has(id)));
			}
			this.#renderHeadings();
			if (!active()) return;
			this.#syncResponsiveColumns();
			if (!active()) return;
			const end = this.#offset + this.#rowIndexes.length;
			this.options.headerCallback?.call(this, this.#theadRow, this.#data, this.#offset, end, [...this.#rowIndexes]);
			if (!active()) return;
			if (this.#pagination) this.#renderPagination();
			if (this.#infoContainer) this.#renderInfo();
			if (!active()) return;
			if (!this.#rowIndexes.length) {
				const row = _fr0st_query.default.create("tr");
				this.#emptyCell = _fr0st_query.default.create("td", {
					class: this.constructor.classes.emptyCell,
					text: this.#term || this.#filters.length || this.#rowFilter ? this.options.lang.noResults : this.options.lang.noData,
					attributes: { colspan: this.#getRenderedColumnCount() }
				});
				_fr0st_query.default.append(row, this.#emptyCell);
				_fr0st_query.default.append(this.#tbody, row);
			} else for (const [index, rowIndex] of this.#rowIndexes.entries()) {
				const result = this.#data[rowIndex];
				const row = this.#renderRow(result, index);
				if (!active()) return;
				this.options.rowCallback?.call(this, row, result, index, this.#offset + index, rowIndex);
				if (!active()) return;
				_fr0st_query.default.append(this.#tbody, row);
				this.options.createdRow?.call(this, row, result, index);
				if (!active()) return;
			}
			this.#syncSelection();
			this.options.drawCallback?.call(this);
			if (!active()) return;
			if (this.#tfoot) this.options.footerCallback?.call(this, this.#tfoot, this.#data, this.#offset, end, [...this.#rowIndexes]);
			if (active()) this.#updateResponsive();
			if (active()) _fr0st_query.default.triggerEvent(this.node, "draw.ui.table");
		}
		/**
		* Renders a result row.
		* @param {TableRow} data The row data.
		* @param {number} rowIndex The row index.
		* @returns {HTMLElement} The table row.
		*/
		#renderRow(data, rowIndex) {
			const row = _fr0st_query.default.create("tr");
			const version = this.#drawVersion;
			if (this.options.selection) {
				const index = this.#rowIndexes[rowIndex];
				const id = this.#rowIds[index];
				const cell = _fr0st_query.default.create("td", { class: this.constructor.classes.selectionCell });
				const input = _fr0st_query.default.create("input", {
					class: this.constructor.classes.selectionInput,
					attributes: {
						"type": this.options.selection === "single" ? "radio" : "checkbox",
						"name": this.#selectionName,
						"aria-label": this.options.lang.selection.row.replace("{id}", String(id))
					},
					dataset: { uiSelectRow: index }
				});
				this.#selectionInputs.set(input, id);
				_fr0st_query.default.setProperty(input, "checked", this.#selectedIds.has(id));
				_fr0st_query.default.append(cell, input);
				_fr0st_query.default.append(row, cell);
				if (this.#selectedIds.has(id)) _fr0st_query.default.addClass(row, this.constructor.classes.selectedRow);
			}
			let responsive;
			if (this.options.responsive) {
				const index = this.#rowIndexes[rowIndex];
				const control = _fr0st_query.default.create("td", {
					class: this.constructor.classes.detailCell,
					attributes: { hidden: true }
				});
				_fr0st_query.default.append(row, control);
				responsive = {
					row,
					control,
					data,
					index,
					pageIndex: rowIndex,
					key: this.options.rowId === null ? index : this.#rowIds[index],
					cells: /* @__PURE__ */ new Map(),
					button: null,
					detail: null
				};
				this.#responsiveRows.push(responsive);
			}
			for (const [index, column] of this.#columns.entries()) {
				if (!column.visible) continue;
				const value = _fr0st_query.default._getDot(data, String(column.data));
				const formatted = this.#getValue(this.#rowIndexes[rowIndex], index, "display");
				if (!this.node || version !== this.#drawVersion) return row;
				const html = this.options.sanitize(String(formatted ?? ""));
				if (!this.node || version !== this.#drawVersion) return row;
				const cell = _fr0st_query.default.create("td", {
					html,
					class: column.class || ""
				});
				responsive?.cells.set(index, cell);
				column.createdCell?.call(this, cell, value, data, rowIndex, index);
				if (!this.node || version !== this.#drawVersion) return row;
				_fr0st_query.default.append(row, cell);
			}
			return row;
		}
		/**
		* Renders the search in a container.
		* @param {HTMLElement} container The container to render in.
		*/
		#renderSearch(container) {
			if (!this.options.searching) return;
			const searchContainer = _fr0st_query.default.create("div", { class: this.constructor.classes.searchContainer });
			const inputContainer = _fr0st_query.default.create("div", {
				class: this.constructor.classes.searchInputContainer,
				style: { width: "200px" }
			});
			_fr0st_query.default.append(searchContainer, inputContainer);
			this.#searchInput = _fr0st_query.default.create("input", {
				class: this.options.inputStyle === "filled" ? this.constructor.classes.searchInputFilled : this.constructor.classes.searchInputOutline,
				attributes: {
					"type": "search",
					"placeholder": this.options.lang.search,
					"aria-label": this.options.lang.search,
					"aria-controls": _fr0st_query.default.getAttribute(this.node, "id")
				}
			});
			_fr0st_query.default.append(inputContainer, this.#searchInput);
			_fr0st_query.default.append(container, searchContainer);
		}
		/**
		* Renders a selected-count status and clear button.
		* @param {HTMLElement} container The layout container.
		*/
		#renderSelection(container) {
			if (!this.options.selection) return;
			_fr0st_query.default.addClass(container, this.constructor.classes.selectionContainer);
			this.#selectionCount = _fr0st_query.default.create("small", { attributes: {
				"role": "status",
				"aria-live": "polite"
			} });
			this.#selectionClear = _fr0st_query.default.create("button", {
				class: this.constructor.classes.button,
				text: this.options.lang.selection.clear,
				attributes: { type: "button" }
			});
			_fr0st_query.default.addEvent(this.#selectionClear, "click.ui.table", () => this.setSelectedIds([]));
			_fr0st_query.default.append(container, [this.#selectionCount, this.#selectionClear]);
			this.#syncSelection();
		}
		/**
		* Coalesces container and font changes without drawing or loading data.
		*/
		#scheduleResponsive() {
			if (!this.node || !this.options.responsive || this.#responsiveFrame !== null) return;
			this.#responsiveFrame = window.requestAnimationFrame(() => {
				this.#responsiveFrame = null;
				this.#updateResponsive();
			});
		}
		/**
		* Changes selection using the shared ordered data scopes.
		* @param {'page'|'filtered'|'all'} scope The row scope.
		* @param {boolean} selected Whether to select or deselect the scoped rows.
		*/
		#selectScope(scope, selected) {
			if (!this.node) return;
			if (!this.options.selection) throw new TypeError("Row selection is disabled.");
			const version = this.#drawVersion;
			const indexes = this.#getDataIndexes(scope);
			if (!this.node || version !== this.#drawVersion) return;
			const ids = new Set(this.#selectedIds);
			for (const index of indexes) if (selected) ids.add(this.#rowIds[index]);
			else ids.delete(this.#rowIds[index]);
			this.setSelectedIds([...ids]);
		}
		/**
		* Installs validated data and reconciles local selection before drawing.
		* @param {TableRow[]} data The replacement loaded data.
		* @param {object} [options] Identity validation options.
		* @param {boolean} [options.preserveIds=false] Whether row identities must stay unchanged.
		* @returns {boolean} Whether the data was installed.
		*/
		#setData(data, { preserveIds = false } = {}) {
			const identities = this.#getRowIdentities(data);
			if (!identities) return false;
			const ids = [...identities.keys()];
			if (preserveIds && ids.some((id, index) => id !== this.#rowIds[index])) throw new TypeError("Replacing row values must preserve row IDs.");
			this.#drawVersion++;
			this.#data = data;
			this.#rowIdIndexes = identities;
			this.#rowIds = ids;
			if (!this.options.getResults) this.#selectedIds = new Set([...this.#selectedIds].filter((id) => identities.has(id)));
			return true;
		}
		/**
		* Validates column writes together before mutating any source rows.
		* @param {number[]} indexes The loaded row indexes.
		* @param {string} key The data path.
		* @param {Array<*>} values The replacement values.
		*/
		#setValues(indexes, key, values) {
			if (this.options.rowId !== null) {
				const data = [...this.#data];
				const metadata = indexes.map((index) => this.#domValues.get(data[index]));
				for (const [offset, index] of indexes.entries()) data[index] = copyRowValue(data[index], key, values[offset]);
				if (!this.#setData(data, { preserveIds: true })) return;
				for (const [offset, index] of indexes.entries()) if (metadata[offset]) {
					const copy = new Map(metadata[offset]);
					copy.delete(key);
					this.#domValues.set(data[index], copy);
				}
			} else for (const [offset, index] of indexes.entries()) {
				_fr0st_query.default._setDot(this.#data[index], key, values[offset]);
				this.#domValues.get(this.#data[index])?.delete(key);
			}
			this.#mutated();
		}
		/**
		* Sorts local indexes, stopping if a callback interrupts the operation.
		* @param {number[]} indexes The indexes to sort in place.
		* @returns {number[]|null} The ordered indexes, or null if interrupted.
		*/
		#sortIndexes(indexes) {
			const version = this.#drawVersion;
			return sortIndexes(indexes, {
				columns: this.#columns,
				order: this.options.ordering ? this.#getOrder() : [],
				getValue: (row, index) => this.#getValue(row, index, "sort"),
				compare: (index, a, b) => this.#columns[index].compare.call(this, a, b, { column: index }),
				active: () => this.node && version === this.#drawVersion
			});
		}
		/**
		* Synchronizes picker checkboxes without replacing focused controls.
		*/
		#syncColumnPickers() {
			for (const { inputs } of this.#columnPickers) for (const [index, input] of inputs) _fr0st_query.default.setProperty(input, "checked", Boolean(this.#columns[index].visible));
		}
		/**
		* Aligns footer cells with visible data columns while retaining their source spans.
		*/
		#syncFooter() {
			for (const { cell, columns, hidden } of this.#footerCells) {
				const count = columns.filter((index) => this.#columns[index]?.visible && !this.#collapsedColumns.has(index)).length;
				_fr0st_query.default.setProperty(cell, "hidden", hidden || !count);
				_fr0st_query.default.setProperty(cell, "colSpan", Math.max(1, count));
			}
		}
		/**
		* Selects the current length, including a programmatically requested length.
		*/
		#syncLength() {
			if (!this.#lengthSelect) return;
			if (!_fr0st_query.default.children(this.#lengthSelect, "option").some((option) => Number(_fr0st_query.default.getValue(option)) === this.#limit)) {
				const option = _fr0st_query.default.create("option", {
					value: this.#limit,
					text: this.#limit
				});
				_fr0st_query.default.append(this.#lengthSelect, option);
			}
			_fr0st_query.default.setValue(this.#lengthSelect, this.#limit);
		}
		/**
		* Synchronizes footer spans and applies temporary column collapse.
		*/
		#syncResponsiveColumns() {
			this.#syncFooter();
			if (!this.options.responsive) return;
			const collapsed = this.#collapsedColumns;
			for (const cell of _fr0st_query.default.children(this.#theadRow, "[data-ui-index]")) _fr0st_query.default.setProperty(cell, "hidden", collapsed.has(Number(_fr0st_query.default.getDataset(cell, "uiIndex"))));
			for (const entry of this.#responsiveRows) {
				for (const [index, cell] of entry.cells) _fr0st_query.default.setProperty(cell, "hidden", collapsed.has(index));
				_fr0st_query.default.setProperty(entry.control, "hidden", !collapsed.size);
			}
			_fr0st_query.default.setProperty(this.#responsiveHeading, "hidden", !collapsed.size);
			for (const cell of this.#responsiveFooterCells) _fr0st_query.default.setProperty(cell, "hidden", !collapsed.size);
			if (this.#emptyCell) _fr0st_query.default.setProperty(this.#emptyCell, "colSpan", this.#getRenderedColumnCount());
		}
		/**
		* Synchronizes mounted selection controls without rebuilding rows or moving focus.
		*/
		#syncSelection() {
			if (!this.node || !this.options.selection) return;
			let count = 0;
			let total = 0;
			for (const input of _fr0st_query.default.find("[data-ui-select-row]", this.#tbody ?? [])) {
				const id = this.#selectionInputs.get(input);
				const selected = this.#selectedIds.has(id);
				const available = this.#rowIdIndexes.has(id);
				_fr0st_query.default.setProperty(input, "checked", selected);
				_fr0st_query.default.setProperty(input, "disabled", !available);
				_fr0st_query.default[selected ? "addClass" : "removeClass"](_fr0st_query.default.closest(input, "tr")[0], this.constructor.classes.selectedRow);
				if (available) {
					total++;
					count += Number(selected);
				}
			}
			const header = _fr0st_query.default.findOne("[data-ui-select-page]", this.#selectionHeading ?? []);
			if (header) {
				_fr0st_query.default.setProperty(header, "checked", count > 0 && count === total);
				_fr0st_query.default.setProperty(header, "indeterminate", count > 0 && count < total);
				_fr0st_query.default.setProperty(header, "disabled", !total);
			}
			if (this.#selectionCount) {
				const text = this.options.lang.selection.count.replace("{count}", this.#selectedIds.size);
				if (_fr0st_query.default.getText(this.#selectionCount) !== text) _fr0st_query.default.setText(this.#selectionCount, text);
				_fr0st_query.default.setProperty(this.#selectionClear, "disabled", !this.#selectedIds.size);
			}
		}
		/**
		* Recomputes local matching, stable ordering, counts, and the current page.
		*/
		#updateLocal() {
			const version = this.#drawVersion;
			const active = () => this.node && version === this.#drawVersion;
			let indexes = filterIndexes(this.#data.map((_, index) => index), {
				columns: this.#columns,
				term: this.#term.toLocaleLowerCase(),
				filters: this.#filters,
				getValue: (row, index) => this.#getValue(row, index, "filter"),
				rowFilter: this.#rowFilter ? (row) => this.#rowFilter.call(this, this.#data[row]) : null,
				active
			});
			if (!indexes) return;
			indexes = this.#sortIndexes(indexes);
			if (!indexes || !active()) return;
			this.#filteredIndexes = indexes;
			this.#total = this.#data.length;
			this.#filtered = indexes.length;
			if (this.options.paging) {
				const lastOffset = getLastOffset(this.#filtered, this.#limit);
				this.#offset = Math.min(this.#offset, lastOffset);
				indexes = indexes.slice(this.#offset, this.#offset + this.#limit);
			} else this.#offset = 0;
			this.#rowIndexes = indexes;
			this.#refreshResults();
		}
		/**
		* Measures visible columns and reconciles responsive details without a data redraw.
		*/
		#updateResponsive() {
			if (!this.node || !this.options.responsive) return;
			const width = _fr0st_query.default.width(this.#tableContainer);
			if (!width) return;
			const version = this.#drawVersion;
			const active = () => this.node && version === this.#drawVersion;
			const previous = this.#collapsedColumns;
			const focused = document.activeElement;
			const focusedEntry = this.#responsiveRows.find((entry) => _fr0st_query.default.isSame(entry.button, focused) || entry.detail && _fr0st_query.default.hasDescendent(entry.detail, focused));
			measureColumns(this.node, width, {
				columns: this.#columns,
				visible: this.#getVisibleColumns(),
				rows: this.#responsiveRows,
				active,
				apply: (collapsed) => {
					this.#collapsedColumns = collapsed;
					if (collapsed.size) for (const entry of this.#responsiveRows) this.#renderResponsiveControl(entry);
					this.#syncResponsiveColumns();
				}
			});
			if (!active()) return;
			const changed = previous.size !== this.#collapsedColumns.size || [...previous].some((index) => !this.#collapsedColumns.has(index));
			if (!this.#collapsedColumns.size) this.#expandedRows.clear();
			for (const entry of this.#responsiveRows) {
				if (!this.#collapsedColumns.size) {
					if (entry === focusedEntry) {
						if (_fr0st_query.default.getAttribute(entry.row, "tabindex") === null) _fr0st_query.default.setAttribute(entry.row, { tabindex: -1 });
						_fr0st_query.default.focus(entry.row);
						if (!active()) return;
					}
					_fr0st_query.default.remove(entry.button);
					_fr0st_query.default.remove(entry.detail);
					entry.button = null;
					entry.detail = null;
				} else if (changed || !entry.detail) this.#renderResponsiveDetails(entry);
				else _fr0st_query.default.setProperty(entry.detail, "hidden", false);
				if (!active()) return;
				if (entry === focusedEntry && this.#collapsedColumns.size && !_fr0st_query.default.isSame(focused, document.activeElement)) {
					_fr0st_query.default.focus(_fr0st_query.default.getProperty(focused, "isConnected") ? focused : entry.button);
					if (!active()) return;
				}
			}
		}
	};

// src/js/index.js
	(0, _fr0st_ui.initComponent)("table", Table);
	var js_default = Table;

exports.Table = js_default;
});
//# sourceMappingURL=frost-ui-tables.js.map