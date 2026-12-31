// whycfawa/folia-android @ 384a217d62ffe736b513978547838f441247e83d (AGPL-3.0) · read-only subset for ShiYin. See NOTICE.txt.
var FoliaAccounts = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __commonJS = (cb, mod) => function __require2() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // node_modules/qrcode/lib/core/utils.js
  var require_utils = __commonJS({
    "node_modules/qrcode/lib/core/utils.js"(exports2) {
      var toSJISFunction;
      var CODEWORDS_COUNT = [
        0,
        // Not used
        26,
        44,
        70,
        100,
        134,
        172,
        196,
        242,
        292,
        346,
        404,
        466,
        532,
        581,
        655,
        733,
        815,
        901,
        991,
        1085,
        1156,
        1258,
        1364,
        1474,
        1588,
        1706,
        1828,
        1921,
        2051,
        2185,
        2323,
        2465,
        2611,
        2761,
        2876,
        3034,
        3196,
        3362,
        3532,
        3706
      ];
      exports2.getSymbolSize = function getSymbolSize(version) {
        if (!version) throw new Error('"version" cannot be null or undefined');
        if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40');
        return version * 4 + 17;
      };
      exports2.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
        return CODEWORDS_COUNT[version];
      };
      exports2.getBCHDigit = function(data) {
        let digit = 0;
        while (data !== 0) {
          digit++;
          data >>>= 1;
        }
        return digit;
      };
      exports2.setToSJISFunction = function setToSJISFunction(f) {
        if (typeof f !== "function") {
          throw new Error('"toSJISFunc" is not a valid function.');
        }
        toSJISFunction = f;
      };
      exports2.isKanjiModeEnabled = function() {
        return typeof toSJISFunction !== "undefined";
      };
      exports2.toSJIS = function toSJIS(kanji) {
        return toSJISFunction(kanji);
      };
    }
  });

  // node_modules/qrcode/lib/core/error-correction-level.js
  var require_error_correction_level = __commonJS({
    "node_modules/qrcode/lib/core/error-correction-level.js"(exports2) {
      exports2.L = { bit: 1 };
      exports2.M = { bit: 0 };
      exports2.Q = { bit: 3 };
      exports2.H = { bit: 2 };
      function fromString(string) {
        if (typeof string !== "string") {
          throw new Error("Param is not a string");
        }
        const lcStr = string.toLowerCase();
        switch (lcStr) {
          case "l":
          case "low":
            return exports2.L;
          case "m":
          case "medium":
            return exports2.M;
          case "q":
          case "quartile":
            return exports2.Q;
          case "h":
          case "high":
            return exports2.H;
          default:
            throw new Error("Unknown EC Level: " + string);
        }
      }
      exports2.isValid = function isValid(level) {
        return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
      };
      exports2.from = function from(value, defaultValue) {
        if (exports2.isValid(value)) {
          return value;
        }
        try {
          return fromString(value);
        } catch (e) {
          return defaultValue;
        }
      };
    }
  });

  // node_modules/qrcode/lib/core/bit-buffer.js
  var require_bit_buffer = __commonJS({
    "node_modules/qrcode/lib/core/bit-buffer.js"(exports2, module2) {
      function BitBuffer() {
        this.buffer = [];
        this.length = 0;
      }
      BitBuffer.prototype = {
        get: function(index) {
          const bufIndex = Math.floor(index / 8);
          return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
        },
        put: function(num, length) {
          for (let i = 0; i < length; i++) {
            this.putBit((num >>> length - i - 1 & 1) === 1);
          }
        },
        getLengthInBits: function() {
          return this.length;
        },
        putBit: function(bit) {
          const bufIndex = Math.floor(this.length / 8);
          if (this.buffer.length <= bufIndex) {
            this.buffer.push(0);
          }
          if (bit) {
            this.buffer[bufIndex] |= 128 >>> this.length % 8;
          }
          this.length++;
        }
      };
      module2.exports = BitBuffer;
    }
  });

  // node_modules/qrcode/lib/core/bit-matrix.js
  var require_bit_matrix = __commonJS({
    "node_modules/qrcode/lib/core/bit-matrix.js"(exports2, module2) {
      function BitMatrix(size) {
        if (!size || size < 1) {
          throw new Error("BitMatrix size must be defined and greater than 0");
        }
        this.size = size;
        this.data = new Uint8Array(size * size);
        this.reservedBit = new Uint8Array(size * size);
      }
      BitMatrix.prototype.set = function(row, col, value, reserved) {
        const index = row * this.size + col;
        this.data[index] = value;
        if (reserved) this.reservedBit[index] = true;
      };
      BitMatrix.prototype.get = function(row, col) {
        return this.data[row * this.size + col];
      };
      BitMatrix.prototype.xor = function(row, col, value) {
        this.data[row * this.size + col] ^= value;
      };
      BitMatrix.prototype.isReserved = function(row, col) {
        return this.reservedBit[row * this.size + col];
      };
      module2.exports = BitMatrix;
    }
  });

  // node_modules/qrcode/lib/core/alignment-pattern.js
  var require_alignment_pattern = __commonJS({
    "node_modules/qrcode/lib/core/alignment-pattern.js"(exports2) {
      var getSymbolSize = require_utils().getSymbolSize;
      exports2.getRowColCoords = function getRowColCoords(version) {
        if (version === 1) return [];
        const posCount = Math.floor(version / 7) + 2;
        const size = getSymbolSize(version);
        const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
        const positions = [size - 7];
        for (let i = 1; i < posCount - 1; i++) {
          positions[i] = positions[i - 1] - intervals;
        }
        positions.push(6);
        return positions.reverse();
      };
      exports2.getPositions = function getPositions(version) {
        const coords = [];
        const pos = exports2.getRowColCoords(version);
        const posLength = pos.length;
        for (let i = 0; i < posLength; i++) {
          for (let j = 0; j < posLength; j++) {
            if (i === 0 && j === 0 || // top-left
            i === 0 && j === posLength - 1 || // bottom-left
            i === posLength - 1 && j === 0) {
              continue;
            }
            coords.push([pos[i], pos[j]]);
          }
        }
        return coords;
      };
    }
  });

  // node_modules/qrcode/lib/core/finder-pattern.js
  var require_finder_pattern = __commonJS({
    "node_modules/qrcode/lib/core/finder-pattern.js"(exports2) {
      var getSymbolSize = require_utils().getSymbolSize;
      var FINDER_PATTERN_SIZE = 7;
      exports2.getPositions = function getPositions(version) {
        const size = getSymbolSize(version);
        return [
          // top-left
          [0, 0],
          // top-right
          [size - FINDER_PATTERN_SIZE, 0],
          // bottom-left
          [0, size - FINDER_PATTERN_SIZE]
        ];
      };
    }
  });

  // node_modules/qrcode/lib/core/mask-pattern.js
  var require_mask_pattern = __commonJS({
    "node_modules/qrcode/lib/core/mask-pattern.js"(exports2) {
      exports2.Patterns = {
        PATTERN000: 0,
        PATTERN001: 1,
        PATTERN010: 2,
        PATTERN011: 3,
        PATTERN100: 4,
        PATTERN101: 5,
        PATTERN110: 6,
        PATTERN111: 7
      };
      var PenaltyScores = {
        N1: 3,
        N2: 3,
        N3: 40,
        N4: 10
      };
      exports2.isValid = function isValid(mask) {
        return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
      };
      exports2.from = function from(value) {
        return exports2.isValid(value) ? parseInt(value, 10) : void 0;
      };
      exports2.getPenaltyN1 = function getPenaltyN1(data) {
        const size = data.size;
        let points = 0;
        let sameCountCol = 0;
        let sameCountRow = 0;
        let lastCol = null;
        let lastRow = null;
        for (let row = 0; row < size; row++) {
          sameCountCol = sameCountRow = 0;
          lastCol = lastRow = null;
          for (let col = 0; col < size; col++) {
            let module3 = data.get(row, col);
            if (module3 === lastCol) {
              sameCountCol++;
            } else {
              if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
              lastCol = module3;
              sameCountCol = 1;
            }
            module3 = data.get(col, row);
            if (module3 === lastRow) {
              sameCountRow++;
            } else {
              if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
              lastRow = module3;
              sameCountRow = 1;
            }
          }
          if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
          if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
        }
        return points;
      };
      exports2.getPenaltyN2 = function getPenaltyN2(data) {
        const size = data.size;
        let points = 0;
        for (let row = 0; row < size - 1; row++) {
          for (let col = 0; col < size - 1; col++) {
            const last = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
            if (last === 4 || last === 0) points++;
          }
        }
        return points * PenaltyScores.N2;
      };
      exports2.getPenaltyN3 = function getPenaltyN3(data) {
        const size = data.size;
        let points = 0;
        let bitsCol = 0;
        let bitsRow = 0;
        for (let row = 0; row < size; row++) {
          bitsCol = bitsRow = 0;
          for (let col = 0; col < size; col++) {
            bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
            if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
            bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
            if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
          }
        }
        return points * PenaltyScores.N3;
      };
      exports2.getPenaltyN4 = function getPenaltyN4(data) {
        let darkCount = 0;
        const modulesCount = data.data.length;
        for (let i = 0; i < modulesCount; i++) darkCount += data.data[i];
        const k = Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10);
        return k * PenaltyScores.N4;
      };
      function getMaskAt(maskPattern, i, j) {
        switch (maskPattern) {
          case exports2.Patterns.PATTERN000:
            return (i + j) % 2 === 0;
          case exports2.Patterns.PATTERN001:
            return i % 2 === 0;
          case exports2.Patterns.PATTERN010:
            return j % 3 === 0;
          case exports2.Patterns.PATTERN011:
            return (i + j) % 3 === 0;
          case exports2.Patterns.PATTERN100:
            return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
          case exports2.Patterns.PATTERN101:
            return i * j % 2 + i * j % 3 === 0;
          case exports2.Patterns.PATTERN110:
            return (i * j % 2 + i * j % 3) % 2 === 0;
          case exports2.Patterns.PATTERN111:
            return (i * j % 3 + (i + j) % 2) % 2 === 0;
          default:
            throw new Error("bad maskPattern:" + maskPattern);
        }
      }
      exports2.applyMask = function applyMask(pattern, data) {
        const size = data.size;
        for (let col = 0; col < size; col++) {
          for (let row = 0; row < size; row++) {
            if (data.isReserved(row, col)) continue;
            data.xor(row, col, getMaskAt(pattern, row, col));
          }
        }
      };
      exports2.getBestMask = function getBestMask(data, setupFormatFunc) {
        const numPatterns = Object.keys(exports2.Patterns).length;
        let bestPattern = 0;
        let lowerPenalty = Infinity;
        for (let p = 0; p < numPatterns; p++) {
          setupFormatFunc(p);
          exports2.applyMask(p, data);
          const penalty = exports2.getPenaltyN1(data) + exports2.getPenaltyN2(data) + exports2.getPenaltyN3(data) + exports2.getPenaltyN4(data);
          exports2.applyMask(p, data);
          if (penalty < lowerPenalty) {
            lowerPenalty = penalty;
            bestPattern = p;
          }
        }
        return bestPattern;
      };
    }
  });

  // node_modules/qrcode/lib/core/error-correction-code.js
  var require_error_correction_code = __commonJS({
    "node_modules/qrcode/lib/core/error-correction-code.js"(exports2) {
      var ECLevel = require_error_correction_level();
      var EC_BLOCKS_TABLE = [
        // L  M  Q  H
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        2,
        2,
        1,
        2,
        2,
        4,
        1,
        2,
        4,
        4,
        2,
        4,
        4,
        4,
        2,
        4,
        6,
        5,
        2,
        4,
        6,
        6,
        2,
        5,
        8,
        8,
        4,
        5,
        8,
        8,
        4,
        5,
        8,
        11,
        4,
        8,
        10,
        11,
        4,
        9,
        12,
        16,
        4,
        9,
        16,
        16,
        6,
        10,
        12,
        18,
        6,
        10,
        17,
        16,
        6,
        11,
        16,
        19,
        6,
        13,
        18,
        21,
        7,
        14,
        21,
        25,
        8,
        16,
        20,
        25,
        8,
        17,
        23,
        25,
        9,
        17,
        23,
        34,
        9,
        18,
        25,
        30,
        10,
        20,
        27,
        32,
        12,
        21,
        29,
        35,
        12,
        23,
        34,
        37,
        12,
        25,
        34,
        40,
        13,
        26,
        35,
        42,
        14,
        28,
        38,
        45,
        15,
        29,
        40,
        48,
        16,
        31,
        43,
        51,
        17,
        33,
        45,
        54,
        18,
        35,
        48,
        57,
        19,
        37,
        51,
        60,
        19,
        38,
        53,
        63,
        20,
        40,
        56,
        66,
        21,
        43,
        59,
        70,
        22,
        45,
        62,
        74,
        24,
        47,
        65,
        77,
        25,
        49,
        68,
        81
      ];
      var EC_CODEWORDS_TABLE = [
        // L  M  Q  H
        7,
        10,
        13,
        17,
        10,
        16,
        22,
        28,
        15,
        26,
        36,
        44,
        20,
        36,
        52,
        64,
        26,
        48,
        72,
        88,
        36,
        64,
        96,
        112,
        40,
        72,
        108,
        130,
        48,
        88,
        132,
        156,
        60,
        110,
        160,
        192,
        72,
        130,
        192,
        224,
        80,
        150,
        224,
        264,
        96,
        176,
        260,
        308,
        104,
        198,
        288,
        352,
        120,
        216,
        320,
        384,
        132,
        240,
        360,
        432,
        144,
        280,
        408,
        480,
        168,
        308,
        448,
        532,
        180,
        338,
        504,
        588,
        196,
        364,
        546,
        650,
        224,
        416,
        600,
        700,
        224,
        442,
        644,
        750,
        252,
        476,
        690,
        816,
        270,
        504,
        750,
        900,
        300,
        560,
        810,
        960,
        312,
        588,
        870,
        1050,
        336,
        644,
        952,
        1110,
        360,
        700,
        1020,
        1200,
        390,
        728,
        1050,
        1260,
        420,
        784,
        1140,
        1350,
        450,
        812,
        1200,
        1440,
        480,
        868,
        1290,
        1530,
        510,
        924,
        1350,
        1620,
        540,
        980,
        1440,
        1710,
        570,
        1036,
        1530,
        1800,
        570,
        1064,
        1590,
        1890,
        600,
        1120,
        1680,
        1980,
        630,
        1204,
        1770,
        2100,
        660,
        1260,
        1860,
        2220,
        720,
        1316,
        1950,
        2310,
        750,
        1372,
        2040,
        2430
      ];
      exports2.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
        switch (errorCorrectionLevel) {
          case ECLevel.L:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
          case ECLevel.M:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
          case ECLevel.Q:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
          case ECLevel.H:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
          default:
            return void 0;
        }
      };
      exports2.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
        switch (errorCorrectionLevel) {
          case ECLevel.L:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
          case ECLevel.M:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
          case ECLevel.Q:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
          case ECLevel.H:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
          default:
            return void 0;
        }
      };
    }
  });

  // node_modules/qrcode/lib/core/galois-field.js
  var require_galois_field = __commonJS({
    "node_modules/qrcode/lib/core/galois-field.js"(exports2) {
      var EXP_TABLE = new Uint8Array(512);
      var LOG_TABLE = new Uint8Array(256);
      (function initTables() {
        let x = 1;
        for (let i = 0; i < 255; i++) {
          EXP_TABLE[i] = x;
          LOG_TABLE[x] = i;
          x <<= 1;
          if (x & 256) {
            x ^= 285;
          }
        }
        for (let i = 255; i < 512; i++) {
          EXP_TABLE[i] = EXP_TABLE[i - 255];
        }
      })();
      exports2.log = function log(n) {
        if (n < 1) throw new Error("log(" + n + ")");
        return LOG_TABLE[n];
      };
      exports2.exp = function exp(n) {
        return EXP_TABLE[n];
      };
      exports2.mul = function mul(x, y) {
        if (x === 0 || y === 0) return 0;
        return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
      };
    }
  });

  // node_modules/qrcode/lib/core/polynomial.js
  var require_polynomial = __commonJS({
    "node_modules/qrcode/lib/core/polynomial.js"(exports2) {
      var GF = require_galois_field();
      exports2.mul = function mul(p1, p2) {
        const coeff = new Uint8Array(p1.length + p2.length - 1);
        for (let i = 0; i < p1.length; i++) {
          for (let j = 0; j < p2.length; j++) {
            coeff[i + j] ^= GF.mul(p1[i], p2[j]);
          }
        }
        return coeff;
      };
      exports2.mod = function mod(divident, divisor) {
        let result = new Uint8Array(divident);
        while (result.length - divisor.length >= 0) {
          const coeff = result[0];
          for (let i = 0; i < divisor.length; i++) {
            result[i] ^= GF.mul(divisor[i], coeff);
          }
          let offset = 0;
          while (offset < result.length && result[offset] === 0) offset++;
          result = result.slice(offset);
        }
        return result;
      };
      exports2.generateECPolynomial = function generateECPolynomial(degree) {
        let poly = new Uint8Array([1]);
        for (let i = 0; i < degree; i++) {
          poly = exports2.mul(poly, new Uint8Array([1, GF.exp(i)]));
        }
        return poly;
      };
    }
  });

  // node_modules/qrcode/lib/core/reed-solomon-encoder.js
  var require_reed_solomon_encoder = __commonJS({
    "node_modules/qrcode/lib/core/reed-solomon-encoder.js"(exports2, module2) {
      var Polynomial = require_polynomial();
      function ReedSolomonEncoder(degree) {
        this.genPoly = void 0;
        this.degree = degree;
        if (this.degree) this.initialize(this.degree);
      }
      ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
        this.degree = degree;
        this.genPoly = Polynomial.generateECPolynomial(this.degree);
      };
      ReedSolomonEncoder.prototype.encode = function encode(data) {
        if (!this.genPoly) {
          throw new Error("Encoder not initialized");
        }
        const paddedData = new Uint8Array(data.length + this.degree);
        paddedData.set(data);
        const remainder = Polynomial.mod(paddedData, this.genPoly);
        const start = this.degree - remainder.length;
        if (start > 0) {
          const buff = new Uint8Array(this.degree);
          buff.set(remainder, start);
          return buff;
        }
        return remainder;
      };
      module2.exports = ReedSolomonEncoder;
    }
  });

  // node_modules/qrcode/lib/core/version-check.js
  var require_version_check = __commonJS({
    "node_modules/qrcode/lib/core/version-check.js"(exports2) {
      exports2.isValid = function isValid(version) {
        return !isNaN(version) && version >= 1 && version <= 40;
      };
    }
  });

  // node_modules/qrcode/lib/core/regex.js
  var require_regex = __commonJS({
    "node_modules/qrcode/lib/core/regex.js"(exports2) {
      var numeric = "[0-9]+";
      var alphanumeric = "[A-Z $%*+\\-./:]+";
      var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
      kanji = kanji.replace(/u/g, "\\u");
      var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
      exports2.KANJI = new RegExp(kanji, "g");
      exports2.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
      exports2.BYTE = new RegExp(byte, "g");
      exports2.NUMERIC = new RegExp(numeric, "g");
      exports2.ALPHANUMERIC = new RegExp(alphanumeric, "g");
      var TEST_KANJI = new RegExp("^" + kanji + "$");
      var TEST_NUMERIC = new RegExp("^" + numeric + "$");
      var TEST_ALPHANUMERIC = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
      exports2.testKanji = function testKanji(str) {
        return TEST_KANJI.test(str);
      };
      exports2.testNumeric = function testNumeric(str) {
        return TEST_NUMERIC.test(str);
      };
      exports2.testAlphanumeric = function testAlphanumeric(str) {
        return TEST_ALPHANUMERIC.test(str);
      };
    }
  });

  // node_modules/qrcode/lib/core/mode.js
  var require_mode = __commonJS({
    "node_modules/qrcode/lib/core/mode.js"(exports2) {
      var VersionCheck = require_version_check();
      var Regex = require_regex();
      exports2.NUMERIC = {
        id: "Numeric",
        bit: 1 << 0,
        ccBits: [10, 12, 14]
      };
      exports2.ALPHANUMERIC = {
        id: "Alphanumeric",
        bit: 1 << 1,
        ccBits: [9, 11, 13]
      };
      exports2.BYTE = {
        id: "Byte",
        bit: 1 << 2,
        ccBits: [8, 16, 16]
      };
      exports2.KANJI = {
        id: "Kanji",
        bit: 1 << 3,
        ccBits: [8, 10, 12]
      };
      exports2.MIXED = {
        bit: -1
      };
      exports2.getCharCountIndicator = function getCharCountIndicator(mode, version) {
        if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
        if (!VersionCheck.isValid(version)) {
          throw new Error("Invalid version: " + version);
        }
        if (version >= 1 && version < 10) return mode.ccBits[0];
        else if (version < 27) return mode.ccBits[1];
        return mode.ccBits[2];
      };
      exports2.getBestModeForData = function getBestModeForData(dataStr) {
        if (Regex.testNumeric(dataStr)) return exports2.NUMERIC;
        else if (Regex.testAlphanumeric(dataStr)) return exports2.ALPHANUMERIC;
        else if (Regex.testKanji(dataStr)) return exports2.KANJI;
        else return exports2.BYTE;
      };
      exports2.toString = function toString(mode) {
        if (mode && mode.id) return mode.id;
        throw new Error("Invalid mode");
      };
      exports2.isValid = function isValid(mode) {
        return mode && mode.bit && mode.ccBits;
      };
      function fromString(string) {
        if (typeof string !== "string") {
          throw new Error("Param is not a string");
        }
        const lcStr = string.toLowerCase();
        switch (lcStr) {
          case "numeric":
            return exports2.NUMERIC;
          case "alphanumeric":
            return exports2.ALPHANUMERIC;
          case "kanji":
            return exports2.KANJI;
          case "byte":
            return exports2.BYTE;
          default:
            throw new Error("Unknown mode: " + string);
        }
      }
      exports2.from = function from(value, defaultValue) {
        if (exports2.isValid(value)) {
          return value;
        }
        try {
          return fromString(value);
        } catch (e) {
          return defaultValue;
        }
      };
    }
  });

  // node_modules/qrcode/lib/core/version.js
  var require_version = __commonJS({
    "node_modules/qrcode/lib/core/version.js"(exports2) {
      var Utils = require_utils();
      var ECCode = require_error_correction_code();
      var ECLevel = require_error_correction_level();
      var Mode = require_mode();
      var VersionCheck = require_version_check();
      var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
      var G18_BCH = Utils.getBCHDigit(G18);
      function getBestVersionForDataLength(mode, length, errorCorrectionLevel) {
        for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
          if (length <= exports2.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
            return currentVersion;
          }
        }
        return void 0;
      }
      function getReservedBitsCount(mode, version) {
        return Mode.getCharCountIndicator(mode, version) + 4;
      }
      function getTotalBitsFromDataArray(segments, version) {
        let totalBits = 0;
        segments.forEach(function(data) {
          const reservedBits = getReservedBitsCount(data.mode, version);
          totalBits += reservedBits + data.getBitsLength();
        });
        return totalBits;
      }
      function getBestVersionForMixedData(segments, errorCorrectionLevel) {
        for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
          const length = getTotalBitsFromDataArray(segments, currentVersion);
          if (length <= exports2.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
            return currentVersion;
          }
        }
        return void 0;
      }
      exports2.from = function from(value, defaultValue) {
        if (VersionCheck.isValid(value)) {
          return parseInt(value, 10);
        }
        return defaultValue;
      };
      exports2.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
        if (!VersionCheck.isValid(version)) {
          throw new Error("Invalid QR Code version");
        }
        if (typeof mode === "undefined") mode = Mode.BYTE;
        const totalCodewords = Utils.getSymbolTotalCodewords(version);
        const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
        const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
        if (mode === Mode.MIXED) return dataTotalCodewordsBits;
        const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
        switch (mode) {
          case Mode.NUMERIC:
            return Math.floor(usableBits / 10 * 3);
          case Mode.ALPHANUMERIC:
            return Math.floor(usableBits / 11 * 2);
          case Mode.KANJI:
            return Math.floor(usableBits / 13);
          case Mode.BYTE:
          default:
            return Math.floor(usableBits / 8);
        }
      };
      exports2.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
        let seg;
        const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
        if (Array.isArray(data)) {
          if (data.length > 1) {
            return getBestVersionForMixedData(data, ecl);
          }
          if (data.length === 0) {
            return 1;
          }
          seg = data[0];
        } else {
          seg = data;
        }
        return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
      };
      exports2.getEncodedBits = function getEncodedBits(version) {
        if (!VersionCheck.isValid(version) || version < 7) {
          throw new Error("Invalid QR Code version");
        }
        let d = version << 12;
        while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
          d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
        }
        return version << 12 | d;
      };
    }
  });

  // node_modules/qrcode/lib/core/format-info.js
  var require_format_info = __commonJS({
    "node_modules/qrcode/lib/core/format-info.js"(exports2) {
      var Utils = require_utils();
      var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
      var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
      var G15_BCH = Utils.getBCHDigit(G15);
      exports2.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
        const data = errorCorrectionLevel.bit << 3 | mask;
        let d = data << 10;
        while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
          d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
        }
        return (data << 10 | d) ^ G15_MASK;
      };
    }
  });

  // node_modules/qrcode/lib/core/numeric-data.js
  var require_numeric_data = __commonJS({
    "node_modules/qrcode/lib/core/numeric-data.js"(exports2, module2) {
      var Mode = require_mode();
      function NumericData(data) {
        this.mode = Mode.NUMERIC;
        this.data = data.toString();
      }
      NumericData.getBitsLength = function getBitsLength(length) {
        return 10 * Math.floor(length / 3) + (length % 3 ? length % 3 * 3 + 1 : 0);
      };
      NumericData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      NumericData.prototype.getBitsLength = function getBitsLength() {
        return NumericData.getBitsLength(this.data.length);
      };
      NumericData.prototype.write = function write(bitBuffer) {
        let i, group, value;
        for (i = 0; i + 3 <= this.data.length; i += 3) {
          group = this.data.substr(i, 3);
          value = parseInt(group, 10);
          bitBuffer.put(value, 10);
        }
        const remainingNum = this.data.length - i;
        if (remainingNum > 0) {
          group = this.data.substr(i);
          value = parseInt(group, 10);
          bitBuffer.put(value, remainingNum * 3 + 1);
        }
      };
      module2.exports = NumericData;
    }
  });

  // node_modules/qrcode/lib/core/alphanumeric-data.js
  var require_alphanumeric_data = __commonJS({
    "node_modules/qrcode/lib/core/alphanumeric-data.js"(exports2, module2) {
      var Mode = require_mode();
      var ALPHA_NUM_CHARS = [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
        " ",
        "$",
        "%",
        "*",
        "+",
        "-",
        ".",
        "/",
        ":"
      ];
      function AlphanumericData(data) {
        this.mode = Mode.ALPHANUMERIC;
        this.data = data;
      }
      AlphanumericData.getBitsLength = function getBitsLength(length) {
        return 11 * Math.floor(length / 2) + 6 * (length % 2);
      };
      AlphanumericData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      AlphanumericData.prototype.getBitsLength = function getBitsLength() {
        return AlphanumericData.getBitsLength(this.data.length);
      };
      AlphanumericData.prototype.write = function write(bitBuffer) {
        let i;
        for (i = 0; i + 2 <= this.data.length; i += 2) {
          let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45;
          value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1]);
          bitBuffer.put(value, 11);
        }
        if (this.data.length % 2) {
          bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6);
        }
      };
      module2.exports = AlphanumericData;
    }
  });

  // node_modules/qrcode/lib/core/byte-data.js
  var require_byte_data = __commonJS({
    "node_modules/qrcode/lib/core/byte-data.js"(exports2, module2) {
      var Mode = require_mode();
      function ByteData(data) {
        this.mode = Mode.BYTE;
        if (typeof data === "string") {
          this.data = new TextEncoder().encode(data);
        } else {
          this.data = new Uint8Array(data);
        }
      }
      ByteData.getBitsLength = function getBitsLength(length) {
        return length * 8;
      };
      ByteData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      ByteData.prototype.getBitsLength = function getBitsLength() {
        return ByteData.getBitsLength(this.data.length);
      };
      ByteData.prototype.write = function(bitBuffer) {
        for (let i = 0, l = this.data.length; i < l; i++) {
          bitBuffer.put(this.data[i], 8);
        }
      };
      module2.exports = ByteData;
    }
  });

  // node_modules/qrcode/lib/core/kanji-data.js
  var require_kanji_data = __commonJS({
    "node_modules/qrcode/lib/core/kanji-data.js"(exports2, module2) {
      var Mode = require_mode();
      var Utils = require_utils();
      function KanjiData(data) {
        this.mode = Mode.KANJI;
        this.data = data;
      }
      KanjiData.getBitsLength = function getBitsLength(length) {
        return length * 13;
      };
      KanjiData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      KanjiData.prototype.getBitsLength = function getBitsLength() {
        return KanjiData.getBitsLength(this.data.length);
      };
      KanjiData.prototype.write = function(bitBuffer) {
        let i;
        for (i = 0; i < this.data.length; i++) {
          let value = Utils.toSJIS(this.data[i]);
          if (value >= 33088 && value <= 40956) {
            value -= 33088;
          } else if (value >= 57408 && value <= 60351) {
            value -= 49472;
          } else {
            throw new Error(
              "Invalid SJIS character: " + this.data[i] + "\nMake sure your charset is UTF-8"
            );
          }
          value = (value >>> 8 & 255) * 192 + (value & 255);
          bitBuffer.put(value, 13);
        }
      };
      module2.exports = KanjiData;
    }
  });

  // node_modules/dijkstrajs/dijkstra.js
  var require_dijkstra = __commonJS({
    "node_modules/dijkstrajs/dijkstra.js"(exports2, module2) {
      "use strict";
      var dijkstra = {
        single_source_shortest_paths: function(graph, s, d) {
          var predecessors = {};
          var costs = {};
          costs[s] = 0;
          var open = dijkstra.PriorityQueue.make();
          open.push(s, 0);
          var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
          while (!open.empty()) {
            closest = open.pop();
            u = closest.value;
            cost_of_s_to_u = closest.cost;
            adjacent_nodes = graph[u] || {};
            for (v in adjacent_nodes) {
              if (adjacent_nodes.hasOwnProperty(v)) {
                cost_of_e = adjacent_nodes[v];
                cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
                cost_of_s_to_v = costs[v];
                first_visit = typeof costs[v] === "undefined";
                if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
                  costs[v] = cost_of_s_to_u_plus_cost_of_e;
                  open.push(v, cost_of_s_to_u_plus_cost_of_e);
                  predecessors[v] = u;
                }
              }
            }
          }
          if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
            var msg = ["Could not find a path from ", s, " to ", d, "."].join("");
            throw new Error(msg);
          }
          return predecessors;
        },
        extract_shortest_path_from_predecessor_list: function(predecessors, d) {
          var nodes = [];
          var u = d;
          var predecessor;
          while (u) {
            nodes.push(u);
            predecessor = predecessors[u];
            u = predecessors[u];
          }
          nodes.reverse();
          return nodes;
        },
        find_path: function(graph, s, d) {
          var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
          return dijkstra.extract_shortest_path_from_predecessor_list(
            predecessors,
            d
          );
        },
        /**
         * A very naive priority queue implementation.
         */
        PriorityQueue: {
          make: function(opts) {
            var T = dijkstra.PriorityQueue, t = {}, key;
            opts = opts || {};
            for (key in T) {
              if (T.hasOwnProperty(key)) {
                t[key] = T[key];
              }
            }
            t.queue = [];
            t.sorter = opts.sorter || T.default_sorter;
            return t;
          },
          default_sorter: function(a, b) {
            return a.cost - b.cost;
          },
          /**
           * Add a new item to the queue and ensure the highest priority element
           * is at the front of the queue.
           */
          push: function(value, cost) {
            var item = { value, cost };
            this.queue.push(item);
            this.queue.sort(this.sorter);
          },
          /**
           * Return the highest priority element in the queue.
           */
          pop: function() {
            return this.queue.shift();
          },
          empty: function() {
            return this.queue.length === 0;
          }
        }
      };
      if (typeof module2 !== "undefined") {
        module2.exports = dijkstra;
      }
    }
  });

  // node_modules/qrcode/lib/core/segments.js
  var require_segments = __commonJS({
    "node_modules/qrcode/lib/core/segments.js"(exports2) {
      var Mode = require_mode();
      var NumericData = require_numeric_data();
      var AlphanumericData = require_alphanumeric_data();
      var ByteData = require_byte_data();
      var KanjiData = require_kanji_data();
      var Regex = require_regex();
      var Utils = require_utils();
      var dijkstra = require_dijkstra();
      function getStringByteLength(str) {
        return unescape(encodeURIComponent(str)).length;
      }
      function getSegments(regex, mode, str) {
        const segments = [];
        let result;
        while ((result = regex.exec(str)) !== null) {
          segments.push({
            data: result[0],
            index: result.index,
            mode,
            length: result[0].length
          });
        }
        return segments;
      }
      function getSegmentsFromString(dataStr) {
        const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
        const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
        let byteSegs;
        let kanjiSegs;
        if (Utils.isKanjiModeEnabled()) {
          byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
          kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
        } else {
          byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
          kanjiSegs = [];
        }
        const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs);
        return segs.sort(function(s1, s2) {
          return s1.index - s2.index;
        }).map(function(obj) {
          return {
            data: obj.data,
            mode: obj.mode,
            length: obj.length
          };
        });
      }
      function getSegmentBitsLength(length, mode) {
        switch (mode) {
          case Mode.NUMERIC:
            return NumericData.getBitsLength(length);
          case Mode.ALPHANUMERIC:
            return AlphanumericData.getBitsLength(length);
          case Mode.KANJI:
            return KanjiData.getBitsLength(length);
          case Mode.BYTE:
            return ByteData.getBitsLength(length);
        }
      }
      function mergeSegments(segs) {
        return segs.reduce(function(acc, curr) {
          const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
          if (prevSeg && prevSeg.mode === curr.mode) {
            acc[acc.length - 1].data += curr.data;
            return acc;
          }
          acc.push(curr);
          return acc;
        }, []);
      }
      function buildNodes(segs) {
        const nodes = [];
        for (let i = 0; i < segs.length; i++) {
          const seg = segs[i];
          switch (seg.mode) {
            case Mode.NUMERIC:
              nodes.push([
                seg,
                { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
                { data: seg.data, mode: Mode.BYTE, length: seg.length }
              ]);
              break;
            case Mode.ALPHANUMERIC:
              nodes.push([
                seg,
                { data: seg.data, mode: Mode.BYTE, length: seg.length }
              ]);
              break;
            case Mode.KANJI:
              nodes.push([
                seg,
                { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
              ]);
              break;
            case Mode.BYTE:
              nodes.push([
                { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
              ]);
          }
        }
        return nodes;
      }
      function buildGraph(nodes, version) {
        const table = {};
        const graph = { start: {} };
        let prevNodeIds = ["start"];
        for (let i = 0; i < nodes.length; i++) {
          const nodeGroup = nodes[i];
          const currentNodeIds = [];
          for (let j = 0; j < nodeGroup.length; j++) {
            const node = nodeGroup[j];
            const key = "" + i + j;
            currentNodeIds.push(key);
            table[key] = { node, lastCount: 0 };
            graph[key] = {};
            for (let n = 0; n < prevNodeIds.length; n++) {
              const prevNodeId = prevNodeIds[n];
              if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
                graph[prevNodeId][key] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
                table[prevNodeId].lastCount += node.length;
              } else {
                if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
                graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
              }
            }
          }
          prevNodeIds = currentNodeIds;
        }
        for (let n = 0; n < prevNodeIds.length; n++) {
          graph[prevNodeIds[n]].end = 0;
        }
        return { map: graph, table };
      }
      function buildSingleSegment(data, modesHint) {
        let mode;
        const bestMode = Mode.getBestModeForData(data);
        mode = Mode.from(modesHint, bestMode);
        if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
          throw new Error('"' + data + '" cannot be encoded with mode ' + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
        }
        if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
          mode = Mode.BYTE;
        }
        switch (mode) {
          case Mode.NUMERIC:
            return new NumericData(data);
          case Mode.ALPHANUMERIC:
            return new AlphanumericData(data);
          case Mode.KANJI:
            return new KanjiData(data);
          case Mode.BYTE:
            return new ByteData(data);
        }
      }
      exports2.fromArray = function fromArray(array) {
        return array.reduce(function(acc, seg) {
          if (typeof seg === "string") {
            acc.push(buildSingleSegment(seg, null));
          } else if (seg.data) {
            acc.push(buildSingleSegment(seg.data, seg.mode));
          }
          return acc;
        }, []);
      };
      exports2.fromString = function fromString(data, version) {
        const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled());
        const nodes = buildNodes(segs);
        const graph = buildGraph(nodes, version);
        const path = dijkstra.find_path(graph.map, "start", "end");
        const optimizedSegs = [];
        for (let i = 1; i < path.length - 1; i++) {
          optimizedSegs.push(graph.table[path[i]].node);
        }
        return exports2.fromArray(mergeSegments(optimizedSegs));
      };
      exports2.rawSplit = function rawSplit(data) {
        return exports2.fromArray(
          getSegmentsFromString(data, Utils.isKanjiModeEnabled())
        );
      };
    }
  });

  // node_modules/qrcode/lib/core/qrcode.js
  var require_qrcode = __commonJS({
    "node_modules/qrcode/lib/core/qrcode.js"(exports2) {
      var Utils = require_utils();
      var ECLevel = require_error_correction_level();
      var BitBuffer = require_bit_buffer();
      var BitMatrix = require_bit_matrix();
      var AlignmentPattern = require_alignment_pattern();
      var FinderPattern = require_finder_pattern();
      var MaskPattern = require_mask_pattern();
      var ECCode = require_error_correction_code();
      var ReedSolomonEncoder = require_reed_solomon_encoder();
      var Version = require_version();
      var FormatInfo = require_format_info();
      var Mode = require_mode();
      var Segments = require_segments();
      function setupFinderPattern(matrix, version) {
        const size = matrix.size;
        const pos = FinderPattern.getPositions(version);
        for (let i = 0; i < pos.length; i++) {
          const row = pos[i][0];
          const col = pos[i][1];
          for (let r = -1; r <= 7; r++) {
            if (row + r <= -1 || size <= row + r) continue;
            for (let c = -1; c <= 7; c++) {
              if (col + c <= -1 || size <= col + c) continue;
              if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) {
                matrix.set(row + r, col + c, true, true);
              } else {
                matrix.set(row + r, col + c, false, true);
              }
            }
          }
        }
      }
      function setupTimingPattern(matrix) {
        const size = matrix.size;
        for (let r = 8; r < size - 8; r++) {
          const value = r % 2 === 0;
          matrix.set(r, 6, value, true);
          matrix.set(6, r, value, true);
        }
      }
      function setupAlignmentPattern(matrix, version) {
        const pos = AlignmentPattern.getPositions(version);
        for (let i = 0; i < pos.length; i++) {
          const row = pos[i][0];
          const col = pos[i][1];
          for (let r = -2; r <= 2; r++) {
            for (let c = -2; c <= 2; c++) {
              if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) {
                matrix.set(row + r, col + c, true, true);
              } else {
                matrix.set(row + r, col + c, false, true);
              }
            }
          }
        }
      }
      function setupVersionInfo(matrix, version) {
        const size = matrix.size;
        const bits = Version.getEncodedBits(version);
        let row, col, mod;
        for (let i = 0; i < 18; i++) {
          row = Math.floor(i / 3);
          col = i % 3 + size - 8 - 3;
          mod = (bits >> i & 1) === 1;
          matrix.set(row, col, mod, true);
          matrix.set(col, row, mod, true);
        }
      }
      function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
        const size = matrix.size;
        const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
        let i, mod;
        for (i = 0; i < 15; i++) {
          mod = (bits >> i & 1) === 1;
          if (i < 6) {
            matrix.set(i, 8, mod, true);
          } else if (i < 8) {
            matrix.set(i + 1, 8, mod, true);
          } else {
            matrix.set(size - 15 + i, 8, mod, true);
          }
          if (i < 8) {
            matrix.set(8, size - i - 1, mod, true);
          } else if (i < 9) {
            matrix.set(8, 15 - i - 1 + 1, mod, true);
          } else {
            matrix.set(8, 15 - i - 1, mod, true);
          }
        }
        matrix.set(size - 8, 8, 1, true);
      }
      function setupData(matrix, data) {
        const size = matrix.size;
        let inc = -1;
        let row = size - 1;
        let bitIndex = 7;
        let byteIndex = 0;
        for (let col = size - 1; col > 0; col -= 2) {
          if (col === 6) col--;
          while (true) {
            for (let c = 0; c < 2; c++) {
              if (!matrix.isReserved(row, col - c)) {
                let dark = false;
                if (byteIndex < data.length) {
                  dark = (data[byteIndex] >>> bitIndex & 1) === 1;
                }
                matrix.set(row, col - c, dark);
                bitIndex--;
                if (bitIndex === -1) {
                  byteIndex++;
                  bitIndex = 7;
                }
              }
            }
            row += inc;
            if (row < 0 || size <= row) {
              row -= inc;
              inc = -inc;
              break;
            }
          }
        }
      }
      function createData(version, errorCorrectionLevel, segments) {
        const buffer = new BitBuffer();
        segments.forEach(function(data) {
          buffer.put(data.mode.bit, 4);
          buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
          data.write(buffer);
        });
        const totalCodewords = Utils.getSymbolTotalCodewords(version);
        const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
        const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
        if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
          buffer.put(0, 4);
        }
        while (buffer.getLengthInBits() % 8 !== 0) {
          buffer.putBit(0);
        }
        const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
        for (let i = 0; i < remainingByte; i++) {
          buffer.put(i % 2 ? 17 : 236, 8);
        }
        return createCodewords(buffer, version, errorCorrectionLevel);
      }
      function createCodewords(bitBuffer, version, errorCorrectionLevel) {
        const totalCodewords = Utils.getSymbolTotalCodewords(version);
        const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
        const dataTotalCodewords = totalCodewords - ecTotalCodewords;
        const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
        const blocksInGroup2 = totalCodewords % ecTotalBlocks;
        const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
        const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
        const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
        const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
        const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
        const rs = new ReedSolomonEncoder(ecCount);
        let offset = 0;
        const dcData = new Array(ecTotalBlocks);
        const ecData = new Array(ecTotalBlocks);
        let maxDataSize = 0;
        const buffer = new Uint8Array(bitBuffer.buffer);
        for (let b = 0; b < ecTotalBlocks; b++) {
          const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
          dcData[b] = buffer.slice(offset, offset + dataSize);
          ecData[b] = rs.encode(dcData[b]);
          offset += dataSize;
          maxDataSize = Math.max(maxDataSize, dataSize);
        }
        const data = new Uint8Array(totalCodewords);
        let index = 0;
        let i, r;
        for (i = 0; i < maxDataSize; i++) {
          for (r = 0; r < ecTotalBlocks; r++) {
            if (i < dcData[r].length) {
              data[index++] = dcData[r][i];
            }
          }
        }
        for (i = 0; i < ecCount; i++) {
          for (r = 0; r < ecTotalBlocks; r++) {
            data[index++] = ecData[r][i];
          }
        }
        return data;
      }
      function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
        let segments;
        if (Array.isArray(data)) {
          segments = Segments.fromArray(data);
        } else if (typeof data === "string") {
          let estimatedVersion = version;
          if (!estimatedVersion) {
            const rawSegments = Segments.rawSplit(data);
            estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
          }
          segments = Segments.fromString(data, estimatedVersion || 40);
        } else {
          throw new Error("Invalid data");
        }
        const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
        if (!bestVersion) {
          throw new Error("The amount of data is too big to be stored in a QR Code");
        }
        if (!version) {
          version = bestVersion;
        } else if (version < bestVersion) {
          throw new Error(
            "\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n"
          );
        }
        const dataBits = createData(version, errorCorrectionLevel, segments);
        const moduleCount = Utils.getSymbolSize(version);
        const modules = new BitMatrix(moduleCount);
        setupFinderPattern(modules, version);
        setupTimingPattern(modules);
        setupAlignmentPattern(modules, version);
        setupFormatInfo(modules, errorCorrectionLevel, 0);
        if (version >= 7) {
          setupVersionInfo(modules, version);
        }
        setupData(modules, dataBits);
        if (isNaN(maskPattern)) {
          maskPattern = MaskPattern.getBestMask(
            modules,
            setupFormatInfo.bind(null, modules, errorCorrectionLevel)
          );
        }
        MaskPattern.applyMask(maskPattern, modules);
        setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
        return {
          modules,
          version,
          errorCorrectionLevel,
          maskPattern,
          segments
        };
      }
      exports2.create = function create(data, options) {
        if (typeof data === "undefined" || data === "") {
          throw new Error("No input text");
        }
        let errorCorrectionLevel = ECLevel.M;
        let version;
        let mask;
        if (typeof options !== "undefined") {
          errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
          version = Version.from(options.version);
          mask = MaskPattern.from(options.maskPattern);
          if (options.toSJISFunc) {
            Utils.setToSJISFunction(options.toSJISFunc);
          }
        }
        return createSymbol(data, version, errorCorrectionLevel, mask);
      };
    }
  });

  // nativeBridge/platforms.mjs
  var platforms_exports = {};
  __export(platforms_exports, {
    pollProviderLogin: () => pollProviderLogin2,
    readLibrary: () => readLibrary,
    readTracks: () => readTracks,
    resolvePlayback: () => resolvePlayback,
    startProviderLogin: () => startProviderLogin2
  });

  // nativeBridge/vendor/crypto-es.mjs
  var module = { exports: {} };
  var exports = module.exports;
  (function(root, factory) {
    if (typeof exports === "object") {
      module.exports = exports = factory();
    } else if (typeof define === "function" && define.amd) {
      define([], factory);
    } else {
      root.CryptoJS = factory();
    }
  })(void 0, function() {
    var CryptoJS = CryptoJS || (function(Math2, undefined2) {
      var crypto;
      if (typeof window !== "undefined" && window.crypto) {
        crypto = window.crypto;
      }
      if (typeof self !== "undefined" && self.crypto) {
        crypto = self.crypto;
      }
      if (typeof globalThis !== "undefined" && globalThis.crypto) {
        crypto = globalThis.crypto;
      }
      if (!crypto && typeof window !== "undefined" && window.msCrypto) {
        crypto = window.msCrypto;
      }
      if (!crypto && typeof global !== "undefined" && global.crypto) {
        crypto = global.crypto;
      }
      if (!crypto && typeof __require === "function") {
        try {
          crypto = __require("crypto");
        } catch (err) {
        }
      }
      var cryptoSecureRandomInt = function() {
        if (crypto) {
          if (typeof crypto.getRandomValues === "function") {
            try {
              return crypto.getRandomValues(new Uint32Array(1))[0];
            } catch (err) {
            }
          }
          if (typeof crypto.randomBytes === "function") {
            try {
              return crypto.randomBytes(4).readInt32LE();
            } catch (err) {
            }
          }
        }
        throw new Error("Native crypto module could not be used to get secure random number.");
      };
      var create = Object.create || /* @__PURE__ */ (function() {
        function F() {
        }
        return function(obj) {
          var subtype;
          F.prototype = obj;
          subtype = new F();
          F.prototype = null;
          return subtype;
        };
      })();
      var C = {};
      var C_lib = C.lib = {};
      var Base = C_lib.Base = /* @__PURE__ */ (function() {
        return {
          /**
           * Creates a new object that inherits from this object.
           *
           * @param {Object} overrides Properties to copy into the new object.
           *
           * @return {Object} The new object.
           *
           * @static
           *
           * @example
           *
           *     var MyType = CryptoJS.lib.Base.extend({
           *         field: 'value',
           *
           *         method: function () {
           *         }
           *     });
           */
          extend: function(overrides) {
            var subtype = create(this);
            if (overrides) {
              subtype.mixIn(overrides);
            }
            if (!subtype.hasOwnProperty("init") || this.init === subtype.init) {
              subtype.init = function() {
                subtype.$super.init.apply(this, arguments);
              };
            }
            subtype.init.prototype = subtype;
            subtype.$super = this;
            return subtype;
          },
          /**
           * Extends this object and runs the init method.
           * Arguments to create() will be passed to init().
           *
           * @return {Object} The new object.
           *
           * @static
           *
           * @example
           *
           *     var instance = MyType.create();
           */
          create: function() {
            var instance = this.extend();
            instance.init.apply(instance, arguments);
            return instance;
          },
          /**
           * Initializes a newly created object.
           * Override this method to add some logic when your objects are created.
           *
           * @example
           *
           *     var MyType = CryptoJS.lib.Base.extend({
           *         init: function () {
           *             // ...
           *         }
           *     });
           */
          init: function() {
          },
          /**
           * Copies properties into this object.
           *
           * @param {Object} properties The properties to mix in.
           *
           * @example
           *
           *     MyType.mixIn({
           *         field: 'value'
           *     });
           */
          mixIn: function(properties) {
            for (var propertyName in properties) {
              if (properties.hasOwnProperty(propertyName)) {
                this[propertyName] = properties[propertyName];
              }
            }
            if (properties.hasOwnProperty("toString")) {
              this.toString = properties.toString;
            }
          },
          /**
           * Creates a copy of this object.
           *
           * @return {Object} The clone.
           *
           * @example
           *
           *     var clone = instance.clone();
           */
          clone: function() {
            return this.init.prototype.extend(this);
          }
        };
      })();
      var WordArray = C_lib.WordArray = Base.extend({
        /**
         * Initializes a newly created word array.
         *
         * @param {Array} words (Optional) An array of 32-bit words.
         * @param {number} sigBytes (Optional) The number of significant bytes in the words.
         *
         * @example
         *
         *     var wordArray = CryptoJS.lib.WordArray.create();
         *     var wordArray = CryptoJS.lib.WordArray.create([0x00010203, 0x04050607]);
         *     var wordArray = CryptoJS.lib.WordArray.create([0x00010203, 0x04050607], 6);
         */
        init: function(words, sigBytes) {
          words = this.words = words || [];
          if (sigBytes != undefined2) {
            this.sigBytes = sigBytes;
          } else {
            this.sigBytes = words.length * 4;
          }
        },
        /**
         * Converts this word array to a string.
         *
         * @param {Encoder} encoder (Optional) The encoding strategy to use. Default: CryptoJS.enc.Hex
         *
         * @return {string} The stringified word array.
         *
         * @example
         *
         *     var string = wordArray + '';
         *     var string = wordArray.toString();
         *     var string = wordArray.toString(CryptoJS.enc.Utf8);
         */
        toString: function(encoder) {
          return (encoder || Hex).stringify(this);
        },
        /**
         * Concatenates a word array to this word array.
         *
         * @param {WordArray} wordArray The word array to append.
         *
         * @return {WordArray} This word array.
         *
         * @example
         *
         *     wordArray1.concat(wordArray2);
         */
        concat: function(wordArray) {
          var thisWords = this.words;
          var thatWords = wordArray.words;
          var thisSigBytes = this.sigBytes;
          var thatSigBytes = wordArray.sigBytes;
          this.clamp();
          if (thisSigBytes % 4) {
            for (var i = 0; i < thatSigBytes; i++) {
              var thatByte = thatWords[i >>> 2] >>> 24 - i % 4 * 8 & 255;
              thisWords[thisSigBytes + i >>> 2] |= thatByte << 24 - (thisSigBytes + i) % 4 * 8;
            }
          } else {
            for (var j = 0; j < thatSigBytes; j += 4) {
              thisWords[thisSigBytes + j >>> 2] = thatWords[j >>> 2];
            }
          }
          this.sigBytes += thatSigBytes;
          return this;
        },
        /**
         * Removes insignificant bits.
         *
         * @example
         *
         *     wordArray.clamp();
         */
        clamp: function() {
          var words = this.words;
          var sigBytes = this.sigBytes;
          words[sigBytes >>> 2] &= 4294967295 << 32 - sigBytes % 4 * 8;
          words.length = Math2.ceil(sigBytes / 4);
        },
        /**
         * Creates a copy of this word array.
         *
         * @return {WordArray} The clone.
         *
         * @example
         *
         *     var clone = wordArray.clone();
         */
        clone: function() {
          var clone = Base.clone.call(this);
          clone.words = this.words.slice(0);
          return clone;
        },
        /**
         * Creates a word array filled with random bytes.
         *
         * @param {number} nBytes The number of random bytes to generate.
         *
         * @return {WordArray} The random word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.lib.WordArray.random(16);
         */
        random: function(nBytes) {
          var words = [];
          for (var i = 0; i < nBytes; i += 4) {
            words.push(cryptoSecureRandomInt());
          }
          return new WordArray.init(words, nBytes);
        }
      });
      var C_enc = C.enc = {};
      var Hex = C_enc.Hex = {
        /**
         * Converts a word array to a hex string.
         *
         * @param {WordArray} wordArray The word array.
         *
         * @return {string} The hex string.
         *
         * @static
         *
         * @example
         *
         *     var hexString = CryptoJS.enc.Hex.stringify(wordArray);
         */
        stringify: function(wordArray) {
          var words = wordArray.words;
          var sigBytes = wordArray.sigBytes;
          var hexChars = [];
          for (var i = 0; i < sigBytes; i++) {
            var bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
            hexChars.push((bite >>> 4).toString(16));
            hexChars.push((bite & 15).toString(16));
          }
          return hexChars.join("");
        },
        /**
         * Converts a hex string to a word array.
         *
         * @param {string} hexStr The hex string.
         *
         * @return {WordArray} The word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.enc.Hex.parse(hexString);
         */
        parse: function(hexStr) {
          var hexStrLength = hexStr.length;
          var words = [];
          for (var i = 0; i < hexStrLength; i += 2) {
            words[i >>> 3] |= parseInt(hexStr.substr(i, 2), 16) << 24 - i % 8 * 4;
          }
          return new WordArray.init(words, hexStrLength / 2);
        }
      };
      var Latin1 = C_enc.Latin1 = {
        /**
         * Converts a word array to a Latin1 string.
         *
         * @param {WordArray} wordArray The word array.
         *
         * @return {string} The Latin1 string.
         *
         * @static
         *
         * @example
         *
         *     var latin1String = CryptoJS.enc.Latin1.stringify(wordArray);
         */
        stringify: function(wordArray) {
          var words = wordArray.words;
          var sigBytes = wordArray.sigBytes;
          var latin1Chars = [];
          for (var i = 0; i < sigBytes; i++) {
            var bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
            latin1Chars.push(String.fromCharCode(bite));
          }
          return latin1Chars.join("");
        },
        /**
         * Converts a Latin1 string to a word array.
         *
         * @param {string} latin1Str The Latin1 string.
         *
         * @return {WordArray} The word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.enc.Latin1.parse(latin1String);
         */
        parse: function(latin1Str) {
          var latin1StrLength = latin1Str.length;
          var words = [];
          for (var i = 0; i < latin1StrLength; i++) {
            words[i >>> 2] |= (latin1Str.charCodeAt(i) & 255) << 24 - i % 4 * 8;
          }
          return new WordArray.init(words, latin1StrLength);
        }
      };
      var Utf8 = C_enc.Utf8 = {
        /**
         * Converts a word array to a UTF-8 string.
         *
         * @param {WordArray} wordArray The word array.
         *
         * @return {string} The UTF-8 string.
         *
         * @static
         *
         * @example
         *
         *     var utf8String = CryptoJS.enc.Utf8.stringify(wordArray);
         */
        stringify: function(wordArray) {
          try {
            return decodeURIComponent(escape(Latin1.stringify(wordArray)));
          } catch (e) {
            throw new Error("Malformed UTF-8 data");
          }
        },
        /**
         * Converts a UTF-8 string to a word array.
         *
         * @param {string} utf8Str The UTF-8 string.
         *
         * @return {WordArray} The word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.enc.Utf8.parse(utf8String);
         */
        parse: function(utf8Str) {
          return Latin1.parse(unescape(encodeURIComponent(utf8Str)));
        }
      };
      var BufferedBlockAlgorithm = C_lib.BufferedBlockAlgorithm = Base.extend({
        /**
         * Resets this block algorithm's data buffer to its initial state.
         *
         * @example
         *
         *     bufferedBlockAlgorithm.reset();
         */
        reset: function() {
          this._data = new WordArray.init();
          this._nDataBytes = 0;
        },
        /**
         * Adds new data to this block algorithm's buffer.
         *
         * @param {WordArray|string} data The data to append. Strings are converted to a WordArray using UTF-8.
         *
         * @example
         *
         *     bufferedBlockAlgorithm._append('data');
         *     bufferedBlockAlgorithm._append(wordArray);
         */
        _append: function(data) {
          if (typeof data == "string") {
            data = Utf8.parse(data);
          }
          this._data.concat(data);
          this._nDataBytes += data.sigBytes;
        },
        /**
         * Processes available data blocks.
         *
         * This method invokes _doProcessBlock(offset), which must be implemented by a concrete subtype.
         *
         * @param {boolean} doFlush Whether all blocks and partial blocks should be processed.
         *
         * @return {WordArray} The processed data.
         *
         * @example
         *
         *     var processedData = bufferedBlockAlgorithm._process();
         *     var processedData = bufferedBlockAlgorithm._process(!!'flush');
         */
        _process: function(doFlush) {
          var processedWords;
          var data = this._data;
          var dataWords = data.words;
          var dataSigBytes = data.sigBytes;
          var blockSize = this.blockSize;
          var blockSizeBytes = blockSize * 4;
          var nBlocksReady = dataSigBytes / blockSizeBytes;
          if (doFlush) {
            nBlocksReady = Math2.ceil(nBlocksReady);
          } else {
            nBlocksReady = Math2.max((nBlocksReady | 0) - this._minBufferSize, 0);
          }
          var nWordsReady = nBlocksReady * blockSize;
          var nBytesReady = Math2.min(nWordsReady * 4, dataSigBytes);
          if (nWordsReady) {
            for (var offset = 0; offset < nWordsReady; offset += blockSize) {
              this._doProcessBlock(dataWords, offset);
            }
            processedWords = dataWords.splice(0, nWordsReady);
            data.sigBytes -= nBytesReady;
          }
          return new WordArray.init(processedWords, nBytesReady);
        },
        /**
         * Creates a copy of this object.
         *
         * @return {Object} The clone.
         *
         * @example
         *
         *     var clone = bufferedBlockAlgorithm.clone();
         */
        clone: function() {
          var clone = Base.clone.call(this);
          clone._data = this._data.clone();
          return clone;
        },
        _minBufferSize: 0
      });
      var Hasher = C_lib.Hasher = BufferedBlockAlgorithm.extend({
        /**
         * Configuration options.
         */
        cfg: Base.extend(),
        /**
         * Initializes a newly created hasher.
         *
         * @param {Object} cfg (Optional) The configuration options to use for this hash computation.
         *
         * @example
         *
         *     var hasher = CryptoJS.algo.SHA256.create();
         */
        init: function(cfg) {
          this.cfg = this.cfg.extend(cfg);
          this.reset();
        },
        /**
         * Resets this hasher to its initial state.
         *
         * @example
         *
         *     hasher.reset();
         */
        reset: function() {
          BufferedBlockAlgorithm.reset.call(this);
          this._doReset();
        },
        /**
         * Updates this hasher with a message.
         *
         * @param {WordArray|string} messageUpdate The message to append.
         *
         * @return {Hasher} This hasher.
         *
         * @example
         *
         *     hasher.update('message');
         *     hasher.update(wordArray);
         */
        update: function(messageUpdate) {
          this._append(messageUpdate);
          this._process();
          return this;
        },
        /**
         * Finalizes the hash computation.
         * Note that the finalize operation is effectively a destructive, read-once operation.
         *
         * @param {WordArray|string} messageUpdate (Optional) A final message update.
         *
         * @return {WordArray} The hash.
         *
         * @example
         *
         *     var hash = hasher.finalize();
         *     var hash = hasher.finalize('message');
         *     var hash = hasher.finalize(wordArray);
         */
        finalize: function(messageUpdate) {
          if (messageUpdate) {
            this._append(messageUpdate);
          }
          var hash = this._doFinalize();
          return hash;
        },
        blockSize: 512 / 32,
        /**
         * Creates a shortcut function to a hasher's object interface.
         *
         * @param {Hasher} hasher The hasher to create a helper for.
         *
         * @return {Function} The shortcut function.
         *
         * @static
         *
         * @example
         *
         *     var SHA256 = CryptoJS.lib.Hasher._createHelper(CryptoJS.algo.SHA256);
         */
        _createHelper: function(hasher) {
          return function(message, cfg) {
            return new hasher.init(cfg).finalize(message);
          };
        },
        /**
         * Creates a shortcut function to the HMAC's object interface.
         *
         * @param {Hasher} hasher The hasher to use in this HMAC helper.
         *
         * @return {Function} The shortcut function.
         *
         * @static
         *
         * @example
         *
         *     var HmacSHA256 = CryptoJS.lib.Hasher._createHmacHelper(CryptoJS.algo.SHA256);
         */
        _createHmacHelper: function(hasher) {
          return function(message, key) {
            return new C_algo.HMAC.init(hasher, key).finalize(message);
          };
        }
      });
      var C_algo = C.algo = {};
      return C;
    })(Math);
    (function(undefined2) {
      var C = CryptoJS;
      var C_lib = C.lib;
      var Base = C_lib.Base;
      var X32WordArray = C_lib.WordArray;
      var C_x64 = C.x64 = {};
      var X64Word = C_x64.Word = Base.extend({
        /**
         * Initializes a newly created 64-bit word.
         *
         * @param {number} high The high 32 bits.
         * @param {number} low The low 32 bits.
         *
         * @example
         *
         *     var x64Word = CryptoJS.x64.Word.create(0x00010203, 0x04050607);
         */
        init: function(high, low) {
          this.high = high;
          this.low = low;
        }
        /**
         * Bitwise NOTs this word.
         *
         * @return {X64Word} A new x64-Word object after negating.
         *
         * @example
         *
         *     var negated = x64Word.not();
         */
        // not: function () {
        // var high = ~this.high;
        // var low = ~this.low;
        // return X64Word.create(high, low);
        // },
        /**
         * Bitwise ANDs this word with the passed word.
         *
         * @param {X64Word} word The x64-Word to AND with this word.
         *
         * @return {X64Word} A new x64-Word object after ANDing.
         *
         * @example
         *
         *     var anded = x64Word.and(anotherX64Word);
         */
        // and: function (word) {
        // var high = this.high & word.high;
        // var low = this.low & word.low;
        // return X64Word.create(high, low);
        // },
        /**
         * Bitwise ORs this word with the passed word.
         *
         * @param {X64Word} word The x64-Word to OR with this word.
         *
         * @return {X64Word} A new x64-Word object after ORing.
         *
         * @example
         *
         *     var ored = x64Word.or(anotherX64Word);
         */
        // or: function (word) {
        // var high = this.high | word.high;
        // var low = this.low | word.low;
        // return X64Word.create(high, low);
        // },
        /**
         * Bitwise XORs this word with the passed word.
         *
         * @param {X64Word} word The x64-Word to XOR with this word.
         *
         * @return {X64Word} A new x64-Word object after XORing.
         *
         * @example
         *
         *     var xored = x64Word.xor(anotherX64Word);
         */
        // xor: function (word) {
        // var high = this.high ^ word.high;
        // var low = this.low ^ word.low;
        // return X64Word.create(high, low);
        // },
        /**
         * Shifts this word n bits to the left.
         *
         * @param {number} n The number of bits to shift.
         *
         * @return {X64Word} A new x64-Word object after shifting.
         *
         * @example
         *
         *     var shifted = x64Word.shiftL(25);
         */
        // shiftL: function (n) {
        // if (n < 32) {
        // var high = (this.high << n) | (this.low >>> (32 - n));
        // var low = this.low << n;
        // } else {
        // var high = this.low << (n - 32);
        // var low = 0;
        // }
        // return X64Word.create(high, low);
        // },
        /**
         * Shifts this word n bits to the right.
         *
         * @param {number} n The number of bits to shift.
         *
         * @return {X64Word} A new x64-Word object after shifting.
         *
         * @example
         *
         *     var shifted = x64Word.shiftR(7);
         */
        // shiftR: function (n) {
        // if (n < 32) {
        // var low = (this.low >>> n) | (this.high << (32 - n));
        // var high = this.high >>> n;
        // } else {
        // var low = this.high >>> (n - 32);
        // var high = 0;
        // }
        // return X64Word.create(high, low);
        // },
        /**
         * Rotates this word n bits to the left.
         *
         * @param {number} n The number of bits to rotate.
         *
         * @return {X64Word} A new x64-Word object after rotating.
         *
         * @example
         *
         *     var rotated = x64Word.rotL(25);
         */
        // rotL: function (n) {
        // return this.shiftL(n).or(this.shiftR(64 - n));
        // },
        /**
         * Rotates this word n bits to the right.
         *
         * @param {number} n The number of bits to rotate.
         *
         * @return {X64Word} A new x64-Word object after rotating.
         *
         * @example
         *
         *     var rotated = x64Word.rotR(7);
         */
        // rotR: function (n) {
        // return this.shiftR(n).or(this.shiftL(64 - n));
        // },
        /**
         * Adds this word with the passed word.
         *
         * @param {X64Word} word The x64-Word to add with this word.
         *
         * @return {X64Word} A new x64-Word object after adding.
         *
         * @example
         *
         *     var added = x64Word.add(anotherX64Word);
         */
        // add: function (word) {
        // var low = (this.low + word.low) | 0;
        // var carry = (low >>> 0) < (this.low >>> 0) ? 1 : 0;
        // var high = (this.high + word.high + carry) | 0;
        // return X64Word.create(high, low);
        // }
      });
      var X64WordArray = C_x64.WordArray = Base.extend({
        /**
         * Initializes a newly created word array.
         *
         * @param {Array} words (Optional) An array of CryptoJS.x64.Word objects.
         * @param {number} sigBytes (Optional) The number of significant bytes in the words.
         *
         * @example
         *
         *     var wordArray = CryptoJS.x64.WordArray.create();
         *
         *     var wordArray = CryptoJS.x64.WordArray.create([
         *         CryptoJS.x64.Word.create(0x00010203, 0x04050607),
         *         CryptoJS.x64.Word.create(0x18191a1b, 0x1c1d1e1f)
         *     ]);
         *
         *     var wordArray = CryptoJS.x64.WordArray.create([
         *         CryptoJS.x64.Word.create(0x00010203, 0x04050607),
         *         CryptoJS.x64.Word.create(0x18191a1b, 0x1c1d1e1f)
         *     ], 10);
         */
        init: function(words, sigBytes) {
          words = this.words = words || [];
          if (sigBytes != undefined2) {
            this.sigBytes = sigBytes;
          } else {
            this.sigBytes = words.length * 8;
          }
        },
        /**
         * Converts this 64-bit word array to a 32-bit word array.
         *
         * @return {CryptoJS.lib.WordArray} This word array's data as a 32-bit word array.
         *
         * @example
         *
         *     var x32WordArray = x64WordArray.toX32();
         */
        toX32: function() {
          var x64Words = this.words;
          var x64WordsLength = x64Words.length;
          var x32Words = [];
          for (var i = 0; i < x64WordsLength; i++) {
            var x64Word = x64Words[i];
            x32Words.push(x64Word.high);
            x32Words.push(x64Word.low);
          }
          return X32WordArray.create(x32Words, this.sigBytes);
        },
        /**
         * Creates a copy of this word array.
         *
         * @return {X64WordArray} The clone.
         *
         * @example
         *
         *     var clone = x64WordArray.clone();
         */
        clone: function() {
          var clone = Base.clone.call(this);
          var words = clone.words = this.words.slice(0);
          var wordsLength = words.length;
          for (var i = 0; i < wordsLength; i++) {
            words[i] = words[i].clone();
          }
          return clone;
        }
      });
    })();
    (function() {
      if (typeof ArrayBuffer != "function") {
        return;
      }
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var superInit = WordArray.init;
      var subInit = WordArray.init = function(typedArray) {
        if (typedArray instanceof ArrayBuffer) {
          typedArray = new Uint8Array(typedArray);
        }
        if (typedArray instanceof Int8Array || typeof Uint8ClampedArray !== "undefined" && typedArray instanceof Uint8ClampedArray || typedArray instanceof Int16Array || typedArray instanceof Uint16Array || typedArray instanceof Int32Array || typedArray instanceof Uint32Array || typedArray instanceof Float32Array || typedArray instanceof Float64Array) {
          typedArray = new Uint8Array(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
        }
        if (typedArray instanceof Uint8Array) {
          var typedArrayByteLength = typedArray.byteLength;
          var words = [];
          for (var i = 0; i < typedArrayByteLength; i++) {
            words[i >>> 2] |= typedArray[i] << 24 - i % 4 * 8;
          }
          superInit.call(this, words, typedArrayByteLength);
        } else {
          superInit.apply(this, arguments);
        }
      };
      subInit.prototype = WordArray;
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var C_enc = C.enc;
      var Utf16BE = C_enc.Utf16 = C_enc.Utf16BE = {
        /**
         * Converts a word array to a UTF-16 BE string.
         *
         * @param {WordArray} wordArray The word array.
         *
         * @return {string} The UTF-16 BE string.
         *
         * @static
         *
         * @example
         *
         *     var utf16String = CryptoJS.enc.Utf16.stringify(wordArray);
         */
        stringify: function(wordArray) {
          var words = wordArray.words;
          var sigBytes = wordArray.sigBytes;
          var utf16Chars = [];
          for (var i = 0; i < sigBytes; i += 2) {
            var codePoint = words[i >>> 2] >>> 16 - i % 4 * 8 & 65535;
            utf16Chars.push(String.fromCharCode(codePoint));
          }
          return utf16Chars.join("");
        },
        /**
         * Converts a UTF-16 BE string to a word array.
         *
         * @param {string} utf16Str The UTF-16 BE string.
         *
         * @return {WordArray} The word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.enc.Utf16.parse(utf16String);
         */
        parse: function(utf16Str) {
          var utf16StrLength = utf16Str.length;
          var words = [];
          for (var i = 0; i < utf16StrLength; i++) {
            words[i >>> 1] |= utf16Str.charCodeAt(i) << 16 - i % 2 * 16;
          }
          return WordArray.create(words, utf16StrLength * 2);
        }
      };
      C_enc.Utf16LE = {
        /**
         * Converts a word array to a UTF-16 LE string.
         *
         * @param {WordArray} wordArray The word array.
         *
         * @return {string} The UTF-16 LE string.
         *
         * @static
         *
         * @example
         *
         *     var utf16Str = CryptoJS.enc.Utf16LE.stringify(wordArray);
         */
        stringify: function(wordArray) {
          var words = wordArray.words;
          var sigBytes = wordArray.sigBytes;
          var utf16Chars = [];
          for (var i = 0; i < sigBytes; i += 2) {
            var codePoint = swapEndian(words[i >>> 2] >>> 16 - i % 4 * 8 & 65535);
            utf16Chars.push(String.fromCharCode(codePoint));
          }
          return utf16Chars.join("");
        },
        /**
         * Converts a UTF-16 LE string to a word array.
         *
         * @param {string} utf16Str The UTF-16 LE string.
         *
         * @return {WordArray} The word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.enc.Utf16LE.parse(utf16Str);
         */
        parse: function(utf16Str) {
          var utf16StrLength = utf16Str.length;
          var words = [];
          for (var i = 0; i < utf16StrLength; i++) {
            words[i >>> 1] |= swapEndian(utf16Str.charCodeAt(i) << 16 - i % 2 * 16);
          }
          return WordArray.create(words, utf16StrLength * 2);
        }
      };
      function swapEndian(word) {
        return word << 8 & 4278255360 | word >>> 8 & 16711935;
      }
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var C_enc = C.enc;
      var Base64 = C_enc.Base64 = {
        /**
         * Converts a word array to a Base64 string.
         *
         * @param {WordArray} wordArray The word array.
         *
         * @return {string} The Base64 string.
         *
         * @static
         *
         * @example
         *
         *     var base64String = CryptoJS.enc.Base64.stringify(wordArray);
         */
        stringify: function(wordArray) {
          var words = wordArray.words;
          var sigBytes = wordArray.sigBytes;
          var map = this._map;
          wordArray.clamp();
          var base64Chars = [];
          for (var i = 0; i < sigBytes; i += 3) {
            var byte1 = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
            var byte2 = words[i + 1 >>> 2] >>> 24 - (i + 1) % 4 * 8 & 255;
            var byte3 = words[i + 2 >>> 2] >>> 24 - (i + 2) % 4 * 8 & 255;
            var triplet = byte1 << 16 | byte2 << 8 | byte3;
            for (var j = 0; j < 4 && i + j * 0.75 < sigBytes; j++) {
              base64Chars.push(map.charAt(triplet >>> 6 * (3 - j) & 63));
            }
          }
          var paddingChar = map.charAt(64);
          if (paddingChar) {
            while (base64Chars.length % 4) {
              base64Chars.push(paddingChar);
            }
          }
          return base64Chars.join("");
        },
        /**
         * Converts a Base64 string to a word array.
         *
         * @param {string} base64Str The Base64 string.
         *
         * @return {WordArray} The word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.enc.Base64.parse(base64String);
         */
        parse: function(base64Str) {
          var base64StrLength = base64Str.length;
          var map = this._map;
          var reverseMap = this._reverseMap;
          if (!reverseMap) {
            reverseMap = this._reverseMap = [];
            for (var j = 0; j < map.length; j++) {
              reverseMap[map.charCodeAt(j)] = j;
            }
          }
          var paddingChar = map.charAt(64);
          if (paddingChar) {
            var paddingIndex = base64Str.indexOf(paddingChar);
            if (paddingIndex !== -1) {
              base64StrLength = paddingIndex;
            }
          }
          return parseLoop(base64Str, base64StrLength, reverseMap);
        },
        _map: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="
      };
      function parseLoop(base64Str, base64StrLength, reverseMap) {
        var words = [];
        var nBytes = 0;
        for (var i = 0; i < base64StrLength; i++) {
          if (i % 4) {
            var bits1 = reverseMap[base64Str.charCodeAt(i - 1)] << i % 4 * 2;
            var bits2 = reverseMap[base64Str.charCodeAt(i)] >>> 6 - i % 4 * 2;
            var bitsCombined = bits1 | bits2;
            words[nBytes >>> 2] |= bitsCombined << 24 - nBytes % 4 * 8;
            nBytes++;
          }
        }
        return WordArray.create(words, nBytes);
      }
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var C_enc = C.enc;
      var Base64url = C_enc.Base64url = {
        /**
         * Converts a word array to a Base64url string.
         *
         * @param {WordArray} wordArray The word array.
         *
         * @param {boolean} urlSafe Whether to use url safe
         *
         * @return {string} The Base64url string.
         *
         * @static
         *
         * @example
         *
         *     var base64String = CryptoJS.enc.Base64url.stringify(wordArray);
         */
        stringify: function(wordArray, urlSafe) {
          if (urlSafe === void 0) {
            urlSafe = true;
          }
          var words = wordArray.words;
          var sigBytes = wordArray.sigBytes;
          var map = urlSafe ? this._safe_map : this._map;
          wordArray.clamp();
          var base64Chars = [];
          for (var i = 0; i < sigBytes; i += 3) {
            var byte1 = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
            var byte2 = words[i + 1 >>> 2] >>> 24 - (i + 1) % 4 * 8 & 255;
            var byte3 = words[i + 2 >>> 2] >>> 24 - (i + 2) % 4 * 8 & 255;
            var triplet = byte1 << 16 | byte2 << 8 | byte3;
            for (var j = 0; j < 4 && i + j * 0.75 < sigBytes; j++) {
              base64Chars.push(map.charAt(triplet >>> 6 * (3 - j) & 63));
            }
          }
          var paddingChar = map.charAt(64);
          if (paddingChar) {
            while (base64Chars.length % 4) {
              base64Chars.push(paddingChar);
            }
          }
          return base64Chars.join("");
        },
        /**
         * Converts a Base64url string to a word array.
         *
         * @param {string} base64Str The Base64url string.
         *
         * @param {boolean} urlSafe Whether to use url safe
         *
         * @return {WordArray} The word array.
         *
         * @static
         *
         * @example
         *
         *     var wordArray = CryptoJS.enc.Base64url.parse(base64String);
         */
        parse: function(base64Str, urlSafe) {
          if (urlSafe === void 0) {
            urlSafe = true;
          }
          var base64StrLength = base64Str.length;
          var map = urlSafe ? this._safe_map : this._map;
          var reverseMap = this._reverseMap;
          if (!reverseMap) {
            reverseMap = this._reverseMap = [];
            for (var j = 0; j < map.length; j++) {
              reverseMap[map.charCodeAt(j)] = j;
            }
          }
          var paddingChar = map.charAt(64);
          if (paddingChar) {
            var paddingIndex = base64Str.indexOf(paddingChar);
            if (paddingIndex !== -1) {
              base64StrLength = paddingIndex;
            }
          }
          return parseLoop(base64Str, base64StrLength, reverseMap);
        },
        _map: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",
        _safe_map: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
      };
      function parseLoop(base64Str, base64StrLength, reverseMap) {
        var words = [];
        var nBytes = 0;
        for (var i = 0; i < base64StrLength; i++) {
          if (i % 4) {
            var bits1 = reverseMap[base64Str.charCodeAt(i - 1)] << i % 4 * 2;
            var bits2 = reverseMap[base64Str.charCodeAt(i)] >>> 6 - i % 4 * 2;
            var bitsCombined = bits1 | bits2;
            words[nBytes >>> 2] |= bitsCombined << 24 - nBytes % 4 * 8;
            nBytes++;
          }
        }
        return WordArray.create(words, nBytes);
      }
    })();
    (function(Math2) {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var Hasher = C_lib.Hasher;
      var C_algo = C.algo;
      var T = [];
      (function() {
        for (var i = 0; i < 64; i++) {
          T[i] = Math2.abs(Math2.sin(i + 1)) * 4294967296 | 0;
        }
      })();
      var MD5 = C_algo.MD5 = Hasher.extend({
        _doReset: function() {
          this._hash = new WordArray.init([
            1732584193,
            4023233417,
            2562383102,
            271733878
          ]);
        },
        _doProcessBlock: function(M, offset) {
          for (var i = 0; i < 16; i++) {
            var offset_i = offset + i;
            var M_offset_i = M[offset_i];
            M[offset_i] = (M_offset_i << 8 | M_offset_i >>> 24) & 16711935 | (M_offset_i << 24 | M_offset_i >>> 8) & 4278255360;
          }
          var H = this._hash.words;
          var M_offset_0 = M[offset + 0];
          var M_offset_1 = M[offset + 1];
          var M_offset_2 = M[offset + 2];
          var M_offset_3 = M[offset + 3];
          var M_offset_4 = M[offset + 4];
          var M_offset_5 = M[offset + 5];
          var M_offset_6 = M[offset + 6];
          var M_offset_7 = M[offset + 7];
          var M_offset_8 = M[offset + 8];
          var M_offset_9 = M[offset + 9];
          var M_offset_10 = M[offset + 10];
          var M_offset_11 = M[offset + 11];
          var M_offset_12 = M[offset + 12];
          var M_offset_13 = M[offset + 13];
          var M_offset_14 = M[offset + 14];
          var M_offset_15 = M[offset + 15];
          var a = H[0];
          var b = H[1];
          var c = H[2];
          var d = H[3];
          a = FF(a, b, c, d, M_offset_0, 7, T[0]);
          d = FF(d, a, b, c, M_offset_1, 12, T[1]);
          c = FF(c, d, a, b, M_offset_2, 17, T[2]);
          b = FF(b, c, d, a, M_offset_3, 22, T[3]);
          a = FF(a, b, c, d, M_offset_4, 7, T[4]);
          d = FF(d, a, b, c, M_offset_5, 12, T[5]);
          c = FF(c, d, a, b, M_offset_6, 17, T[6]);
          b = FF(b, c, d, a, M_offset_7, 22, T[7]);
          a = FF(a, b, c, d, M_offset_8, 7, T[8]);
          d = FF(d, a, b, c, M_offset_9, 12, T[9]);
          c = FF(c, d, a, b, M_offset_10, 17, T[10]);
          b = FF(b, c, d, a, M_offset_11, 22, T[11]);
          a = FF(a, b, c, d, M_offset_12, 7, T[12]);
          d = FF(d, a, b, c, M_offset_13, 12, T[13]);
          c = FF(c, d, a, b, M_offset_14, 17, T[14]);
          b = FF(b, c, d, a, M_offset_15, 22, T[15]);
          a = GG(a, b, c, d, M_offset_1, 5, T[16]);
          d = GG(d, a, b, c, M_offset_6, 9, T[17]);
          c = GG(c, d, a, b, M_offset_11, 14, T[18]);
          b = GG(b, c, d, a, M_offset_0, 20, T[19]);
          a = GG(a, b, c, d, M_offset_5, 5, T[20]);
          d = GG(d, a, b, c, M_offset_10, 9, T[21]);
          c = GG(c, d, a, b, M_offset_15, 14, T[22]);
          b = GG(b, c, d, a, M_offset_4, 20, T[23]);
          a = GG(a, b, c, d, M_offset_9, 5, T[24]);
          d = GG(d, a, b, c, M_offset_14, 9, T[25]);
          c = GG(c, d, a, b, M_offset_3, 14, T[26]);
          b = GG(b, c, d, a, M_offset_8, 20, T[27]);
          a = GG(a, b, c, d, M_offset_13, 5, T[28]);
          d = GG(d, a, b, c, M_offset_2, 9, T[29]);
          c = GG(c, d, a, b, M_offset_7, 14, T[30]);
          b = GG(b, c, d, a, M_offset_12, 20, T[31]);
          a = HH(a, b, c, d, M_offset_5, 4, T[32]);
          d = HH(d, a, b, c, M_offset_8, 11, T[33]);
          c = HH(c, d, a, b, M_offset_11, 16, T[34]);
          b = HH(b, c, d, a, M_offset_14, 23, T[35]);
          a = HH(a, b, c, d, M_offset_1, 4, T[36]);
          d = HH(d, a, b, c, M_offset_4, 11, T[37]);
          c = HH(c, d, a, b, M_offset_7, 16, T[38]);
          b = HH(b, c, d, a, M_offset_10, 23, T[39]);
          a = HH(a, b, c, d, M_offset_13, 4, T[40]);
          d = HH(d, a, b, c, M_offset_0, 11, T[41]);
          c = HH(c, d, a, b, M_offset_3, 16, T[42]);
          b = HH(b, c, d, a, M_offset_6, 23, T[43]);
          a = HH(a, b, c, d, M_offset_9, 4, T[44]);
          d = HH(d, a, b, c, M_offset_12, 11, T[45]);
          c = HH(c, d, a, b, M_offset_15, 16, T[46]);
          b = HH(b, c, d, a, M_offset_2, 23, T[47]);
          a = II(a, b, c, d, M_offset_0, 6, T[48]);
          d = II(d, a, b, c, M_offset_7, 10, T[49]);
          c = II(c, d, a, b, M_offset_14, 15, T[50]);
          b = II(b, c, d, a, M_offset_5, 21, T[51]);
          a = II(a, b, c, d, M_offset_12, 6, T[52]);
          d = II(d, a, b, c, M_offset_3, 10, T[53]);
          c = II(c, d, a, b, M_offset_10, 15, T[54]);
          b = II(b, c, d, a, M_offset_1, 21, T[55]);
          a = II(a, b, c, d, M_offset_8, 6, T[56]);
          d = II(d, a, b, c, M_offset_15, 10, T[57]);
          c = II(c, d, a, b, M_offset_6, 15, T[58]);
          b = II(b, c, d, a, M_offset_13, 21, T[59]);
          a = II(a, b, c, d, M_offset_4, 6, T[60]);
          d = II(d, a, b, c, M_offset_11, 10, T[61]);
          c = II(c, d, a, b, M_offset_2, 15, T[62]);
          b = II(b, c, d, a, M_offset_9, 21, T[63]);
          H[0] = H[0] + a | 0;
          H[1] = H[1] + b | 0;
          H[2] = H[2] + c | 0;
          H[3] = H[3] + d | 0;
        },
        _doFinalize: function() {
          var data = this._data;
          var dataWords = data.words;
          var nBitsTotal = this._nDataBytes * 8;
          var nBitsLeft = data.sigBytes * 8;
          dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
          var nBitsTotalH = Math2.floor(nBitsTotal / 4294967296);
          var nBitsTotalL = nBitsTotal;
          dataWords[(nBitsLeft + 64 >>> 9 << 4) + 15] = (nBitsTotalH << 8 | nBitsTotalH >>> 24) & 16711935 | (nBitsTotalH << 24 | nBitsTotalH >>> 8) & 4278255360;
          dataWords[(nBitsLeft + 64 >>> 9 << 4) + 14] = (nBitsTotalL << 8 | nBitsTotalL >>> 24) & 16711935 | (nBitsTotalL << 24 | nBitsTotalL >>> 8) & 4278255360;
          data.sigBytes = (dataWords.length + 1) * 4;
          this._process();
          var hash = this._hash;
          var H = hash.words;
          for (var i = 0; i < 4; i++) {
            var H_i = H[i];
            H[i] = (H_i << 8 | H_i >>> 24) & 16711935 | (H_i << 24 | H_i >>> 8) & 4278255360;
          }
          return hash;
        },
        clone: function() {
          var clone = Hasher.clone.call(this);
          clone._hash = this._hash.clone();
          return clone;
        }
      });
      function FF(a, b, c, d, x, s, t) {
        var n = a + (b & c | ~b & d) + x + t;
        return (n << s | n >>> 32 - s) + b;
      }
      function GG(a, b, c, d, x, s, t) {
        var n = a + (b & d | c & ~d) + x + t;
        return (n << s | n >>> 32 - s) + b;
      }
      function HH(a, b, c, d, x, s, t) {
        var n = a + (b ^ c ^ d) + x + t;
        return (n << s | n >>> 32 - s) + b;
      }
      function II(a, b, c, d, x, s, t) {
        var n = a + (c ^ (b | ~d)) + x + t;
        return (n << s | n >>> 32 - s) + b;
      }
      C.MD5 = Hasher._createHelper(MD5);
      C.HmacMD5 = Hasher._createHmacHelper(MD5);
    })(Math);
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var Hasher = C_lib.Hasher;
      var C_algo = C.algo;
      var W = [];
      var SHA1 = C_algo.SHA1 = Hasher.extend({
        _doReset: function() {
          this._hash = new WordArray.init([
            1732584193,
            4023233417,
            2562383102,
            271733878,
            3285377520
          ]);
        },
        _doProcessBlock: function(M, offset) {
          var H = this._hash.words;
          var a = H[0];
          var b = H[1];
          var c = H[2];
          var d = H[3];
          var e = H[4];
          for (var i = 0; i < 80; i++) {
            if (i < 16) {
              W[i] = M[offset + i] | 0;
            } else {
              var n = W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16];
              W[i] = n << 1 | n >>> 31;
            }
            var t = (a << 5 | a >>> 27) + e + W[i];
            if (i < 20) {
              t += (b & c | ~b & d) + 1518500249;
            } else if (i < 40) {
              t += (b ^ c ^ d) + 1859775393;
            } else if (i < 60) {
              t += (b & c | b & d | c & d) - 1894007588;
            } else {
              t += (b ^ c ^ d) - 899497514;
            }
            e = d;
            d = c;
            c = b << 30 | b >>> 2;
            b = a;
            a = t;
          }
          H[0] = H[0] + a | 0;
          H[1] = H[1] + b | 0;
          H[2] = H[2] + c | 0;
          H[3] = H[3] + d | 0;
          H[4] = H[4] + e | 0;
        },
        _doFinalize: function() {
          var data = this._data;
          var dataWords = data.words;
          var nBitsTotal = this._nDataBytes * 8;
          var nBitsLeft = data.sigBytes * 8;
          dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
          dataWords[(nBitsLeft + 64 >>> 9 << 4) + 14] = Math.floor(nBitsTotal / 4294967296);
          dataWords[(nBitsLeft + 64 >>> 9 << 4) + 15] = nBitsTotal;
          data.sigBytes = dataWords.length * 4;
          this._process();
          return this._hash;
        },
        clone: function() {
          var clone = Hasher.clone.call(this);
          clone._hash = this._hash.clone();
          return clone;
        }
      });
      C.SHA1 = Hasher._createHelper(SHA1);
      C.HmacSHA1 = Hasher._createHmacHelper(SHA1);
    })();
    (function(Math2) {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var Hasher = C_lib.Hasher;
      var C_algo = C.algo;
      var H = [];
      var K = [];
      (function() {
        function isPrime(n2) {
          var sqrtN = Math2.sqrt(n2);
          for (var factor = 2; factor <= sqrtN; factor++) {
            if (!(n2 % factor)) {
              return false;
            }
          }
          return true;
        }
        function getFractionalBits(n2) {
          return (n2 - (n2 | 0)) * 4294967296 | 0;
        }
        var n = 2;
        var nPrime = 0;
        while (nPrime < 64) {
          if (isPrime(n)) {
            if (nPrime < 8) {
              H[nPrime] = getFractionalBits(Math2.pow(n, 1 / 2));
            }
            K[nPrime] = getFractionalBits(Math2.pow(n, 1 / 3));
            nPrime++;
          }
          n++;
        }
      })();
      var W = [];
      var SHA256 = C_algo.SHA256 = Hasher.extend({
        _doReset: function() {
          this._hash = new WordArray.init(H.slice(0));
        },
        _doProcessBlock: function(M, offset) {
          var H2 = this._hash.words;
          var a = H2[0];
          var b = H2[1];
          var c = H2[2];
          var d = H2[3];
          var e = H2[4];
          var f = H2[5];
          var g = H2[6];
          var h = H2[7];
          for (var i = 0; i < 64; i++) {
            if (i < 16) {
              W[i] = M[offset + i] | 0;
            } else {
              var gamma0x = W[i - 15];
              var gamma0 = (gamma0x << 25 | gamma0x >>> 7) ^ (gamma0x << 14 | gamma0x >>> 18) ^ gamma0x >>> 3;
              var gamma1x = W[i - 2];
              var gamma1 = (gamma1x << 15 | gamma1x >>> 17) ^ (gamma1x << 13 | gamma1x >>> 19) ^ gamma1x >>> 10;
              W[i] = gamma0 + W[i - 7] + gamma1 + W[i - 16];
            }
            var ch = e & f ^ ~e & g;
            var maj = a & b ^ a & c ^ b & c;
            var sigma0 = (a << 30 | a >>> 2) ^ (a << 19 | a >>> 13) ^ (a << 10 | a >>> 22);
            var sigma1 = (e << 26 | e >>> 6) ^ (e << 21 | e >>> 11) ^ (e << 7 | e >>> 25);
            var t1 = h + sigma1 + ch + K[i] + W[i];
            var t2 = sigma0 + maj;
            h = g;
            g = f;
            f = e;
            e = d + t1 | 0;
            d = c;
            c = b;
            b = a;
            a = t1 + t2 | 0;
          }
          H2[0] = H2[0] + a | 0;
          H2[1] = H2[1] + b | 0;
          H2[2] = H2[2] + c | 0;
          H2[3] = H2[3] + d | 0;
          H2[4] = H2[4] + e | 0;
          H2[5] = H2[5] + f | 0;
          H2[6] = H2[6] + g | 0;
          H2[7] = H2[7] + h | 0;
        },
        _doFinalize: function() {
          var data = this._data;
          var dataWords = data.words;
          var nBitsTotal = this._nDataBytes * 8;
          var nBitsLeft = data.sigBytes * 8;
          dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
          dataWords[(nBitsLeft + 64 >>> 9 << 4) + 14] = Math2.floor(nBitsTotal / 4294967296);
          dataWords[(nBitsLeft + 64 >>> 9 << 4) + 15] = nBitsTotal;
          data.sigBytes = dataWords.length * 4;
          this._process();
          return this._hash;
        },
        clone: function() {
          var clone = Hasher.clone.call(this);
          clone._hash = this._hash.clone();
          return clone;
        }
      });
      C.SHA256 = Hasher._createHelper(SHA256);
      C.HmacSHA256 = Hasher._createHmacHelper(SHA256);
    })(Math);
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var C_algo = C.algo;
      var SHA256 = C_algo.SHA256;
      var SHA224 = C_algo.SHA224 = SHA256.extend({
        _doReset: function() {
          this._hash = new WordArray.init([
            3238371032,
            914150663,
            812702999,
            4144912697,
            4290775857,
            1750603025,
            1694076839,
            3204075428
          ]);
        },
        _doFinalize: function() {
          var hash = SHA256._doFinalize.call(this);
          hash.sigBytes -= 4;
          return hash;
        }
      });
      C.SHA224 = SHA256._createHelper(SHA224);
      C.HmacSHA224 = SHA256._createHmacHelper(SHA224);
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var Hasher = C_lib.Hasher;
      var C_x64 = C.x64;
      var X64Word = C_x64.Word;
      var X64WordArray = C_x64.WordArray;
      var C_algo = C.algo;
      function X64Word_create() {
        return X64Word.create.apply(X64Word, arguments);
      }
      var K = [
        X64Word_create(1116352408, 3609767458),
        X64Word_create(1899447441, 602891725),
        X64Word_create(3049323471, 3964484399),
        X64Word_create(3921009573, 2173295548),
        X64Word_create(961987163, 4081628472),
        X64Word_create(1508970993, 3053834265),
        X64Word_create(2453635748, 2937671579),
        X64Word_create(2870763221, 3664609560),
        X64Word_create(3624381080, 2734883394),
        X64Word_create(310598401, 1164996542),
        X64Word_create(607225278, 1323610764),
        X64Word_create(1426881987, 3590304994),
        X64Word_create(1925078388, 4068182383),
        X64Word_create(2162078206, 991336113),
        X64Word_create(2614888103, 633803317),
        X64Word_create(3248222580, 3479774868),
        X64Word_create(3835390401, 2666613458),
        X64Word_create(4022224774, 944711139),
        X64Word_create(264347078, 2341262773),
        X64Word_create(604807628, 2007800933),
        X64Word_create(770255983, 1495990901),
        X64Word_create(1249150122, 1856431235),
        X64Word_create(1555081692, 3175218132),
        X64Word_create(1996064986, 2198950837),
        X64Word_create(2554220882, 3999719339),
        X64Word_create(2821834349, 766784016),
        X64Word_create(2952996808, 2566594879),
        X64Word_create(3210313671, 3203337956),
        X64Word_create(3336571891, 1034457026),
        X64Word_create(3584528711, 2466948901),
        X64Word_create(113926993, 3758326383),
        X64Word_create(338241895, 168717936),
        X64Word_create(666307205, 1188179964),
        X64Word_create(773529912, 1546045734),
        X64Word_create(1294757372, 1522805485),
        X64Word_create(1396182291, 2643833823),
        X64Word_create(1695183700, 2343527390),
        X64Word_create(1986661051, 1014477480),
        X64Word_create(2177026350, 1206759142),
        X64Word_create(2456956037, 344077627),
        X64Word_create(2730485921, 1290863460),
        X64Word_create(2820302411, 3158454273),
        X64Word_create(3259730800, 3505952657),
        X64Word_create(3345764771, 106217008),
        X64Word_create(3516065817, 3606008344),
        X64Word_create(3600352804, 1432725776),
        X64Word_create(4094571909, 1467031594),
        X64Word_create(275423344, 851169720),
        X64Word_create(430227734, 3100823752),
        X64Word_create(506948616, 1363258195),
        X64Word_create(659060556, 3750685593),
        X64Word_create(883997877, 3785050280),
        X64Word_create(958139571, 3318307427),
        X64Word_create(1322822218, 3812723403),
        X64Word_create(1537002063, 2003034995),
        X64Word_create(1747873779, 3602036899),
        X64Word_create(1955562222, 1575990012),
        X64Word_create(2024104815, 1125592928),
        X64Word_create(2227730452, 2716904306),
        X64Word_create(2361852424, 442776044),
        X64Word_create(2428436474, 593698344),
        X64Word_create(2756734187, 3733110249),
        X64Word_create(3204031479, 2999351573),
        X64Word_create(3329325298, 3815920427),
        X64Word_create(3391569614, 3928383900),
        X64Word_create(3515267271, 566280711),
        X64Word_create(3940187606, 3454069534),
        X64Word_create(4118630271, 4000239992),
        X64Word_create(116418474, 1914138554),
        X64Word_create(174292421, 2731055270),
        X64Word_create(289380356, 3203993006),
        X64Word_create(460393269, 320620315),
        X64Word_create(685471733, 587496836),
        X64Word_create(852142971, 1086792851),
        X64Word_create(1017036298, 365543100),
        X64Word_create(1126000580, 2618297676),
        X64Word_create(1288033470, 3409855158),
        X64Word_create(1501505948, 4234509866),
        X64Word_create(1607167915, 987167468),
        X64Word_create(1816402316, 1246189591)
      ];
      var W = [];
      (function() {
        for (var i = 0; i < 80; i++) {
          W[i] = X64Word_create();
        }
      })();
      var SHA512 = C_algo.SHA512 = Hasher.extend({
        _doReset: function() {
          this._hash = new X64WordArray.init([
            new X64Word.init(1779033703, 4089235720),
            new X64Word.init(3144134277, 2227873595),
            new X64Word.init(1013904242, 4271175723),
            new X64Word.init(2773480762, 1595750129),
            new X64Word.init(1359893119, 2917565137),
            new X64Word.init(2600822924, 725511199),
            new X64Word.init(528734635, 4215389547),
            new X64Word.init(1541459225, 327033209)
          ]);
        },
        _doProcessBlock: function(M, offset) {
          var H = this._hash.words;
          var H0 = H[0];
          var H1 = H[1];
          var H2 = H[2];
          var H3 = H[3];
          var H4 = H[4];
          var H5 = H[5];
          var H6 = H[6];
          var H7 = H[7];
          var H0h = H0.high;
          var H0l = H0.low;
          var H1h = H1.high;
          var H1l = H1.low;
          var H2h = H2.high;
          var H2l = H2.low;
          var H3h = H3.high;
          var H3l = H3.low;
          var H4h = H4.high;
          var H4l = H4.low;
          var H5h = H5.high;
          var H5l = H5.low;
          var H6h = H6.high;
          var H6l = H6.low;
          var H7h = H7.high;
          var H7l = H7.low;
          var ah = H0h;
          var al = H0l;
          var bh = H1h;
          var bl = H1l;
          var ch = H2h;
          var cl = H2l;
          var dh = H3h;
          var dl = H3l;
          var eh = H4h;
          var el = H4l;
          var fh = H5h;
          var fl = H5l;
          var gh = H6h;
          var gl = H6l;
          var hh = H7h;
          var hl = H7l;
          for (var i = 0; i < 80; i++) {
            var Wil;
            var Wih;
            var Wi = W[i];
            if (i < 16) {
              Wih = Wi.high = M[offset + i * 2] | 0;
              Wil = Wi.low = M[offset + i * 2 + 1] | 0;
            } else {
              var gamma0x = W[i - 15];
              var gamma0xh = gamma0x.high;
              var gamma0xl = gamma0x.low;
              var gamma0h = (gamma0xh >>> 1 | gamma0xl << 31) ^ (gamma0xh >>> 8 | gamma0xl << 24) ^ gamma0xh >>> 7;
              var gamma0l = (gamma0xl >>> 1 | gamma0xh << 31) ^ (gamma0xl >>> 8 | gamma0xh << 24) ^ (gamma0xl >>> 7 | gamma0xh << 25);
              var gamma1x = W[i - 2];
              var gamma1xh = gamma1x.high;
              var gamma1xl = gamma1x.low;
              var gamma1h = (gamma1xh >>> 19 | gamma1xl << 13) ^ (gamma1xh << 3 | gamma1xl >>> 29) ^ gamma1xh >>> 6;
              var gamma1l = (gamma1xl >>> 19 | gamma1xh << 13) ^ (gamma1xl << 3 | gamma1xh >>> 29) ^ (gamma1xl >>> 6 | gamma1xh << 26);
              var Wi7 = W[i - 7];
              var Wi7h = Wi7.high;
              var Wi7l = Wi7.low;
              var Wi16 = W[i - 16];
              var Wi16h = Wi16.high;
              var Wi16l = Wi16.low;
              Wil = gamma0l + Wi7l;
              Wih = gamma0h + Wi7h + (Wil >>> 0 < gamma0l >>> 0 ? 1 : 0);
              Wil = Wil + gamma1l;
              Wih = Wih + gamma1h + (Wil >>> 0 < gamma1l >>> 0 ? 1 : 0);
              Wil = Wil + Wi16l;
              Wih = Wih + Wi16h + (Wil >>> 0 < Wi16l >>> 0 ? 1 : 0);
              Wi.high = Wih;
              Wi.low = Wil;
            }
            var chh = eh & fh ^ ~eh & gh;
            var chl = el & fl ^ ~el & gl;
            var majh = ah & bh ^ ah & ch ^ bh & ch;
            var majl = al & bl ^ al & cl ^ bl & cl;
            var sigma0h = (ah >>> 28 | al << 4) ^ (ah << 30 | al >>> 2) ^ (ah << 25 | al >>> 7);
            var sigma0l = (al >>> 28 | ah << 4) ^ (al << 30 | ah >>> 2) ^ (al << 25 | ah >>> 7);
            var sigma1h = (eh >>> 14 | el << 18) ^ (eh >>> 18 | el << 14) ^ (eh << 23 | el >>> 9);
            var sigma1l = (el >>> 14 | eh << 18) ^ (el >>> 18 | eh << 14) ^ (el << 23 | eh >>> 9);
            var Ki = K[i];
            var Kih = Ki.high;
            var Kil = Ki.low;
            var t1l = hl + sigma1l;
            var t1h = hh + sigma1h + (t1l >>> 0 < hl >>> 0 ? 1 : 0);
            var t1l = t1l + chl;
            var t1h = t1h + chh + (t1l >>> 0 < chl >>> 0 ? 1 : 0);
            var t1l = t1l + Kil;
            var t1h = t1h + Kih + (t1l >>> 0 < Kil >>> 0 ? 1 : 0);
            var t1l = t1l + Wil;
            var t1h = t1h + Wih + (t1l >>> 0 < Wil >>> 0 ? 1 : 0);
            var t2l = sigma0l + majl;
            var t2h = sigma0h + majh + (t2l >>> 0 < sigma0l >>> 0 ? 1 : 0);
            hh = gh;
            hl = gl;
            gh = fh;
            gl = fl;
            fh = eh;
            fl = el;
            el = dl + t1l | 0;
            eh = dh + t1h + (el >>> 0 < dl >>> 0 ? 1 : 0) | 0;
            dh = ch;
            dl = cl;
            ch = bh;
            cl = bl;
            bh = ah;
            bl = al;
            al = t1l + t2l | 0;
            ah = t1h + t2h + (al >>> 0 < t1l >>> 0 ? 1 : 0) | 0;
          }
          H0l = H0.low = H0l + al;
          H0.high = H0h + ah + (H0l >>> 0 < al >>> 0 ? 1 : 0);
          H1l = H1.low = H1l + bl;
          H1.high = H1h + bh + (H1l >>> 0 < bl >>> 0 ? 1 : 0);
          H2l = H2.low = H2l + cl;
          H2.high = H2h + ch + (H2l >>> 0 < cl >>> 0 ? 1 : 0);
          H3l = H3.low = H3l + dl;
          H3.high = H3h + dh + (H3l >>> 0 < dl >>> 0 ? 1 : 0);
          H4l = H4.low = H4l + el;
          H4.high = H4h + eh + (H4l >>> 0 < el >>> 0 ? 1 : 0);
          H5l = H5.low = H5l + fl;
          H5.high = H5h + fh + (H5l >>> 0 < fl >>> 0 ? 1 : 0);
          H6l = H6.low = H6l + gl;
          H6.high = H6h + gh + (H6l >>> 0 < gl >>> 0 ? 1 : 0);
          H7l = H7.low = H7l + hl;
          H7.high = H7h + hh + (H7l >>> 0 < hl >>> 0 ? 1 : 0);
        },
        _doFinalize: function() {
          var data = this._data;
          var dataWords = data.words;
          var nBitsTotal = this._nDataBytes * 8;
          var nBitsLeft = data.sigBytes * 8;
          dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
          dataWords[(nBitsLeft + 128 >>> 10 << 5) + 30] = Math.floor(nBitsTotal / 4294967296);
          dataWords[(nBitsLeft + 128 >>> 10 << 5) + 31] = nBitsTotal;
          data.sigBytes = dataWords.length * 4;
          this._process();
          var hash = this._hash.toX32();
          return hash;
        },
        clone: function() {
          var clone = Hasher.clone.call(this);
          clone._hash = this._hash.clone();
          return clone;
        },
        blockSize: 1024 / 32
      });
      C.SHA512 = Hasher._createHelper(SHA512);
      C.HmacSHA512 = Hasher._createHmacHelper(SHA512);
    })();
    (function() {
      var C = CryptoJS;
      var C_x64 = C.x64;
      var X64Word = C_x64.Word;
      var X64WordArray = C_x64.WordArray;
      var C_algo = C.algo;
      var SHA512 = C_algo.SHA512;
      var SHA384 = C_algo.SHA384 = SHA512.extend({
        _doReset: function() {
          this._hash = new X64WordArray.init([
            new X64Word.init(3418070365, 3238371032),
            new X64Word.init(1654270250, 914150663),
            new X64Word.init(2438529370, 812702999),
            new X64Word.init(355462360, 4144912697),
            new X64Word.init(1731405415, 4290775857),
            new X64Word.init(2394180231, 1750603025),
            new X64Word.init(3675008525, 1694076839),
            new X64Word.init(1203062813, 3204075428)
          ]);
        },
        _doFinalize: function() {
          var hash = SHA512._doFinalize.call(this);
          hash.sigBytes -= 16;
          return hash;
        }
      });
      C.SHA384 = SHA512._createHelper(SHA384);
      C.HmacSHA384 = SHA512._createHmacHelper(SHA384);
    })();
    (function(Math2) {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var Hasher = C_lib.Hasher;
      var C_x64 = C.x64;
      var X64Word = C_x64.Word;
      var C_algo = C.algo;
      var RHO_OFFSETS = [];
      var PI_INDEXES = [];
      var ROUND_CONSTANTS = [];
      (function() {
        var x = 1, y = 0;
        for (var t = 0; t < 24; t++) {
          RHO_OFFSETS[x + 5 * y] = (t + 1) * (t + 2) / 2 % 64;
          var newX = y % 5;
          var newY = (2 * x + 3 * y) % 5;
          x = newX;
          y = newY;
        }
        for (var x = 0; x < 5; x++) {
          for (var y = 0; y < 5; y++) {
            PI_INDEXES[x + 5 * y] = y + (2 * x + 3 * y) % 5 * 5;
          }
        }
        var LFSR = 1;
        for (var i = 0; i < 24; i++) {
          var roundConstantMsw = 0;
          var roundConstantLsw = 0;
          for (var j = 0; j < 7; j++) {
            if (LFSR & 1) {
              var bitPosition = (1 << j) - 1;
              if (bitPosition < 32) {
                roundConstantLsw ^= 1 << bitPosition;
              } else {
                roundConstantMsw ^= 1 << bitPosition - 32;
              }
            }
            if (LFSR & 128) {
              LFSR = LFSR << 1 ^ 113;
            } else {
              LFSR <<= 1;
            }
          }
          ROUND_CONSTANTS[i] = X64Word.create(roundConstantMsw, roundConstantLsw);
        }
      })();
      var T = [];
      (function() {
        for (var i = 0; i < 25; i++) {
          T[i] = X64Word.create();
        }
      })();
      var SHA3 = C_algo.SHA3 = Hasher.extend({
        /**
         * Configuration options.
         *
         * @property {number} outputLength
         *   The desired number of bits in the output hash.
         *   Only values permitted are: 224, 256, 384, 512.
         *   Default: 512
         */
        cfg: Hasher.cfg.extend({
          outputLength: 512
        }),
        _doReset: function() {
          var state = this._state = [];
          for (var i = 0; i < 25; i++) {
            state[i] = new X64Word.init();
          }
          this.blockSize = (1600 - 2 * this.cfg.outputLength) / 32;
        },
        _doProcessBlock: function(M, offset) {
          var state = this._state;
          var nBlockSizeLanes = this.blockSize / 2;
          for (var i = 0; i < nBlockSizeLanes; i++) {
            var M2i = M[offset + 2 * i];
            var M2i1 = M[offset + 2 * i + 1];
            M2i = (M2i << 8 | M2i >>> 24) & 16711935 | (M2i << 24 | M2i >>> 8) & 4278255360;
            M2i1 = (M2i1 << 8 | M2i1 >>> 24) & 16711935 | (M2i1 << 24 | M2i1 >>> 8) & 4278255360;
            var lane = state[i];
            lane.high ^= M2i1;
            lane.low ^= M2i;
          }
          for (var round = 0; round < 24; round++) {
            for (var x = 0; x < 5; x++) {
              var tMsw = 0, tLsw = 0;
              for (var y = 0; y < 5; y++) {
                var lane = state[x + 5 * y];
                tMsw ^= lane.high;
                tLsw ^= lane.low;
              }
              var Tx = T[x];
              Tx.high = tMsw;
              Tx.low = tLsw;
            }
            for (var x = 0; x < 5; x++) {
              var Tx4 = T[(x + 4) % 5];
              var Tx1 = T[(x + 1) % 5];
              var Tx1Msw = Tx1.high;
              var Tx1Lsw = Tx1.low;
              var tMsw = Tx4.high ^ (Tx1Msw << 1 | Tx1Lsw >>> 31);
              var tLsw = Tx4.low ^ (Tx1Lsw << 1 | Tx1Msw >>> 31);
              for (var y = 0; y < 5; y++) {
                var lane = state[x + 5 * y];
                lane.high ^= tMsw;
                lane.low ^= tLsw;
              }
            }
            for (var laneIndex = 1; laneIndex < 25; laneIndex++) {
              var tMsw;
              var tLsw;
              var lane = state[laneIndex];
              var laneMsw = lane.high;
              var laneLsw = lane.low;
              var rhoOffset = RHO_OFFSETS[laneIndex];
              if (rhoOffset < 32) {
                tMsw = laneMsw << rhoOffset | laneLsw >>> 32 - rhoOffset;
                tLsw = laneLsw << rhoOffset | laneMsw >>> 32 - rhoOffset;
              } else {
                tMsw = laneLsw << rhoOffset - 32 | laneMsw >>> 64 - rhoOffset;
                tLsw = laneMsw << rhoOffset - 32 | laneLsw >>> 64 - rhoOffset;
              }
              var TPiLane = T[PI_INDEXES[laneIndex]];
              TPiLane.high = tMsw;
              TPiLane.low = tLsw;
            }
            var T0 = T[0];
            var state0 = state[0];
            T0.high = state0.high;
            T0.low = state0.low;
            for (var x = 0; x < 5; x++) {
              for (var y = 0; y < 5; y++) {
                var laneIndex = x + 5 * y;
                var lane = state[laneIndex];
                var TLane = T[laneIndex];
                var Tx1Lane = T[(x + 1) % 5 + 5 * y];
                var Tx2Lane = T[(x + 2) % 5 + 5 * y];
                lane.high = TLane.high ^ ~Tx1Lane.high & Tx2Lane.high;
                lane.low = TLane.low ^ ~Tx1Lane.low & Tx2Lane.low;
              }
            }
            var lane = state[0];
            var roundConstant = ROUND_CONSTANTS[round];
            lane.high ^= roundConstant.high;
            lane.low ^= roundConstant.low;
          }
        },
        _doFinalize: function() {
          var data = this._data;
          var dataWords = data.words;
          var nBitsTotal = this._nDataBytes * 8;
          var nBitsLeft = data.sigBytes * 8;
          var blockSizeBits = this.blockSize * 32;
          dataWords[nBitsLeft >>> 5] |= 1 << 24 - nBitsLeft % 32;
          dataWords[(Math2.ceil((nBitsLeft + 1) / blockSizeBits) * blockSizeBits >>> 5) - 1] |= 128;
          data.sigBytes = dataWords.length * 4;
          this._process();
          var state = this._state;
          var outputLengthBytes = this.cfg.outputLength / 8;
          var outputLengthLanes = outputLengthBytes / 8;
          var hashWords = [];
          for (var i = 0; i < outputLengthLanes; i++) {
            var lane = state[i];
            var laneMsw = lane.high;
            var laneLsw = lane.low;
            laneMsw = (laneMsw << 8 | laneMsw >>> 24) & 16711935 | (laneMsw << 24 | laneMsw >>> 8) & 4278255360;
            laneLsw = (laneLsw << 8 | laneLsw >>> 24) & 16711935 | (laneLsw << 24 | laneLsw >>> 8) & 4278255360;
            hashWords.push(laneLsw);
            hashWords.push(laneMsw);
          }
          return new WordArray.init(hashWords, outputLengthBytes);
        },
        clone: function() {
          var clone = Hasher.clone.call(this);
          var state = clone._state = this._state.slice(0);
          for (var i = 0; i < 25; i++) {
            state[i] = state[i].clone();
          }
          return clone;
        }
      });
      C.SHA3 = Hasher._createHelper(SHA3);
      C.HmacSHA3 = Hasher._createHmacHelper(SHA3);
    })(Math);
    /** @preserve
    	(c) 2012 by Cédric Mesnil. All rights reserved.
    
    	Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
    
    	    - Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
    	    - Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
    
    	THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
    	*/
    (function(Math2) {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var Hasher = C_lib.Hasher;
      var C_algo = C.algo;
      var _zl = WordArray.create([
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15,
        7,
        4,
        13,
        1,
        10,
        6,
        15,
        3,
        12,
        0,
        9,
        5,
        2,
        14,
        11,
        8,
        3,
        10,
        14,
        4,
        9,
        15,
        8,
        1,
        2,
        7,
        0,
        6,
        13,
        11,
        5,
        12,
        1,
        9,
        11,
        10,
        0,
        8,
        12,
        4,
        13,
        3,
        7,
        15,
        14,
        5,
        6,
        2,
        4,
        0,
        5,
        9,
        7,
        12,
        2,
        10,
        14,
        1,
        3,
        8,
        11,
        6,
        15,
        13
      ]);
      var _zr = WordArray.create([
        5,
        14,
        7,
        0,
        9,
        2,
        11,
        4,
        13,
        6,
        15,
        8,
        1,
        10,
        3,
        12,
        6,
        11,
        3,
        7,
        0,
        13,
        5,
        10,
        14,
        15,
        8,
        12,
        4,
        9,
        1,
        2,
        15,
        5,
        1,
        3,
        7,
        14,
        6,
        9,
        11,
        8,
        12,
        2,
        10,
        0,
        4,
        13,
        8,
        6,
        4,
        1,
        3,
        11,
        15,
        0,
        5,
        12,
        2,
        13,
        9,
        7,
        10,
        14,
        12,
        15,
        10,
        4,
        1,
        5,
        8,
        7,
        6,
        2,
        13,
        14,
        0,
        3,
        9,
        11
      ]);
      var _sl = WordArray.create([
        11,
        14,
        15,
        12,
        5,
        8,
        7,
        9,
        11,
        13,
        14,
        15,
        6,
        7,
        9,
        8,
        7,
        6,
        8,
        13,
        11,
        9,
        7,
        15,
        7,
        12,
        15,
        9,
        11,
        7,
        13,
        12,
        11,
        13,
        6,
        7,
        14,
        9,
        13,
        15,
        14,
        8,
        13,
        6,
        5,
        12,
        7,
        5,
        11,
        12,
        14,
        15,
        14,
        15,
        9,
        8,
        9,
        14,
        5,
        6,
        8,
        6,
        5,
        12,
        9,
        15,
        5,
        11,
        6,
        8,
        13,
        12,
        5,
        12,
        13,
        14,
        11,
        8,
        5,
        6
      ]);
      var _sr = WordArray.create([
        8,
        9,
        9,
        11,
        13,
        15,
        15,
        5,
        7,
        7,
        8,
        11,
        14,
        14,
        12,
        6,
        9,
        13,
        15,
        7,
        12,
        8,
        9,
        11,
        7,
        7,
        12,
        7,
        6,
        15,
        13,
        11,
        9,
        7,
        15,
        11,
        8,
        6,
        6,
        14,
        12,
        13,
        5,
        14,
        13,
        13,
        7,
        5,
        15,
        5,
        8,
        11,
        14,
        14,
        6,
        14,
        6,
        9,
        12,
        9,
        12,
        5,
        15,
        8,
        8,
        5,
        12,
        9,
        12,
        5,
        14,
        6,
        8,
        13,
        6,
        5,
        15,
        13,
        11,
        11
      ]);
      var _hl = WordArray.create([0, 1518500249, 1859775393, 2400959708, 2840853838]);
      var _hr = WordArray.create([1352829926, 1548603684, 1836072691, 2053994217, 0]);
      var RIPEMD160 = C_algo.RIPEMD160 = Hasher.extend({
        _doReset: function() {
          this._hash = WordArray.create([1732584193, 4023233417, 2562383102, 271733878, 3285377520]);
        },
        _doProcessBlock: function(M, offset) {
          for (var i = 0; i < 16; i++) {
            var offset_i = offset + i;
            var M_offset_i = M[offset_i];
            M[offset_i] = (M_offset_i << 8 | M_offset_i >>> 24) & 16711935 | (M_offset_i << 24 | M_offset_i >>> 8) & 4278255360;
          }
          var H = this._hash.words;
          var hl = _hl.words;
          var hr = _hr.words;
          var zl = _zl.words;
          var zr = _zr.words;
          var sl = _sl.words;
          var sr = _sr.words;
          var al, bl, cl, dl, el;
          var ar, br, cr, dr, er;
          ar = al = H[0];
          br = bl = H[1];
          cr = cl = H[2];
          dr = dl = H[3];
          er = el = H[4];
          var t;
          for (var i = 0; i < 80; i += 1) {
            t = al + M[offset + zl[i]] | 0;
            if (i < 16) {
              t += f1(bl, cl, dl) + hl[0];
            } else if (i < 32) {
              t += f2(bl, cl, dl) + hl[1];
            } else if (i < 48) {
              t += f3(bl, cl, dl) + hl[2];
            } else if (i < 64) {
              t += f4(bl, cl, dl) + hl[3];
            } else {
              t += f5(bl, cl, dl) + hl[4];
            }
            t = t | 0;
            t = rotl(t, sl[i]);
            t = t + el | 0;
            al = el;
            el = dl;
            dl = rotl(cl, 10);
            cl = bl;
            bl = t;
            t = ar + M[offset + zr[i]] | 0;
            if (i < 16) {
              t += f5(br, cr, dr) + hr[0];
            } else if (i < 32) {
              t += f4(br, cr, dr) + hr[1];
            } else if (i < 48) {
              t += f3(br, cr, dr) + hr[2];
            } else if (i < 64) {
              t += f2(br, cr, dr) + hr[3];
            } else {
              t += f1(br, cr, dr) + hr[4];
            }
            t = t | 0;
            t = rotl(t, sr[i]);
            t = t + er | 0;
            ar = er;
            er = dr;
            dr = rotl(cr, 10);
            cr = br;
            br = t;
          }
          t = H[1] + cl + dr | 0;
          H[1] = H[2] + dl + er | 0;
          H[2] = H[3] + el + ar | 0;
          H[3] = H[4] + al + br | 0;
          H[4] = H[0] + bl + cr | 0;
          H[0] = t;
        },
        _doFinalize: function() {
          var data = this._data;
          var dataWords = data.words;
          var nBitsTotal = this._nDataBytes * 8;
          var nBitsLeft = data.sigBytes * 8;
          dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
          dataWords[(nBitsLeft + 64 >>> 9 << 4) + 14] = (nBitsTotal << 8 | nBitsTotal >>> 24) & 16711935 | (nBitsTotal << 24 | nBitsTotal >>> 8) & 4278255360;
          data.sigBytes = (dataWords.length + 1) * 4;
          this._process();
          var hash = this._hash;
          var H = hash.words;
          for (var i = 0; i < 5; i++) {
            var H_i = H[i];
            H[i] = (H_i << 8 | H_i >>> 24) & 16711935 | (H_i << 24 | H_i >>> 8) & 4278255360;
          }
          return hash;
        },
        clone: function() {
          var clone = Hasher.clone.call(this);
          clone._hash = this._hash.clone();
          return clone;
        }
      });
      function f1(x, y, z) {
        return x ^ y ^ z;
      }
      function f2(x, y, z) {
        return x & y | ~x & z;
      }
      function f3(x, y, z) {
        return (x | ~y) ^ z;
      }
      function f4(x, y, z) {
        return x & z | y & ~z;
      }
      function f5(x, y, z) {
        return x ^ (y | ~z);
      }
      function rotl(x, n) {
        return x << n | x >>> 32 - n;
      }
      C.RIPEMD160 = Hasher._createHelper(RIPEMD160);
      C.HmacRIPEMD160 = Hasher._createHmacHelper(RIPEMD160);
    })(Math);
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var Base = C_lib.Base;
      var C_enc = C.enc;
      var Utf8 = C_enc.Utf8;
      var C_algo = C.algo;
      var HMAC = C_algo.HMAC = Base.extend({
        /**
         * Initializes a newly created HMAC.
         *
         * @param {Hasher} hasher The hash algorithm to use.
         * @param {WordArray|string} key The secret key.
         *
         * @example
         *
         *     var hmacHasher = CryptoJS.algo.HMAC.create(CryptoJS.algo.SHA256, key);
         */
        init: function(hasher, key) {
          hasher = this._hasher = new hasher.init();
          if (typeof key == "string") {
            key = Utf8.parse(key);
          }
          var hasherBlockSize = hasher.blockSize;
          var hasherBlockSizeBytes = hasherBlockSize * 4;
          if (key.sigBytes > hasherBlockSizeBytes) {
            key = hasher.finalize(key);
          }
          key.clamp();
          var oKey = this._oKey = key.clone();
          var iKey = this._iKey = key.clone();
          var oKeyWords = oKey.words;
          var iKeyWords = iKey.words;
          for (var i = 0; i < hasherBlockSize; i++) {
            oKeyWords[i] ^= 1549556828;
            iKeyWords[i] ^= 909522486;
          }
          oKey.sigBytes = iKey.sigBytes = hasherBlockSizeBytes;
          this.reset();
        },
        /**
         * Resets this HMAC to its initial state.
         *
         * @example
         *
         *     hmacHasher.reset();
         */
        reset: function() {
          var hasher = this._hasher;
          hasher.reset();
          hasher.update(this._iKey);
        },
        /**
         * Updates this HMAC with a message.
         *
         * @param {WordArray|string} messageUpdate The message to append.
         *
         * @return {HMAC} This HMAC instance.
         *
         * @example
         *
         *     hmacHasher.update('message');
         *     hmacHasher.update(wordArray);
         */
        update: function(messageUpdate) {
          this._hasher.update(messageUpdate);
          return this;
        },
        /**
         * Finalizes the HMAC computation.
         * Note that the finalize operation is effectively a destructive, read-once operation.
         *
         * @param {WordArray|string} messageUpdate (Optional) A final message update.
         *
         * @return {WordArray} The HMAC.
         *
         * @example
         *
         *     var hmac = hmacHasher.finalize();
         *     var hmac = hmacHasher.finalize('message');
         *     var hmac = hmacHasher.finalize(wordArray);
         */
        finalize: function(messageUpdate) {
          var hasher = this._hasher;
          var innerHash = hasher.finalize(messageUpdate);
          hasher.reset();
          var hmac = hasher.finalize(this._oKey.clone().concat(innerHash));
          return hmac;
        }
      });
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var Base = C_lib.Base;
      var WordArray = C_lib.WordArray;
      var C_algo = C.algo;
      var SHA256 = C_algo.SHA256;
      var HMAC = C_algo.HMAC;
      var PBKDF2 = C_algo.PBKDF2 = Base.extend({
        /**
         * Configuration options.
         *
         * @property {number} keySize The key size in words to generate. Default: 4 (128 bits)
         * @property {Hasher} hasher The hasher to use. Default: SHA256
         * @property {number} iterations The number of iterations to perform. Default: 250000
         */
        cfg: Base.extend({
          keySize: 128 / 32,
          hasher: SHA256,
          iterations: 25e4
        }),
        /**
         * Initializes a newly created key derivation function.
         *
         * @param {Object} cfg (Optional) The configuration options to use for the derivation.
         *
         * @example
         *
         *     var kdf = CryptoJS.algo.PBKDF2.create();
         *     var kdf = CryptoJS.algo.PBKDF2.create({ keySize: 8 });
         *     var kdf = CryptoJS.algo.PBKDF2.create({ keySize: 8, iterations: 1000 });
         */
        init: function(cfg) {
          this.cfg = this.cfg.extend(cfg);
        },
        /**
         * Computes the Password-Based Key Derivation Function 2.
         *
         * @param {WordArray|string} password The password.
         * @param {WordArray|string} salt A salt.
         *
         * @return {WordArray} The derived key.
         *
         * @example
         *
         *     var key = kdf.compute(password, salt);
         */
        compute: function(password, salt) {
          var cfg = this.cfg;
          var hmac = HMAC.create(cfg.hasher, password);
          var derivedKey = WordArray.create();
          var blockIndex = WordArray.create([1]);
          var derivedKeyWords = derivedKey.words;
          var blockIndexWords = blockIndex.words;
          var keySize = cfg.keySize;
          var iterations = cfg.iterations;
          while (derivedKeyWords.length < keySize) {
            var block = hmac.update(salt).finalize(blockIndex);
            hmac.reset();
            var blockWords = block.words;
            var blockWordsLength = blockWords.length;
            var intermediate = block;
            for (var i = 1; i < iterations; i++) {
              intermediate = hmac.finalize(intermediate);
              hmac.reset();
              var intermediateWords = intermediate.words;
              for (var j = 0; j < blockWordsLength; j++) {
                blockWords[j] ^= intermediateWords[j];
              }
            }
            derivedKey.concat(block);
            blockIndexWords[0]++;
          }
          derivedKey.sigBytes = keySize * 4;
          return derivedKey;
        }
      });
      C.PBKDF2 = function(password, salt, cfg) {
        return PBKDF2.create(cfg).compute(password, salt);
      };
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var Base = C_lib.Base;
      var WordArray = C_lib.WordArray;
      var C_algo = C.algo;
      var MD5 = C_algo.MD5;
      var EvpKDF = C_algo.EvpKDF = Base.extend({
        /**
         * Configuration options.
         *
         * @property {number} keySize The key size in words to generate. Default: 4 (128 bits)
         * @property {Hasher} hasher The hash algorithm to use. Default: MD5
         * @property {number} iterations The number of iterations to perform. Default: 1
         */
        cfg: Base.extend({
          keySize: 128 / 32,
          hasher: MD5,
          iterations: 1
        }),
        /**
         * Initializes a newly created key derivation function.
         *
         * @param {Object} cfg (Optional) The configuration options to use for the derivation.
         *
         * @example
         *
         *     var kdf = CryptoJS.algo.EvpKDF.create();
         *     var kdf = CryptoJS.algo.EvpKDF.create({ keySize: 8 });
         *     var kdf = CryptoJS.algo.EvpKDF.create({ keySize: 8, iterations: 1000 });
         */
        init: function(cfg) {
          this.cfg = this.cfg.extend(cfg);
        },
        /**
         * Derives a key from a password.
         *
         * @param {WordArray|string} password The password.
         * @param {WordArray|string} salt A salt.
         *
         * @return {WordArray} The derived key.
         *
         * @example
         *
         *     var key = kdf.compute(password, salt);
         */
        compute: function(password, salt) {
          var block;
          var cfg = this.cfg;
          var hasher = cfg.hasher.create();
          var derivedKey = WordArray.create();
          var derivedKeyWords = derivedKey.words;
          var keySize = cfg.keySize;
          var iterations = cfg.iterations;
          while (derivedKeyWords.length < keySize) {
            if (block) {
              hasher.update(block);
            }
            block = hasher.update(password).finalize(salt);
            hasher.reset();
            for (var i = 1; i < iterations; i++) {
              block = hasher.finalize(block);
              hasher.reset();
            }
            derivedKey.concat(block);
          }
          derivedKey.sigBytes = keySize * 4;
          return derivedKey;
        }
      });
      C.EvpKDF = function(password, salt, cfg) {
        return EvpKDF.create(cfg).compute(password, salt);
      };
    })();
    CryptoJS.lib.Cipher || (function(undefined2) {
      var C = CryptoJS;
      var C_lib = C.lib;
      var Base = C_lib.Base;
      var WordArray = C_lib.WordArray;
      var BufferedBlockAlgorithm = C_lib.BufferedBlockAlgorithm;
      var C_enc = C.enc;
      var Utf8 = C_enc.Utf8;
      var Base64 = C_enc.Base64;
      var C_algo = C.algo;
      var EvpKDF = C_algo.EvpKDF;
      var Cipher = C_lib.Cipher = BufferedBlockAlgorithm.extend({
        /**
         * Configuration options.
         *
         * @property {WordArray} iv The IV to use for this operation.
         */
        cfg: Base.extend(),
        /**
         * Creates this cipher in encryption mode.
         *
         * @param {WordArray} key The key.
         * @param {Object} cfg (Optional) The configuration options to use for this operation.
         *
         * @return {Cipher} A cipher instance.
         *
         * @static
         *
         * @example
         *
         *     var cipher = CryptoJS.algo.AES.createEncryptor(keyWordArray, { iv: ivWordArray });
         */
        createEncryptor: function(key, cfg) {
          return this.create(this._ENC_XFORM_MODE, key, cfg);
        },
        /**
         * Creates this cipher in decryption mode.
         *
         * @param {WordArray} key The key.
         * @param {Object} cfg (Optional) The configuration options to use for this operation.
         *
         * @return {Cipher} A cipher instance.
         *
         * @static
         *
         * @example
         *
         *     var cipher = CryptoJS.algo.AES.createDecryptor(keyWordArray, { iv: ivWordArray });
         */
        createDecryptor: function(key, cfg) {
          return this.create(this._DEC_XFORM_MODE, key, cfg);
        },
        /**
         * Initializes a newly created cipher.
         *
         * @param {number} xformMode Either the encryption or decryption transormation mode constant.
         * @param {WordArray} key The key.
         * @param {Object} cfg (Optional) The configuration options to use for this operation.
         *
         * @example
         *
         *     var cipher = CryptoJS.algo.AES.create(CryptoJS.algo.AES._ENC_XFORM_MODE, keyWordArray, { iv: ivWordArray });
         */
        init: function(xformMode, key, cfg) {
          this.cfg = this.cfg.extend(cfg);
          this._xformMode = xformMode;
          this._key = key;
          this.reset();
        },
        /**
         * Resets this cipher to its initial state.
         *
         * @example
         *
         *     cipher.reset();
         */
        reset: function() {
          BufferedBlockAlgorithm.reset.call(this);
          this._doReset();
        },
        /**
         * Adds data to be encrypted or decrypted.
         *
         * @param {WordArray|string} dataUpdate The data to encrypt or decrypt.
         *
         * @return {WordArray} The data after processing.
         *
         * @example
         *
         *     var encrypted = cipher.process('data');
         *     var encrypted = cipher.process(wordArray);
         */
        process: function(dataUpdate) {
          this._append(dataUpdate);
          return this._process();
        },
        /**
         * Finalizes the encryption or decryption process.
         * Note that the finalize operation is effectively a destructive, read-once operation.
         *
         * @param {WordArray|string} dataUpdate The final data to encrypt or decrypt.
         *
         * @return {WordArray} The data after final processing.
         *
         * @example
         *
         *     var encrypted = cipher.finalize();
         *     var encrypted = cipher.finalize('data');
         *     var encrypted = cipher.finalize(wordArray);
         */
        finalize: function(dataUpdate) {
          if (dataUpdate) {
            this._append(dataUpdate);
          }
          var finalProcessedData = this._doFinalize();
          return finalProcessedData;
        },
        keySize: 128 / 32,
        ivSize: 128 / 32,
        _ENC_XFORM_MODE: 1,
        _DEC_XFORM_MODE: 2,
        /**
         * Creates shortcut functions to a cipher's object interface.
         *
         * @param {Cipher} cipher The cipher to create a helper for.
         *
         * @return {Object} An object with encrypt and decrypt shortcut functions.
         *
         * @static
         *
         * @example
         *
         *     var AES = CryptoJS.lib.Cipher._createHelper(CryptoJS.algo.AES);
         */
        _createHelper: /* @__PURE__ */ (function() {
          function selectCipherStrategy(key) {
            if (typeof key == "string") {
              return PasswordBasedCipher;
            } else {
              return SerializableCipher;
            }
          }
          return function(cipher) {
            return {
              encrypt: function(message, key, cfg) {
                return selectCipherStrategy(key).encrypt(cipher, message, key, cfg);
              },
              decrypt: function(ciphertext, key, cfg) {
                return selectCipherStrategy(key).decrypt(cipher, ciphertext, key, cfg);
              }
            };
          };
        })()
      });
      var StreamCipher = C_lib.StreamCipher = Cipher.extend({
        _doFinalize: function() {
          var finalProcessedBlocks = this._process(true);
          return finalProcessedBlocks;
        },
        blockSize: 1
      });
      var C_mode = C.mode = {};
      var BlockCipherMode = C_lib.BlockCipherMode = Base.extend({
        /**
         * Creates this mode for encryption.
         *
         * @param {Cipher} cipher A block cipher instance.
         * @param {Array} iv The IV words.
         *
         * @static
         *
         * @example
         *
         *     var mode = CryptoJS.mode.CBC.createEncryptor(cipher, iv.words);
         */
        createEncryptor: function(cipher, iv) {
          return this.Encryptor.create(cipher, iv);
        },
        /**
         * Creates this mode for decryption.
         *
         * @param {Cipher} cipher A block cipher instance.
         * @param {Array} iv The IV words.
         *
         * @static
         *
         * @example
         *
         *     var mode = CryptoJS.mode.CBC.createDecryptor(cipher, iv.words);
         */
        createDecryptor: function(cipher, iv) {
          return this.Decryptor.create(cipher, iv);
        },
        /**
         * Initializes a newly created mode.
         *
         * @param {Cipher} cipher A block cipher instance.
         * @param {Array} iv The IV words.
         *
         * @example
         *
         *     var mode = CryptoJS.mode.CBC.Encryptor.create(cipher, iv.words);
         */
        init: function(cipher, iv) {
          this._cipher = cipher;
          this._iv = iv;
        }
      });
      var CBC = C_mode.CBC = (function() {
        var CBC2 = BlockCipherMode.extend();
        CBC2.Encryptor = CBC2.extend({
          /**
           * Processes the data block at offset.
           *
           * @param {Array} words The data words to operate on.
           * @param {number} offset The offset where the block starts.
           *
           * @example
           *
           *     mode.processBlock(data.words, offset);
           */
          processBlock: function(words, offset) {
            var cipher = this._cipher;
            var blockSize = cipher.blockSize;
            xorBlock.call(this, words, offset, blockSize);
            cipher.encryptBlock(words, offset);
            this._prevBlock = words.slice(offset, offset + blockSize);
          }
        });
        CBC2.Decryptor = CBC2.extend({
          /**
           * Processes the data block at offset.
           *
           * @param {Array} words The data words to operate on.
           * @param {number} offset The offset where the block starts.
           *
           * @example
           *
           *     mode.processBlock(data.words, offset);
           */
          processBlock: function(words, offset) {
            var cipher = this._cipher;
            var blockSize = cipher.blockSize;
            var thisBlock = words.slice(offset, offset + blockSize);
            cipher.decryptBlock(words, offset);
            xorBlock.call(this, words, offset, blockSize);
            this._prevBlock = thisBlock;
          }
        });
        function xorBlock(words, offset, blockSize) {
          var block;
          var iv = this._iv;
          if (iv) {
            block = iv;
            this._iv = undefined2;
          } else {
            block = this._prevBlock;
          }
          for (var i = 0; i < blockSize; i++) {
            words[offset + i] ^= block[i];
          }
        }
        return CBC2;
      })();
      var C_pad = C.pad = {};
      var Pkcs7 = C_pad.Pkcs7 = {
        /**
         * Pads data using the algorithm defined in PKCS #5/7.
         *
         * @param {WordArray} data The data to pad.
         * @param {number} blockSize The multiple that the data should be padded to.
         *
         * @static
         *
         * @example
         *
         *     CryptoJS.pad.Pkcs7.pad(wordArray, 4);
         */
        pad: function(data, blockSize) {
          var blockSizeBytes = blockSize * 4;
          var nPaddingBytes = blockSizeBytes - data.sigBytes % blockSizeBytes;
          var paddingWord = nPaddingBytes << 24 | nPaddingBytes << 16 | nPaddingBytes << 8 | nPaddingBytes;
          var paddingWords = [];
          for (var i = 0; i < nPaddingBytes; i += 4) {
            paddingWords.push(paddingWord);
          }
          var padding = WordArray.create(paddingWords, nPaddingBytes);
          data.concat(padding);
        },
        /**
         * Unpads data that had been padded using the algorithm defined in PKCS #5/7.
         *
         * @param {WordArray} data The data to unpad.
         *
         * @static
         *
         * @example
         *
         *     CryptoJS.pad.Pkcs7.unpad(wordArray);
         */
        unpad: function(data) {
          var nPaddingBytes = data.words[data.sigBytes - 1 >>> 2] & 255;
          data.sigBytes -= nPaddingBytes;
        }
      };
      var BlockCipher = C_lib.BlockCipher = Cipher.extend({
        /**
         * Configuration options.
         *
         * @property {Mode} mode The block mode to use. Default: CBC
         * @property {Padding} padding The padding strategy to use. Default: Pkcs7
         */
        cfg: Cipher.cfg.extend({
          mode: CBC,
          padding: Pkcs7
        }),
        reset: function() {
          var modeCreator;
          Cipher.reset.call(this);
          var cfg = this.cfg;
          var iv = cfg.iv;
          var mode = cfg.mode;
          if (this._xformMode == this._ENC_XFORM_MODE) {
            modeCreator = mode.createEncryptor;
          } else {
            modeCreator = mode.createDecryptor;
            this._minBufferSize = 1;
          }
          if (this._mode && this._mode.__creator == modeCreator) {
            this._mode.init(this, iv && iv.words);
          } else {
            this._mode = modeCreator.call(mode, this, iv && iv.words);
            this._mode.__creator = modeCreator;
          }
        },
        _doProcessBlock: function(words, offset) {
          this._mode.processBlock(words, offset);
        },
        _doFinalize: function() {
          var finalProcessedBlocks;
          var padding = this.cfg.padding;
          if (this._xformMode == this._ENC_XFORM_MODE) {
            padding.pad(this._data, this.blockSize);
            finalProcessedBlocks = this._process(true);
          } else {
            finalProcessedBlocks = this._process(true);
            padding.unpad(finalProcessedBlocks);
          }
          return finalProcessedBlocks;
        },
        blockSize: 128 / 32
      });
      var CipherParams = C_lib.CipherParams = Base.extend({
        /**
         * Initializes a newly created cipher params object.
         *
         * @param {Object} cipherParams An object with any of the possible cipher parameters.
         *
         * @example
         *
         *     var cipherParams = CryptoJS.lib.CipherParams.create({
         *         ciphertext: ciphertextWordArray,
         *         key: keyWordArray,
         *         iv: ivWordArray,
         *         salt: saltWordArray,
         *         algorithm: CryptoJS.algo.AES,
         *         mode: CryptoJS.mode.CBC,
         *         padding: CryptoJS.pad.PKCS7,
         *         blockSize: 4,
         *         formatter: CryptoJS.format.OpenSSL
         *     });
         */
        init: function(cipherParams) {
          this.mixIn(cipherParams);
        },
        /**
         * Converts this cipher params object to a string.
         *
         * @param {Format} formatter (Optional) The formatting strategy to use.
         *
         * @return {string} The stringified cipher params.
         *
         * @throws Error If neither the formatter nor the default formatter is set.
         *
         * @example
         *
         *     var string = cipherParams + '';
         *     var string = cipherParams.toString();
         *     var string = cipherParams.toString(CryptoJS.format.OpenSSL);
         */
        toString: function(formatter) {
          return (formatter || this.formatter).stringify(this);
        }
      });
      var C_format = C.format = {};
      var OpenSSLFormatter = C_format.OpenSSL = {
        /**
         * Converts a cipher params object to an OpenSSL-compatible string.
         *
         * @param {CipherParams} cipherParams The cipher params object.
         *
         * @return {string} The OpenSSL-compatible string.
         *
         * @static
         *
         * @example
         *
         *     var openSSLString = CryptoJS.format.OpenSSL.stringify(cipherParams);
         */
        stringify: function(cipherParams) {
          var wordArray;
          var ciphertext = cipherParams.ciphertext;
          var salt = cipherParams.salt;
          if (salt) {
            wordArray = WordArray.create([1398893684, 1701076831]).concat(salt).concat(ciphertext);
          } else {
            wordArray = ciphertext;
          }
          return wordArray.toString(Base64);
        },
        /**
         * Converts an OpenSSL-compatible string to a cipher params object.
         *
         * @param {string} openSSLStr The OpenSSL-compatible string.
         *
         * @return {CipherParams} The cipher params object.
         *
         * @static
         *
         * @example
         *
         *     var cipherParams = CryptoJS.format.OpenSSL.parse(openSSLString);
         */
        parse: function(openSSLStr) {
          var salt;
          var ciphertext = Base64.parse(openSSLStr);
          var ciphertextWords = ciphertext.words;
          if (ciphertextWords[0] == 1398893684 && ciphertextWords[1] == 1701076831) {
            salt = WordArray.create(ciphertextWords.slice(2, 4));
            ciphertextWords.splice(0, 4);
            ciphertext.sigBytes -= 16;
          }
          return CipherParams.create({ ciphertext, salt });
        }
      };
      var SerializableCipher = C_lib.SerializableCipher = Base.extend({
        /**
         * Configuration options.
         *
         * @property {Formatter} format The formatting strategy to convert cipher param objects to and from a string. Default: OpenSSL
         */
        cfg: Base.extend({
          format: OpenSSLFormatter
        }),
        /**
         * Encrypts a message.
         *
         * @param {Cipher} cipher The cipher algorithm to use.
         * @param {WordArray|string} message The message to encrypt.
         * @param {WordArray} key The key.
         * @param {Object} cfg (Optional) The configuration options to use for this operation.
         *
         * @return {CipherParams} A cipher params object.
         *
         * @static
         *
         * @example
         *
         *     var ciphertextParams = CryptoJS.lib.SerializableCipher.encrypt(CryptoJS.algo.AES, message, key);
         *     var ciphertextParams = CryptoJS.lib.SerializableCipher.encrypt(CryptoJS.algo.AES, message, key, { iv: iv });
         *     var ciphertextParams = CryptoJS.lib.SerializableCipher.encrypt(CryptoJS.algo.AES, message, key, { iv: iv, format: CryptoJS.format.OpenSSL });
         */
        encrypt: function(cipher, message, key, cfg) {
          cfg = this.cfg.extend(cfg);
          var encryptor = cipher.createEncryptor(key, cfg);
          var ciphertext = encryptor.finalize(message);
          var cipherCfg = encryptor.cfg;
          return CipherParams.create({
            ciphertext,
            key,
            iv: cipherCfg.iv,
            algorithm: cipher,
            mode: cipherCfg.mode,
            padding: cipherCfg.padding,
            blockSize: cipher.blockSize,
            formatter: cfg.format
          });
        },
        /**
         * Decrypts serialized ciphertext.
         *
         * @param {Cipher} cipher The cipher algorithm to use.
         * @param {CipherParams|string} ciphertext The ciphertext to decrypt.
         * @param {WordArray} key The key.
         * @param {Object} cfg (Optional) The configuration options to use for this operation.
         *
         * @return {WordArray} The plaintext.
         *
         * @static
         *
         * @example
         *
         *     var plaintext = CryptoJS.lib.SerializableCipher.decrypt(CryptoJS.algo.AES, formattedCiphertext, key, { iv: iv, format: CryptoJS.format.OpenSSL });
         *     var plaintext = CryptoJS.lib.SerializableCipher.decrypt(CryptoJS.algo.AES, ciphertextParams, key, { iv: iv, format: CryptoJS.format.OpenSSL });
         */
        decrypt: function(cipher, ciphertext, key, cfg) {
          cfg = this.cfg.extend(cfg);
          ciphertext = this._parse(ciphertext, cfg.format);
          var plaintext = cipher.createDecryptor(key, cfg).finalize(ciphertext.ciphertext);
          return plaintext;
        },
        /**
         * Converts serialized ciphertext to CipherParams,
         * else assumed CipherParams already and returns ciphertext unchanged.
         *
         * @param {CipherParams|string} ciphertext The ciphertext.
         * @param {Formatter} format The formatting strategy to use to parse serialized ciphertext.
         *
         * @return {CipherParams} The unserialized ciphertext.
         *
         * @static
         *
         * @example
         *
         *     var ciphertextParams = CryptoJS.lib.SerializableCipher._parse(ciphertextStringOrParams, format);
         */
        _parse: function(ciphertext, format) {
          if (typeof ciphertext == "string") {
            return format.parse(ciphertext, this);
          } else {
            return ciphertext;
          }
        }
      });
      var C_kdf = C.kdf = {};
      var OpenSSLKdf = C_kdf.OpenSSL = {
        /**
         * Derives a key and IV from a password.
         *
         * @param {string} password The password to derive from.
         * @param {number} keySize The size in words of the key to generate.
         * @param {number} ivSize The size in words of the IV to generate.
         * @param {WordArray|string} salt (Optional) A 64-bit salt to use. If omitted, a salt will be generated randomly.
         *
         * @return {CipherParams} A cipher params object with the key, IV, and salt.
         *
         * @static
         *
         * @example
         *
         *     var derivedParams = CryptoJS.kdf.OpenSSL.execute('Password', 256/32, 128/32);
         *     var derivedParams = CryptoJS.kdf.OpenSSL.execute('Password', 256/32, 128/32, 'saltsalt');
         */
        execute: function(password, keySize, ivSize, salt, hasher) {
          if (!salt) {
            salt = WordArray.random(64 / 8);
          }
          if (!hasher) {
            var key = EvpKDF.create({ keySize: keySize + ivSize }).compute(password, salt);
          } else {
            var key = EvpKDF.create({ keySize: keySize + ivSize, hasher }).compute(password, salt);
          }
          var iv = WordArray.create(key.words.slice(keySize), ivSize * 4);
          key.sigBytes = keySize * 4;
          return CipherParams.create({ key, iv, salt });
        }
      };
      var PasswordBasedCipher = C_lib.PasswordBasedCipher = SerializableCipher.extend({
        /**
         * Configuration options.
         *
         * @property {KDF} kdf The key derivation function to use to generate a key and IV from a password. Default: OpenSSL
         */
        cfg: SerializableCipher.cfg.extend({
          kdf: OpenSSLKdf
        }),
        /**
         * Encrypts a message using a password.
         *
         * @param {Cipher} cipher The cipher algorithm to use.
         * @param {WordArray|string} message The message to encrypt.
         * @param {string} password The password.
         * @param {Object} cfg (Optional) The configuration options to use for this operation.
         *
         * @return {CipherParams} A cipher params object.
         *
         * @static
         *
         * @example
         *
         *     var ciphertextParams = CryptoJS.lib.PasswordBasedCipher.encrypt(CryptoJS.algo.AES, message, 'password');
         *     var ciphertextParams = CryptoJS.lib.PasswordBasedCipher.encrypt(CryptoJS.algo.AES, message, 'password', { format: CryptoJS.format.OpenSSL });
         */
        encrypt: function(cipher, message, password, cfg) {
          cfg = this.cfg.extend(cfg);
          var derivedParams = cfg.kdf.execute(password, cipher.keySize, cipher.ivSize, cfg.salt, cfg.hasher);
          cfg.iv = derivedParams.iv;
          var ciphertext = SerializableCipher.encrypt.call(this, cipher, message, derivedParams.key, cfg);
          ciphertext.mixIn(derivedParams);
          return ciphertext;
        },
        /**
         * Decrypts serialized ciphertext using a password.
         *
         * @param {Cipher} cipher The cipher algorithm to use.
         * @param {CipherParams|string} ciphertext The ciphertext to decrypt.
         * @param {string} password The password.
         * @param {Object} cfg (Optional) The configuration options to use for this operation.
         *
         * @return {WordArray} The plaintext.
         *
         * @static
         *
         * @example
         *
         *     var plaintext = CryptoJS.lib.PasswordBasedCipher.decrypt(CryptoJS.algo.AES, formattedCiphertext, 'password', { format: CryptoJS.format.OpenSSL });
         *     var plaintext = CryptoJS.lib.PasswordBasedCipher.decrypt(CryptoJS.algo.AES, ciphertextParams, 'password', { format: CryptoJS.format.OpenSSL });
         */
        decrypt: function(cipher, ciphertext, password, cfg) {
          cfg = this.cfg.extend(cfg);
          ciphertext = this._parse(ciphertext, cfg.format);
          var derivedParams = cfg.kdf.execute(password, cipher.keySize, cipher.ivSize, ciphertext.salt, cfg.hasher);
          cfg.iv = derivedParams.iv;
          var plaintext = SerializableCipher.decrypt.call(this, cipher, ciphertext, derivedParams.key, cfg);
          return plaintext;
        }
      });
    })();
    CryptoJS.mode.CFB = (function() {
      var CFB = CryptoJS.lib.BlockCipherMode.extend();
      CFB.Encryptor = CFB.extend({
        processBlock: function(words, offset) {
          var cipher = this._cipher;
          var blockSize = cipher.blockSize;
          generateKeystreamAndEncrypt.call(this, words, offset, blockSize, cipher);
          this._prevBlock = words.slice(offset, offset + blockSize);
        }
      });
      CFB.Decryptor = CFB.extend({
        processBlock: function(words, offset) {
          var cipher = this._cipher;
          var blockSize = cipher.blockSize;
          var thisBlock = words.slice(offset, offset + blockSize);
          generateKeystreamAndEncrypt.call(this, words, offset, blockSize, cipher);
          this._prevBlock = thisBlock;
        }
      });
      function generateKeystreamAndEncrypt(words, offset, blockSize, cipher) {
        var keystream;
        var iv = this._iv;
        if (iv) {
          keystream = iv.slice(0);
          this._iv = void 0;
        } else {
          keystream = this._prevBlock;
        }
        cipher.encryptBlock(keystream, 0);
        for (var i = 0; i < blockSize; i++) {
          words[offset + i] ^= keystream[i];
        }
      }
      return CFB;
    })();
    CryptoJS.mode.CTR = (function() {
      var CTR = CryptoJS.lib.BlockCipherMode.extend();
      var Encryptor = CTR.Encryptor = CTR.extend({
        processBlock: function(words, offset) {
          var cipher = this._cipher;
          var blockSize = cipher.blockSize;
          var iv = this._iv;
          var counter = this._counter;
          if (iv) {
            counter = this._counter = iv.slice(0);
            this._iv = void 0;
          }
          var keystream = counter.slice(0);
          cipher.encryptBlock(keystream, 0);
          counter[blockSize - 1] = counter[blockSize - 1] + 1 | 0;
          for (var i = 0; i < blockSize; i++) {
            words[offset + i] ^= keystream[i];
          }
        }
      });
      CTR.Decryptor = Encryptor;
      return CTR;
    })();
    /** @preserve
     * Counter block mode compatible with  Dr Brian Gladman fileenc.c
     * derived from CryptoJS.mode.CTR
     * Jan Hruby jhruby.web@gmail.com
     */
    CryptoJS.mode.CTRGladman = (function() {
      var CTRGladman = CryptoJS.lib.BlockCipherMode.extend();
      function incWord(word) {
        if ((word >> 24 & 255) === 255) {
          var b1 = word >> 16 & 255;
          var b2 = word >> 8 & 255;
          var b3 = word & 255;
          if (b1 === 255) {
            b1 = 0;
            if (b2 === 255) {
              b2 = 0;
              if (b3 === 255) {
                b3 = 0;
              } else {
                ++b3;
              }
            } else {
              ++b2;
            }
          } else {
            ++b1;
          }
          word = 0;
          word += b1 << 16;
          word += b2 << 8;
          word += b3;
        } else {
          word += 1 << 24;
        }
        return word;
      }
      function incCounter(counter) {
        if ((counter[0] = incWord(counter[0])) === 0) {
          counter[1] = incWord(counter[1]);
        }
        return counter;
      }
      var Encryptor = CTRGladman.Encryptor = CTRGladman.extend({
        processBlock: function(words, offset) {
          var cipher = this._cipher;
          var blockSize = cipher.blockSize;
          var iv = this._iv;
          var counter = this._counter;
          if (iv) {
            counter = this._counter = iv.slice(0);
            this._iv = void 0;
          }
          incCounter(counter);
          var keystream = counter.slice(0);
          cipher.encryptBlock(keystream, 0);
          for (var i = 0; i < blockSize; i++) {
            words[offset + i] ^= keystream[i];
          }
        }
      });
      CTRGladman.Decryptor = Encryptor;
      return CTRGladman;
    })();
    CryptoJS.mode.OFB = (function() {
      var OFB = CryptoJS.lib.BlockCipherMode.extend();
      var Encryptor = OFB.Encryptor = OFB.extend({
        processBlock: function(words, offset) {
          var cipher = this._cipher;
          var blockSize = cipher.blockSize;
          var iv = this._iv;
          var keystream = this._keystream;
          if (iv) {
            keystream = this._keystream = iv.slice(0);
            this._iv = void 0;
          }
          cipher.encryptBlock(keystream, 0);
          for (var i = 0; i < blockSize; i++) {
            words[offset + i] ^= keystream[i];
          }
        }
      });
      OFB.Decryptor = Encryptor;
      return OFB;
    })();
    CryptoJS.mode.ECB = (function() {
      var ECB = CryptoJS.lib.BlockCipherMode.extend();
      ECB.Encryptor = ECB.extend({
        processBlock: function(words, offset) {
          this._cipher.encryptBlock(words, offset);
        }
      });
      ECB.Decryptor = ECB.extend({
        processBlock: function(words, offset) {
          this._cipher.decryptBlock(words, offset);
        }
      });
      return ECB;
    })();
    CryptoJS.pad.AnsiX923 = {
      pad: function(data, blockSize) {
        var dataSigBytes = data.sigBytes;
        var blockSizeBytes = blockSize * 4;
        var nPaddingBytes = blockSizeBytes - dataSigBytes % blockSizeBytes;
        var lastBytePos = dataSigBytes + nPaddingBytes - 1;
        data.clamp();
        data.words[lastBytePos >>> 2] |= nPaddingBytes << 24 - lastBytePos % 4 * 8;
        data.sigBytes += nPaddingBytes;
      },
      unpad: function(data) {
        var nPaddingBytes = data.words[data.sigBytes - 1 >>> 2] & 255;
        data.sigBytes -= nPaddingBytes;
      }
    };
    CryptoJS.pad.Iso10126 = {
      pad: function(data, blockSize) {
        var blockSizeBytes = blockSize * 4;
        var nPaddingBytes = blockSizeBytes - data.sigBytes % blockSizeBytes;
        data.concat(CryptoJS.lib.WordArray.random(nPaddingBytes - 1)).concat(CryptoJS.lib.WordArray.create([nPaddingBytes << 24], 1));
      },
      unpad: function(data) {
        var nPaddingBytes = data.words[data.sigBytes - 1 >>> 2] & 255;
        data.sigBytes -= nPaddingBytes;
      }
    };
    CryptoJS.pad.Iso97971 = {
      pad: function(data, blockSize) {
        data.concat(CryptoJS.lib.WordArray.create([2147483648], 1));
        CryptoJS.pad.ZeroPadding.pad(data, blockSize);
      },
      unpad: function(data) {
        CryptoJS.pad.ZeroPadding.unpad(data);
        data.sigBytes--;
      }
    };
    CryptoJS.pad.ZeroPadding = {
      pad: function(data, blockSize) {
        var blockSizeBytes = blockSize * 4;
        data.clamp();
        data.sigBytes += blockSizeBytes - (data.sigBytes % blockSizeBytes || blockSizeBytes);
      },
      unpad: function(data) {
        var dataWords = data.words;
        var i = data.sigBytes - 1;
        for (var i = data.sigBytes - 1; i >= 0; i--) {
          if (dataWords[i >>> 2] >>> 24 - i % 4 * 8 & 255) {
            data.sigBytes = i + 1;
            break;
          }
        }
      }
    };
    CryptoJS.pad.NoPadding = {
      pad: function() {
      },
      unpad: function() {
      }
    };
    (function(undefined2) {
      var C = CryptoJS;
      var C_lib = C.lib;
      var CipherParams = C_lib.CipherParams;
      var C_enc = C.enc;
      var Hex = C_enc.Hex;
      var C_format = C.format;
      var HexFormatter = C_format.Hex = {
        /**
         * Converts the ciphertext of a cipher params object to a hexadecimally encoded string.
         *
         * @param {CipherParams} cipherParams The cipher params object.
         *
         * @return {string} The hexadecimally encoded string.
         *
         * @static
         *
         * @example
         *
         *     var hexString = CryptoJS.format.Hex.stringify(cipherParams);
         */
        stringify: function(cipherParams) {
          return cipherParams.ciphertext.toString(Hex);
        },
        /**
         * Converts a hexadecimally encoded ciphertext string to a cipher params object.
         *
         * @param {string} input The hexadecimally encoded string.
         *
         * @return {CipherParams} The cipher params object.
         *
         * @static
         *
         * @example
         *
         *     var cipherParams = CryptoJS.format.Hex.parse(hexString);
         */
        parse: function(input) {
          var ciphertext = Hex.parse(input);
          return CipherParams.create({ ciphertext });
        }
      };
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var BlockCipher = C_lib.BlockCipher;
      var C_algo = C.algo;
      var SBOX = [];
      var INV_SBOX = [];
      var SUB_MIX_0 = [];
      var SUB_MIX_1 = [];
      var SUB_MIX_2 = [];
      var SUB_MIX_3 = [];
      var INV_SUB_MIX_0 = [];
      var INV_SUB_MIX_1 = [];
      var INV_SUB_MIX_2 = [];
      var INV_SUB_MIX_3 = [];
      (function() {
        var d = [];
        for (var i = 0; i < 256; i++) {
          if (i < 128) {
            d[i] = i << 1;
          } else {
            d[i] = i << 1 ^ 283;
          }
        }
        var x = 0;
        var xi = 0;
        for (var i = 0; i < 256; i++) {
          var sx = xi ^ xi << 1 ^ xi << 2 ^ xi << 3 ^ xi << 4;
          sx = sx >>> 8 ^ sx & 255 ^ 99;
          SBOX[x] = sx;
          INV_SBOX[sx] = x;
          var x2 = d[x];
          var x4 = d[x2];
          var x8 = d[x4];
          var t = d[sx] * 257 ^ sx * 16843008;
          SUB_MIX_0[x] = t << 24 | t >>> 8;
          SUB_MIX_1[x] = t << 16 | t >>> 16;
          SUB_MIX_2[x] = t << 8 | t >>> 24;
          SUB_MIX_3[x] = t;
          var t = x8 * 16843009 ^ x4 * 65537 ^ x2 * 257 ^ x * 16843008;
          INV_SUB_MIX_0[sx] = t << 24 | t >>> 8;
          INV_SUB_MIX_1[sx] = t << 16 | t >>> 16;
          INV_SUB_MIX_2[sx] = t << 8 | t >>> 24;
          INV_SUB_MIX_3[sx] = t;
          if (!x) {
            x = xi = 1;
          } else {
            x = x2 ^ d[d[d[x8 ^ x2]]];
            xi ^= d[d[xi]];
          }
        }
      })();
      var RCON = [0, 1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
      var AES = C_algo.AES = BlockCipher.extend({
        _doReset: function() {
          var t;
          if (this._nRounds && this._keyPriorReset === this._key) {
            return;
          }
          var key = this._keyPriorReset = this._key;
          var keyWords = key.words;
          var keySize = key.sigBytes / 4;
          var nRounds = this._nRounds = keySize + 6;
          var ksRows = (nRounds + 1) * 4;
          var keySchedule = this._keySchedule = [];
          for (var ksRow = 0; ksRow < ksRows; ksRow++) {
            if (ksRow < keySize) {
              keySchedule[ksRow] = keyWords[ksRow];
            } else {
              t = keySchedule[ksRow - 1];
              if (!(ksRow % keySize)) {
                t = t << 8 | t >>> 24;
                t = SBOX[t >>> 24] << 24 | SBOX[t >>> 16 & 255] << 16 | SBOX[t >>> 8 & 255] << 8 | SBOX[t & 255];
                t ^= RCON[ksRow / keySize | 0] << 24;
              } else if (keySize > 6 && ksRow % keySize == 4) {
                t = SBOX[t >>> 24] << 24 | SBOX[t >>> 16 & 255] << 16 | SBOX[t >>> 8 & 255] << 8 | SBOX[t & 255];
              }
              keySchedule[ksRow] = keySchedule[ksRow - keySize] ^ t;
            }
          }
          var invKeySchedule = this._invKeySchedule = [];
          for (var invKsRow = 0; invKsRow < ksRows; invKsRow++) {
            var ksRow = ksRows - invKsRow;
            if (invKsRow % 4) {
              var t = keySchedule[ksRow];
            } else {
              var t = keySchedule[ksRow - 4];
            }
            if (invKsRow < 4 || ksRow <= 4) {
              invKeySchedule[invKsRow] = t;
            } else {
              invKeySchedule[invKsRow] = INV_SUB_MIX_0[SBOX[t >>> 24]] ^ INV_SUB_MIX_1[SBOX[t >>> 16 & 255]] ^ INV_SUB_MIX_2[SBOX[t >>> 8 & 255]] ^ INV_SUB_MIX_3[SBOX[t & 255]];
            }
          }
        },
        encryptBlock: function(M, offset) {
          this._doCryptBlock(M, offset, this._keySchedule, SUB_MIX_0, SUB_MIX_1, SUB_MIX_2, SUB_MIX_3, SBOX);
        },
        decryptBlock: function(M, offset) {
          var t = M[offset + 1];
          M[offset + 1] = M[offset + 3];
          M[offset + 3] = t;
          this._doCryptBlock(M, offset, this._invKeySchedule, INV_SUB_MIX_0, INV_SUB_MIX_1, INV_SUB_MIX_2, INV_SUB_MIX_3, INV_SBOX);
          var t = M[offset + 1];
          M[offset + 1] = M[offset + 3];
          M[offset + 3] = t;
        },
        _doCryptBlock: function(M, offset, keySchedule, SUB_MIX_02, SUB_MIX_12, SUB_MIX_22, SUB_MIX_32, SBOX2) {
          var nRounds = this._nRounds;
          var s0 = M[offset] ^ keySchedule[0];
          var s1 = M[offset + 1] ^ keySchedule[1];
          var s2 = M[offset + 2] ^ keySchedule[2];
          var s3 = M[offset + 3] ^ keySchedule[3];
          var ksRow = 4;
          for (var round = 1; round < nRounds; round++) {
            var t0 = SUB_MIX_02[s0 >>> 24] ^ SUB_MIX_12[s1 >>> 16 & 255] ^ SUB_MIX_22[s2 >>> 8 & 255] ^ SUB_MIX_32[s3 & 255] ^ keySchedule[ksRow++];
            var t1 = SUB_MIX_02[s1 >>> 24] ^ SUB_MIX_12[s2 >>> 16 & 255] ^ SUB_MIX_22[s3 >>> 8 & 255] ^ SUB_MIX_32[s0 & 255] ^ keySchedule[ksRow++];
            var t2 = SUB_MIX_02[s2 >>> 24] ^ SUB_MIX_12[s3 >>> 16 & 255] ^ SUB_MIX_22[s0 >>> 8 & 255] ^ SUB_MIX_32[s1 & 255] ^ keySchedule[ksRow++];
            var t3 = SUB_MIX_02[s3 >>> 24] ^ SUB_MIX_12[s0 >>> 16 & 255] ^ SUB_MIX_22[s1 >>> 8 & 255] ^ SUB_MIX_32[s2 & 255] ^ keySchedule[ksRow++];
            s0 = t0;
            s1 = t1;
            s2 = t2;
            s3 = t3;
          }
          var t0 = (SBOX2[s0 >>> 24] << 24 | SBOX2[s1 >>> 16 & 255] << 16 | SBOX2[s2 >>> 8 & 255] << 8 | SBOX2[s3 & 255]) ^ keySchedule[ksRow++];
          var t1 = (SBOX2[s1 >>> 24] << 24 | SBOX2[s2 >>> 16 & 255] << 16 | SBOX2[s3 >>> 8 & 255] << 8 | SBOX2[s0 & 255]) ^ keySchedule[ksRow++];
          var t2 = (SBOX2[s2 >>> 24] << 24 | SBOX2[s3 >>> 16 & 255] << 16 | SBOX2[s0 >>> 8 & 255] << 8 | SBOX2[s1 & 255]) ^ keySchedule[ksRow++];
          var t3 = (SBOX2[s3 >>> 24] << 24 | SBOX2[s0 >>> 16 & 255] << 16 | SBOX2[s1 >>> 8 & 255] << 8 | SBOX2[s2 & 255]) ^ keySchedule[ksRow++];
          M[offset] = t0;
          M[offset + 1] = t1;
          M[offset + 2] = t2;
          M[offset + 3] = t3;
        },
        keySize: 256 / 32
      });
      C.AES = BlockCipher._createHelper(AES);
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var WordArray = C_lib.WordArray;
      var BlockCipher = C_lib.BlockCipher;
      var C_algo = C.algo;
      var PC1 = [
        57,
        49,
        41,
        33,
        25,
        17,
        9,
        1,
        58,
        50,
        42,
        34,
        26,
        18,
        10,
        2,
        59,
        51,
        43,
        35,
        27,
        19,
        11,
        3,
        60,
        52,
        44,
        36,
        63,
        55,
        47,
        39,
        31,
        23,
        15,
        7,
        62,
        54,
        46,
        38,
        30,
        22,
        14,
        6,
        61,
        53,
        45,
        37,
        29,
        21,
        13,
        5,
        28,
        20,
        12,
        4
      ];
      var PC2 = [
        14,
        17,
        11,
        24,
        1,
        5,
        3,
        28,
        15,
        6,
        21,
        10,
        23,
        19,
        12,
        4,
        26,
        8,
        16,
        7,
        27,
        20,
        13,
        2,
        41,
        52,
        31,
        37,
        47,
        55,
        30,
        40,
        51,
        45,
        33,
        48,
        44,
        49,
        39,
        56,
        34,
        53,
        46,
        42,
        50,
        36,
        29,
        32
      ];
      var BIT_SHIFTS = [1, 2, 4, 6, 8, 10, 12, 14, 15, 17, 19, 21, 23, 25, 27, 28];
      var SBOX_P = [
        {
          0: 8421888,
          268435456: 32768,
          536870912: 8421378,
          805306368: 2,
          1073741824: 512,
          1342177280: 8421890,
          1610612736: 8389122,
          1879048192: 8388608,
          2147483648: 514,
          2415919104: 8389120,
          2684354560: 33280,
          2952790016: 8421376,
          3221225472: 32770,
          3489660928: 8388610,
          3758096384: 0,
          4026531840: 33282,
          134217728: 0,
          402653184: 8421890,
          671088640: 33282,
          939524096: 32768,
          1207959552: 8421888,
          1476395008: 512,
          1744830464: 8421378,
          2013265920: 2,
          2281701376: 8389120,
          2550136832: 33280,
          2818572288: 8421376,
          3087007744: 8389122,
          3355443200: 8388610,
          3623878656: 32770,
          3892314112: 514,
          4160749568: 8388608,
          1: 32768,
          268435457: 2,
          536870913: 8421888,
          805306369: 8388608,
          1073741825: 8421378,
          1342177281: 33280,
          1610612737: 512,
          1879048193: 8389122,
          2147483649: 8421890,
          2415919105: 8421376,
          2684354561: 8388610,
          2952790017: 33282,
          3221225473: 514,
          3489660929: 8389120,
          3758096385: 32770,
          4026531841: 0,
          134217729: 8421890,
          402653185: 8421376,
          671088641: 8388608,
          939524097: 512,
          1207959553: 32768,
          1476395009: 8388610,
          1744830465: 2,
          2013265921: 33282,
          2281701377: 32770,
          2550136833: 8389122,
          2818572289: 514,
          3087007745: 8421888,
          3355443201: 8389120,
          3623878657: 0,
          3892314113: 33280,
          4160749569: 8421378
        },
        {
          0: 1074282512,
          16777216: 16384,
          33554432: 524288,
          50331648: 1074266128,
          67108864: 1073741840,
          83886080: 1074282496,
          100663296: 1073758208,
          117440512: 16,
          134217728: 540672,
          150994944: 1073758224,
          167772160: 1073741824,
          184549376: 540688,
          201326592: 524304,
          218103808: 0,
          234881024: 16400,
          251658240: 1074266112,
          8388608: 1073758208,
          25165824: 540688,
          41943040: 16,
          58720256: 1073758224,
          75497472: 1074282512,
          92274688: 1073741824,
          109051904: 524288,
          125829120: 1074266128,
          142606336: 524304,
          159383552: 0,
          176160768: 16384,
          192937984: 1074266112,
          209715200: 1073741840,
          226492416: 540672,
          243269632: 1074282496,
          260046848: 16400,
          268435456: 0,
          285212672: 1074266128,
          301989888: 1073758224,
          318767104: 1074282496,
          335544320: 1074266112,
          352321536: 16,
          369098752: 540688,
          385875968: 16384,
          402653184: 16400,
          419430400: 524288,
          436207616: 524304,
          452984832: 1073741840,
          469762048: 540672,
          486539264: 1073758208,
          503316480: 1073741824,
          520093696: 1074282512,
          276824064: 540688,
          293601280: 524288,
          310378496: 1074266112,
          327155712: 16384,
          343932928: 1073758208,
          360710144: 1074282512,
          377487360: 16,
          394264576: 1073741824,
          411041792: 1074282496,
          427819008: 1073741840,
          444596224: 1073758224,
          461373440: 524304,
          478150656: 0,
          494927872: 16400,
          511705088: 1074266128,
          528482304: 540672
        },
        {
          0: 260,
          1048576: 0,
          2097152: 67109120,
          3145728: 65796,
          4194304: 65540,
          5242880: 67108868,
          6291456: 67174660,
          7340032: 67174400,
          8388608: 67108864,
          9437184: 67174656,
          10485760: 65792,
          11534336: 67174404,
          12582912: 67109124,
          13631488: 65536,
          14680064: 4,
          15728640: 256,
          524288: 67174656,
          1572864: 67174404,
          2621440: 0,
          3670016: 67109120,
          4718592: 67108868,
          5767168: 65536,
          6815744: 65540,
          7864320: 260,
          8912896: 4,
          9961472: 256,
          11010048: 67174400,
          12058624: 65796,
          13107200: 65792,
          14155776: 67109124,
          15204352: 67174660,
          16252928: 67108864,
          16777216: 67174656,
          17825792: 65540,
          18874368: 65536,
          19922944: 67109120,
          20971520: 256,
          22020096: 67174660,
          23068672: 67108868,
          24117248: 0,
          25165824: 67109124,
          26214400: 67108864,
          27262976: 4,
          28311552: 65792,
          29360128: 67174400,
          30408704: 260,
          31457280: 65796,
          32505856: 67174404,
          17301504: 67108864,
          18350080: 260,
          19398656: 67174656,
          20447232: 0,
          21495808: 65540,
          22544384: 67109120,
          23592960: 256,
          24641536: 67174404,
          25690112: 65536,
          26738688: 67174660,
          27787264: 65796,
          28835840: 67108868,
          29884416: 67109124,
          30932992: 67174400,
          31981568: 4,
          33030144: 65792
        },
        {
          0: 2151682048,
          65536: 2147487808,
          131072: 4198464,
          196608: 2151677952,
          262144: 0,
          327680: 4198400,
          393216: 2147483712,
          458752: 4194368,
          524288: 2147483648,
          589824: 4194304,
          655360: 64,
          720896: 2147487744,
          786432: 2151678016,
          851968: 4160,
          917504: 4096,
          983040: 2151682112,
          32768: 2147487808,
          98304: 64,
          163840: 2151678016,
          229376: 2147487744,
          294912: 4198400,
          360448: 2151682112,
          425984: 0,
          491520: 2151677952,
          557056: 4096,
          622592: 2151682048,
          688128: 4194304,
          753664: 4160,
          819200: 2147483648,
          884736: 4194368,
          950272: 4198464,
          1015808: 2147483712,
          1048576: 4194368,
          1114112: 4198400,
          1179648: 2147483712,
          1245184: 0,
          1310720: 4160,
          1376256: 2151678016,
          1441792: 2151682048,
          1507328: 2147487808,
          1572864: 2151682112,
          1638400: 2147483648,
          1703936: 2151677952,
          1769472: 4198464,
          1835008: 2147487744,
          1900544: 4194304,
          1966080: 64,
          2031616: 4096,
          1081344: 2151677952,
          1146880: 2151682112,
          1212416: 0,
          1277952: 4198400,
          1343488: 4194368,
          1409024: 2147483648,
          1474560: 2147487808,
          1540096: 64,
          1605632: 2147483712,
          1671168: 4096,
          1736704: 2147487744,
          1802240: 2151678016,
          1867776: 4160,
          1933312: 2151682048,
          1998848: 4194304,
          2064384: 4198464
        },
        {
          0: 128,
          4096: 17039360,
          8192: 262144,
          12288: 536870912,
          16384: 537133184,
          20480: 16777344,
          24576: 553648256,
          28672: 262272,
          32768: 16777216,
          36864: 537133056,
          40960: 536871040,
          45056: 553910400,
          49152: 553910272,
          53248: 0,
          57344: 17039488,
          61440: 553648128,
          2048: 17039488,
          6144: 553648256,
          10240: 128,
          14336: 17039360,
          18432: 262144,
          22528: 537133184,
          26624: 553910272,
          30720: 536870912,
          34816: 537133056,
          38912: 0,
          43008: 553910400,
          47104: 16777344,
          51200: 536871040,
          55296: 553648128,
          59392: 16777216,
          63488: 262272,
          65536: 262144,
          69632: 128,
          73728: 536870912,
          77824: 553648256,
          81920: 16777344,
          86016: 553910272,
          90112: 537133184,
          94208: 16777216,
          98304: 553910400,
          102400: 553648128,
          106496: 17039360,
          110592: 537133056,
          114688: 262272,
          118784: 536871040,
          122880: 0,
          126976: 17039488,
          67584: 553648256,
          71680: 16777216,
          75776: 17039360,
          79872: 537133184,
          83968: 536870912,
          88064: 17039488,
          92160: 128,
          96256: 553910272,
          100352: 262272,
          104448: 553910400,
          108544: 0,
          112640: 553648128,
          116736: 16777344,
          120832: 262144,
          124928: 537133056,
          129024: 536871040
        },
        {
          0: 268435464,
          256: 8192,
          512: 270532608,
          768: 270540808,
          1024: 268443648,
          1280: 2097152,
          1536: 2097160,
          1792: 268435456,
          2048: 0,
          2304: 268443656,
          2560: 2105344,
          2816: 8,
          3072: 270532616,
          3328: 2105352,
          3584: 8200,
          3840: 270540800,
          128: 270532608,
          384: 270540808,
          640: 8,
          896: 2097152,
          1152: 2105352,
          1408: 268435464,
          1664: 268443648,
          1920: 8200,
          2176: 2097160,
          2432: 8192,
          2688: 268443656,
          2944: 270532616,
          3200: 0,
          3456: 270540800,
          3712: 2105344,
          3968: 268435456,
          4096: 268443648,
          4352: 270532616,
          4608: 270540808,
          4864: 8200,
          5120: 2097152,
          5376: 268435456,
          5632: 268435464,
          5888: 2105344,
          6144: 2105352,
          6400: 0,
          6656: 8,
          6912: 270532608,
          7168: 8192,
          7424: 268443656,
          7680: 270540800,
          7936: 2097160,
          4224: 8,
          4480: 2105344,
          4736: 2097152,
          4992: 268435464,
          5248: 268443648,
          5504: 8200,
          5760: 270540808,
          6016: 270532608,
          6272: 270540800,
          6528: 270532616,
          6784: 8192,
          7040: 2105352,
          7296: 2097160,
          7552: 0,
          7808: 268435456,
          8064: 268443656
        },
        {
          0: 1048576,
          16: 33555457,
          32: 1024,
          48: 1049601,
          64: 34604033,
          80: 0,
          96: 1,
          112: 34603009,
          128: 33555456,
          144: 1048577,
          160: 33554433,
          176: 34604032,
          192: 34603008,
          208: 1025,
          224: 1049600,
          240: 33554432,
          8: 34603009,
          24: 0,
          40: 33555457,
          56: 34604032,
          72: 1048576,
          88: 33554433,
          104: 33554432,
          120: 1025,
          136: 1049601,
          152: 33555456,
          168: 34603008,
          184: 1048577,
          200: 1024,
          216: 34604033,
          232: 1,
          248: 1049600,
          256: 33554432,
          272: 1048576,
          288: 33555457,
          304: 34603009,
          320: 1048577,
          336: 33555456,
          352: 34604032,
          368: 1049601,
          384: 1025,
          400: 34604033,
          416: 1049600,
          432: 1,
          448: 0,
          464: 34603008,
          480: 33554433,
          496: 1024,
          264: 1049600,
          280: 33555457,
          296: 34603009,
          312: 1,
          328: 33554432,
          344: 1048576,
          360: 1025,
          376: 34604032,
          392: 33554433,
          408: 34603008,
          424: 0,
          440: 34604033,
          456: 1049601,
          472: 1024,
          488: 33555456,
          504: 1048577
        },
        {
          0: 134219808,
          1: 131072,
          2: 134217728,
          3: 32,
          4: 131104,
          5: 134350880,
          6: 134350848,
          7: 2048,
          8: 134348800,
          9: 134219776,
          10: 133120,
          11: 134348832,
          12: 2080,
          13: 0,
          14: 134217760,
          15: 133152,
          2147483648: 2048,
          2147483649: 134350880,
          2147483650: 134219808,
          2147483651: 134217728,
          2147483652: 134348800,
          2147483653: 133120,
          2147483654: 133152,
          2147483655: 32,
          2147483656: 134217760,
          2147483657: 2080,
          2147483658: 131104,
          2147483659: 134350848,
          2147483660: 0,
          2147483661: 134348832,
          2147483662: 134219776,
          2147483663: 131072,
          16: 133152,
          17: 134350848,
          18: 32,
          19: 2048,
          20: 134219776,
          21: 134217760,
          22: 134348832,
          23: 131072,
          24: 0,
          25: 131104,
          26: 134348800,
          27: 134219808,
          28: 134350880,
          29: 133120,
          30: 2080,
          31: 134217728,
          2147483664: 131072,
          2147483665: 2048,
          2147483666: 134348832,
          2147483667: 133152,
          2147483668: 32,
          2147483669: 134348800,
          2147483670: 134217728,
          2147483671: 134219808,
          2147483672: 134350880,
          2147483673: 134217760,
          2147483674: 134219776,
          2147483675: 0,
          2147483676: 133120,
          2147483677: 2080,
          2147483678: 131104,
          2147483679: 134350848
        }
      ];
      var SBOX_MASK = [
        4160749569,
        528482304,
        33030144,
        2064384,
        129024,
        8064,
        504,
        2147483679
      ];
      var DES = C_algo.DES = BlockCipher.extend({
        _doReset: function() {
          var key = this._key;
          var keyWords = key.words;
          var keyBits = [];
          for (var i = 0; i < 56; i++) {
            var keyBitPos = PC1[i] - 1;
            keyBits[i] = keyWords[keyBitPos >>> 5] >>> 31 - keyBitPos % 32 & 1;
          }
          var subKeys = this._subKeys = [];
          for (var nSubKey = 0; nSubKey < 16; nSubKey++) {
            var subKey = subKeys[nSubKey] = [];
            var bitShift = BIT_SHIFTS[nSubKey];
            for (var i = 0; i < 24; i++) {
              subKey[i / 6 | 0] |= keyBits[(PC2[i] - 1 + bitShift) % 28] << 31 - i % 6;
              subKey[4 + (i / 6 | 0)] |= keyBits[28 + (PC2[i + 24] - 1 + bitShift) % 28] << 31 - i % 6;
            }
            subKey[0] = subKey[0] << 1 | subKey[0] >>> 31;
            for (var i = 1; i < 7; i++) {
              subKey[i] = subKey[i] >>> (i - 1) * 4 + 3;
            }
            subKey[7] = subKey[7] << 5 | subKey[7] >>> 27;
          }
          var invSubKeys = this._invSubKeys = [];
          for (var i = 0; i < 16; i++) {
            invSubKeys[i] = subKeys[15 - i];
          }
        },
        encryptBlock: function(M, offset) {
          this._doCryptBlock(M, offset, this._subKeys);
        },
        decryptBlock: function(M, offset) {
          this._doCryptBlock(M, offset, this._invSubKeys);
        },
        _doCryptBlock: function(M, offset, subKeys) {
          this._lBlock = M[offset];
          this._rBlock = M[offset + 1];
          exchangeLR.call(this, 4, 252645135);
          exchangeLR.call(this, 16, 65535);
          exchangeRL.call(this, 2, 858993459);
          exchangeRL.call(this, 8, 16711935);
          exchangeLR.call(this, 1, 1431655765);
          for (var round = 0; round < 16; round++) {
            var subKey = subKeys[round];
            var lBlock = this._lBlock;
            var rBlock = this._rBlock;
            var f = 0;
            for (var i = 0; i < 8; i++) {
              f |= SBOX_P[i][((rBlock ^ subKey[i]) & SBOX_MASK[i]) >>> 0];
            }
            this._lBlock = rBlock;
            this._rBlock = lBlock ^ f;
          }
          var t = this._lBlock;
          this._lBlock = this._rBlock;
          this._rBlock = t;
          exchangeLR.call(this, 1, 1431655765);
          exchangeRL.call(this, 8, 16711935);
          exchangeRL.call(this, 2, 858993459);
          exchangeLR.call(this, 16, 65535);
          exchangeLR.call(this, 4, 252645135);
          M[offset] = this._lBlock;
          M[offset + 1] = this._rBlock;
        },
        keySize: 64 / 32,
        ivSize: 64 / 32,
        blockSize: 64 / 32
      });
      function exchangeLR(offset, mask) {
        var t = (this._lBlock >>> offset ^ this._rBlock) & mask;
        this._rBlock ^= t;
        this._lBlock ^= t << offset;
      }
      function exchangeRL(offset, mask) {
        var t = (this._rBlock >>> offset ^ this._lBlock) & mask;
        this._lBlock ^= t;
        this._rBlock ^= t << offset;
      }
      C.DES = BlockCipher._createHelper(DES);
      var TripleDES = C_algo.TripleDES = BlockCipher.extend({
        _doReset: function() {
          var key = this._key;
          var keyWords = key.words;
          if (keyWords.length !== 2 && keyWords.length !== 4 && keyWords.length < 6) {
            throw new Error("Invalid key length - 3DES requires the key length to be 64, 128, 192 or >192.");
          }
          var key1 = keyWords.slice(0, 2);
          var key2 = keyWords.length < 4 ? keyWords.slice(0, 2) : keyWords.slice(2, 4);
          var key3 = keyWords.length < 6 ? keyWords.slice(0, 2) : keyWords.slice(4, 6);
          this._des1 = DES.createEncryptor(WordArray.create(key1));
          this._des2 = DES.createEncryptor(WordArray.create(key2));
          this._des3 = DES.createEncryptor(WordArray.create(key3));
        },
        encryptBlock: function(M, offset) {
          this._des1.encryptBlock(M, offset);
          this._des2.decryptBlock(M, offset);
          this._des3.encryptBlock(M, offset);
        },
        decryptBlock: function(M, offset) {
          this._des3.decryptBlock(M, offset);
          this._des2.encryptBlock(M, offset);
          this._des1.decryptBlock(M, offset);
        },
        keySize: 192 / 32,
        ivSize: 64 / 32,
        blockSize: 64 / 32
      });
      C.TripleDES = BlockCipher._createHelper(TripleDES);
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var StreamCipher = C_lib.StreamCipher;
      var C_algo = C.algo;
      var RC4 = C_algo.RC4 = StreamCipher.extend({
        _doReset: function() {
          var key = this._key;
          var keyWords = key.words;
          var keySigBytes = key.sigBytes;
          var S = this._S = [];
          for (var i = 0; i < 256; i++) {
            S[i] = i;
          }
          for (var i = 0, j = 0; i < 256; i++) {
            var keyByteIndex = i % keySigBytes;
            var keyByte = keyWords[keyByteIndex >>> 2] >>> 24 - keyByteIndex % 4 * 8 & 255;
            j = (j + S[i] + keyByte) % 256;
            var t = S[i];
            S[i] = S[j];
            S[j] = t;
          }
          this._i = this._j = 0;
        },
        _doProcessBlock: function(M, offset) {
          M[offset] ^= generateKeystreamWord.call(this);
        },
        keySize: 256 / 32,
        ivSize: 0
      });
      function generateKeystreamWord() {
        var S = this._S;
        var i = this._i;
        var j = this._j;
        var keystreamWord = 0;
        for (var n = 0; n < 4; n++) {
          i = (i + 1) % 256;
          j = (j + S[i]) % 256;
          var t = S[i];
          S[i] = S[j];
          S[j] = t;
          keystreamWord |= S[(S[i] + S[j]) % 256] << 24 - n * 8;
        }
        this._i = i;
        this._j = j;
        return keystreamWord;
      }
      C.RC4 = StreamCipher._createHelper(RC4);
      var RC4Drop = C_algo.RC4Drop = RC4.extend({
        /**
         * Configuration options.
         *
         * @property {number} drop The number of keystream words to drop. Default 192
         */
        cfg: RC4.cfg.extend({
          drop: 192
        }),
        _doReset: function() {
          RC4._doReset.call(this);
          for (var i = this.cfg.drop; i > 0; i--) {
            generateKeystreamWord.call(this);
          }
        }
      });
      C.RC4Drop = StreamCipher._createHelper(RC4Drop);
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var StreamCipher = C_lib.StreamCipher;
      var C_algo = C.algo;
      var S = [];
      var C_ = [];
      var G = [];
      var Rabbit = C_algo.Rabbit = StreamCipher.extend({
        _doReset: function() {
          var K = this._key.words;
          var iv = this.cfg.iv;
          for (var i = 0; i < 4; i++) {
            K[i] = (K[i] << 8 | K[i] >>> 24) & 16711935 | (K[i] << 24 | K[i] >>> 8) & 4278255360;
          }
          var X = this._X = [
            K[0],
            K[3] << 16 | K[2] >>> 16,
            K[1],
            K[0] << 16 | K[3] >>> 16,
            K[2],
            K[1] << 16 | K[0] >>> 16,
            K[3],
            K[2] << 16 | K[1] >>> 16
          ];
          var C2 = this._C = [
            K[2] << 16 | K[2] >>> 16,
            K[0] & 4294901760 | K[1] & 65535,
            K[3] << 16 | K[3] >>> 16,
            K[1] & 4294901760 | K[2] & 65535,
            K[0] << 16 | K[0] >>> 16,
            K[2] & 4294901760 | K[3] & 65535,
            K[1] << 16 | K[1] >>> 16,
            K[3] & 4294901760 | K[0] & 65535
          ];
          this._b = 0;
          for (var i = 0; i < 4; i++) {
            nextState.call(this);
          }
          for (var i = 0; i < 8; i++) {
            C2[i] ^= X[i + 4 & 7];
          }
          if (iv) {
            var IV = iv.words;
            var IV_0 = IV[0];
            var IV_1 = IV[1];
            var i0 = (IV_0 << 8 | IV_0 >>> 24) & 16711935 | (IV_0 << 24 | IV_0 >>> 8) & 4278255360;
            var i2 = (IV_1 << 8 | IV_1 >>> 24) & 16711935 | (IV_1 << 24 | IV_1 >>> 8) & 4278255360;
            var i1 = i0 >>> 16 | i2 & 4294901760;
            var i3 = i2 << 16 | i0 & 65535;
            C2[0] ^= i0;
            C2[1] ^= i1;
            C2[2] ^= i2;
            C2[3] ^= i3;
            C2[4] ^= i0;
            C2[5] ^= i1;
            C2[6] ^= i2;
            C2[7] ^= i3;
            for (var i = 0; i < 4; i++) {
              nextState.call(this);
            }
          }
        },
        _doProcessBlock: function(M, offset) {
          var X = this._X;
          nextState.call(this);
          S[0] = X[0] ^ X[5] >>> 16 ^ X[3] << 16;
          S[1] = X[2] ^ X[7] >>> 16 ^ X[5] << 16;
          S[2] = X[4] ^ X[1] >>> 16 ^ X[7] << 16;
          S[3] = X[6] ^ X[3] >>> 16 ^ X[1] << 16;
          for (var i = 0; i < 4; i++) {
            S[i] = (S[i] << 8 | S[i] >>> 24) & 16711935 | (S[i] << 24 | S[i] >>> 8) & 4278255360;
            M[offset + i] ^= S[i];
          }
        },
        blockSize: 128 / 32,
        ivSize: 64 / 32
      });
      function nextState() {
        var X = this._X;
        var C2 = this._C;
        for (var i = 0; i < 8; i++) {
          C_[i] = C2[i];
        }
        C2[0] = C2[0] + 1295307597 + this._b | 0;
        C2[1] = C2[1] + 3545052371 + (C2[0] >>> 0 < C_[0] >>> 0 ? 1 : 0) | 0;
        C2[2] = C2[2] + 886263092 + (C2[1] >>> 0 < C_[1] >>> 0 ? 1 : 0) | 0;
        C2[3] = C2[3] + 1295307597 + (C2[2] >>> 0 < C_[2] >>> 0 ? 1 : 0) | 0;
        C2[4] = C2[4] + 3545052371 + (C2[3] >>> 0 < C_[3] >>> 0 ? 1 : 0) | 0;
        C2[5] = C2[5] + 886263092 + (C2[4] >>> 0 < C_[4] >>> 0 ? 1 : 0) | 0;
        C2[6] = C2[6] + 1295307597 + (C2[5] >>> 0 < C_[5] >>> 0 ? 1 : 0) | 0;
        C2[7] = C2[7] + 3545052371 + (C2[6] >>> 0 < C_[6] >>> 0 ? 1 : 0) | 0;
        this._b = C2[7] >>> 0 < C_[7] >>> 0 ? 1 : 0;
        for (var i = 0; i < 8; i++) {
          var gx = X[i] + C2[i];
          var ga = gx & 65535;
          var gb = gx >>> 16;
          var gh = ((ga * ga >>> 17) + ga * gb >>> 15) + gb * gb;
          var gl = ((gx & 4294901760) * gx | 0) + ((gx & 65535) * gx | 0);
          G[i] = gh ^ gl;
        }
        X[0] = G[0] + (G[7] << 16 | G[7] >>> 16) + (G[6] << 16 | G[6] >>> 16) | 0;
        X[1] = G[1] + (G[0] << 8 | G[0] >>> 24) + G[7] | 0;
        X[2] = G[2] + (G[1] << 16 | G[1] >>> 16) + (G[0] << 16 | G[0] >>> 16) | 0;
        X[3] = G[3] + (G[2] << 8 | G[2] >>> 24) + G[1] | 0;
        X[4] = G[4] + (G[3] << 16 | G[3] >>> 16) + (G[2] << 16 | G[2] >>> 16) | 0;
        X[5] = G[5] + (G[4] << 8 | G[4] >>> 24) + G[3] | 0;
        X[6] = G[6] + (G[5] << 16 | G[5] >>> 16) + (G[4] << 16 | G[4] >>> 16) | 0;
        X[7] = G[7] + (G[6] << 8 | G[6] >>> 24) + G[5] | 0;
      }
      C.Rabbit = StreamCipher._createHelper(Rabbit);
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var StreamCipher = C_lib.StreamCipher;
      var C_algo = C.algo;
      var S = [];
      var C_ = [];
      var G = [];
      var RabbitLegacy = C_algo.RabbitLegacy = StreamCipher.extend({
        _doReset: function() {
          var K = this._key.words;
          var iv = this.cfg.iv;
          var X = this._X = [
            K[0],
            K[3] << 16 | K[2] >>> 16,
            K[1],
            K[0] << 16 | K[3] >>> 16,
            K[2],
            K[1] << 16 | K[0] >>> 16,
            K[3],
            K[2] << 16 | K[1] >>> 16
          ];
          var C2 = this._C = [
            K[2] << 16 | K[2] >>> 16,
            K[0] & 4294901760 | K[1] & 65535,
            K[3] << 16 | K[3] >>> 16,
            K[1] & 4294901760 | K[2] & 65535,
            K[0] << 16 | K[0] >>> 16,
            K[2] & 4294901760 | K[3] & 65535,
            K[1] << 16 | K[1] >>> 16,
            K[3] & 4294901760 | K[0] & 65535
          ];
          this._b = 0;
          for (var i = 0; i < 4; i++) {
            nextState.call(this);
          }
          for (var i = 0; i < 8; i++) {
            C2[i] ^= X[i + 4 & 7];
          }
          if (iv) {
            var IV = iv.words;
            var IV_0 = IV[0];
            var IV_1 = IV[1];
            var i0 = (IV_0 << 8 | IV_0 >>> 24) & 16711935 | (IV_0 << 24 | IV_0 >>> 8) & 4278255360;
            var i2 = (IV_1 << 8 | IV_1 >>> 24) & 16711935 | (IV_1 << 24 | IV_1 >>> 8) & 4278255360;
            var i1 = i0 >>> 16 | i2 & 4294901760;
            var i3 = i2 << 16 | i0 & 65535;
            C2[0] ^= i0;
            C2[1] ^= i1;
            C2[2] ^= i2;
            C2[3] ^= i3;
            C2[4] ^= i0;
            C2[5] ^= i1;
            C2[6] ^= i2;
            C2[7] ^= i3;
            for (var i = 0; i < 4; i++) {
              nextState.call(this);
            }
          }
        },
        _doProcessBlock: function(M, offset) {
          var X = this._X;
          nextState.call(this);
          S[0] = X[0] ^ X[5] >>> 16 ^ X[3] << 16;
          S[1] = X[2] ^ X[7] >>> 16 ^ X[5] << 16;
          S[2] = X[4] ^ X[1] >>> 16 ^ X[7] << 16;
          S[3] = X[6] ^ X[3] >>> 16 ^ X[1] << 16;
          for (var i = 0; i < 4; i++) {
            S[i] = (S[i] << 8 | S[i] >>> 24) & 16711935 | (S[i] << 24 | S[i] >>> 8) & 4278255360;
            M[offset + i] ^= S[i];
          }
        },
        blockSize: 128 / 32,
        ivSize: 64 / 32
      });
      function nextState() {
        var X = this._X;
        var C2 = this._C;
        for (var i = 0; i < 8; i++) {
          C_[i] = C2[i];
        }
        C2[0] = C2[0] + 1295307597 + this._b | 0;
        C2[1] = C2[1] + 3545052371 + (C2[0] >>> 0 < C_[0] >>> 0 ? 1 : 0) | 0;
        C2[2] = C2[2] + 886263092 + (C2[1] >>> 0 < C_[1] >>> 0 ? 1 : 0) | 0;
        C2[3] = C2[3] + 1295307597 + (C2[2] >>> 0 < C_[2] >>> 0 ? 1 : 0) | 0;
        C2[4] = C2[4] + 3545052371 + (C2[3] >>> 0 < C_[3] >>> 0 ? 1 : 0) | 0;
        C2[5] = C2[5] + 886263092 + (C2[4] >>> 0 < C_[4] >>> 0 ? 1 : 0) | 0;
        C2[6] = C2[6] + 1295307597 + (C2[5] >>> 0 < C_[5] >>> 0 ? 1 : 0) | 0;
        C2[7] = C2[7] + 3545052371 + (C2[6] >>> 0 < C_[6] >>> 0 ? 1 : 0) | 0;
        this._b = C2[7] >>> 0 < C_[7] >>> 0 ? 1 : 0;
        for (var i = 0; i < 8; i++) {
          var gx = X[i] + C2[i];
          var ga = gx & 65535;
          var gb = gx >>> 16;
          var gh = ((ga * ga >>> 17) + ga * gb >>> 15) + gb * gb;
          var gl = ((gx & 4294901760) * gx | 0) + ((gx & 65535) * gx | 0);
          G[i] = gh ^ gl;
        }
        X[0] = G[0] + (G[7] << 16 | G[7] >>> 16) + (G[6] << 16 | G[6] >>> 16) | 0;
        X[1] = G[1] + (G[0] << 8 | G[0] >>> 24) + G[7] | 0;
        X[2] = G[2] + (G[1] << 16 | G[1] >>> 16) + (G[0] << 16 | G[0] >>> 16) | 0;
        X[3] = G[3] + (G[2] << 8 | G[2] >>> 24) + G[1] | 0;
        X[4] = G[4] + (G[3] << 16 | G[3] >>> 16) + (G[2] << 16 | G[2] >>> 16) | 0;
        X[5] = G[5] + (G[4] << 8 | G[4] >>> 24) + G[3] | 0;
        X[6] = G[6] + (G[5] << 16 | G[5] >>> 16) + (G[4] << 16 | G[4] >>> 16) | 0;
        X[7] = G[7] + (G[6] << 8 | G[6] >>> 24) + G[5] | 0;
      }
      C.RabbitLegacy = StreamCipher._createHelper(RabbitLegacy);
    })();
    (function() {
      var C = CryptoJS;
      var C_lib = C.lib;
      var BlockCipher = C_lib.BlockCipher;
      var C_algo = C.algo;
      const N = 16;
      const ORIG_P = [
        608135816,
        2242054355,
        320440878,
        57701188,
        2752067618,
        698298832,
        137296536,
        3964562569,
        1160258022,
        953160567,
        3193202383,
        887688300,
        3232508343,
        3380367581,
        1065670069,
        3041331479,
        2450970073,
        2306472731
      ];
      const ORIG_S = [
        [
          3509652390,
          2564797868,
          805139163,
          3491422135,
          3101798381,
          1780907670,
          3128725573,
          4046225305,
          614570311,
          3012652279,
          134345442,
          2240740374,
          1667834072,
          1901547113,
          2757295779,
          4103290238,
          227898511,
          1921955416,
          1904987480,
          2182433518,
          2069144605,
          3260701109,
          2620446009,
          720527379,
          3318853667,
          677414384,
          3393288472,
          3101374703,
          2390351024,
          1614419982,
          1822297739,
          2954791486,
          3608508353,
          3174124327,
          2024746970,
          1432378464,
          3864339955,
          2857741204,
          1464375394,
          1676153920,
          1439316330,
          715854006,
          3033291828,
          289532110,
          2706671279,
          2087905683,
          3018724369,
          1668267050,
          732546397,
          1947742710,
          3462151702,
          2609353502,
          2950085171,
          1814351708,
          2050118529,
          680887927,
          999245976,
          1800124847,
          3300911131,
          1713906067,
          1641548236,
          4213287313,
          1216130144,
          1575780402,
          4018429277,
          3917837745,
          3693486850,
          3949271944,
          596196993,
          3549867205,
          258830323,
          2213823033,
          772490370,
          2760122372,
          1774776394,
          2652871518,
          566650946,
          4142492826,
          1728879713,
          2882767088,
          1783734482,
          3629395816,
          2517608232,
          2874225571,
          1861159788,
          326777828,
          3124490320,
          2130389656,
          2716951837,
          967770486,
          1724537150,
          2185432712,
          2364442137,
          1164943284,
          2105845187,
          998989502,
          3765401048,
          2244026483,
          1075463327,
          1455516326,
          1322494562,
          910128902,
          469688178,
          1117454909,
          936433444,
          3490320968,
          3675253459,
          1240580251,
          122909385,
          2157517691,
          634681816,
          4142456567,
          3825094682,
          3061402683,
          2540495037,
          79693498,
          3249098678,
          1084186820,
          1583128258,
          426386531,
          1761308591,
          1047286709,
          322548459,
          995290223,
          1845252383,
          2603652396,
          3431023940,
          2942221577,
          3202600964,
          3727903485,
          1712269319,
          422464435,
          3234572375,
          1170764815,
          3523960633,
          3117677531,
          1434042557,
          442511882,
          3600875718,
          1076654713,
          1738483198,
          4213154764,
          2393238008,
          3677496056,
          1014306527,
          4251020053,
          793779912,
          2902807211,
          842905082,
          4246964064,
          1395751752,
          1040244610,
          2656851899,
          3396308128,
          445077038,
          3742853595,
          3577915638,
          679411651,
          2892444358,
          2354009459,
          1767581616,
          3150600392,
          3791627101,
          3102740896,
          284835224,
          4246832056,
          1258075500,
          768725851,
          2589189241,
          3069724005,
          3532540348,
          1274779536,
          3789419226,
          2764799539,
          1660621633,
          3471099624,
          4011903706,
          913787905,
          3497959166,
          737222580,
          2514213453,
          2928710040,
          3937242737,
          1804850592,
          3499020752,
          2949064160,
          2386320175,
          2390070455,
          2415321851,
          4061277028,
          2290661394,
          2416832540,
          1336762016,
          1754252060,
          3520065937,
          3014181293,
          791618072,
          3188594551,
          3933548030,
          2332172193,
          3852520463,
          3043980520,
          413987798,
          3465142937,
          3030929376,
          4245938359,
          2093235073,
          3534596313,
          375366246,
          2157278981,
          2479649556,
          555357303,
          3870105701,
          2008414854,
          3344188149,
          4221384143,
          3956125452,
          2067696032,
          3594591187,
          2921233993,
          2428461,
          544322398,
          577241275,
          1471733935,
          610547355,
          4027169054,
          1432588573,
          1507829418,
          2025931657,
          3646575487,
          545086370,
          48609733,
          2200306550,
          1653985193,
          298326376,
          1316178497,
          3007786442,
          2064951626,
          458293330,
          2589141269,
          3591329599,
          3164325604,
          727753846,
          2179363840,
          146436021,
          1461446943,
          4069977195,
          705550613,
          3059967265,
          3887724982,
          4281599278,
          3313849956,
          1404054877,
          2845806497,
          146425753,
          1854211946
        ],
        [
          1266315497,
          3048417604,
          3681880366,
          3289982499,
          290971e4,
          1235738493,
          2632868024,
          2414719590,
          3970600049,
          1771706367,
          1449415276,
          3266420449,
          422970021,
          1963543593,
          2690192192,
          3826793022,
          1062508698,
          1531092325,
          1804592342,
          2583117782,
          2714934279,
          4024971509,
          1294809318,
          4028980673,
          1289560198,
          2221992742,
          1669523910,
          35572830,
          157838143,
          1052438473,
          1016535060,
          1802137761,
          1753167236,
          1386275462,
          3080475397,
          2857371447,
          1040679964,
          2145300060,
          2390574316,
          1461121720,
          2956646967,
          4031777805,
          4028374788,
          33600511,
          2920084762,
          1018524850,
          629373528,
          3691585981,
          3515945977,
          2091462646,
          2486323059,
          586499841,
          988145025,
          935516892,
          3367335476,
          2599673255,
          2839830854,
          265290510,
          3972581182,
          2759138881,
          3795373465,
          1005194799,
          847297441,
          406762289,
          1314163512,
          1332590856,
          1866599683,
          4127851711,
          750260880,
          613907577,
          1450815602,
          3165620655,
          3734664991,
          3650291728,
          3012275730,
          3704569646,
          1427272223,
          778793252,
          1343938022,
          2676280711,
          2052605720,
          1946737175,
          3164576444,
          3914038668,
          3967478842,
          3682934266,
          1661551462,
          3294938066,
          4011595847,
          840292616,
          3712170807,
          616741398,
          312560963,
          711312465,
          1351876610,
          322626781,
          1910503582,
          271666773,
          2175563734,
          1594956187,
          70604529,
          3617834859,
          1007753275,
          1495573769,
          4069517037,
          2549218298,
          2663038764,
          504708206,
          2263041392,
          3941167025,
          2249088522,
          1514023603,
          1998579484,
          1312622330,
          694541497,
          2582060303,
          2151582166,
          1382467621,
          776784248,
          2618340202,
          3323268794,
          2497899128,
          2784771155,
          503983604,
          4076293799,
          907881277,
          423175695,
          432175456,
          1378068232,
          4145222326,
          3954048622,
          3938656102,
          3820766613,
          2793130115,
          2977904593,
          26017576,
          3274890735,
          3194772133,
          1700274565,
          1756076034,
          4006520079,
          3677328699,
          720338349,
          1533947780,
          354530856,
          688349552,
          3973924725,
          1637815568,
          332179504,
          3949051286,
          53804574,
          2852348879,
          3044236432,
          1282449977,
          3583942155,
          3416972820,
          4006381244,
          1617046695,
          2628476075,
          3002303598,
          1686838959,
          431878346,
          2686675385,
          1700445008,
          1080580658,
          1009431731,
          832498133,
          3223435511,
          2605976345,
          2271191193,
          2516031870,
          1648197032,
          4164389018,
          2548247927,
          300782431,
          375919233,
          238389289,
          3353747414,
          2531188641,
          2019080857,
          1475708069,
          455242339,
          2609103871,
          448939670,
          3451063019,
          1395535956,
          2413381860,
          1841049896,
          1491858159,
          885456874,
          4264095073,
          4001119347,
          1565136089,
          3898914787,
          1108368660,
          540939232,
          1173283510,
          2745871338,
          3681308437,
          4207628240,
          3343053890,
          4016749493,
          1699691293,
          1103962373,
          3625875870,
          2256883143,
          3830138730,
          1031889488,
          3479347698,
          1535977030,
          4236805024,
          3251091107,
          2132092099,
          1774941330,
          1199868427,
          1452454533,
          157007616,
          2904115357,
          342012276,
          595725824,
          1480756522,
          206960106,
          497939518,
          591360097,
          863170706,
          2375253569,
          3596610801,
          1814182875,
          2094937945,
          3421402208,
          1082520231,
          3463918190,
          2785509508,
          435703966,
          3908032597,
          1641649973,
          2842273706,
          3305899714,
          1510255612,
          2148256476,
          2655287854,
          3276092548,
          4258621189,
          236887753,
          3681803219,
          274041037,
          1734335097,
          3815195456,
          3317970021,
          1899903192,
          1026095262,
          4050517792,
          356393447,
          2410691914,
          3873677099,
          3682840055
        ],
        [
          3913112168,
          2491498743,
          4132185628,
          2489919796,
          1091903735,
          1979897079,
          3170134830,
          3567386728,
          3557303409,
          857797738,
          1136121015,
          1342202287,
          507115054,
          2535736646,
          337727348,
          3213592640,
          1301675037,
          2528481711,
          1895095763,
          1721773893,
          3216771564,
          62756741,
          2142006736,
          835421444,
          2531993523,
          1442658625,
          3659876326,
          2882144922,
          676362277,
          1392781812,
          170690266,
          3921047035,
          1759253602,
          3611846912,
          1745797284,
          664899054,
          1329594018,
          3901205900,
          3045908486,
          2062866102,
          2865634940,
          3543621612,
          3464012697,
          1080764994,
          553557557,
          3656615353,
          3996768171,
          991055499,
          499776247,
          1265440854,
          648242737,
          3940784050,
          980351604,
          3713745714,
          1749149687,
          3396870395,
          4211799374,
          3640570775,
          1161844396,
          3125318951,
          1431517754,
          545492359,
          4268468663,
          3499529547,
          1437099964,
          2702547544,
          3433638243,
          2581715763,
          2787789398,
          1060185593,
          1593081372,
          2418618748,
          4260947970,
          69676912,
          2159744348,
          86519011,
          2512459080,
          3838209314,
          1220612927,
          3339683548,
          133810670,
          1090789135,
          1078426020,
          1569222167,
          845107691,
          3583754449,
          4072456591,
          1091646820,
          628848692,
          1613405280,
          3757631651,
          526609435,
          236106946,
          48312990,
          2942717905,
          3402727701,
          1797494240,
          859738849,
          992217954,
          4005476642,
          2243076622,
          3870952857,
          3732016268,
          765654824,
          3490871365,
          2511836413,
          1685915746,
          3888969200,
          1414112111,
          2273134842,
          3281911079,
          4080962846,
          172450625,
          2569994100,
          980381355,
          4109958455,
          2819808352,
          2716589560,
          2568741196,
          3681446669,
          3329971472,
          1835478071,
          660984891,
          3704678404,
          4045999559,
          3422617507,
          3040415634,
          1762651403,
          1719377915,
          3470491036,
          2693910283,
          3642056355,
          3138596744,
          1364962596,
          2073328063,
          1983633131,
          926494387,
          3423689081,
          2150032023,
          4096667949,
          1749200295,
          3328846651,
          309677260,
          2016342300,
          1779581495,
          3079819751,
          111262694,
          1274766160,
          443224088,
          298511866,
          1025883608,
          3806446537,
          1145181785,
          168956806,
          3641502830,
          3584813610,
          1689216846,
          3666258015,
          3200248200,
          1692713982,
          2646376535,
          4042768518,
          1618508792,
          1610833997,
          3523052358,
          4130873264,
          2001055236,
          3610705100,
          2202168115,
          4028541809,
          2961195399,
          1006657119,
          2006996926,
          3186142756,
          1430667929,
          3210227297,
          1314452623,
          4074634658,
          4101304120,
          2273951170,
          1399257539,
          3367210612,
          3027628629,
          1190975929,
          2062231137,
          2333990788,
          2221543033,
          2438960610,
          1181637006,
          548689776,
          2362791313,
          3372408396,
          3104550113,
          3145860560,
          296247880,
          1970579870,
          3078560182,
          3769228297,
          1714227617,
          3291629107,
          3898220290,
          166772364,
          1251581989,
          493813264,
          448347421,
          195405023,
          2709975567,
          677966185,
          3703036547,
          1463355134,
          2715995803,
          1338867538,
          1343315457,
          2802222074,
          2684532164,
          233230375,
          2599980071,
          2000651841,
          3277868038,
          1638401717,
          4028070440,
          3237316320,
          6314154,
          819756386,
          300326615,
          590932579,
          1405279636,
          3267499572,
          3150704214,
          2428286686,
          3959192993,
          3461946742,
          1862657033,
          1266418056,
          963775037,
          2089974820,
          2263052895,
          1917689273,
          448879540,
          3550394620,
          3981727096,
          150775221,
          3627908307,
          1303187396,
          508620638,
          2975983352,
          2726630617,
          1817252668,
          1876281319,
          1457606340,
          908771278,
          3720792119,
          3617206836,
          2455994898,
          1729034894,
          1080033504
        ],
        [
          976866871,
          3556439503,
          2881648439,
          1522871579,
          1555064734,
          1336096578,
          3548522304,
          2579274686,
          3574697629,
          3205460757,
          3593280638,
          3338716283,
          3079412587,
          564236357,
          2993598910,
          1781952180,
          1464380207,
          3163844217,
          3332601554,
          1699332808,
          1393555694,
          1183702653,
          3581086237,
          1288719814,
          691649499,
          2847557200,
          2895455976,
          3193889540,
          2717570544,
          1781354906,
          1676643554,
          2592534050,
          3230253752,
          1126444790,
          2770207658,
          2633158820,
          2210423226,
          2615765581,
          2414155088,
          3127139286,
          673620729,
          2805611233,
          1269405062,
          4015350505,
          3341807571,
          4149409754,
          1057255273,
          2012875353,
          2162469141,
          2276492801,
          2601117357,
          993977747,
          3918593370,
          2654263191,
          753973209,
          36408145,
          2530585658,
          25011837,
          3520020182,
          2088578344,
          530523599,
          2918365339,
          1524020338,
          1518925132,
          3760827505,
          3759777254,
          1202760957,
          3985898139,
          3906192525,
          674977740,
          4174734889,
          2031300136,
          2019492241,
          3983892565,
          4153806404,
          3822280332,
          352677332,
          2297720250,
          60907813,
          90501309,
          3286998549,
          1016092578,
          2535922412,
          2839152426,
          457141659,
          509813237,
          4120667899,
          652014361,
          1966332200,
          2975202805,
          55981186,
          2327461051,
          676427537,
          3255491064,
          2882294119,
          3433927263,
          1307055953,
          942726286,
          933058658,
          2468411793,
          3933900994,
          4215176142,
          1361170020,
          2001714738,
          2830558078,
          3274259782,
          1222529897,
          1679025792,
          2729314320,
          3714953764,
          1770335741,
          151462246,
          3013232138,
          1682292957,
          1483529935,
          471910574,
          1539241949,
          458788160,
          3436315007,
          1807016891,
          3718408830,
          978976581,
          1043663428,
          3165965781,
          1927990952,
          4200891579,
          2372276910,
          3208408903,
          3533431907,
          1412390302,
          2931980059,
          4132332400,
          1947078029,
          3881505623,
          4168226417,
          2941484381,
          1077988104,
          1320477388,
          886195818,
          18198404,
          3786409e3,
          2509781533,
          112762804,
          3463356488,
          1866414978,
          891333506,
          18488651,
          661792760,
          1628790961,
          3885187036,
          3141171499,
          876946877,
          2693282273,
          1372485963,
          791857591,
          2686433993,
          3759982718,
          3167212022,
          3472953795,
          2716379847,
          445679433,
          3561995674,
          3504004811,
          3574258232,
          54117162,
          3331405415,
          2381918588,
          3769707343,
          4154350007,
          1140177722,
          4074052095,
          668550556,
          3214352940,
          367459370,
          261225585,
          2610173221,
          4209349473,
          3468074219,
          3265815641,
          314222801,
          3066103646,
          3808782860,
          282218597,
          3406013506,
          3773591054,
          379116347,
          1285071038,
          846784868,
          2669647154,
          3771962079,
          3550491691,
          2305946142,
          453669953,
          1268987020,
          3317592352,
          3279303384,
          3744833421,
          2610507566,
          3859509063,
          266596637,
          3847019092,
          517658769,
          3462560207,
          3443424879,
          370717030,
          4247526661,
          2224018117,
          4143653529,
          4112773975,
          2788324899,
          2477274417,
          1456262402,
          2901442914,
          1517677493,
          1846949527,
          2295493580,
          3734397586,
          2176403920,
          1280348187,
          1908823572,
          3871786941,
          846861322,
          1172426758,
          3287448474,
          3383383037,
          1655181056,
          3139813346,
          901632758,
          1897031941,
          2986607138,
          3066810236,
          3447102507,
          1393639104,
          373351379,
          950779232,
          625454576,
          3124240540,
          4148612726,
          2007998917,
          544563296,
          2244738638,
          2330496472,
          2058025392,
          1291430526,
          424198748,
          50039436,
          29584100,
          3605783033,
          2429876329,
          2791104160,
          1057563949,
          3255363231,
          3075367218,
          3463963227,
          1469046755,
          985887462
        ]
      ];
      var BLOWFISH_CTX = {
        pbox: [],
        sbox: []
      };
      function F(ctx, x) {
        let a = x >> 24 & 255;
        let b = x >> 16 & 255;
        let c = x >> 8 & 255;
        let d = x & 255;
        let y = ctx.sbox[0][a] + ctx.sbox[1][b];
        y = y ^ ctx.sbox[2][c];
        y = y + ctx.sbox[3][d];
        return y;
      }
      function BlowFish_Encrypt(ctx, left, right) {
        let Xl = left;
        let Xr = right;
        let temp;
        for (let i = 0; i < N; ++i) {
          Xl = Xl ^ ctx.pbox[i];
          Xr = F(ctx, Xl) ^ Xr;
          temp = Xl;
          Xl = Xr;
          Xr = temp;
        }
        temp = Xl;
        Xl = Xr;
        Xr = temp;
        Xr = Xr ^ ctx.pbox[N];
        Xl = Xl ^ ctx.pbox[N + 1];
        return { left: Xl, right: Xr };
      }
      function BlowFish_Decrypt(ctx, left, right) {
        let Xl = left;
        let Xr = right;
        let temp;
        for (let i = N + 1; i > 1; --i) {
          Xl = Xl ^ ctx.pbox[i];
          Xr = F(ctx, Xl) ^ Xr;
          temp = Xl;
          Xl = Xr;
          Xr = temp;
        }
        temp = Xl;
        Xl = Xr;
        Xr = temp;
        Xr = Xr ^ ctx.pbox[1];
        Xl = Xl ^ ctx.pbox[0];
        return { left: Xl, right: Xr };
      }
      function BlowFishInit(ctx, key, keysize) {
        for (let Row = 0; Row < 4; Row++) {
          ctx.sbox[Row] = [];
          for (let Col = 0; Col < 256; Col++) {
            ctx.sbox[Row][Col] = ORIG_S[Row][Col];
          }
        }
        let keyIndex = 0;
        for (let index = 0; index < N + 2; index++) {
          ctx.pbox[index] = ORIG_P[index] ^ key[keyIndex];
          keyIndex++;
          if (keyIndex >= keysize) {
            keyIndex = 0;
          }
        }
        let Data1 = 0;
        let Data2 = 0;
        let res = 0;
        for (let i = 0; i < N + 2; i += 2) {
          res = BlowFish_Encrypt(ctx, Data1, Data2);
          Data1 = res.left;
          Data2 = res.right;
          ctx.pbox[i] = Data1;
          ctx.pbox[i + 1] = Data2;
        }
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 256; j += 2) {
            res = BlowFish_Encrypt(ctx, Data1, Data2);
            Data1 = res.left;
            Data2 = res.right;
            ctx.sbox[i][j] = Data1;
            ctx.sbox[i][j + 1] = Data2;
          }
        }
        return true;
      }
      var Blowfish = C_algo.Blowfish = BlockCipher.extend({
        _doReset: function() {
          if (this._keyPriorReset === this._key) {
            return;
          }
          var key = this._keyPriorReset = this._key;
          var keyWords = key.words;
          var keySize = key.sigBytes / 4;
          BlowFishInit(BLOWFISH_CTX, keyWords, keySize);
        },
        encryptBlock: function(M, offset) {
          var res = BlowFish_Encrypt(BLOWFISH_CTX, M[offset], M[offset + 1]);
          M[offset] = res.left;
          M[offset + 1] = res.right;
        },
        decryptBlock: function(M, offset) {
          var res = BlowFish_Decrypt(BLOWFISH_CTX, M[offset], M[offset + 1]);
          M[offset] = res.left;
          M[offset + 1] = res.right;
        },
        blockSize: 64 / 32,
        keySize: 128 / 32,
        ivSize: 64 / 32
      });
      C.Blowfish = BlockCipher._createHelper(Blowfish);
    })();
    return CryptoJS;
  });
  var crypto_es_default = module.exports;

  // nativeBridge/api/weapi.js
  var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
  var RSA_MODULUS = BigInt(
    "0x00e0b509f6259df8642dbc35662901477df22677ec152b5ff68ace615bb7b725152b3ab17a876aea8a5aa76d2e417629ec4ee341f56135fccf695280104e0312ecbda92557c93870114af6c9d05c4f7f0c3685b7a46bee255932575cce10b424d813cfe4875d3e82047b97ddef52741d546b8e289dc6935b3ece0462db0a22b8e7"
  );
  var RSA_EXP = BigInt(65537);

  // nativeBridge/api/cookies.js
  var NETEASE_DOMAINS = [
    "music.163.com",
    ".music.163.com",
    "www.music.163.com",
    ".163.com",
    "163.com",
    "interface.music.163.com",
    "interface3.music.163.com",
    ".126.net"
  ];
  var NETEASE_URLS = [
    "https://music.163.com/",
    "https://music.163.com",
    "https://www.music.163.com/",
    "https://interface.music.163.com/",
    "https://interface3.music.163.com/"
  ];
  var QQ_DOMAINS = [
    "y.qq.com",
    ".y.qq.com",
    ".qq.com",
    "qq.com",
    "i.y.qq.com",
    "graph.qq.com",
    ".graph.qq.com",
    "u.y.qq.com",
    ".tencent.com"
  ];
  var QQ_URLS = [
    "https://y.qq.com/",
    "https://y.qq.com",
    "https://i.y.qq.com/",
    "https://u.y.qq.com/",
    "https://graph.qq.com/",
    "https://qq.com/"
  ];
  var QQ_COOKIE_KEYS = [
    "uin",
    "p_uin",
    "wxuin",
    "qqmusic_uin",
    "qm_keyst",
    "qqmusic_key",
    "music_key",
    // 加密账号 id。QQ 读「自己的歌单 / 我喜欢」要用它当 enc_host_uin；少了它就会退回成微信 uin 或
    // 裸 QQ 号，服务器把请求当别人（歌单广场缓存）来答：只回一个带 total 的空壳，songlist 是空的。
    // 登录响应里会写下这个名字，但它只在这份清单里才活得下来 —— 不在清单里，就是从 cookie 罐读回
    // 会话时被丢掉，而存储里的那份会话（saveProviderCookie）并不总在。
    "str_musicid",
    "encryptUin",
    "encrypt_uin",
    "p_skey",
    "skey",
    "wxskey",
    "login_type",
    "vipType",
    "vip_type",
    "green_vip_level",
    "luxury_vip_level",
    "music_vip_level",
    "psrf_qqaccess_token",
    "psrf_qqrefresh_token",
    "wxuin",
    "wxopenid",
    "tmeLoginType"
  ];
  var KG_DOMAINS = ["kugou.com", ".kugou.com", "www.kugou.com", "m.kugou.com", ".kugou.net"];
  var KG_URLS = ["https://www.kugou.com/", "https://kugou.com/", "https://m.kugou.com/"];
  var KG_COOKIE_KEYS = [
    "userid",
    "token",
    "KugooID",
    "KuGoo",
    "Kugoo",
    "NickName",
    "nickname",
    "kg_mid",
    "kugouid",
    "pic",
    "user_pic",
    "avatar",
    "headpic",
    "userpic",
    "dfid",
    "DFID",
    "KToken",
    "t",
    "t1",
    "KugooPwd",
    "vip_type",
    "vip_token",
    "VIPType",
    "VipType",
    "musicvip",
    "MusicPack",
    "musicpack",
    "is_vip",
    "IsVIP",
    "isVIP",
    "su_vip",
    "m_type",
    "y_type",
    "music_vip",
    "VipLevel",
    "vip_level",
    "vip_endtime",
    "vip_end_time",
    "su_vip_end_time",
    "m_end_time",
    "KUGOU_API_PLATFORM",
    "KUGOU_API_GUID",
    "KUGOU_API_MID",
    "KUGOU_API_DEV",
    "KUGOU_API_MAC",
    "KUGOU_API_WEBGL"
  ];
  var NETEASE_KEY_NAMES = ["MUSIC_U", "MUSIC_A", "__csrf", "NMTID", "WNMCID", "WEVNSM", "_ntes_nuid", "_ntes_nnid", "MUSIC_R_U"];
  var COOKIE_CACHE_TTL_MS = 2500;
  var PERSISTENT_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 400;
  var cookieCache = /* @__PURE__ */ new Map();
  var BRIDGE_COOKIE_STORAGE_KEYS = {
    netease: "foliaBridgeNeteaseCookie",
    qq: "foliaBridgeQqCookie",
    kg: "foliaBridgeKgCookie"
  };
  function persistentCookieExpirationDate() {
    return Math.floor(Date.now() / 1e3) + PERSISTENT_COOKIE_MAX_AGE_SEC;
  }
  function cookieDomainForUrl(baseUrl) {
    try {
      const host = new URL(baseUrl).hostname.toLowerCase();
      if (host === "kugou.com" || host.endsWith(".kugou.com")) return ".kugou.com";
      if (host === "kugou.net" || host.endsWith(".kugou.net")) return ".kugou.net";
      if (host.endsWith(".qq.com")) return ".qq.com";
      if (host.endsWith(".163.com")) return ".163.com";
    } catch (_) {
    }
    return void 0;
  }
  function buildPersistentCookieSetOptions(baseUrl, name, value) {
    const domain = cookieDomainForUrl(baseUrl);
    return {
      url: baseUrl,
      name,
      value,
      path: "/",
      secure: true,
      expirationDate: persistentCookieExpirationDate(),
      ...domain ? { domain } : {}
    };
  }
  function clearCookieCache() {
    cookieCache.clear();
  }
  async function saveProviderCookie(provider, cookieHeader) {
    var _a;
    const storageKey = BRIDGE_COOKIE_STORAGE_KEYS[provider];
    const cookie = typeof cookieHeader === "string" ? cookieHeader.trim() : Array.isArray(cookieHeader) ? cookieHeader.map((item) => {
      const name = item == null ? void 0 : item.name;
      const value = normalizeCookieValue(item);
      return name && value ? `${name}=${value}` : "";
    }).filter(Boolean).join("; ") : cookieHeader && typeof cookieHeader === "object" ? Object.entries(cookieHeader).map(([name, value]) => {
      const normalized = normalizeCookieValue(value);
      return name && normalized ? `${name}=${normalized}` : "";
    }).filter(Boolean).join("; ") : "";
    if (!storageKey || !cookie || !((_a = accountChrome.storage) == null ? void 0 : _a.local)) return;
    try {
      const current = await accountChrome.storage.local.get([storageKey]);
      const merged = mergeCookieHeaders((current == null ? void 0 : current[storageKey]) || "", cookie);
      await accountChrome.storage.local.set({ [storageKey]: merged });
    } catch (_) {
    }
    clearCookieCache();
  }
  async function readStoredProviderCookie(provider) {
    var _a;
    const storageKey = BRIDGE_COOKIE_STORAGE_KEYS[provider];
    if (!storageKey || !((_a = accountChrome.storage) == null ? void 0 : _a.local)) return "";
    try {
      const stored = await accountChrome.storage.local.get([storageKey]);
      return String((stored == null ? void 0 : stored[storageKey]) || "");
    } catch (_) {
      return "";
    }
  }
  function mergeCookieHeaders(...headers) {
    const merged = /* @__PURE__ */ new Map();
    headers.forEach((header) => {
      Object.entries(parseCookieString(header)).forEach(([name, value]) => {
        if (name && value !== "") merged.set(name, value);
      });
    });
    return Array.from(merged, ([name, value]) => `${name}=${value}`).join("; ");
  }
  var QQ_SESSION_AUTHORITY_COOKIE_NAMES = /* @__PURE__ */ new Set([
    "uin",
    "p_uin",
    "qqmusic_uin",
    "qm_keyst",
    "qqmusic_key",
    "music_key",
    "p_skey",
    "skey",
    "wxuin",
    "wxopenid",
    "wxskey",
    "wxrefresh_token",
    "str_musicid",
    "login_type",
    "tmeLoginType"
  ]);
  function mergeQQSessionCookieHeader(stored, collected) {
    const sessionCookies = parseCookieString(stored);
    const merged = /* @__PURE__ */ new Map();
    Object.entries(parseCookieString(collected)).forEach(([name, value]) => {
      if (name && value !== "") merged.set(name, value);
    });
    Object.entries(sessionCookies).forEach(([name, value]) => {
      if (!name || value === "") return;
      if (QQ_SESSION_AUTHORITY_COOKIE_NAMES.has(name)) merged.set(name, value);
      else if (!merged.has(name)) merged.set(name, value);
    });
    return Array.from(merged, ([name, value]) => `${name}=${value}`).join("; ");
  }
  async function withStoredCookie(provider, build) {
    const [collected, stored] = await Promise.all([
      build(),
      readStoredProviderCookie(provider)
    ]);
    return mergeCookieHeaders(stored, collected);
  }
  async function withCookieCache(key, build) {
    const hit = cookieCache.get(key);
    const now = Date.now();
    if (hit && now - hit.at < COOKIE_CACHE_TTL_MS) return hit.value;
    const value = await build();
    cookieCache.set(key, { value, at: now });
    return value;
  }
  async function collectCookieHeader(domains, urls, keyNames, keyUrl) {
    const picked = /* @__PURE__ */ new Map();
    await Promise.all([
      ...(domains || []).map(async (domain) => {
        try {
          await mergeCookieList(picked, await accountChrome.cookies.getAll({ domain }));
        } catch (_) {
        }
      }),
      ...(urls || []).map(async (url) => {
        try {
          await mergeCookieList(picked, await accountChrome.cookies.getAll({ url }));
        } catch (_) {
        }
      }),
      ...(keyNames || []).map(async (name) => {
        try {
          const item = await accountChrome.cookies.get({ url: keyUrl, name });
          if (item && item.value) picked.set(name, item.value);
        } catch (_) {
        }
      })
    ]);
    return Array.from(picked.entries()).map(([name, value]) => `${name}=${value}`).join("; ");
  }
  async function mergeCookieList(picked, list) {
    (list || []).forEach((item) => {
      if (item && item.name && item.value != null && item.value !== "") {
        picked.set(item.name, item.value);
      }
    });
  }
  async function getNeteaseCookie() {
    return withCookieCache("netease", () => withStoredCookie("netease", () => collectCookieHeader(
      NETEASE_DOMAINS,
      NETEASE_URLS,
      NETEASE_KEY_NAMES,
      "https://music.163.com/"
    )));
  }
  async function getQQCookie() {
    return withCookieCache("qq", async () => {
      const [collected, stored] = await Promise.all([
        collectCookieHeader(QQ_DOMAINS, QQ_URLS, QQ_COOKIE_KEYS, "https://y.qq.com/"),
        readStoredProviderCookie("qq")
      ]);
      return mergeQQSessionCookieHeader(stored, collected);
    });
  }
  async function getKGCookie() {
    return withCookieCache("kg", () => withStoredCookie("kg", () => collectCookieHeader(
      KG_DOMAINS,
      KG_URLS,
      KG_COOKIE_KEYS,
      "https://www.kugou.com/"
    )));
  }
  function parseCookieString(header) {
    const out = {};
    String(header || "").split(";").forEach((part) => {
      const idx = part.indexOf("=");
      if (idx <= 0) return;
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      if (key) out[key] = value;
    });
    return out;
  }
  function normalizeCookieValue(value) {
    if (value == null) return "";
    if (typeof value === "object" && value.value != null) return String(value.value);
    return String(value);
  }
  async function setBrowserCookies(baseUrl, cookieInput) {
    const tasks = [];
    if (typeof cookieInput === "string") {
      Object.entries(parseCookieString(cookieInput)).forEach(([name, value]) => {
        tasks.push(accountChrome.cookies.set(buildPersistentCookieSetOptions(baseUrl, name, value)).catch(() => null));
      });
    } else if (Array.isArray(cookieInput)) {
      cookieInput.forEach((item) => {
        const name = item && item.name;
        const value = normalizeCookieValue(item);
        if (!name || !value) return;
        tasks.push(accountChrome.cookies.set(buildPersistentCookieSetOptions(baseUrl, name, value)).catch(() => null));
      });
    } else if (cookieInput && typeof cookieInput === "object") {
      Object.entries(cookieInput).forEach(([name, value]) => {
        const v = normalizeCookieValue(value);
        if (!name || !v) return;
        tasks.push(accountChrome.cookies.set(buildPersistentCookieSetOptions(baseUrl, name, v)).catch(() => null));
      });
    }
    await Promise.all(tasks);
    clearCookieCache();
  }
  async function removeBrowserCookies(baseUrl, names) {
    var _a;
    const list = (Array.isArray(names) ? names : [names]).filter(Boolean);
    if (!list.length || !baseUrl) return;
    if (!((_a = accountChrome == null ? void 0 : accountChrome.cookies) == null ? void 0 : _a.remove)) return;
    await Promise.all(list.map((name) => accountChrome.cookies.remove({ url: baseUrl, name }).catch(() => null)));
    clearCookieCache();
  }
  async function removeBrowserCookiesForHosts(hosts, names) {
    var _a;
    const nameList = (Array.isArray(names) ? names : [names]).filter(Boolean);
    const hostList = (Array.isArray(hosts) ? hosts : [hosts]).filter(Boolean);
    if (!nameList.length || !hostList.length) return;
    const batch = (_a = accountChrome == null ? void 0 : accountChrome.cookies) == null ? void 0 : _a.removeBatch;
    if (typeof batch === "function") {
      try {
        const removed = await batch(hostList.flatMap((url) => nameList.map((name) => ({ url, name }))));
        if (removed) {
          clearCookieCache();
          return;
        }
      } catch (_) {
      }
    }
    for (const host of hostList) await removeBrowserCookies(host, nameList);
  }
  function hasNeteaseLogin(cookieHeader) {
    const obj = parseCookieString(cookieHeader);
    return !!(obj.MUSIC_U || obj.MUSIC_A || obj.__csrf);
  }
  function qqCookiePlaybackKey(cookieHeader) {
    const obj = parseCookieString(cookieHeader);
    return obj.qm_keyst || obj.qqmusic_key || obj.music_key || obj.wxskey || "";
  }
  function qqCookieHasWebAuth(cookieHeader) {
    const obj = parseCookieString(cookieHeader);
    return Boolean(obj.p_skey || obj.skey);
  }
  function qqCookieMusicKey(cookieHeader) {
    const obj = parseCookieString(cookieHeader);
    return obj.qm_keyst || obj.qqmusic_key || obj.music_key || obj.p_skey || obj.skey || obj.psrf_qqaccess_token || obj.psrf_qqrefresh_token || obj.wxrefresh_token || obj.wxskey || "";
  }
  function normalizeQQUin(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    return digits.replace(/^0+/, "") || digits;
  }
  function decodeQQCookieValue(value) {
    try {
      return decodeURIComponent(String(value || "").replace(/\+/g, "%20")).trim();
    } catch (_) {
      return String(value || "").trim();
    }
  }
  function qqCookieUin(cookieHeader) {
    const obj = parseCookieString(cookieHeader);
    const raw = Number(obj.login_type) === 2 ? obj.wxuin || obj.uin || obj.p_uin : obj.uin || obj.qqmusic_uin || obj.wxuin || obj.p_uin;
    return normalizeQQUin(raw);
  }
  function qqCookieNickname(cookieHeader, uin) {
    const obj = parseCookieString(cookieHeader);
    uin = normalizeQQUin(uin || qqCookieUin(cookieHeader));
    const padded = uin ? `0${uin}` : "";
    const keys = [
      uin && `ptnick_${uin}`,
      padded && `ptnick_${padded}`,
      "ptnick",
      "nick",
      "nickname",
      "qq_nickname"
    ].filter(Boolean);
    for (const key of keys) {
      if (obj[key]) {
        const nick = decodeQQCookieValue(obj[key]);
        if (nick) return nick;
      }
    }
    const nickKey = Object.keys(obj).find((k) => /^ptnick_/i.test(k) && obj[k]);
    return nickKey ? decodeQQCookieValue(obj[nickKey]) : uin ? `QQ ${uin}` : "";
  }
  function qqCookieAvatar(cookieHeader, uin) {
    const obj = parseCookieString(cookieHeader);
    const direct = obj.qqmusic_avatar || obj.avatar || obj.avatarUrl || obj.headpic || "";
    if (direct) return decodeQQCookieValue(direct);
    uin = normalizeQQUin(uin || qqCookieUin(cookieHeader));
    return uin ? `https://q1.qlogo.cn/g?b=qq&nk=${encodeURIComponent(uin)}&s=100` : "";
  }
  function decodeKGUnicodeEscapes(value) {
    return String(value || "").replace(/%u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }
  function decodeKGCookieValue(value) {
    value = String(value || "").trim();
    if (!value) return "";
    if (/%u[0-9a-fA-F]{4}/.test(value)) value = decodeKGUnicodeEscapes(value);
    try {
      return decodeURIComponent(value.replace(/\+/g, "%20")).trim();
    } catch (_) {
      return value.trim();
    }
  }
  function expandKGCookieObject(obj) {
    obj = Object.assign({}, obj || {});
    for (const key of ["KuGoo", "Kugoo", "KGLogin", "kguser"]) {
      let raw = obj[key];
      if (!raw) continue;
      try {
        raw = decodeURIComponent(String(raw).replace(/\+/g, "%20"));
      } catch (_) {
        raw = String(raw);
      }
      const kuGooFields = {};
      String(raw).split("&").forEach((pair) => {
        const idx = pair.indexOf("=");
        if (idx <= 0) return;
        const k = pair.slice(0, idx).trim();
        const v = pair.slice(idx + 1).trim();
        if (k) kuGooFields[k] = v;
      });
      const overrideKeys = [
        "KugooID",
        "userid",
        "kugouid",
        "t",
        "t1",
        "token",
        "KToken",
        "KugooPwd",
        "NickName",
        "Pic",
        "UserName",
        "vip_type",
        "VIPType",
        "VipType",
        "vip_token",
        "VipToken",
        "VIPToken",
        "viptoken",
        "MusicPack",
        "musicpack",
        "is_vip",
        "IsVIP",
        "isVIP",
        "su_vip",
        "m_type",
        "y_type",
        "music_vip",
        "VipLevel",
        "vip_level",
        "vip_endtime",
        "vip_end_time"
      ];
      overrideKeys.forEach((k) => {
        if (kuGooFields[k]) obj[k] = kuGooFields[k];
      });
      Object.entries(kuGooFields).forEach(([k, v]) => {
        if (obj[k] == null || obj[k] === "") obj[k] = v;
      });
    }
    return obj;
  }
  function parseKGCookieObject(cookieHeader) {
    return expandKGCookieObject(parseCookieString(cookieHeader));
  }
  function kgCookieUserId(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    return String(obj.KugooID || obj.userid || obj.kugouid || "").trim();
  }
  function kgCookieToken(cookieHeader) {
    const parts = String(cookieHeader || "").split(";");
    for (let i = parts.length - 1; i >= 0; i--) {
      const part = parts[i].trim();
      const idx = part.indexOf("=");
      if (idx <= 0) continue;
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      if ((key === "token" || key === "t" || key === "KToken") && value) return value;
    }
    const obj = parseKGCookieObject(cookieHeader);
    return String(obj.t || obj.token || obj.KToken || obj.kg_token || "").trim();
  }
  function kgCookieWebToken(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    return String(obj.t || obj.token || obj.KToken || obj.kg_token || "").trim();
  }
  function kgCookieVipType(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    const direct = Number(
      obj.vip_type || obj.VIPType || obj.VipType || obj.vipType || obj.musicvip || obj.MusicPack || obj.musicpack || obj.VipLevel || obj.vip_level || 0
    ) || 0;
    if (direct > 0) return direct;
    if (Number(obj.su_vip) > 0) return 33;
    if (Number(obj.m_type) > 0) return 3;
    if (Number(obj.y_type) > 0 || Number(obj.music_vip) > 0) return 6;
    if (String(obj.vip_token || obj.vipToken || "").trim()) return 6;
    if (Number(obj.is_vip) === 1 || Number(obj.IsVIP) === 1 || Number(obj.isVIP) === 1 || Number(obj.MusicPack) === 1) return 6;
    const vipEndRaw = obj.vip_endtime || obj.vip_end_time || "";
    if (vipEndRaw) {
      const endMs = Date.parse(String(vipEndRaw).replace(/-/g, "/"));
      if (Number.isFinite(endMs) && endMs > Date.now()) return 6;
    }
    return 0;
  }
  function kgCookieHasVipSession(cookieHeader) {
    return kgCookieVipType(cookieHeader) > 0 || !!kgCookieVipToken(cookieHeader);
  }
  function analyzeKGCookieSession(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader || "");
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    const sessionKeys = ["KuGoo", "Kugoo", "userid", "KugooID", "token", "t", "vip_token", "vip_type", "dfid", "kg_mid"];
    const foundSessionKeys = sessionKeys.filter((key) => {
      const value = obj[key];
      return value != null && String(value).trim() !== "";
    });
    const hasKuGoo = !!(obj.KuGoo || obj.Kugoo);
    return {
      loggedIn: !!(userId && token),
      userId: userId || "",
      hasKuGoo,
      hasToken: !!token,
      hasVipToken: !!kgCookieVipToken(cookieHeader),
      foundSessionKeys,
      trackingOnly: foundSessionKeys.length === 0 && Object.keys(obj).length > 0
    };
  }
  function kgCookieLoginPwd(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    return String(obj.KugooPwd || obj.kugoo_pwd || obj.pwd || "").trim();
  }
  function kgCookieVipToken(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    return String(
      obj.vip_token || obj.vipToken || obj.VipToken || obj.VIPToken || obj.viptoken || obj.vip_key || ""
    ).trim();
  }
  function kgCookieDfid(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    return String(obj.dfid || obj.DFID || "-").trim() || "-";
  }
  function kgCookieNickname(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    return decodeKGCookieValue(obj.NickName || obj.nickname || obj.username || obj.uname || obj.UserName || "");
  }
  function kgCookieAvatar(cookieHeader) {
    const obj = parseKGCookieObject(cookieHeader);
    let url = decodeKGCookieValue(obj.pic || obj.Pic || obj.user_pic || obj.avatar || obj.headpic || obj.userpic || "");
    if (url && url.startsWith("//")) url = "http:" + url;
    return url;
  }
  async function getNeteaseMusicU() {
    try {
      const item = await accountChrome.cookies.get({ url: "https://music.163.com/", name: "MUSIC_U" });
      return item && item.value ? item.value : "";
    } catch (_) {
      return "";
    }
  }

  // nativeBridge/api/setCookieHeaders.js
  var SET_COOKIE_MIRROR_HEADER = "x-folia-set-cookie";
  function readRawSetCookies(resp) {
    const list = [];
    const headers = resp && resp.headers;
    if (!headers) return list;
    try {
      if (typeof headers.getSetCookie === "function") {
        const values = headers.getSetCookie();
        if (Array.isArray(values)) list.push(...values.filter(Boolean).map(String));
      }
    } catch (_) {
    }
    try {
      const single = headers.get("Set-Cookie");
      if (single) list.push(String(single));
    } catch (_) {
    }
    try {
      const mirrored = headers.get(SET_COOKIE_MIRROR_HEADER);
      if (mirrored) list.push(String(mirrored));
    } catch (_) {
    }
    return list;
  }

  // nativeBridge/api/eapi.js
  var EAPI_KEY = "e82ckenh8dichen8";
  var EAPI_BASE = "https://interface.music.163.com";
  var EAPI_UA = "NeteaseMusic 9.0.90/5038 (iPhone; iOS 16.2; zh_CN)";
  var EAPI_COOKIE_KEYS = [
    "MUSIC_U",
    "MUSIC_A",
    "__csrf",
    "NMTID",
    "WNMCID",
    "WEVNSM",
    "_ntes_nuid",
    "_ntes_nnid",
    "MUSIC_R_U",
    "deviceId",
    "sDeviceId",
    "WM_TID",
    "WM_NI",
    "WM_NIKE"
  ];
  function eapiEncrypt(url, object) {
    const text = typeof object === "object" ? JSON.stringify(object) : String(object || "");
    const message = `nobody${url}use${text}md5forencrypt`;
    const digest = crypto_es_default.MD5(message).toString();
    const payload = `${url}-36cd479b6b5-${text}-36cd479b6b5-${digest}`;
    const encrypted = crypto_es_default.AES.encrypt(
      crypto_es_default.enc.Utf8.parse(payload),
      crypto_es_default.enc.Utf8.parse(EAPI_KEY),
      { mode: crypto_es_default.mode.ECB, padding: crypto_es_default.pad.Pkcs7 }
    );
    return { params: encrypted.ciphertext.toString().toUpperCase() };
  }
  function safeDecodeCookieValue(value) {
    const raw = String(value || "");
    try {
      return decodeURIComponent(raw);
    } catch (_) {
      return raw;
    }
  }
  function encodeCookiePair(key, value) {
    return `${encodeURIComponent(key)}=${encodeURIComponent(safeDecodeCookieValue(value))}`;
  }
  var EAPI_STATE_KEYS = {
    deviceId: "neteaseDeviceId",
    nmtid: "neteaseNmtid",
    nuid: "neteaseNuid",
    wnmcid: "neteaseWnmcid"
  };
  var randomChars = (length, alphabet) => {
    let out = "";
    for (let index = 0; index < length; index += 1) {
      out += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    return out;
  };
  async function readEapiState() {
    const keys = Object.values(EAPI_STATE_KEYS);
    let stored = {};
    try {
      stored = await accountChrome.storage.local.get(keys) || {};
    } catch (_) {
      stored = {};
    }
    const next = {};
    const deviceId = String(stored[EAPI_STATE_KEYS.deviceId] || "").trim();
    next.deviceId = deviceId || randomChars(16, "abcdefghijklmnopqrstuvwxyz0123456789");
    const nuid = String(stored[EAPI_STATE_KEYS.nuid] || "").trim();
    next.nuid = nuid || randomChars(32, "0123456789abcdef");
    next.nmtid = String(stored[EAPI_STATE_KEYS.nmtid] || "").trim();
    const wnmcid = String(stored[EAPI_STATE_KEYS.wnmcid] || "").trim();
    next.wnmcid = wnmcid || `${randomChars(6, "abcdefghijklmnopqrstuvwxyz")}.${Date.now()}.01.0`;
    const patch = {};
    if (!deviceId) patch[EAPI_STATE_KEYS.deviceId] = next.deviceId;
    if (!nuid) patch[EAPI_STATE_KEYS.nuid] = next.nuid;
    if (!wnmcid) patch[EAPI_STATE_KEYS.wnmcid] = next.wnmcid;
    if (Object.keys(patch).length > 0) {
      try {
        await accountChrome.storage.local.set(patch);
      } catch (_) {
      }
    }
    return next;
  }
  async function rememberEapiNmtid(setCookies) {
    if (!Array.isArray(setCookies) || setCookies.length === 0) return;
    for (const entry of setCookies) {
      const match = String(entry || "").match(/(?:^|;\s*)NMTID=([^;]+)/);
      if (!match) continue;
      const value = String(match[1] || "").trim();
      if (!value) continue;
      try {
        await accountChrome.storage.local.set({ [EAPI_STATE_KEYS.nmtid]: value });
      } catch (_) {
      }
      return;
    }
  }
  async function buildEapiHeader(parsed) {
    const state = await readEapiState();
    const header = {
      osver: parsed.osver || "16.2",
      deviceId: parsed.deviceId || state.deviceId,
      appver: parsed.appver || "9.0.90",
      versioncode: parsed.versioncode || "140",
      mobilename: parsed.mobilename || "",
      buildver: parsed.buildver || String(Date.now()).slice(0, 10),
      resolution: parsed.resolution || "1920x1080",
      __csrf: parsed.__csrf || "",
      // 官方 iPhone 客户端的 os 就是 'iPhone OS'，写成 'ios' 与 UA 对不上。
      os: parsed.os || "iPhone OS",
      channel: parsed.channel || "distribution",
      requestId: `${Date.now()}_${String(Math.floor(Math.random() * 1e3)).padStart(4, "0")}`
    };
    header._ntes_nuid = parsed._ntes_nuid || state.nuid;
    header._ntes_nnid = parsed._ntes_nnid || `${header._ntes_nuid},${Date.now()}`;
    header.WNMCID = parsed.WNMCID || state.wnmcid;
    header.WEVNSM = parsed.WEVNSM || "1.0.0";
    header.__remember_me = "true";
    header.ntes_kaola_ad = "1";
    const nmtid = parsed.NMTID || state.nmtid;
    if (nmtid) header.NMTID = nmtid;
    if (parsed.MUSIC_U) header.MUSIC_U = parsed.MUSIC_U;
    if (parsed.MUSIC_A) header.MUSIC_A = parsed.MUSIC_A;
    EAPI_COOKIE_KEYS.forEach((key) => {
      if (parsed[key] && header[key] === void 0) header[key] = parsed[key];
    });
    return header;
  }
  async function resolveEapiCookieMap(cookieHeader) {
    const parsed = parseCookieString(cookieHeader);
    if (!parsed.MUSIC_U) {
      const musicU = await getNeteaseMusicU();
      if (musicU) parsed.MUSIC_U = musicU;
    }
    return parsed;
  }
  function formatEapiCookieHeader(header) {
    return Object.entries(header).filter(([, value]) => value != null && String(value) !== "").map(([key, value]) => encodeCookiePair(key, value)).join("; ");
  }
  async function eapiRequest(path, data, cookieHeader) {
    const uri = path.startsWith("/api/") ? path : `/api/${path.replace(/^\//, "")}`;
    const apiPath = uri.slice(5);
    const parsedCookies = await resolveEapiCookieMap(cookieHeader);
    const header = await buildEapiHeader(parsedCookies);
    const requestBody = Object.assign({}, data || {}, { header });
    const encrypted = eapiEncrypt(uri, requestBody);
    const resp = await accountFetch(`${EAPI_BASE}/eapi/${apiPath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": EAPI_UA,
        Cookie: formatEapiCookieHeader(header)
      },
      body: new URLSearchParams(encrypted).toString(),
      credentials: "include"
    });
    let body = {};
    try {
      body = await resp.json();
    } catch (_) {
      body = {};
    }
    const setCookies = readRawSetCookies(resp);
    await rememberEapiNmtid(setCookies);
    return { status: resp.status, body, setCookies };
  }

  // nativeBridge/api/qrLoginTrace.js
  function resetQrLoginTrace() {
  }
  function noteQrLoginStep() {
  }

  // nativeBridge/api/qq-login-qr.js
  var QQ_PT_APPID = "716027609";
  var QQ_PT_DAID = "383";
  var QQ_PT_AID = "100497308";
  var QQ_PT_U1 = "https://graph.qq.com/oauth2.0/login_jump";
  var QQ_AUTHORIZE_REDIRECT = "https://y.qq.com/portal/wx_redirect.html?login_type=1&surl=https://y.qq.com/";
  var retryableCheckFailure = (message, error, extra = {}) => ({
    isOk: false,
    code: 801,
    refresh: false,
    message,
    error,
    provider: "qq",
    status: "wait",
    retryable: true,
    ...extra
  });
  var TICKET_EXCHANGE_MAX_FAILURES = 3;
  var TICKET_EXCHANGE_TRACKED_SESSIONS = 32;
  var ticketExchangeFailures = /* @__PURE__ */ new Map();
  function countTicketExchangeFailure(qrsig) {
    const key = String(qrsig || "").slice(0, 64);
    const attempts = (ticketExchangeFailures.get(key) || 0) + 1;
    ticketExchangeFailures.delete(key);
    ticketExchangeFailures.set(key, attempts);
    while (ticketExchangeFailures.size > TICKET_EXCHANGE_TRACKED_SESSIONS) {
      ticketExchangeFailures.delete(ticketExchangeFailures.keys().next().value);
    }
    return attempts;
  }
  function clearTicketExchangeFailures(qrsig) {
    ticketExchangeFailures.delete(String(qrsig || "").slice(0, 64));
  }
  function ticketExchangeFailure(qrsig, message, error, extra = {}) {
    const attempts = countTicketExchangeFailure(qrsig);
    const detail = {
      ...extra,
      failureStage: "qq-ticket-exchange",
      failureReason: extra.failureReason || message,
      ticketExchangeAttempts: attempts
    };
    if (attempts <= TICKET_EXCHANGE_MAX_FAILURES) {
      noteQrLoginStep("qr:exchange:retry", { attempts, message });
      return { ...retryableCheckFailure(message, error, detail), status: "wait" };
    }
    noteQrLoginStep("qr:exchange:failed", { attempts, message });
    return {
      isOk: false,
      code: 0,
      refresh: false,
      message,
      error,
      provider: "qq",
      status: "error",
      retryable: false,
      ...detail
    };
  }
  var DNR_COOKIE_RULE_ID = 917027609;
  var dnrCookieSerial = 0;
  var WECHAT_COOKIE_HOSTS = ["https://y.qq.com/", "https://qq.com/", "https://graph.qq.com/"];
  var WECHAT_CHANNEL_COOKIE_NAMES = [
    "login_type",
    "wxuin",
    "wxopenid",
    "wxskey",
    "wxrefresh_token",
    "str_musicid",
    "tmeLoginType"
  ];
  var QQ_PLATFORM_CREDENTIAL_COOKIE_NAMES = [
    "uin",
    "p_uin",
    "qqmusic_uin",
    "qm_keyst",
    "qqmusic_key",
    "music_key",
    "p_skey",
    "skey",
    "psrf_qqaccess_token",
    "psrf_qqrefresh_token",
    "psrf_qqunionid",
    "euin",
    ...WECHAT_CHANNEL_COOKIE_NAMES
  ];
  var SESSION_CREDENTIAL_NAMES = new Set(
    QQ_PLATFORM_CREDENTIAL_COOKIE_NAMES.map((name) => String(name).toLowerCase())
  );
  var CROSS_CHANNEL_COOKIE_NAMES = new Set([
    "uin",
    "p_uin",
    "qqmusic_uin",
    "qm_keyst",
    "qqmusic_key",
    "music_key",
    ...WECHAT_CHANNEL_COOKIE_NAMES
  ].map((name) => String(name).toLowerCase()));
  var COOKIE_HYGIENE_TIMEOUT_MS = 2500;
  var COOKIE_WRITE_TIMEOUT_MS = 5e3;
  function settleWithin(promise, ms, fallback, label) {
    let timer = null;
    const work = Promise.resolve(promise).catch((err) => {
      noteQrLoginStep(`${label}:failed`, { message: (err == null ? void 0 : err.message) || String(err) });
      return fallback;
    });
    const deadline = new Promise((resolve) => {
      timer = setTimeout(() => {
        noteQrLoginStep(`${label}:timeout`, { ms });
        resolve(fallback);
      }, ms);
    });
    return Promise.race([work, deadline]).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }
  async function clearQQPlatformSessionCookies() {
    const cleanup = removeBrowserCookiesForHosts(WECHAT_COOKIE_HOSTS, QQ_PLATFORM_CREDENTIAL_COOKIE_NAMES);
    await settleWithin(cleanup, COOKIE_HYGIENE_TIMEOUT_MS, void 0, "qr:clean-platform-cookies");
  }
  function hash33(qrsig) {
    let e = 0;
    const t = String(qrsig || "");
    for (let n = 0, o = t.length; n < o; n += 1) e += (e << 5) + t.charCodeAt(n);
    return 2147483647 & e;
  }
  function getGtk(pSkey) {
    const str = String(pSkey || "");
    let hash = 5381;
    for (let i = 0, len = str.length; i < len; i += 1) {
      hash += (hash << 5) + str.charCodeAt(i);
    }
    return hash & 2147483647;
  }
  function getGuid() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      return (c === "x" ? r : r & 3 | 8).toString(16);
    }).toUpperCase();
  }
  function parseSetCookieRaw(setCookieHeader) {
    if (!setCookieHeader) return [];
    if (Array.isArray(setCookieHeader)) {
      return setCookieHeader.map((part) => String(part || "").split(";")[0].trim()).filter((pair) => pair.includes("=") && pair.split("=")[1]);
    }
    const cookies = [];
    const parts = String(setCookieHeader).split(/,(?=\s*[a-zA-Z_][\w-]*=)/);
    for (const part of parts) {
      const cookiePair = part.split(";")[0].trim();
      if (cookiePair && cookiePair.includes("=") && cookiePair.split("=")[1]) cookies.push(cookiePair);
    }
    return cookies;
  }
  function collectSetCookies(resp) {
    const list = [];
    readRawSetCookies(resp).forEach((raw) => {
      list.push(...parseSetCookieRaw(raw));
    });
    return list;
  }
  function cookiePairsToHeader(pairs) {
    return (pairs || []).filter(Boolean).join("; ");
  }
  function cookiePairsToObject(pairs) {
    const obj = {};
    (pairs || []).forEach((pair) => {
      const eq = String(pair).indexOf("=");
      if (eq <= 0) return;
      const key = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      if (key && value) obj[key] = value;
    });
    return obj;
  }
  async function readJarCookiePairs(url) {
    try {
      const items = await accountChrome.cookies.getAll({ url });
      return (items || []).filter((item) => item && item.name && item.value).map((item) => `${item.name}=${item.value}`);
    } catch (_) {
      return [];
    }
  }
  async function readJarCookieValue(url, name) {
    try {
      const item = await accountChrome.cookies.get({ url, name });
      return item && item.value ? item.value : "";
    } catch (_) {
      return "";
    }
  }
  function mergeCookieHeader(...headers) {
    const merged = /* @__PURE__ */ new Map();
    for (const header of headers) {
      for (const pair of String(header || "").split(";")) {
        const eq = pair.indexOf("=");
        if (eq <= 0) continue;
        const name = pair.slice(0, eq).trim();
        const value = pair.slice(eq + 1).trim();
        if (name && value) merged.set(name, value);
      }
    }
    return Array.from(merged, ([name, value]) => `${name}=${value}`).join("; ");
  }
  var cookiePairName = (pair) => {
    const eq = String(pair).indexOf("=");
    return eq <= 0 ? "" : String(pair).slice(0, eq).trim().toLowerCase();
  };
  var isCrossChannelCookiePair = (pair) => CROSS_CHANNEL_COOKIE_NAMES.has(cookiePairName(pair));
  var isSessionCredentialPair = (pair) => SESSION_CREDENTIAL_NAMES.has(cookiePairName(pair));
  async function buildRequestCookieHeader(url, pairs) {
    const jarPairs = (await readJarCookiePairs(url)).filter((pair) => !isCrossChannelCookiePair(pair));
    return mergeCookieHeader(
      cookiePairsToHeader(jarPairs),
      cookiePairsToHeader(pairs)
    );
  }
  function mergeCookiePairs(map, pairs) {
    for (const pair of pairs || []) {
      const eq = String(pair).indexOf("=");
      if (eq <= 0) continue;
      const name = pair.slice(0, eq).trim();
      if (name) map.set(name, pair.trim());
    }
    return map;
  }
  function mergeJarCookiePairs(map, pairs) {
    return mergeCookiePairs(map, (pairs || []).filter((pair) => !isSessionCredentialPair(pair)));
  }
  function buildLoginSession(cookie) {
    const cookieList = String(cookie || "").split(";").map((item) => item.trim()).filter(Boolean);
    const cookieObject = cookiePairsToObject(cookieList);
    const loginUin = cookieObject.uin || cookieObject.p_uin || "";
    return {
      loginUin,
      uin: loginUin,
      cookie: cookieList.join("; "),
      cookieList,
      cookieObject
    };
  }
  async function withInjectedCookie(cookieHeader, urlFilters, run) {
    var _a;
    const cookie = String(cookieHeader || "").trim();
    const filters = (urlFilters || []).filter(Boolean);
    if (!cookie || !filters.length || !((_a = accountChrome.declarativeNetRequest) == null ? void 0 : _a.updateSessionRules)) {
      return run();
    }
    dnrCookieSerial = (dnrCookieSerial + 1) % 1e3;
    const baseId = DNR_COOKIE_RULE_ID + dnrCookieSerial * 10;
    const ruleIds = filters.map((_, i) => baseId + i);
    const addRules = filters.map((urlFilter, i) => ({
      id: ruleIds[i],
      priority: 100,
      action: {
        type: "modifyHeaders",
        requestHeaders: [{ header: "cookie", operation: "set", value: cookie }]
      },
      condition: {
        urlFilter,
        resourceTypes: ["xmlhttprequest", "other"]
      }
    }));
    try {
      await accountChrome.declarativeNetRequest.updateSessionRules({
        removeRuleIds: ruleIds,
        addRules
      });
    } catch (err) {
      return run();
    }
    try {
      return await run();
    } finally {
      try {
        await accountChrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: ruleIds, addRules: [] });
      } catch (_) {
      }
    }
  }
  async function fetchWithTimeout(input, init = {}, timeout = 1e4) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      return await accountFetch(input, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }
  async function writeSessionCookies(session) {
    const raw = session && session.cookie || "";
    if (!raw) return;
    await clearQQPlatformSessionCookies();
    noteQrLoginStep("qr:session:write:start", { cookieCount: raw.split(";").filter(Boolean).length });
    const written = await settleWithin(
      (async () => {
        await setBrowserCookies("https://y.qq.com/", raw);
        await setBrowserCookies("https://qq.com/", raw);
        await setBrowserCookies("https://graph.qq.com/", raw);
        clearCookieCache();
        return true;
      })(),
      COOKIE_WRITE_TIMEOUT_MS,
      false,
      "qr:session:write"
    );
    noteQrLoginStep(written ? "qr:session:write:ok" : "qr:session:write:skipped");
  }
  async function qqGetLoginQr() {
    resetQrLoginTrace();
    noteQrLoginStep("qr:create:start");
    await clearQQPlatformSessionCookies().catch(() => void 0);
    const u = new URL("https://ssl.ptlogin2.qq.com/ptqrshow");
    u.searchParams.set("appid", QQ_PT_APPID);
    u.searchParams.set("e", "2");
    u.searchParams.set("l", "M");
    u.searchParams.set("s", "3");
    u.searchParams.set("d", "72");
    u.searchParams.set("v", "4");
    u.searchParams.set("t", String(Math.random()));
    u.searchParams.set("daid", QQ_PT_DAID);
    u.searchParams.set("pt_3rd_aid", QQ_PT_AID);
    u.searchParams.set("u1", QQ_PT_U1);
    await removeBrowserCookies("https://ssl.ptlogin2.qq.com/", ["qrsig"]).catch(() => void 0);
    await removeBrowserCookies("https://qq.com/", ["qrsig"]).catch(() => void 0);
    const response = await fetchWithTimeout(u.toString(), {
      method: "GET",
      credentials: "include",
      headers: {
        "User-Agent": UA,
        Referer: "https://xui.ptlogin2.qq.com/",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
      }
    });
    if (!response.ok) {
      noteQrLoginStep("qr:create:http", { status: response.status });
      throw new Error("Failed to fetch QQ login QR");
    }
    const pairs = collectSetCookies(response);
    let qrsig = "";
    for (const pair of pairs) {
      if (pair.startsWith("qrsig=")) {
        qrsig = pair.slice("qrsig=".length);
        break;
      }
    }
    if (!qrsig) {
      try {
        const item = await accountChrome.cookies.get({ url: "https://ssl.ptlogin2.qq.com/", name: "qrsig" });
        if (item && item.value) qrsig = item.value;
      } catch (_) {
      }
    }
    if (!qrsig) throw new Error("Failed to get qrsig from response");
    noteQrLoginStep("qr:create:ok", { status: response.status, setCookieCount: pairs.length });
    try {
      await accountChrome.cookies.set({
        url: "https://ssl.ptlogin2.qq.com/",
        name: "qrsig",
        value: qrsig,
        path: "/",
        secure: true
      });
    } catch (_) {
    }
    const buf = await response.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    const img = `data:image/png;base64,${btoa(binary)}`;
    const ptqrtoken = String(hash33(qrsig));
    return {
      // sansenjian shape
      img,
      qrsig,
      ptqrtoken,
      // Bridge-compatible aliases
      provider: "qq",
      qrimg: img
    };
  }
  async function qqCheckLoginQr(params = {}) {
    const qrsig = String(params.qrsig || "").trim();
    let ptqrtoken = String(params.ptqrtoken || "").trim();
    if (!qrsig) {
      return { isOk: false, code: 65, refresh: true, message: "参数错误：缺少 qrsig", provider: "qq" };
    }
    if (!ptqrtoken) ptqrtoken = String(hash33(qrsig));
    const cookieMap = /* @__PURE__ */ new Map();
    cookieMap.set("qrsig", `qrsig=${qrsig}`);
    const pollUrl = new URL("https://ssl.ptlogin2.qq.com/ptqrlogin");
    pollUrl.searchParams.set("u1", QQ_PT_U1);
    pollUrl.searchParams.set("ptqrtoken", ptqrtoken);
    pollUrl.searchParams.set("ptredirect", "0");
    pollUrl.searchParams.set("h", "1");
    pollUrl.searchParams.set("t", "1");
    pollUrl.searchParams.set("g", "1");
    pollUrl.searchParams.set("from_ui", "1");
    pollUrl.searchParams.set("ptlang", "2052");
    pollUrl.searchParams.set("action", `0-0-${Date.now()}`);
    pollUrl.searchParams.set("js_ver", "23111510");
    pollUrl.searchParams.set("js_type", "1");
    pollUrl.searchParams.set("login_sig", "");
    pollUrl.searchParams.set("pt_uistyle", "40");
    pollUrl.searchParams.set("aid", QQ_PT_APPID);
    pollUrl.searchParams.set("daid", QQ_PT_DAID);
    pollUrl.searchParams.set("pt_3rd_aid", QQ_PT_AID);
    const runPoll = async () => {
      const cookieHeader = await buildRequestCookieHeader(pollUrl.toString(), Array.from(cookieMap.values()));
      const res = await withInjectedCookie(
        cookieHeader,
        ["||ssl.ptlogin2.qq.com"],
        () => fetchWithTimeout(pollUrl.toString(), {
          method: "GET",
          credentials: "include",
          headers: {
            "User-Agent": UA,
            Referer: "https://xui.ptlogin2.qq.com/",
            Accept: "*/*",
            Cookie: cookieHeader
          }
        })
      );
      return { res, body: await res.text() || "" };
    };
    let response;
    let data = "";
    try {
      ({ res: response, body: data } = await runPoll());
      if (response.status === 403 || response.status >= 400 && !String(data).trim()) {
        noteQrLoginStep("qr:poll:forbidden-retry", { status: response.status });
        await writeSessionCookies({ cookie: cookiePairsToHeader(Array.from(cookieMap.values())) });
        const retry = await runPoll();
        response = retry.res;
        data = retry.body;
      }
    } catch (err) {
      noteQrLoginStep("qr:poll:exception", { name: (err == null ? void 0 : err.name) || "Error", message: (err == null ? void 0 : err.message) || String(err) });
      if (err && err.name === "AbortError") {
        return { isOk: false, code: 0, message: "登录检查超时", error: "登录检查超时", provider: "qq" };
      }
      return {
        isOk: false,
        code: 0,
        message: err && err.message || "登录检查失败",
        error: err && err.message || "登录检查失败",
        provider: "qq"
      };
    }
    const pollSetCookies = collectSetCookies(response);
    mergeCookiePairs(cookieMap, pollSetCookies);
    const refresh = /已失效|已过期/.test(data) && !/未失效/.test(data);
    const scanned = /二维码认证中|扫描成功|已扫描/.test(data);
    const waiting = /二维码未失效|等待扫码|未失效/.test(data);
    const success = /登录成功|登陆成功/.test(data);
    const responseHead = String(data).replace(/\s+/g, " ").trim().slice(0, 80);
    noteQrLoginStep("qr:poll", {
      status: response.status,
      scanned,
      success,
      refresh,
      waiting,
      body: responseHead,
      setCookieCount: pollSetCookies.length
    });
    if (!success) {
      if (refresh) {
        return { isOk: false, code: 65, refresh: true, message: "二维码已失效", provider: "qq", status: "expired" };
      }
      if (scanned) {
        return { isOk: false, code: 67, refresh: false, message: "已扫码，请在手机确认", provider: "qq", status: "scanned" };
      }
      return {
        isOk: false,
        code: waiting ? 66 : 66,
        refresh: false,
        message: waiting ? "请用手机 QQ 扫码" : "未扫描二维码",
        provider: "qq",
        status: "wait",
        raw: data.slice(0, 160)
      };
    }
    const quotedUrlMatch = data.match(/(?:'((?:https?|ftp):\/\/[^\s/$.?#].[^\s]*)')/g);
    const bareUrlMatch = data.match(/https?:\/\/(?:ptlogin2|ssl\.ptlogin2)\.qq\.com\/[^\s'"]+/);
    const rawCheckSigUrl = quotedUrlMatch && quotedUrlMatch[0] ? quotedUrlMatch[0].replace(/'/g, "") : bareUrlMatch && bareUrlMatch[0] || "";
    if (!rawCheckSigUrl) {
      noteQrLoginStep("qr:check-sig:missing-url", { body: responseHead });
      return ticketExchangeFailure(qrsig, "登录检查失败：未拿到 checkSigUrl", "提取不到 checkSigUrl");
    }
    const checkSigUrl = rawCheckSigUrl.replace(/[;,'"]+$/, "");
    const checkSigUin = (() => {
      try {
        return (new URL(checkSigUrl).searchParams.get("uin") || "").replace(/\D/g, "");
      } catch {
        return "";
      }
    })();
    let checkSigRes;
    let checkSigFinalUrl = checkSigUrl;
    try {
      const checkSigCookieHeader2 = await buildRequestCookieHeader(checkSigUrl, Array.from(cookieMap.values()));
      checkSigRes = await withInjectedCookie(
        checkSigCookieHeader2,
        ["||ptlogin2.qq.com", "||qq.com"],
        () => fetchWithTimeout(
          checkSigUrl,
          {
            method: "GET",
            redirect: "manual",
            credentials: "include",
            headers: {
              "User-Agent": UA,
              Referer: "https://xui.ptlogin2.qq.com/",
              Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
              Cookie: checkSigCookieHeader2
            }
          },
          12e3
        )
      );
      if (checkSigRes.status >= 300 && checkSigRes.status < 400) {
        const redirectTarget = checkSigRes.headers.get("Location") || checkSigRes.headers.get("location") || "";
        if (redirectTarget) {
          const resolvedTarget = new URL(redirectTarget, checkSigUrl).toString();
          noteQrLoginStep("qr:check-sig:redirect", {
            toHost: (() => {
              try {
                return new URL(resolvedTarget).host;
              } catch {
                return "";
              }
            })()
          });
          mergeCookiePairs(cookieMap, collectSetCookies(checkSigRes));
          try {
            const followCookieHeader = await buildRequestCookieHeader(
              resolvedTarget,
              Array.from(cookieMap.values())
            );
            const followed = await fetchWithTimeout(
              resolvedTarget,
              {
                method: "GET",
                credentials: "include",
                headers: {
                  "User-Agent": UA,
                  Referer: checkSigUrl,
                  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                  Cookie: followCookieHeader
                }
              },
              12e3
            );
            mergeCookiePairs(cookieMap, collectSetCookies(followed));
            checkSigRes = followed;
            checkSigFinalUrl = resolvedTarget;
          } catch (_) {
          }
        }
      }
    } catch (err) {
      noteQrLoginStep("qr:check-sig:exception", { message: (err == null ? void 0 : err.message) || String(err) });
      return ticketExchangeFailure(
        qrsig,
        err && err.message || "登录检查失败",
        "check_sig 请求失败"
      );
    }
    const checkSigCookies = collectSetCookies(checkSigRes);
    mergeCookiePairs(cookieMap, checkSigCookies);
    const checkSigJarPairs = await readJarCookiePairs(checkSigFinalUrl);
    mergeJarCookiePairs(cookieMap, checkSigJarPairs);
    noteQrLoginStep("qr:check-sig", {
      status: checkSigRes.status,
      setCookieCount: checkSigCookies.length,
      jarCookieCount: checkSigJarPairs.length
    });
    const checkSigCookieHeader = cookiePairsToHeader(checkSigCookies);
    const jarPSkey = await readJarCookieValue(checkSigFinalUrl, "p_skey");
    const pSkeyMatch = checkSigCookieHeader.match(/p_skey=([^;]+)/) || cookiePairsToHeader(Array.from(cookieMap.values())).match(/p_skey=([^;]+)/) || (jarPSkey ? [null, jarPSkey] : null);
    if (!pSkeyMatch || !pSkeyMatch[1]) {
      noteQrLoginStep("qr:check-sig:no-p-skey", { cookieCount: checkSigCookies.length });
      return ticketExchangeFailure(qrsig, "登录检查失败：缺少 p_skey", "提取不到 p_skey");
    }
    const pSkey = pSkeyMatch[1];
    const gtk = getGtk(pSkey);
    const form = new URLSearchParams();
    form.append("response_type", "code");
    form.append("client_id", QQ_PT_AID);
    form.append("redirect_uri", QQ_AUTHORIZE_REDIRECT);
    form.append("scope", "get_user_info,get_app_friends");
    form.append("state", "state");
    form.append("switch", "");
    form.append("from_ptlogin", "1");
    form.append("src", "1");
    form.append("update_auth", "1");
    form.append("openapi", "1010_1030");
    form.append("g_tk", String(gtk));
    form.append("auth_time", String(Date.now()));
    form.append("ui", getGuid());
    let authorizeRes;
    try {
      const authorizeCookieHeader = await buildRequestCookieHeader(
        "https://graph.qq.com/oauth2.0/authorize",
        Array.from(cookieMap.values())
      );
      authorizeRes = await withInjectedCookie(
        authorizeCookieHeader,
        ["||graph.qq.com"],
        () => fetchWithTimeout(
          "https://graph.qq.com/oauth2.0/authorize",
          {
            method: "POST",
            redirect: "manual",
            credentials: "include",
            headers: {
              "User-Agent": UA,
              Referer: "https://graph.qq.com/",
              Origin: "https://graph.qq.com",
              Cookie: authorizeCookieHeader
            },
            body: form
          },
          12e3
        )
      );
    } catch (err) {
      noteQrLoginStep("qr:authorize:exception", { message: (err == null ? void 0 : err.message) || String(err) });
      return ticketExchangeFailure(
        qrsig,
        err && err.message || "授权请求失败",
        "授权响应异常"
      );
    }
    mergeCookiePairs(cookieMap, collectSetCookies(authorizeRes));
    let location = authorizeRes.headers.get("Location") || authorizeRes.headers.get("location") || "";
    noteQrLoginStep("qr:authorize:first", {
      status: authorizeRes.status,
      location: String(location).slice(0, 200)
    });
    let authorizeRedirectHops = 0;
    while (authorizeRes.status >= 300 && authorizeRes.status < 400 && location && !/[?&]code=/.test(String(location)) && authorizeRedirectHops < 4) {
      authorizeRedirectHops += 1;
      let nextUrl;
      try {
        nextUrl = new URL(String(location), "https://graph.qq.com/").toString();
      } catch (_) {
        break;
      }
      noteQrLoginStep("qr:authorize:hop", {
        hop: authorizeRedirectHops,
        toHost: new URL(nextUrl).host,
        location: String(location).slice(0, 160)
      });
      try {
        const hopCookieHeader = await buildRequestCookieHeader(nextUrl, Array.from(cookieMap.values()));
        const hopRes = await fetchWithTimeout(
          nextUrl,
          {
            method: "GET",
            redirect: "manual",
            credentials: "include",
            headers: {
              "User-Agent": UA,
              Referer: "https://graph.qq.com/",
              Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
              Cookie: hopCookieHeader
            }
          },
          12e3
        );
        mergeCookiePairs(cookieMap, collectSetCookies(hopRes));
        const mergedHopJar = await readJarCookiePairs(nextUrl);
        mergeJarCookiePairs(cookieMap, mergedHopJar);
        authorizeRes = hopRes;
        location = hopRes.headers.get("Location") || hopRes.headers.get("location") || "";
        noteQrLoginStep("qr:authorize:hop:result", {
          hop: authorizeRedirectHops,
          status: hopRes.status,
          hasLocation: Boolean(location),
          locationHost: (() => {
            try {
              return location ? new URL(String(location), nextUrl).host : "";
            } catch {
              return "";
            }
          })(),
          hasCode: /[?&]code=/.test(String(location))
        });
        if (!/[?&]code=/.test(String(location))) {
          try {
            const hopBody = await hopRes.clone().text();
            const bodyCode = hopBody.match(/[?&]code=([^&"'\s]+)/);
            if (bodyCode && bodyCode[1]) {
              location = `x?code=${bodyCode[1]}`;
              noteQrLoginStep("qr:authorize:code-in-body", { hop: authorizeRedirectHops });
            }
          } catch (_) {
          }
        }
      } catch (err) {
        noteQrLoginStep("qr:authorize:hop:exception", { hop: authorizeRedirectHops, message: (err == null ? void 0 : err.message) || String(err) });
        break;
      }
    }
    let authorizeBodyHead = "";
    const authorizeOk = authorizeRes.status >= 300 && authorizeRes.status < 400 && Boolean(location);
    if (!authorizeOk) {
      try {
        authorizeBodyHead = String(await authorizeRes.clone().text()).replace(/\s+/g, " ").trim().slice(0, 160);
      } catch (_) {
      }
    }
    noteQrLoginStep("qr:authorize", {
      status: authorizeRes.status,
      hasLocation: Boolean(location),
      hops: authorizeRedirectHops,
      locationHost: (() => {
        try {
          return new URL(String(location)).host;
        } catch {
          return "";
        }
      })(),
      hasCode: /[?&]code=/.test(String(location)),
      body: authorizeBodyHead || void 0
    });
    if (authorizeBodyHead) {
      noteQrLoginStep("qr:authorize:body", { body: authorizeBodyHead });
    }
    if (!authorizeOk) {
      return ticketExchangeFailure(
        qrsig,
        "授权响应异常，未返回跳转地址",
        "授权响应异常，未返回跳转地址",
        { authorizeStatus: authorizeRes.status }
      );
    }
    const codeMatch = String(location).match(/[?&]code=([^&]+)/);
    if (!codeMatch || !codeMatch[1]) {
      return ticketExchangeFailure(
        qrsig,
        "授权跳转缺少 code",
        "授权跳转缺少 code",
        { location: String(location).slice(0, 200) }
      );
    }
    const code = decodeURIComponent(codeMatch[1]);
    const fcgBody = JSON.stringify({
      comm: { g_tk: gtk, platform: "yqq", ct: 24, cv: 0 },
      req: {
        module: "QQConnectLogin.LoginServer",
        method: "QQLogin",
        param: { code }
      }
    });
    let loginRes;
    try {
      const musicuCookieHeader = await buildRequestCookieHeader(
        "https://u.y.qq.com/cgi-bin/musicu.fcg",
        Array.from(cookieMap.values())
      );
      loginRes = await withInjectedCookie(
        musicuCookieHeader,
        ["||u.y.qq.com", "||y.qq.com"],
        () => fetchWithTimeout(
          "https://u.y.qq.com/cgi-bin/musicu.fcg",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "User-Agent": UA,
              Referer: "https://y.qq.com/",
              "Content-Type": "application/x-www-form-urlencoded",
              Origin: "https://y.qq.com",
              Cookie: musicuCookieHeader
            },
            body: fcgBody
          },
          12e3
        )
      );
    } catch (err) {
      noteQrLoginStep("qr:musicu:exception", { message: (err == null ? void 0 : err.message) || String(err) });
      return ticketExchangeFailure(
        qrsig,
        err && err.message || "QQLogin 失败",
        "QQLogin 失败"
      );
    }
    mergeCookiePairs(cookieMap, collectSetCookies(loginRes));
    noteQrLoginStep("qr:musicu", { status: loginRes.status, setCookieCount: collectSetCookies(loginRes).length });
    try {
      const json = await loginRes.clone().json();
      const dataNode = json && json.req && json.req.data;
      if (dataNode && typeof dataNode === "object") {
        if (dataNode.musickey) cookieMap.set("qm_keyst", `qm_keyst=${dataNode.musickey}`);
        if (dataNode.qqmusic_key) cookieMap.set("qqmusic_key", `qqmusic_key=${dataNode.qqmusic_key}`);
        const musicId = String(dataNode.musicid || dataNode.uin || "").replace(/\D/g, "");
        if (musicId && !cookieMap.has("uin") && !cookieMap.has("p_uin")) cookieMap.set("uin", `uin=o${musicId}`);
        if (musicId && !cookieMap.has("str_musicid")) cookieMap.set("str_musicid", `str_musicid=${musicId}`);
      }
    } catch (_) {
    }
    cookieMap.delete("tmeLoginType");
    cookieMap.set("login_type", "login_type=1");
    if (checkSigUin) {
      const musicIdTail = String(cookieMap.get("uin") || cookieMap.get("p_uin") || "").replace(/\D/g, "").slice(-4);
      cookieMap.set("uin", `uin=o${checkSigUin}`);
      if (!cookieMap.has("qqmusic_uin")) cookieMap.set("qqmusic_uin", `qqmusic_uin=o${checkSigUin}`);
      noteQrLoginStep("qr:session:uin-from-check-sig", {
        uinTail: checkSigUin.slice(-4),
        ...musicIdTail && musicIdTail !== checkSigUin.slice(-4) ? { replacedTail: musicIdTail } : {}
      });
    }
    const session = buildLoginSession(cookiePairsToHeader(Array.from(cookieMap.values())));
    noteQrLoginStep("qr:session", {
      hasMusicKey: Boolean(session.cookieObject.qm_keyst || session.cookieObject.qqmusic_key),
      hasUin: Boolean(session.cookieObject.uin || session.cookieObject.p_uin),
      cookieCount: session.cookieList.length
    });
    if (!session.cookieObject.qm_keyst && !session.cookieObject.qqmusic_key) {
      return ticketExchangeFailure(
        qrsig,
        "登录成功但未拿到 qm_keyst",
        "登录成功但未拿到 qm_keyst",
        { session }
      );
    }
    await writeSessionCookies(session);
    clearTicketExchangeFailures(qrsig);
    noteQrLoginStep("qr:done:ok");
    return {
      // sansenjian shape
      isOk: true,
      message: "登录成功",
      session,
      // Bridge-compatible shape (UI / status)
      provider: "qq",
      code: 0,
      status: "ok",
      loggedIn: true,
      hasCookie: true,
      userId: String(session.uin || "").replace(/\D/g, ""),
      uin: String(session.uin || "").replace(/\D/g, ""),
      nickname: session.cookieObject.nick || session.cookieObject.nickname || `QQ ${String(session.uin || "").replace(/\D/g, "")}`
    };
  }

  // nativeBridge/api/libraryTrace.js
  function noteLibraryStep() {
  }

  // nativeBridge/api/qq.js
  var noteQQLibraryStep = (step, detail) => noteLibraryStep("qq", step, detail);
  async function handleQQLoginQrCreate() {
    return qqGetLoginQr();
  }
  async function handleQQLoginQrCheck(qrsig, ptqrtoken) {
    var _a;
    const result = await qqCheckLoginQr({ qrsig, ptqrtoken });
    if ((_a = result == null ? void 0 : result.session) == null ? void 0 : _a.cookie) {
      await saveProviderCookie("qq", result.session.cookie);
    }
    if (result && result.isOk && result.loggedIn) {
      try {
        clearCookieCache();
        const cookieHeader = await getQQCookie();
        const status = await getQQLoginStatus(cookieHeader);
        if (status && status.loggedIn) {
          return {
            ...result,
            ...status,
            isOk: true,
            code: 0,
            status: "ok",
            message: "登录成功",
            loggedIn: true,
            session: result.session
          };
        }
      } catch (_) {
      }
    }
    if (result && result.retryable === false && result.status === "error") {
      try {
        clearCookieCache();
        const cookieHeader = await getQQCookie();
        const status = await getQQLoginStatus(cookieHeader);
        if (status && status.loggedIn) {
          noteQQLibraryStep("qr:exchange:recovered", { hasUserId: Boolean(status.uin || status.userId) });
          return {
            ...result,
            ...status,
            isOk: true,
            code: 0,
            status: "ok",
            message: "登录成功",
            loggedIn: true,
            hasCookie: true,
            retryable: true
          };
        }
      } catch (_) {
      }
    }
    return result;
  }
  var QQ_MUSICU_URL = "https://u.y.qq.com/cgi-bin/musicu.fcg";
  function normalizeQualityPreference(value) {
    const raw = String(value || "").toLowerCase().trim();
    if (["jymaster", "master", "studio", "svip", "highest"].includes(raw)) return "jymaster";
    if (["hires", "hi-res", "highres", "zhenyin", "spatial"].includes(raw)) return "hires";
    if (["lossless", "flac", "sq"].includes(raw)) return "lossless";
    if (["exhigh", "high", "320", "320k", "hq"].includes(raw)) return "exhigh";
    if (["standard", "normal", "128", "128k", "std"].includes(raw)) return "standard";
    return "hires";
  }
  var QQ_QUALITY_CANDIDATE_TEMPLATES = [
    { prefix: "RS01", ext: ".flac", level: "hires", label: "Hi-Res FLAC" },
    { prefix: "F000", ext: ".flac", level: "lossless", label: "无损 FLAC" },
    { prefix: "M800", ext: ".mp3", level: "exhigh", label: "320k MP3" },
    { prefix: "M500", ext: ".mp3", level: "standard", label: "128k MP3" },
    { prefix: "C400", ext: ".m4a", level: "aac", label: "AAC/M4A" }
  ];
  function qualityCandidatesFrom(target, candidates) {
    target = normalizeQualityPreference(target);
    let start = candidates.findIndex((item) => item.level === target);
    if (start < 0) start = 0;
    return candidates.slice(start);
  }
  function playbackRestriction(provider, category, message, action, extra) {
    return Object.assign({ provider, category, message, action: action || "none" }, extra || {});
  }
  function classifyQQPlaybackRestriction(info, session) {
    const hasSession = typeof session === "object" ? !!session.hasSession : !!session;
    const hasPlaybackKey = typeof session === "object" ? !!session.hasPlaybackKey : hasSession;
    const hasWebAuth = typeof session === "object" ? session.hasWebAuth !== false : hasSession;
    const rawMsg = String(info && (info.msg || info.tips || info.errmsg || info.message) || "").trim();
    const code = Number(info && (info.result || info.code || info.errtype) || 0);
    const lower = rawMsg.toLowerCase();
    if (!hasSession) {
      return playbackRestriction("qq", "login_required", "QQ 音乐需要登录或授权后才能获取播放地址", "login", { code, rawMessage: rawMsg });
    }
    if (!hasPlaybackKey && code === 104003) {
      return playbackRestriction("qq", "login_required", "QQ 音乐当前只拿到了网页登录状态，还缺少播放授权，请重新打开 y.qq.com 完成登录", "login", { code, rawMessage: rawMsg, missingPlaybackKey: true });
    }
    if (code === 104003 && !hasWebAuth) {
      return playbackRestriction(
        "qq",
        "login_required",
        "当前 QQ 登录没有拿到网页播放授权（p_skey/skey），VIP 歌曲会被 QQ 拒绝。请退出 QQ 音乐登录后重新用 QQ 扫码，等网页登录完成再试。",
        "login",
        { code, rawMessage: rawMsg, missingWebAuth: true }
      );
    }
    if (code === 104003) {
      return playbackRestriction("qq", "copyright_unavailable", "QQ 音乐没有给当前版本返回播放地址，通常是版权、会员或官方版本限制", "switch_source", { code, rawMessage: rawMsg, hint: { key: "playback.maybe-membership" } });
    }
    if (/vip|会员|付费|购买|数字专辑|专辑|pay/.test(lower + rawMsg)) {
      return playbackRestriction("qq", "vip_required", "QQ 音乐歌曲需要会员、购买或数字专辑权限", "upgrade", { code, rawMessage: rawMsg, hint: { key: "playback.maybe-membership" } });
    }
    if (code && code !== 0) {
      return playbackRestriction("qq", "copyright_unavailable", rawMsg || "QQ 音乐版权暂不可播或仅官方客户端可播", "switch_source", { code, rawMessage: rawMsg });
    }
    return playbackRestriction("qq", "url_unavailable", "QQ 音乐没有返回播放地址，可能受版权、会员或官方客户端限制", "switch_source", { code, rawMessage: rawMsg });
  }
  function parseJSONText(text) {
    const raw = String(text || "").trim();
    return JSON.parse(raw.replace(/^callback\(([\s\S]*)\);?$/, "$1"));
  }
  function qqOfficialCoverSize(size) {
    const want = Math.max(1, Number(size) || 300);
    const allowed = [68, 90, 126, 150, 180, 300, 500, 800];
    let best = allowed[0];
    let bestDiff = Math.abs(want - best);
    for (let i = 1; i < allowed.length; i++) {
      const px = allowed[i];
      const diff = Math.abs(want - px);
      if (diff < bestDiff || diff === bestDiff && px > best) {
        best = px;
        bestDiff = diff;
      }
    }
    return best;
  }
  function qqAlbumCover(albumMid, size) {
    if (!albumMid) return "";
    const px = qqOfficialCoverSize(size || 300);
    return `https://y.gtimg.cn/music/photo_new/T002R${px}x${px}M000${albumMid}.jpg?max_age=2592000`;
  }
  function qqFeeFromPay(pay) {
    pay = pay || {};
    if (Number(pay.time_free) === 1) return 0;
    if (Number(pay.pay_play) === 1 || Number(pay.pay_month) === 1) return 1;
    return 0;
  }
  function qqFeeFromTrack(track) {
    track = track || {};
    if (track.pay && typeof track.pay === "object") return qqFeeFromPay(track.pay);
    const fnote = Number(track.fnote || 0);
    if (fnote === 4009 || fnote === 8012 || fnote === 8013) return 1;
    return 0;
  }
  function mergeQQSearchEnrich(item, detail) {
    if (!item || !detail) return item;
    if (!item.name && detail.name) item.name = detail.name;
    if (!item.artist && detail.artist) item.artist = detail.artist;
    if ((!item.artists || !item.artists.length) && Array.isArray(detail.artists) && detail.artists.length) {
      item.artists = detail.artists;
    }
    if (!item.album && detail.album) item.album = detail.album;
    if (!item.duration && detail.duration) item.duration = detail.duration;
    if (!item.interval && detail.interval) item.interval = detail.interval;
    if (!item.songmid && detail.songmid) item.songmid = detail.songmid;
    if (detail.mediaMid) item.mediaMid = detail.mediaMid;
    if (detail.cover && !item.cover) item.cover = detail.cover;
    if (detail.albumMid && !item.albumMid) item.albumMid = detail.albumMid;
    if (detail.artistMid && !item.artistMid) item.artistMid = detail.artistMid;
    if (detail.fee != null) item.fee = detail.fee;
    return item;
  }
  async function qqSongDetailsBatch(items, cookieHeader) {
    items = (items || []).filter((item) => item && item.mid);
    if (!items.length) return items;
    if (items.length === 1) {
      try {
        mergeQQSearchEnrich(items[0], await qqSongDetail(items[0].mid, items[0], cookieHeader));
      } catch (_) {
      }
      return items;
    }
    const CHUNK_SIZE = 50;
    const MAX_PARALLEL = 4;
    const chunks = [];
    for (let index = 0; index < items.length; index += CHUNK_SIZE) {
      chunks.push(items.slice(index, index + CHUNK_SIZE));
    }
    for (let index = 0; index < chunks.length; index += MAX_PARALLEL) {
      await Promise.all(
        chunks.slice(index, index + MAX_PARALLEL).map(async (chunk) => {
          try {
            const json = await qqMusicRequest({
              comm: { ct: 24, cv: 0 },
              songinfo: {
                module: "music.pf_song_detail_svr",
                method: "get_song_detail_yqq",
                param: { song_mid: chunk.map((item) => item.mid).join(",") }
              }
            }, cookieHeader);
            const data = json && json.songinfo && json.songinfo.data;
            let rawTracks = [];
            if (Array.isArray(data && data.track_info)) rawTracks = data.track_info;
            else if (data && data.track_info) rawTracks = [data.track_info];
            else if (Array.isArray(data)) rawTracks = data;
            const byMid = {};
            rawTracks.forEach((raw) => {
              const track = raw && (raw.track_info || raw.songInfo || raw.songinfo || raw);
              const mapped = mapQQTrack(track, {});
              if (mapped && mapped.mid) byMid[mapped.mid] = mapped;
            });
            chunk.forEach((item) => {
              if (byMid[item.mid]) mergeQQSearchEnrich(item, byMid[item.mid]);
            });
          } catch (_) {
          }
        })
      );
    }
    const missing = items.filter((item) => !item.name || !item.mediaMid && item.fee == null);
    noteQQLibraryStep("song-details:batch", {
      requested: items.length,
      named: items.filter((item) => Boolean(item.name)).length,
      chunks: chunks.length,
      fallback: Math.min(missing.length, 30)
    });
    await Promise.all(
      missing.slice(0, 30).map(async (item) => {
        try {
          mergeQQSearchEnrich(item, await qqSongDetail(item.mid, item, cookieHeader));
        } catch (_) {
        }
      })
    );
    return items;
  }
  function mapQQArtists(raw) {
    return (raw || []).map((a) => ({ id: a && a.id, mid: a && a.mid, name: a && (a.name || a.title) || "" })).filter((a) => a.name);
  }
  function mapQQTrack(track, fallback) {
    track = track || {};
    fallback = fallback || {};
    const albumObj = track.album && typeof track.album === "object" ? track.album : {};
    const artists = mapQQArtists(track.singer || track.singerInfo || []);
    let artistText = artists.map((a) => a.name).join(" / ");
    if (!artistText && typeof track.singer === "string") artistText = track.singer;
    if (!artistText && track.singername) artistText = track.singername;
    const mid = track.mid || track.songmid || track.songMid || fallback.mid || fallback.songmid || "";
    const albumMid = albumObj.mid || albumObj.pmid || track.albummid || track.albumMid || fallback.albumMid || fallback.albummid || "";
    const albumName = albumObj.name || albumObj.title || (typeof track.album === "string" ? track.album : "") || track.albumname || track.albumName || fallback.album || "";
    const qqId = track.id || track.songid || track.songId || track.songID || fallback.qqId || fallback.id || "";
    const interval = Number(track.interval || track.songInterval || track.duration || fallback.interval || 0) || 0;
    return {
      provider: "qq",
      source: "qq",
      type: "qq",
      id: mid || String(qqId || ""),
      qqId: String(qqId || ""),
      mid,
      songmid: mid,
      mediaMid: track.file && track.file.media_mid || track.strMediaMid || track.media_mid || track.mediaMid || fallback.mediaMid || "",
      name: track.name || track.title || track.songname || track.songName || fallback.name || "",
      artist: artistText || fallback.artist || "",
      artists: artists.length ? artists : artistText ? [{ name: artistText }] : fallback.artists || [],
      artistId: artists[0] && (artists[0].id || artists[0].mid),
      artistMid: artists[0] && artists[0].mid,
      album: albumName,
      albumMid,
      cover: qqAlbumCover(albumMid, 300) || normalizeQQPlaylistCover(
        track.albumimg || track.albumImg || track.albumpic || track.albumPic || track.pic || albumObj.pic || albumObj.picurl || albumObj.cover || fallback.cover || fallback.albumimg || ""
      ),
      duration: interval > 1e3 ? interval : interval * 1e3 || fallback.duration || 0,
      fee: qqFeeFromTrack(track),
      playable: false
    };
  }
  async function qqMusicRequest(payload, cookieHeader, ua, options = {}) {
    const query = options.gTk === void 0 ? "format=json" : `format=json&g_tk=${options.gTk}`;
    const resp = await accountFetch(`${QQ_MUSICU_URL}?${query}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json;charset=UTF-8",
        Referer: "https://y.qq.com/",
        "User-Agent": ua || UA,
        Cookie: cookieHeader || ""
      },
      body: JSON.stringify(payload)
    });
    return resp.json();
  }
  async function qqGetJSON(url, params, cookieHeader) {
    const u = new URL(url);
    Object.entries(params || {}).forEach(([k, v]) => u.searchParams.set(k, String(v)));
    const resp = await accountFetch(u.toString(), {
      headers: {
        Referer: "https://y.qq.com/",
        "User-Agent": UA,
        Cookie: cookieHeader || ""
      }
    });
    return parseJSONText(await resp.text());
  }
  async function qqSongDetail(mid, fallback, cookieHeader) {
    if (!mid) return fallback;
    const json = await qqMusicRequest({
      comm: { ct: 24, cv: 0 },
      songinfo: {
        module: "music.pf_song_detail_svr",
        method: "get_song_detail_yqq",
        param: { song_mid: mid }
      }
    }, cookieHeader);
    const data = json && json.songinfo && json.songinfo.data;
    return mapQQTrack(data && data.track_info, fallback);
  }
  function firstPositiveNumberFrom(objects, keys) {
    for (const obj of objects) {
      if (!obj || typeof obj !== "object") continue;
      for (const key of keys) {
        const value = Number(obj[key]);
        if (Number.isFinite(value) && value > 0) return value;
      }
    }
    return 0;
  }
  function normalizeQQVipFields(profileBody, vipQueryBody, cookieHeader) {
    const cookieObj = parseCookieString(cookieHeader);
    const data = profileBody && (profileBody.data || profileBody.profile || profileBody.creator || profileBody.result) || {};
    const creator = data.creator || data.user || data.profile || data || {};
    const vipInfo = data.vipInfo || data.vipinfo || data.vip || creator.vipInfo || creator.vipinfo || {};
    const vipQueryData = vipQueryBody && (vipQueryBody.req_0 && vipQueryBody.req_0.data) || vipQueryBody || {};
    const infoMap = vipQueryData.infoMap || vipQueryData.map_userinfo || vipQueryData.mapUserInfo || {};
    const uin = qqCookieUin(cookieHeader);
    const uinKeys = [String(uin), uin ? `0${uin}` : "", ...Object.keys(infoMap || {})];
    let queryInfo = null;
    for (const key of uinKeys) {
      if (key && infoMap && infoMap[key]) {
        queryInfo = infoMap[key];
        break;
      }
    }
    if (!queryInfo && infoMap && typeof infoMap === "object") {
      const values = Object.values(infoMap);
      queryInfo = values.length ? values[0] : null;
    }
    const objects = [cookieObj, data, creator, vipInfo, queryInfo, vipQueryData].filter(Boolean);
    let vipType = firstPositiveNumberFrom(objects, [
      "vipType",
      "vip_type",
      "viptype",
      "musicVipType",
      "music_vip_type",
      "music_vip_level",
      "green_vip_level",
      "luxury_vip_level",
      "iGreenDiamondLevel",
      "iVipLevel",
      "iSuperVip",
      "iHugeVip",
      "uHugeVipMask",
      "uVipMask"
    ]);
    const vipFlag = objects.some((obj) => {
      if (!obj) return false;
      const flag = obj.isVip ?? obj.is_vip ?? obj.vipFlag ?? obj.vipflag ?? obj.iVipFlag;
      return flag === true || Number(flag) > 0 || String(flag || "").toLowerCase() === "true";
    });
    const hugeVip = objects.some((obj) => obj && Number(obj.uHugeVipMask || obj.iHugeVip || obj.huge_vip || obj.iSuperVip || 0) > 0);
    if (!vipType && (vipFlag || hugeVip)) vipType = hugeVip ? 7 : 1;
    const isVip = vipType > 0 || vipFlag || hugeVip;
    const vipLevel = isVip ? "vip" : "none";
    return {
      vipType: vipType || (isVip ? 1 : 0),
      vipLevel,
      isVip,
      isSvip: false,
      vipLabel: isVip ? "QQ VIP" : "无VIP"
    };
  }
  function normalizeQQProfile(body, cookieHeader) {
    const uin = qqCookieUin(cookieHeader);
    const data = body && (body.data || body.profile || body.creator || body.result) || {};
    const creator = data.creator || data.user || data.profile || data || {};
    const profileNick = creator.nick || creator.nickname || creator.name || creator.hostname || creator.title || "";
    const profileAvatar = creator.headpic || creator.avatar || creator.avatarUrl || creator.logo || "";
    const cookieNick = qqCookieNickname(cookieHeader, uin);
    const nick = profileNick || cookieNick || "";
    const avatar = profileAvatar || qqCookieAvatar(cookieHeader, uin);
    const vip = normalizeQQVipFields(body, null, cookieHeader);
    return {
      provider: "qq",
      loggedIn: !!(uin && qqCookieMusicKey(cookieHeader)),
      preview: false,
      userId: uin,
      uin,
      nickname: nick || (uin ? `QQ ${uin}` : "QQ 音乐"),
      avatar,
      ...vip,
      hasCookie: !!cookieHeader,
      playbackKeyReady: !!qqCookiePlaybackKey(cookieHeader),
      profileSource: profileNick || profileAvatar ? "qq-profile" : cookieNick || avatar ? "cookie" : "fallback"
    };
  }
  async function fetchQQProfileHomepage(uin, cookieHeader) {
    const u = new URL("https://c.y.qq.com/rsc/fcgi-bin/fcg_get_profile_homepage.fcg");
    u.searchParams.set("cid", "205360838");
    u.searchParams.set("userid", uin);
    u.searchParams.set("reqfrom", "1");
    u.searchParams.set("g_tk", "5381");
    u.searchParams.set("loginUin", uin);
    u.searchParams.set("hostUin", "0");
    u.searchParams.set("format", "json");
    u.searchParams.set("inCharset", "utf8");
    u.searchParams.set("outCharset", "utf-8");
    u.searchParams.set("notice", "0");
    u.searchParams.set("platform", "yqq.json");
    u.searchParams.set("needNewCode", "0");
    return qqGetJSON(u.origin + u.pathname, Object.fromEntries(u.searchParams.entries()), cookieHeader);
  }
  async function fetchQQVipQuery(uin, cookieHeader) {
    const musicKey = qqCookieMusicKey(cookieHeader);
    const comm = { uin, format: "json", ct: musicKey ? 19 : 24, cv: 0 };
    if (musicKey) comm.authst = musicKey;
    return qqMusicRequest({
      comm,
      req_0: {
        module: "userInfo.VipQueryServer",
        method: "SRFVipQuery_V2",
        param: { uin_list: [String(uin)] }
      }
    }, cookieHeader);
  }
  async function warmQQLoginCookies() {
    try {
      await accountFetch("https://y.qq.com/", {
        method: "GET",
        credentials: "include",
        redirect: "follow",
        headers: { "User-Agent": UA, Referer: "https://y.qq.com/" }
      });
    } catch (_) {
    }
    clearCookieCache();
    return getQQCookie();
  }
  async function getQQLoginStatus(cookieHeader) {
    if (!cookieHeader) {
      try {
        cookieHeader = await warmQQLoginCookies();
      } catch (_) {
        cookieHeader = "";
      }
    }
    const uin = qqCookieUin(cookieHeader);
    const musicKey = qqCookieMusicKey(cookieHeader);
    const fallback = normalizeQQProfile(null, cookieHeader);
    if (!uin || !musicKey) {
      return {
        ...fallback,
        loggedIn: false,
        missing: {
          uin: !uin,
          musicKey: !musicKey
        },
        message: !uin && !musicKey ? "未检测到 QQ 音乐登录 Cookie，请先在 y.qq.com 扫码登录" : !musicKey ? "已检测到 QQ 账号，但缺少 qm_keyst 播放票据，请在 y.qq.com 重新登录" : "缺少 QQ uin"
      };
    }
    let profileBody = null;
    let vipQueryBody = null;
    try {
      [profileBody, vipQueryBody] = await Promise.all([
        fetchQQProfileHomepage(uin, cookieHeader).catch(() => null),
        fetchQQVipQuery(uin, cookieHeader).catch(() => null)
      ]);
    } catch (_) {
    }
    const info = normalizeQQProfile(profileBody, cookieHeader);
    const vip = normalizeQQVipFields(profileBody, vipQueryBody, cookieHeader);
    const merged = {
      ...info,
      ...vip,
      vipType: Math.max(Number(info.vipType || 0), Number(vip.vipType || 0)) || (vip.isVip ? 1 : 0),
      isVip: !!(info.isVip || vip.isVip),
      vipLevel: info.isVip || vip.isVip ? "vip" : "none",
      vipLabel: info.isVip || vip.isVip ? "QQ VIP" : "无VIP"
    };
    if (profileBody && (profileBody.code === 1e3 || profileBody.result === 301)) {
      return { ...merged, profileUnavailable: true };
    }
    if (!merged.vipType && !merged.isVip && vipQueryBody) {
      merged.vipSource = "vip-query";
    } else if (merged.vipType > 0) {
      merged.vipSource = profileBody ? "qq-profile" : "cookie";
    }
    return merged;
  }
  async function handleQQSongUrl(mid, mediaMid, qualityPreference, cookieHeader) {
    const songmid = String(mid || "").trim();
    if (!songmid) return { provider: "qq", url: "", error: "MISSING_MID", message: "Missing QQ song mid" };
    const guid = String(1e7 + Math.floor(Math.random() * 9e7));
    const uin = qqCookieUin(cookieHeader) || "0";
    const musicKey = qqCookieMusicKey(cookieHeader);
    const playbackKey = qqCookiePlaybackKey(cookieHeader);
    const musicId = qqCookieMusicId(cookieHeader);
    let fileMediaMid = String(mediaMid || "").trim();
    let detailMeta = null;
    if (!fileMediaMid) {
      try {
        const detail = await qqSongDetail(songmid, {}, cookieHeader);
        detailMeta = detail || null;
        fileMediaMid = String(detail && detail.mediaMid || "").trim();
      } catch (_) {
      }
    }
    const requestedQuality = normalizeQualityPreference(qualityPreference);
    const mediaIds = [];
    if (fileMediaMid) mediaIds.push(fileMediaMid);
    if (songmid && !mediaIds.includes(songmid)) mediaIds.push(songmid);
    const filenameFor = (item, mediaId) => item.prefix + songmid + (mediaId || songmid) + item.ext;
    const fileCandidates = mediaIds.flatMap(
      (mediaId) => qualityCandidatesFrom(requestedQuality, QQ_QUALITY_CANDIDATE_TEMPLATES).map((item) => ({ ...item, mediaId, filename: filenameFor(item, mediaId) }))
    );
    const filenames = fileCandidates.map((item) => item.filename);
    const param = {
      guid,
      songmid: filenames.length ? filenames.map(() => songmid) : [songmid],
      songtype: filenames.length ? filenames.map(() => 0) : [0],
      uin,
      loginflag: 1,
      platform: "20"
    };
    if (filenames.length) param.filename = filenames;
    const comm = buildQQAuthComm(cookieHeader);
    const vkeyPayload = {
      comm,
      req_0: { module: "vkey.GetVkeyServer", method: "CgiGetVkey", param }
    };
    const readVkey = (response) => {
      const rows = response && response.req_0 && response.req_0.data && Array.isArray(response.req_0.data.midurlinfo) ? response.req_0.data.midurlinfo : [];
      return { data: response && response.req_0 && response.req_0.data, rows, info: rows.find((item) => item && item.purl) || rows[0] };
    };
    const { data, info } = readVkey(await qqMusicRequest(vkeyPayload, cookieHeader));
    const purl = info && !Number(info.result || info.code || 0) && !info.trial && !info.preview && info.purl;
    if (purl) {
      const sip = data.sip && data.sip[0] || "https://ws.stream.qqmusic.qq.com/";
      const fileMeta = fileCandidates.find((item) => item.filename === info.filename) || {};
      return {
        provider: "qq",
        url: sip + purl,
        trial: false,
        playable: true,
        level: fileMeta.level || info.filename || "",
        quality: fileMeta.label || info.filename || "",
        filename: info.filename || "",
        requestedQuality,
        playbackKeyReady: !!(uin && playbackKey),
        loggedIn: !!(uin && musicKey),
        cover: detailMeta && detailMeta.cover || "",
        albumMid: detailMeta && detailMeta.albumMid || "",
        mid: songmid
      };
    }
    const restriction = classifyQQPlaybackRestriction(info, {
      hasSession: !!(uin && musicKey),
      hasPlaybackKey: !!(uin && playbackKey),
      hasWebAuth: qqCookieHasWebAuth(cookieHeader)
    });
    return {
      provider: "qq",
      url: "",
      playable: false,
      error: "QQ_URL_UNAVAILABLE",
      loggedIn: !!(uin && musicKey),
      playbackKeyReady: !!(uin && playbackKey),
      restriction,
      reason: restriction.category,
      message: restriction.message,
      qqCode: info && (info.result || info.code || info.errtype),
      rawMessage: info && (info.msg || info.tips || info.errmsg || ""),
      tried: fileCandidates.map((item) => item.label + " · " + item.filename),
      requestedQuality
    };
  }
  function qqGtk(cookieHeader) {
    const obj = parseCookieString(cookieHeader);
    const key = obj.p_skey || obj.skey || "";
    if (!key) return 5381;
    let hash = 5381;
    for (let i = 0; i < key.length; i++) {
      hash += (hash << 5) + key.charCodeAt(i);
      hash &= 2147483647;
    }
    return hash & 2147483647;
  }
  async function qqAnonymousMusicuCall(module2, method, param, commOverrides) {
    const device = await getQQRadioDevice();
    await ensureQQQimei(device);
    const { tmeLoginType: _loginType, ...anonymousComm } = buildQQRadioComm("", device, void 0);
    return qqMusicuCall(
      module2,
      method,
      param,
      "",
      { ...anonymousComm, ...commOverrides || {} },
      { ua: QQ_MUSICU_UA }
    );
  }
  function buildQQAuthComm(cookieHeader, extra) {
    const uin = qqCookieUin(cookieHeader) || "0";
    const musicKey = qqCookieMusicKey(cookieHeader);
    const comm = Object.assign({ uin, format: "json", ct: musicKey ? 19 : 24, cv: 0, platform: "yqq.json" }, extra || {});
    if (musicKey) comm.authst = musicKey;
    const loginType = Number(parseCookieString(cookieHeader).tmeLoginType);
    if (Number.isFinite(loginType) && loginType > 0) comm.tmeLoginType = loginType;
    return comm;
  }
  function normalizeQQPlaylistCover(cover) {
    let url = String(cover || "").trim();
    if (!url) return "";
    if (url.startsWith("//")) url = `https:${url}`;
    if (/^http:\/\//i.test(url) && /(?:qlogo\.cn|qpic\.cn|qq\.com|gtimg\.cn)/i.test(url)) {
      url = `https://${url.slice(7)}`;
    }
    if (/y\.qq\.com\/music\/photo_new\//i.test(url)) {
      url = url.replace("://y.qq.com/music/photo_new/", "://y.gtimg.cn/music/photo_new/");
    }
    if (/\/music\/photo_new\/T00[12]R\d+x\d+M000/i.test(url)) {
      const m = url.match(/T00[12]R(\d+)x(\d+)M000/i);
      const cur = m ? Number(m[1]) : 0;
      const allowed = [68, 90, 126, 150, 180, 300, 500, 800];
      if (!cur || !allowed.includes(cur)) {
        const px = qqOfficialCoverSize(cur || 300);
        url = url.replace(/(T00[12]R)\d+x\d+(M000)/i, `$1${px}x${px}$2`);
      }
    }
    if (/mediastyle\/(?:y|global)\/img\/cover_qzone/i.test(url)) return "";
    if (/T002R\d+x\d+M0000{10,}/i.test(url)) return "";
    return url;
  }
  function normalizeQQUserPlaylistRow(pl, opts) {
    opts = opts || {};
    if (!pl || typeof pl !== "object") return null;
    const dirid = pl.dirid != null ? pl.dirid : pl.dirId != null ? pl.dirId : pl.dir_id;
    const tid = pl.tid || pl.dissid || pl.diss_id || pl.dissId || pl.playlist_id || pl.playlistId;
    const id = tid || pl.id || dirid;
    if (id == null || id === "") return null;
    if (String(id) === "0" && String(dirid || "") !== "201") return null;
    const name = String(
      pl.dirName || pl.dirname || pl.dir_name || pl.DissName || pl.dissname || pl.diss_name || pl.Title || pl.title || pl.name || ""
    ).trim();
    const cover = normalizeQQPlaylistCover(
      pl.diss_cover || pl.logo || pl.picurl || pl.picUrl || pl.pic_url || pl.bigpicUrl || pl.bigpic_url || pl.albumPicUrl || pl.album_pic_url || pl.cover || pl.pic || pl.headurl || pl.imgurl || pl.img || pl.portrait || ""
    );
    const trackCount = Number(
      pl.songNum || pl.songnum || pl.song_cnt || pl.song_num || pl.total_song_num || pl.cnt || pl.total_num || pl.totalNum || 0
    ) || 0;
    const playCount = Number(
      pl.play_cnt || pl.playCnt || pl.listen_num || pl.listennum || pl.play_count || pl.playCount || pl.playcnt || 0
    ) || 0;
    const creator = pl.nickname || pl.nick || pl.creator || pl.host_nickname || pl.hostname || "";
    const subscribed = opts.subscribed != null ? !!opts.subscribed : !!(pl.subscribed || pl.isFav || pl.is_fav || pl.fav);
    const diridStr = dirid != null && dirid !== "" ? String(dirid) : "";
    return {
      id: String(id),
      qqId: String(tid || pl.dissid || id),
      dirid: diridStr,
      name: name || (diridStr === "201" ? "我喜欢" : "未命名歌单"),
      cover,
      trackCount,
      playCount,
      creator,
      provider: "qq",
      subscribed
    };
  }
  function qqPlaylistDedupeKey(pl) {
    if (!pl) return "";
    const dirid = String(pl.dirid || "");
    const id = String(pl.id || pl.qqId || "");
    if (dirid === "201" || id === "201" || pl.name === "我喜欢") return "liked:201";
    if (id) return `id:${id}`;
    if (dirid) return `dir:${dirid}`;
    return `name:${pl.name || ""}`;
  }
  function mergeQQUserPlaylists(lists) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    (lists || []).flat().forEach((pl) => {
      if (!pl) return;
      const key = qqPlaylistDedupeKey(pl);
      if (!key) return;
      if (seen.has(key)) {
        const idx = out.findIndex((item) => qqPlaylistDedupeKey(item) === key);
        if (idx < 0) return;
        const cur = out[idx];
        out[idx] = Object.assign({}, cur, {
          name: cur.name && cur.name !== "未命名歌单" ? cur.name : pl.name,
          cover: cur.cover || pl.cover,
          trackCount: Math.max(Number(cur.trackCount) || 0, Number(pl.trackCount) || 0),
          playCount: Math.max(Number(cur.playCount) || 0, Number(pl.playCount) || 0),
          dirid: cur.dirid || pl.dirid,
          qqId: cur.qqId || pl.qqId,
          subscribed: !!(cur.subscribed && pl.subscribed)
        });
        return;
      }
      seen.add(key);
      out.push(pl);
    });
    return out;
  }
  function ensureQQLikedPlaylist(playlists, uin) {
    const list = Array.isArray(playlists) ? playlists.slice() : [];
    const likedIdx = list.findIndex((pl) => qqPlaylistDedupeKey(pl) === "liked:201");
    if (likedIdx >= 0) {
      const liked = Object.assign({}, list[likedIdx], {
        name: list[likedIdx].name || "我喜欢",
        dirid: "201",
        subscribed: false
      });
      list.splice(likedIdx, 1);
      list.unshift(liked);
      return list;
    }
    list.unshift({
      id: "201",
      qqId: "201",
      dirid: "201",
      name: "我喜欢",
      cover: uin ? `https://q1.qlogo.cn/g?b=qq&nk=${encodeURIComponent(String(uin))}&s=100` : "",
      trackCount: 0,
      playCount: 0,
      creator: "",
      provider: "qq",
      subscribed: false
    });
    return list;
  }
  async function fetchQQUserCreatedPlaylistsLegacy(uin, cookieHeader) {
    const gtk = qqGtk(cookieHeader);
    const body = await qqGetJSON("https://c.y.qq.com/rsc/fcgi-bin/fcg_user_created_diss", {
      hostUin: 0,
      hostuin: uin,
      sin: 0,
      size: 200,
      g_tk: gtk,
      loginUin: uin,
      format: "json",
      inCharset: "utf8",
      outCharset: "utf-8",
      notice: "0",
      platform: "yqq.json",
      needNewCode: "0"
    }, cookieHeader);
    if (!body || body.code === 1e3) return [];
    const list = body.data && body.data.disslist || [];
    return list.map((pl) => normalizeQQUserPlaylistRow(pl, { subscribed: false })).filter(Boolean);
  }
  async function fetchQQUserCreatedPlaylistsByUin(uin, cookieHeader) {
    const json = await qqMusicRequest({
      comm: buildQQAuthComm(cookieHeader),
      req_0: {
        module: "music.musicasset.PlaylistBaseRead",
        method: "GetPlaylistByUin",
        param: { uin: String(uin) }
      }
    }, cookieHeader);
    const block = json && json.req_0;
    const code = Number(block && block.code);
    if (code && code !== 0 && code !== 200) return [];
    const data = block && block.data || {};
    const list = data.v_playlist || data.vPlaylist || data.playlist || data.list || [];
    return (Array.isArray(list) ? list : []).map((pl) => normalizeQQUserPlaylistRow(pl, { subscribed: false })).filter(Boolean);
  }
  async function fetchQQUserCreatedPlaylists(uin, cookieHeader) {
    const primary = await fetchQQUserCreatedPlaylistsByUin(uin, cookieHeader).catch(() => []);
    if (primary && primary.length) return primary;
    return fetchQQUserCreatedPlaylistsLegacy(uin, cookieHeader).catch(() => []);
  }
  async function fetchQQUserCollectedPlaylistsLegacy(uin, cookieHeader) {
    const body = await qqGetJSON("https://c.y.qq.com/fav/fcgi-bin/fcg_get_profile_order_asset.fcg", {
      ct: 20,
      cid: 205360956,
      userid: uin,
      reqtype: 3,
      sin: 0,
      ein: 200
    }, cookieHeader);
    const list = body && body.data && body.data.cdlist || [];
    return list.map((pl) => normalizeQQUserPlaylistRow(pl, { subscribed: true })).filter(Boolean);
  }
  async function fetchQQUserCollectedPlaylistsFavApi(uin, cookieHeader) {
    const json = await qqMusicRequest({
      comm: buildQQAuthComm(cookieHeader),
      req_0: {
        module: "music.musicasset.PlaylistFavRead",
        method: "CgiGetPlaylistFavInfo",
        param: { uin: String(uin), offset: 0, size: 200 }
      }
    }, cookieHeader);
    const block = json && json.req_0;
    const code = Number(block && block.code);
    if (code && code !== 0 && code !== 200) return [];
    const data = block && block.data || {};
    const list = data.v_list || data.vList || data.list || data.cdlist || [];
    return (Array.isArray(list) ? list : []).map((pl) => normalizeQQUserPlaylistRow(pl, { subscribed: true })).filter(Boolean);
  }
  async function fetchQQUserCollectedPlaylists(uin, cookieHeader) {
    const [legacy, modern] = await Promise.all([
      fetchQQUserCollectedPlaylistsLegacy(uin, cookieHeader).catch(() => []),
      fetchQQUserCollectedPlaylistsFavApi(uin, cookieHeader).catch(() => [])
    ]);
    return mergeQQUserPlaylists([modern, legacy]);
  }
  async function fetchQQPersonalPlaylists(uin, cookieHeader) {
    const json = await qqMusicRequest({
      comm: buildQQAuthComm(cookieHeader),
      req_0: { module: "libPersonal.PersonalSvr", method: "GetPlaylist", param: { uin, req_num: 200 } }
    }, cookieHeader);
    const block = json && json.req_0;
    const code = Number(block && block.code);
    if (code && code !== 0 && code !== 200) return [];
    const data = block && block.data || {};
    const list = data.cdlist || data.v_playlist || data.vPlaylist || [];
    return (Array.isArray(list) ? list : []).map((pl) => normalizeQQUserPlaylistRow(pl, { subscribed: false })).filter(Boolean);
  }
  async function handleQQUserPlaylists(cookieHeader) {
    const status = await getQQLoginStatus(cookieHeader);
    if (!status.loggedIn) return { loggedIn: false, playlists: [] };
    const uin = status.uin || qqCookieUin(cookieHeader) || "0";
    let playlists = [];
    const createdResult = await fetchQQUserCreatedPlaylists(uin, cookieHeader).catch((error) => {
      noteQQLibraryStep("playlists:created:error", { message: error && error.message ? error.message : String(error) });
      return [];
    });
    const collectedResult = await fetchQQUserCollectedPlaylists(uin, cookieHeader).catch((error) => {
      noteQQLibraryStep("playlists:collected:error", { message: error && error.message ? error.message : String(error) });
      return [];
    });
    const personalResult = await fetchQQPersonalPlaylists(uin, cookieHeader).catch((error) => {
      noteQQLibraryStep("playlists:personal:error", { message: error && error.message ? error.message : String(error) });
      return [];
    });
    noteQQLibraryStep("playlists:sources", {
      created: createdResult.length,
      collected: collectedResult.length,
      personal: personalResult.length,
      loggedIn: true
    });
    try {
      playlists = mergeQQUserPlaylists([createdResult, personalResult, collectedResult]);
    } catch (error) {
      noteQQLibraryStep("playlists:merge:error", { message: error && error.message ? error.message : String(error) });
    }
    if (!playlists.length) {
      try {
        playlists = await fetchQQUserCreatedPlaylists(uin, cookieHeader);
      } catch (error) {
        noteQQLibraryStep("playlists:retry:error", { message: error && error.message ? error.message : String(error) });
      }
    }
    playlists = ensureQQLikedPlaylist(playlists, uin);
    noteQQLibraryStep("playlists:final", { count: playlists.length });
    return {
      loggedIn: true,
      playlists,
      provider: "qq",
      count: playlists.length,
      createdCount: playlists.filter((pl) => !pl.subscribed).length,
      collectedCount: playlists.filter((pl) => pl.subscribed).length
    };
  }
  function mapQQPlaylistSonglist(list) {
    return (Array.isArray(list) ? list : []).map((item) => mapQQTrack(item, {})).filter((song) => song.name || song.mid || song.qqId);
  }
  function extractQQPlaylistMeta(source) {
    const dirinfo = source && source.dirinfo || {};
    return {
      name: source && (source.dissname || source.diss_title || source.title) || dirinfo.title || "",
      cover: normalizeQQPlaylistCover(source && (source.logo || source.picurl) || dirinfo.picurl || "")
    };
  }
  async function fetchQQPlaylistTracksUcc(disstid, cookieHeader) {
    const uin = qqCookieUin(cookieHeader) || "0";
    const gtk = qqGtk(cookieHeader);
    const body = await qqGetJSON("https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg", {
      type: 1,
      json: 1,
      utf8: 1,
      onlysong: 0,
      new_format: 1,
      disstid,
      format: "json",
      g_tk: gtk,
      loginUin: uin,
      hostUin: 0,
      inCharset: "utf8",
      outCharset: "utf-8",
      notice: 0,
      platform: "yqq.json",
      needNewCode: 0
    }, cookieHeader);
    if (!body || Number(body.code) !== 0 || Number(body.subcode) !== 0 || !body.cdlist || !body.cdlist[0]) return null;
    const cd = body.cdlist[0];
    const songs = mapQQPlaylistSonglist(cd.songlist);
    if (!songs.length) return null;
    return { meta: extractQQPlaylistMeta(cd), songs };
  }
  async function fetchQQPlaylistTracksUniform(disstid, cookieHeader, hostUin) {
    const json = await qqMusicRequest({
      comm: Object.assign(buildQQAuthComm(cookieHeader), { cv: 4747474, needNewCode: 1 }),
      req_1: {
        module: "music.srfDissInfo.aiDissInfo",
        method: "uniform_get_Dissinfo",
        param: {
          disstid: Number(disstid) || disstid,
          userinfo: 1,
          tag: 1,
          orderlist: 1,
          song_begin: 0,
          song_num: 300,
          onlysonglist: 0,
          enc_host_uin: hostUin || ""
        }
      }
    }, cookieHeader);
    const block = json && json.req_1;
    const code = Number(block && block.code);
    if (!block || code && code !== 0 && code !== 200) return null;
    const result = block.data || {};
    const songs = mapQQPlaylistSonglist(result.songlist);
    if (!songs.length) return null;
    return { meta: extractQQPlaylistMeta(result), songs };
  }
  async function fetchQQPlaylistTracksPlaza(disstid, cookieHeader) {
    const json = await qqMusicRequest({
      comm: buildQQAuthComm(cookieHeader),
      req_0: {
        module: "playlist.PlayListPlazaServer",
        method: "GetPlaylistById",
        param: { id: Number(disstid) || disstid, num: 300, onlysong: 0 }
      }
    }, cookieHeader);
    const block = json && json.req_0;
    const code = Number(block && block.code);
    if (!block || code && code !== 0 && code !== 200) return null;
    const data = block.data || {};
    const songs = mapQQPlaylistSonglist(data.songlist || data.songList);
    if (!songs.length) return null;
    return {
      meta: {
        name: data.title || data.diss_title || "",
        cover: normalizeQQPlaylistCover(data.picurl || data.logo || "")
      },
      songs
    };
  }
  async function fetchQQDirPlaylistTracks(dirid, cookieHeader) {
    const uin = qqCookieUin(cookieHeader);
    if (!uin || dirid == null || dirid === "") return null;
    const dirNum = Number(dirid);
    const json = await qqMusicRequest({
      comm: buildQQAuthComm(cookieHeader),
      req_0: {
        module: "music.musicasset.PlaylistFavRead",
        method: "GetSongList",
        param: { dirId: dirNum, uin: Number(uin) || uin, order: 1, begin: 0, num: 300 }
      }
    }, cookieHeader);
    const block = json && json.req_0;
    const code = Number(block && block.code);
    if (!block || code && code !== 0 && code !== 200) return null;
    const data = block.data || {};
    const songs = mapQQPlaylistSonglist(data.songlist || data.songList || data.list);
    if (!songs.length) return null;
    return {
      meta: {
        name: data.title || data.diss_title || data.name || "",
        cover: normalizeQQPlaylistCover(data.picurl || data.logo || "")
      },
      songs
    };
  }
  async function fetchQQFavPlaylistTracks(cookieHeader) {
    const dirResult = await fetchQQDirPlaylistTracks(201, cookieHeader);
    if (dirResult && dirResult.songs.length) {
      return { meta: { name: "我喜欢", cover: dirResult.meta.cover || "" }, songs: dirResult.songs };
    }
    const uin = qqCookieUin(cookieHeader);
    const gtk = qqGtk(cookieHeader);
    try {
      const body = await qqGetJSON("https://c.y.qq.com/splcloud/fcgi-bin/fcg_musiclist_getmyfav.fcg", {
        dirid: 201,
        dirinfo: 1,
        g_tk: gtk,
        format: "json",
        loginUin: uin,
        hostUin: uin
      }, cookieHeader);
      const midMap = body && body.mapmid || {};
      const mids = Object.keys(midMap).filter(Boolean);
      if (!mids.length) return null;
      const items = mids.slice(0, 300).map((mid) => ({ mid, songmid: mid, id: midMap[mid] }));
      await qqSongDetailsBatch(items, cookieHeader);
      const songs = mapQQPlaylistSonglist(items);
      if (!songs.length) return null;
      return { meta: { name: "我喜欢", cover: "" }, songs };
    } catch (_) {
    }
    return null;
  }
  async function handleQQPlaylistTracks(id, cookieHeader, options) {
    options = options || {};
    const disstid = String(id || "").trim();
    const dirid = options.dirid != null ? String(options.dirid).trim() : "";
    if (!disstid && !dirid) {
      return { provider: "qq", id: "", tracks: [], songs: [], playlist: { provider: "qq", tracks: [] } };
    }
    let meta = { id: disstid || dirid, name: "", cover: "", provider: "qq" };
    let songs = [];
    const attempts = [];
    if (dirid === "201" || disstid === "201") attempts.push(() => fetchQQFavPlaylistTracks(cookieHeader));
    if (dirid && dirid !== "201") attempts.push(() => fetchQQDirPlaylistTracks(dirid, cookieHeader));
    if (disstid) {
      attempts.push(() => fetchQQPlaylistTracksUcc(disstid, cookieHeader));
      attempts.push(() => fetchQQPlaylistTracksPlaza(disstid, cookieHeader));
      attempts.push(() => fetchQQPlaylistTracksUniform(disstid, cookieHeader, options.hostUin || ""));
    }
    if (dirid && dirid !== "201" && disstid) {
      attempts.push(() => fetchQQDirPlaylistTracks(dirid, cookieHeader));
    }
    for (const attempt of attempts) {
      try {
        const result = await attempt();
        if (result && result.songs && result.songs.length) {
          if (result.meta) meta = { ...meta, ...result.meta };
          songs = result.songs;
          break;
        }
      } catch (_) {
      }
    }
    const outMeta = {
      ...meta,
      id: disstid || dirid,
      trackCount: songs.length,
      provider: "qq"
    };
    return {
      ...outMeta,
      playlist: outMeta,
      tracks: songs,
      songs,
      provider: "qq"
    };
  }
  var QQ_LOGIN_REQUIRED_CODE = 1e3;
  function qqMusicuRead(json) {
    const gatewayCode = Number(json && json.code);
    if (!json || !Number.isFinite(gatewayCode) || gatewayCode !== 0) {
      return { ok: false, loginRequired: false, code: gatewayCode, data: null, subcode: void 0, msg: json && json.msg };
    }
    const block = json.req_0;
    if (!block || typeof block !== "object") return { ok: false, loginRequired: false, code: -1, data: null, subcode: void 0, msg: void 0 };
    const code = Number(block.code);
    const subcode = block.subcode === void 0 ? 0 : Number(block.subcode);
    const msg = typeof block.msg === "string" ? block.msg : void 0;
    if (!Number.isFinite(code) || code !== 0 || Number.isFinite(subcode) && subcode !== 0) {
      return { ok: false, loginRequired: code === QQ_LOGIN_REQUIRED_CODE, code, data: null, subcode, msg };
    }
    return { ok: true, loginRequired: false, code: 0, data: block.data, subcode, msg };
  }
  async function qqMusicuCall(module2, method, param, cookieHeader, extraComm, options = {}) {
    const json = await qqMusicRequest({
      comm: buildQQAuthComm(cookieHeader, extraComm),
      req_0: { module: module2, method, param }
    }, options.cookie || cookieHeader, options.ua);
    return qqMusicuRead(json);
  }
  function qqCookieMusicId(cookieHeader) {
    const obj = parseCookieString(cookieHeader);
    const candidates = [obj.str_musicid, obj.musicid, obj.encryptUin, obj.encrypt_uin];
    for (const candidate of candidates) {
      const value = String(candidate || "").trim();
      if (value && value !== "0") return value;
    }
    return "";
  }
  var QQ_MOBILE_LOGIN_TYPE = 6;
  var QQ_MUSICU_UA = "QQMusic 14090008(android 10)";
  var QQ_RADIO_DEVICE_KEY = "qqRadioDevice";
  function qqRandomHex(length) {
    const bytes = new Uint8Array(Math.ceil(length / 2));
    (globalThis.crypto || window.crypto).getRandomValues(bytes);
    let out = "";
    for (const byte of bytes) out += byte.toString(16).padStart(2, "0");
    return out.slice(0, length);
  }
  function qqRandomDigits(length) {
    const bytes = new Uint8Array(length);
    (globalThis.crypto || window.crypto).getRandomValues(bytes);
    let out = "";
    for (const byte of bytes) out += String(byte % 10);
    return out;
  }
  var qqRadioDeviceCache = null;
  async function getQQRadioDevice() {
    if (qqRadioDeviceCache) return qqRadioDeviceCache;
    try {
      const stored = await accountChrome.storage.local.get([QQ_RADIO_DEVICE_KEY]);
      const candidate = stored && stored[QQ_RADIO_DEVICE_KEY];
      if (candidate && candidate.openUdid && candidate.androidId) {
        qqRadioDeviceCache = candidate;
        return qqRadioDeviceCache;
      }
    } catch (_) {
    }
    const device = {
      openUdid: qqRandomHex(32),
      androidId: qqRandomHex(16),
      imei: qqRandomDigits(15),
      model: "MI 6",
      brand: "Xiaomi",
      osRelease: "10",
      sdk: 29,
      fingerprint: `xiaomi/iarim/sagit:10/eomam.200122.001/${qqRandomDigits(7)}:user/release-keys`,
      procVersion: `Linux 5.4.0-54-generic-${qqRandomHex(8)} (android-build@google.com)`
    };
    qqRadioDeviceCache = device;
    try {
      await accountChrome.storage.local.set({ [QQ_RADIO_DEVICE_KEY]: device });
    } catch (_) {
    }
    return device;
  }
  function buildQQRadioComm(cookieHeader, device, loginTypeOverride) {
    const jar = parseCookieString(cookieHeader);
    const musicId = qqCookieMusicId(cookieHeader);
    const explicit = Number(jar.tmeLoginType);
    const loginType = loginTypeOverride ?? (Number.isFinite(explicit) && explicit > 0 ? explicit : QQ_MOBILE_LOGIN_TYPE);
    return {
      ct: 11,
      cv: 14090008,
      v: 14090008,
      chid: "10003505",
      tmeAppID: "qqmusic",
      QIMEI: device.qimei || "",
      QIMEI36: device.qimei36 || "",
      OpenUDID: device.openUdid,
      udid: device.openUdid,
      OpenUDID2: device.openUdid,
      aid: device.androidId,
      os_ver: device.osRelease,
      phonetype: device.model,
      devicelevel: String(device.sdk),
      newdevicelevel: String(device.sdk),
      rom: device.fingerprint,
      tmeLoginType: loginType,
      uin: void 0,
      // 参考实现的 buildAndroidComm 在拿到 android 会话后会把 uid/sid 一起送出去（见
      // ensureQQAndroidSession）。读接口不带也能过，写入类模块被严格校验，缺了会被业务码拒收。
      ...device.sessionUid ? { uid: device.sessionUid } : {},
      ...device.sessionSid ? { sid: device.sessionSid } : {},
      ...musicId ? { qq: musicId } : {}
    };
  }
  var QQ_QIMEI_URL = "https://api.tencentmusic.com/tme/trpc/proxy";
  var QQ_QIMEI_SECRET = "ZdJqM15EeO2zWc08";
  var QQ_QIMEI_APP_KEY = "0AND0HD6FE4HY80F";
  var QQ_QIMEI_CHANNEL_ID = "10003505";
  var QQ_QIMEI_PACKAGE_ID = "com.tencent.qqmusic";
  var QQ_QIMEI_TTL_MS = 24 * 60 * 60 * 1e3;
  var QQ_QIMEI_STORAGE_KEY = "qqQimei";
  var QQ_QIMEI_RSA_N_HEX = "c4231830a2eb5fc2827170641e79d80fec51bda9a22e4b4ab37d1f205a4ae44d928cda25879f66a3429051663312a127faf8a246bdaaf63918417e90d7c95b5908aa6a2d0f852e4a6770294a548ac1c2fe8f1f252fb826f4ac86ab9a00e7ce47d002a56e7c4b51eb889acc60ca6adbc9f72e81f4d31b1dd7464805264530ab1d";
  var qqMd5Hex = (...values) => crypto_es_default.MD5(values.join("")).toString();
  function qqHexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i += 1) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  function qqRsaPkcs1Encrypt(message) {
    const modulus = BigInt(`0x${QQ_QIMEI_RSA_N_HEX}`);
    const k = QQ_QIMEI_RSA_N_HEX.length / 2;
    if (message.length > k - 11) throw new Error("QQ QIMEI: payload too long for the bootstrap key");
    const paddingLength = k - message.length - 3;
    const padding = new Uint8Array(paddingLength);
    let filled = 0;
    while (filled < paddingLength) {
      const batch = new Uint8Array(paddingLength - filled);
      (globalThis.crypto || window.crypto).getRandomValues(batch);
      for (const byte of batch) if (byte !== 0) padding[filled++] = byte;
    }
    const block = new Uint8Array(k);
    block[1] = 2;
    block.set(padding, 2);
    block[2 + paddingLength] = 0;
    block.set(message, 3 + paddingLength);
    const exponent = 65537n;
    let value = 0n;
    for (const byte of block) value = value << 8n | BigInt(byte);
    let result = 1n;
    let base = value % modulus;
    let exp = exponent;
    while (exp > 0n) {
      if (exp & 1n) result = result * base % modulus;
      exp >>= 1n;
      base = base * base % modulus;
    }
    return qqHexToBytes(result.toString(16).padStart(k * 2, "0"));
  }
  function qqAesCbcEncrypt(keyBytes, plaintext) {
    const key = crypto_es_default.lib.WordArray.create(keyBytes);
    const params = crypto_es_default.AES.encrypt(crypto_es_default.enc.Utf8.parse(plaintext), key, {
      iv: key,
      mode: crypto_es_default.mode.CBC,
      padding: crypto_es_default.pad.Pkcs7
    });
    return crypto_es_default.enc.Base64.stringify(params.ciphertext);
  }
  function qqBeaconId(now) {
    const month = `${now.toISOString().slice(0, 7)}-01`;
    const first = qqRandomDigits(6);
    const second = qqRandomDigits(9);
    const dated = /* @__PURE__ */ new Set([1, 2, 13, 14, 17, 18, 21, 22, 25, 26, 29, 30, 33, 34, 37, 38]);
    const fields = [];
    for (let key = 1; key <= 40; key += 1) {
      if (dated.has(key)) fields.push(`k${key}:${month}${first}.${second}`);
      else if (key === 3) fields.push("k3:0000000000000000");
      else if (key === 4) fields.push(`k4:${qqRandomHex(16).replace(/0/g, "1")}`);
      else fields.push(`k${key}:${Math.floor(Math.random() * 1e4)}`);
    }
    return `${fields.join(";")};`;
  }
  function buildQQQimeiPayload(device, now) {
    const uptime = new Date(now.getTime() - Math.floor(Math.random() * 14401) * 1e3).toISOString().replace("T", " ").slice(0, 19);
    const reserved = {
      harmony: "0",
      clone: "0",
      containe: "",
      oz: "UhYmelwouA+V2nPWbOvLTgN2/m8jwGB+yUB5v9tysQg=",
      oo: "Xecjt+9S1+f8Pz2VLSxgpw==",
      kelong: "0",
      uptimes: uptime,
      multiUser: "0",
      bod: device.brand,
      dv: device.device || "sagit",
      firstLevel: "",
      manufact: device.brand,
      name: device.model,
      host: "se.infra",
      kernel: device.procVersion
    };
    return {
      androidId: device.androidId,
      platformId: 1,
      appKey: QQ_QIMEI_APP_KEY,
      appVersion: "14.9.0.8",
      beaconIdSrc: qqBeaconId(now),
      brand: device.brand,
      channelId: QQ_QIMEI_CHANNEL_ID,
      cid: "",
      imei: device.imei,
      imsi: "",
      mac: "",
      model: device.model,
      networkType: "unknown",
      oaid: "",
      osVersion: `Android ${device.osRelease},level ${device.sdk}`,
      qimei: "",
      qimei36: "",
      sdkVersion: "1.2.13.6",
      targetSdkVersion: "33",
      audit: "",
      userId: "{}",
      packageId: QQ_QIMEI_PACKAGE_ID,
      deviceType: "Phone",
      sdkName: "",
      reserved: JSON.stringify(reserved)
    };
  }
  async function requestQQQimei(device) {
    const now = /* @__PURE__ */ new Date();
    const cryptKey = qqRandomHex(16);
    const nonce = qqRandomHex(16);
    const timestamp = Math.floor(now.getTime() / 1e3);
    const keyBytes = new Uint8Array(16);
    for (let i = 0; i < 16; i += 1) keyBytes[i] = cryptKey.charCodeAt(i);
    const key = crypto_es_default.enc.Base64.stringify(crypto_es_default.lib.WordArray.create(qqRsaPkcs1Encrypt(keyBytes)));
    const params = qqAesCbcEncrypt(keyBytes, JSON.stringify(buildQQQimeiPayload(device, now)));
    const extra = JSON.stringify({ appKey: QQ_QIMEI_APP_KEY });
    const response = await accountFetch(QQ_QIMEI_URL, {
      method: "POST",
      headers: {
        method: "GetQimei",
        service: "trpc.tme_datasvr.qimeiproxy.QimeiProxy",
        appid: "qimei_qq_android",
        sign: qqMd5Hex("qimei_qq_androidpzAuCmaFAaFaHrdakPjLIEqKrGnSOOvH", String(timestamp)),
        "user-agent": "QQMusic",
        timestamp: String(timestamp),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        app: 0,
        os: 1,
        qimeiParams: {
          key,
          params,
          time: String(timestamp),
          nonce,
          sign: qqMd5Hex(key, params, String(timestamp * 1e3), nonce, QQ_QIMEI_SECRET, extra),
          extra
        }
      })
    });
    const outer = await response.json();
    const inner = typeof (outer == null ? void 0 : outer.data) === "string" ? JSON.parse(outer.data) : outer == null ? void 0 : outer.data;
    const payload = (inner == null ? void 0 : inner.data) ?? {};
    return {
      qimei: typeof payload.q16 === "string" ? payload.q16 : "",
      qimei36: typeof payload.q36 === "string" ? payload.q36 : "",
      outerCode: outer == null ? void 0 : outer.code,
      innerCode: inner == null ? void 0 : inner.code
    };
  }
  async function ensureQQQimei(device) {
    if (device.qimei) return { qimei: device.qimei, qimei36: device.qimei36 || "" };
    const fresh = (cached) => cached && cached.qimei && Number.isFinite(cached.savedAt) && Date.now() - cached.savedAt < QQ_QIMEI_TTL_MS;
    try {
      const stored = await accountChrome.storage.local.get([QQ_QIMEI_STORAGE_KEY]);
      const cached = stored && stored[QQ_QIMEI_STORAGE_KEY];
      if (fresh(cached)) {
        device.qimei = cached.qimei;
        device.qimei36 = cached.qimei36 || "";
        return { qimei: device.qimei, qimei36: device.qimei36 };
      }
    } catch (_) {
    }
    try {
      const result = await requestQQQimei(device);
      noteLibraryStep("qq", "qimei:bootstrap", {
        code: result.outerCode,
        innerCode: result.innerCode,
        q16Length: result.qimei.length,
        q36Length: result.qimei36.length
      });
      if (!result.qimei) return { qimei: "", qimei36: "" };
      device.qimei = result.qimei;
      device.qimei36 = result.qimei36;
      try {
        await accountChrome.storage.local.set({
          [QQ_QIMEI_STORAGE_KEY]: { qimei: result.qimei, qimei36: result.qimei36, savedAt: Date.now() }
        });
      } catch (_) {
      }
      return { qimei: result.qimei, qimei36: result.qimei36 };
    } catch (error) {
      noteLibraryStep("qq", "qimei:error", { message: String(error && error.message || error) });
      return { qimei: "", qimei36: "" };
    }
  }
  var QQ_ANDROID_SESSION_TTL_MS = 6 * 60 * 60 * 1e3;

  // nativeBridge/api/qrImage.js
  var import_qrcode = __toESM(require_qrcode(), 1);
  var QUIET_ZONE_MODULES = 4;
  var buildQrSvg = (text) => {
    const symbol = import_qrcode.default.create(String(text), { errorCorrectionLevel: "M" });
    const { size, data } = symbol.modules;
    const side = size + QUIET_ZONE_MODULES * 2;
    const runs = [];
    for (let row = 0; row < size; row += 1) {
      let column = 0;
      while (column < size) {
        if (!data[row * size + column]) {
          column += 1;
          continue;
        }
        let end = column;
        while (end + 1 < size && data[row * size + end + 1]) end += 1;
        const length = end - column + 1;
        runs.push(
          `M${column + QUIET_ZONE_MODULES} ${row + QUIET_ZONE_MODULES}h${length}v1h-${length}z`
        );
        column = end + 1;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges"><rect width="${side}" height="${side}" fill="#ffffff"/><path d="${runs.join("")}" fill="#000000"/></svg>`;
  };
  var buildQrDataUrl = (text) => `data:image/svg+xml;base64,${btoa(buildQrSvg(text))}`;

  // nativeBridge/api/netease.js
  var FEATURED_REVIEWS_TTL_MS = 5 * 60 * 1e3;
  function mapArtists(list) {
    return (list || []).map((a) => ({ id: a.id, name: a.name || "" })).filter((a) => a.name);
  }
  function mapSongRecord(s) {
    s = s || {};
    const artists = mapArtists(s.ar || s.artists);
    const album = s.al || s.album || {};
    return {
      provider: "netease",
      source: "netease",
      type: "song",
      id: s.id,
      name: s.name,
      artist: artists.map((a) => a.name).join(" / "),
      artists,
      artistId: artists[0] && artists[0].id,
      album: album.name || "",
      cover: album.picUrl || album.coverUrl || "",
      duration: s.dt || s.duration || 0,
      fee: s.fee
    };
  }
  function firstPositiveNumberFrom2(objects, keys) {
    for (const obj of objects) {
      if (!obj || typeof obj !== "object") continue;
      for (const key of keys) {
        const value = Number(obj[key]);
        if (Number.isFinite(value) && value > 0) return value;
      }
    }
    return 0;
  }
  function collectStringValues(value, out, depth) {
    if (depth > 4 || value == null) return out;
    if (typeof value === "string") {
      if (value) out.push(value);
      return out;
    }
    if (Array.isArray(value)) {
      value.forEach((item) => collectStringValues(item, out, depth + 1));
      return out;
    }
    if (typeof value === "object") {
      Object.keys(value).forEach((key) => collectStringValues(value[key], out, depth + 1));
    }
    return out;
  }
  function collectVipStringValues(value, out, depth) {
    if (depth > 4 || value == null) return out;
    if (Array.isArray(value)) {
      value.forEach((item) => collectVipStringValues(item, out, depth + 1));
      return out;
    }
    if (typeof value !== "object") return out;
    Object.keys(value).forEach((key) => {
      const child = value[key];
      if (/vip|svip|member|associator|privilege|right|level|package|label|title|type|redplus/i.test(key)) {
        collectStringValues(child, out, depth + 1);
      } else if (child && typeof child === "object") {
        collectVipStringValues(child, out, depth + 1);
      }
    });
    return out;
  }
  function normalizeNeteaseVip(profile, account, extra) {
    profile = profile || {};
    account = account || {};
    extra = extra || {};
    const vipInfo = profile.vipInfo || profile.vipinfo || account.vipInfo || account.vipinfo || extra.vipInfo || extra.vipinfo || {};
    const objects = [account, profile, vipInfo, extra];
    const vipType = firstPositiveNumberFrom2(objects, [
      "vipType",
      "vip_type",
      "viptype",
      "musicVipType",
      "music_vip_type",
      "musicVipLevel",
      "music_vip_level",
      "redVipLevel",
      "red_vip_level",
      "blackVipLevel",
      "black_vip_level",
      "luxuryVipLevel",
      "luxury_vip_level",
      "svipType",
      "svip_type"
    ]);
    const text = collectVipStringValues({ account, profile, vipInfo, extra }, [], 0).join(" ").toLowerCase();
    const redplus = extra.redplus || vipInfo.redplus || profile.redplus || account.redplus || {};
    const redplusExpire = Number(redplus.expireTime || redplus.expire_time || 0);
    const redplusActive = Number.isFinite(redplusExpire) && redplusExpire > Date.now() || !!(redplus.vipLevel || redplus.status || redplus.isSign);
    const svipFlag = objects.some((obj) => obj && (obj.isSvip === true || obj.is_svip === true || obj.svip === true || Number(obj.isSvip || obj.is_svip || obj.svip || obj.svipType || obj.svip_type || 0) > 0)) || /svip|supervip|super_vip|黑胶svip|超级会员|redplus/.test(text) || redplusActive;
    const vipFlag = objects.some((obj) => obj && (obj.isVip === true || obj.is_vip === true || obj.vip === true || Number(obj.isVip || obj.is_vip || obj.vip || obj.vipFlag || obj.vipflag || 0) > 0)) || /vip|黑胶|会员/.test(text);
    const isSvip = svipFlag || vipType === 11 || redplusActive;
    const isVip = isSvip || vipFlag || vipType >= 10 || vipType > 0;
    const vipLevel = isSvip ? "svip" : isVip ? "vip" : "none";
    let vipLabel = "无VIP";
    if (isSvip) vipLabel = "黑胶SVIP";
    else if (vipType === 10) vipLabel = "黑胶VIP";
    else if (isVip) vipLabel = "VIP";
    return { vipType, vipLevel, isVip, isSvip, vipLabel };
  }
  function normalizeLoginInfo(profile, account, body) {
    profile = profile || {};
    account = account || {};
    body = body || {};
    const userId = profile.userId || profile.user_id || profile.id || account.userId || account.user_id || account.id || body.account && (body.account.id || body.account.userId);
    if (!(userId || userId === 0)) return { loggedIn: false, vipType: 0, vipLevel: "none", isVip: false, isSvip: false, vipLabel: "无VIP" };
    return {
      loggedIn: true,
      userId,
      nickname: profile.nickname || profile.userName || account.userName || "网易云用户",
      avatar: profile.avatarUrl || profile.avatar || account.avatarUrl || "",
      ...normalizeNeteaseVip(profile, account, body)
    };
  }
  var NETEASE_QUALITY = [
    { level: "jymaster", br: 999e3, label: "超清母带", svip: true },
    { level: "hires", br: 1999e3, label: "高清臻音", svip: true },
    { level: "lossless", br: 999e3, label: "无损", svip: false },
    { level: "exhigh", br: 32e4, label: "极高", svip: false },
    { level: "standard", br: 128e3, label: "标准", svip: false }
  ];
  function normalizeQualityPreference2(value) {
    value = String(value || "").toLowerCase();
    if (value === "jymaster" || value === "master" || value === "svip") return "jymaster";
    if (value === "hires" || value === "hi-res" || value === "highres" || value === "highest") return "hires";
    if (value === "lossless" || value === "flac" || value === "sq") return "lossless";
    if (value === "exhigh" || value === "high" || value === "320k" || value === "hq") return "exhigh";
    if (value === "standard" || value === "normal" || value === "std") return "standard";
    return "hires";
  }
  function qualityCandidates(pref) {
    const order = ["jymaster", "hires", "lossless", "exhigh", "standard"];
    const idx = order.indexOf(normalizeQualityPreference2(pref));
    const start = idx >= 0 ? idx : 1;
    return NETEASE_QUALITY.filter((q) => order.indexOf(q.level) >= start);
  }
  function hasNeteaseSvip(info) {
    return !!(info && info.isSvip);
  }
  function extractAccountPayload(body) {
    body = body || {};
    let root = body;
    if (body.data && typeof body.data === "object") {
      if (body.data.profile || body.data.account) root = body.data;
      else if (body.data.userId || body.data.id || body.data.nickname) {
        root = { profile: body.data, account: body.data };
      }
    }
    const profile = root.profile || body.profile || body.data && body.data.profile || root.account || body.account || {};
    const account = root.account || body.account || body.data && body.data.account || profile;
    return { profile, account, root };
  }
  function pickUserIdFromPayload(body) {
    const extracted = extractAccountPayload(body);
    const info = normalizeLoginInfo(extracted.profile, extracted.account, extracted.root);
    return info.loggedIn ? info.userId : "";
  }
  async function api(path, data, cookie) {
    const cookies = parseCookieString(cookie);
    const payload = Object.assign({}, data, { csrf_token: cookies.__csrf || "" });
    const result = await eapiRequest(path, payload, cookie);
    const body = result.body || {};
    const code = Number(body.code);
    if (code && code !== 200 && code !== 0 && !body.result && !body.playlist && !body.playlists && !body.songs && !body.profile && !body.account && !body.unikey && !body.data && !body.comments && !body.hotComments && !body.recommend && !body.dailySongs) {
      throw new Error(body.msg || body.message || `Netease API ${path} failed (${code})`);
    }
    return body;
  }
  async function backfillSongCovers(songs, cookie) {
    const list = (songs || []).map(mapSongRecord).filter((s) => s.id && s.name);
    const missing = list.filter((s) => !s.cover).map((s) => s.id);
    if (!missing.length) return list;
    try {
      const dd = await api("/api/v3/song/detail", { c: JSON.stringify(missing.map((id) => ({ id }))) }, cookie);
      const idToPic = {};
      (dd.songs || []).forEach((s) => {
        const pic = s.al && s.al.picUrl || s.album && s.album.picUrl || "";
        if (pic) idToPic[s.id] = pic;
      });
      return list.map((s) => s.cover ? s : { ...s, cover: idToPic[s.id] || "" });
    } catch (_) {
      return list;
    }
  }
  function hasNeteaseMusicU(cookieHeader) {
    return !!parseCookieString(cookieHeader).MUSIC_U;
  }
  function playbackRestriction2(provider, category, message, action, extra) {
    return {
      provider,
      category,
      message,
      action: action || "",
      ...extra || {}
    };
  }
  function classifyNeteasePlaybackRestriction(lastData, loginInfo) {
    const loggedIn = !!(loginInfo && loginInfo.loggedIn);
    const fee = Number(lastData && lastData.fee);
    const code = Number(lastData && lastData.code);
    const freeTrial = lastData && lastData.freeTrialInfo;
    if (!loggedIn) {
      return playbackRestriction2("netease", "login_required", "网易云需要登录后尝试获取完整播放地址", "login", { code, fee });
    }
    if (freeTrial) {
      return playbackRestriction2("netease", "trial_only", "网易云仅返回试听片段，完整播放需要会员或购买", "upgrade", { code, fee });
    }
    if (fee === 1) {
      return playbackRestriction2("netease", "vip_required", "网易云歌曲需要 VIP 权限，当前无法获取完整播放地址", "upgrade", { code, fee });
    }
    if (fee === 4 || fee === 8) {
      return playbackRestriction2("netease", "paid_required", "网易云歌曲需要单曲、专辑购买或更高权限", "purchase", { code, fee });
    }
    if (code === 404 || code === 403) {
      return playbackRestriction2("netease", "copyright_unavailable", "网易云版权暂不可播，换源或稍后重试会更稳", "switch_source", { code, fee });
    }
    return playbackRestriction2("netease", "url_unavailable", "网易云没有返回可播放地址，可能是版权、会员或地区限制", loggedIn ? "switch_source" : "login", { code, fee });
  }
  async function ensureNeteaseCookieHeader(cookie) {
    let header = String(cookie || "");
    if (!parseCookieString(header).MUSIC_U) {
      const musicU = await getNeteaseMusicU();
      if (musicU) header = header ? `${header}; MUSIC_U=${musicU}` : `MUSIC_U=${musicU}`;
    }
    return header;
  }
  async function enrichLoginInfoWithVip(info, cookie) {
    if (!info || !info.loggedIn) return info;
    try {
      const vipBody = await api("/api/music-vip-membership/front/vip/info", { userId: info.userId || "" }, cookie);
      const data = vipBody.data || vipBody;
      const vip = normalizeNeteaseVip({}, {}, { ...data, vipInfo: data });
      const userId = info.userId || data.userId || data.uid || data.accountId || "";
      return {
        ...info,
        ...vip,
        userId,
        pendingProfile: info.pendingProfile && !(info.nickname && info.nickname !== "网易云用户")
      };
    } catch (_) {
    }
    return info;
  }
  async function getLoginInfo(cookie) {
    cookie = await ensureNeteaseCookieHeader(cookie);
    if (!hasNeteaseLogin(cookie) && !await getNeteaseMusicU()) {
      return { loggedIn: false, vipType: 0, vipLevel: "none", isVip: false, isSvip: false, vipLabel: "无VIP" };
    }
    const endpoints = ["/api/w/nuser/account/get", "/api/nuser/account/get"];
    for (const path of endpoints) {
      try {
        const acc = await api(path, {}, cookie);
        const extracted = extractAccountPayload(acc);
        const info = normalizeLoginInfo(extracted.profile, extracted.account, extracted.root);
        if (info.loggedIn) return enrichLoginInfoWithVip({ ...info, hasCookie: true }, cookie);
      } catch (_) {
      }
    }
    if (hasNeteaseLogin(cookie) || await getNeteaseMusicU()) {
      const fallback = {
        loggedIn: true,
        pendingProfile: true,
        nickname: "网易云用户",
        avatar: "",
        userId: "",
        vipType: 0,
        vipLevel: "none",
        isVip: false,
        isSvip: false,
        vipLabel: "无VIP",
        hasCookie: true
      };
      return enrichLoginInfoWithVip(fallback, cookie);
    }
    return { loggedIn: false, vipType: 0, vipLevel: "none", isVip: false, isSvip: false, vipLabel: "无VIP" };
  }
  async function handleSongUrl(id, cookie, qualityPreference) {
    cookie = await ensureNeteaseCookieHeader(cookie);
    const loginInfo = await getLoginInfo(cookie);
    const svipReady = hasNeteaseSvip(loginInfo);
    const vipReady = !!(loginInfo.isVip || loginInfo.isSvip);
    const qualities = qualityCandidates(qualityPreference).filter((q) => !q.svip || svipReady);
    let trialFallback = null;
    let lastData = null;
    let lastError = null;
    const songId = String(id || "").trim();
    if (!songId) {
      return { url: null, trial: false, playable: false, requestedQuality: normalizeQualityPreference2(qualityPreference), reason: "missing_id" };
    }
    for (const q of qualities) {
      try {
        let d = null;
        try {
          const v1 = await api("/api/song/enhance/player/url/v1", { ids: `[${songId}]`, level: q.level, encodeType: "flac" }, cookie);
          d = v1.data && v1.data[0];
        } catch (err) {
          lastError = err;
          const legacy = await api("/api/song/enhance/player/url", { ids: `[${songId}]`, br: q.br }, cookie);
          d = legacy.data && legacy.data[0];
        }
        if (d) lastData = d;
        const url = d && d.url;
        const freeTrial = d && d.freeTrialInfo;
        if (url && !freeTrial) {
          return {
            url,
            trial: false,
            playable: true,
            level: q.level,
            quality: q.label,
            format: d.type || "mp3",
            br: d.br,
            requestedQuality: normalizeQualityPreference2(qualityPreference),
            loggedIn: loginInfo.loggedIn,
            vipType: loginInfo.vipType || 0,
            vipLevel: loginInfo.vipLevel || "none",
            isVip: !!loginInfo.isVip,
            isSvip: !!loginInfo.isSvip,
            vipLabel: loginInfo.vipLabel || "无VIP"
          };
        }
        if (url && freeTrial && !trialFallback) {
          trialFallback = {
            url,
            trial: true,
            playable: true,
            level: q.level,
            quality: q.label,
            format: d.type || "mp3",
            br: d.br,
            requestedQuality: normalizeQualityPreference2(qualityPreference),
            restriction: classifyNeteasePlaybackRestriction(d, loginInfo),
            loggedIn: loginInfo.loggedIn,
            vipType: loginInfo.vipType || 0,
            vipLevel: loginInfo.vipLevel || "none",
            isVip: !!loginInfo.isVip,
            isSvip: !!loginInfo.isSvip,
            vipLabel: loginInfo.vipLabel || "无VIP"
          };
        }
      } catch (err) {
        lastError = err;
      }
    }
    if (trialFallback) return trialFallback;
    const restriction = classifyNeteasePlaybackRestriction(lastData, loginInfo);
    return {
      url: null,
      trial: false,
      playable: false,
      reason: restriction.category,
      message: restriction.message,
      restriction,
      lastCode: lastData && lastData.code,
      fee: lastData && lastData.fee,
      error: lastError && lastError.message,
      requestedQuality: normalizeQualityPreference2(qualityPreference),
      loggedIn: loginInfo.loggedIn,
      vipType: loginInfo.vipType || 0,
      vipLevel: loginInfo.vipLevel || "none",
      isVip: !!loginInfo.isVip,
      isSvip: !!loginInfo.isSvip,
      vipLabel: loginInfo.vipLabel || "无VIP",
      hasCookie: hasNeteaseMusicU(cookie),
      vipReady
    };
  }
  async function resolveNeteaseUserId(cookie, info) {
    if (info && info.userId) return info;
    const endpoints = [
      "/api/w/nuser/account/get",
      "/api/nuser/account/get",
      "/api/user/account"
    ];
    for (const path of endpoints) {
      try {
        const acc = await api(path, {}, cookie);
        const extracted = extractAccountPayload(acc);
        const merged = normalizeLoginInfo(extracted.profile, extracted.account, extracted.root);
        if (merged.userId) return { ...info, ...merged };
      } catch (_) {
      }
    }
    try {
      const vipBody = await api("/api/music-vip-membership/front/vip/info", {}, cookie);
      const data = vipBody.data || vipBody;
      const userId = data.userId || data.uid || data.accountId || pickUserIdFromPayload(vipBody);
      if (userId) return { ...info, userId };
    } catch (_) {
    }
    return info || { loggedIn: false };
  }
  function extractPlaylistList(body) {
    body = body || {};
    const list = body.playlist || body.playlists || body.data && (body.data.playlist || body.data.playlists) || [];
    return Array.isArray(list) ? list : [];
  }
  async function handleUserPlaylists(cookie, limit) {
    let info = await getLoginInfo(cookie);
    if (!info.loggedIn) return { loggedIn: false, playlists: [] };
    info = await resolveNeteaseUserId(cookie, info);
    if (!info.userId) return { loggedIn: true, pendingProfile: true, playlists: [], userId: "", nickname: info.nickname || "网易云用户" };
    const body = await api("/api/user/playlist", { uid: info.userId, limit: limit || 60, offset: 0 }, cookie);
    const list = extractPlaylistList(body).map((pl) => ({
      id: pl.id,
      name: pl.name,
      cover: pl.coverImgUrl || "",
      trackCount: pl.trackCount || 0,
      playCount: pl.playCount || 0,
      creator: pl.creator && pl.creator.nickname || "",
      subscribed: !!pl.subscribed,
      specialType: pl.specialType || 0
    }));
    return { loggedIn: true, userId: info.userId, nickname: info.nickname || "", avatar: info.avatar || "", playlists: list };
  }
  async function handlePlaylistTracks(id, cookie) {
    cookie = await ensureNeteaseCookieHeader(cookie);
    let body = {};
    let rawTracks = [];
    let pl = {};
    try {
      body = await api("/api/v6/playlist/detail", { id, n: 1e3, s: 8 }, cookie);
      pl = body.playlist || body.data && body.data.playlist || {};
      rawTracks = pl.tracks || body.tracks || body.data && body.data.tracks || [];
    } catch (_) {
    }
    if (!rawTracks.length) {
      try {
        const all = await api("/api/v3/playlist/detail", { id, n: 1e3, s: 8 }, cookie);
        pl = all.playlist || all.data && all.data.playlist || pl;
        rawTracks = pl.tracks || all.tracks || all.data && all.data.tracks || rawTracks;
      } catch (_) {
      }
    }
    const tracks = await backfillSongCovers(Array.isArray(rawTracks) ? rawTracks : [], cookie);
    const meta = {
      id: pl.id || id,
      name: pl.name || "",
      cover: pl.coverImgUrl || pl.cover || "",
      trackCount: pl.trackCount || tracks.length
    };
    return {
      ...meta,
      playlist: meta,
      tracks,
      songs: tracks
    };
  }
  function buildLoginQrUrl(key) {
    return `https://music.163.com/login?codekey=${encodeURIComponent(key)}`;
  }
  function cookieHeaderFromSetCookieList(list) {
    const map = /* @__PURE__ */ new Map();
    (list || []).forEach((raw) => {
      const part = String(raw || "").split(";")[0];
      const eq = part.indexOf("=");
      if (eq <= 0) return;
      const name = part.slice(0, eq).trim();
      const value = part.slice(eq + 1).trim();
      if (name && value) map.set(name, value);
    });
    return Array.from(map.entries()).map(([k, v]) => `${k}=${v}`).join("; ");
  }
  async function neteaseQrEapi(path, data) {
    const raw = await eapiRequest(path, data || {}, "");
    return {
      body: raw.body || {},
      setCookies: raw.setCookies || [],
      status: raw.status
    };
  }
  var NETEASE_QR_TIMEOUT_MS = 1e4;
  var withNeteaseQrTimeout = (promise, label, timeoutMs = NETEASE_QR_TIMEOUT_MS) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label}超时（${Math.round(timeoutMs / 1e3)} 秒）`));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
  async function handleLoginQrKey() {
    resetQrLoginTrace();
    noteQrLoginStep("ne:qr:key:start");
    let lastError = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const startedAt = Date.now();
      let body = {};
      try {
        ({ body } = await withNeteaseQrTimeout(
          neteaseQrEapi("/api/login/qrcode/unikey", { type: 3 }),
          "获取二维码 key"
        ));
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err || "获取二维码 key 失败"));
        noteQrLoginStep("ne:qr:key:error", { attempt, message: lastError.message });
        continue;
      }
      const key = body.unikey || body.uniKey || body.data && (body.data.unikey || body.data.uniKey) || "";
      if (key) {
        noteQrLoginStep("ne:qr:key:ok", { attempt, ms: Date.now() - startedAt });
        return { key, unikey: key, code: Number(body.code) || 200 };
      }
      const hint = body.message || body.msg || (body.code != null ? `code=${body.code}` : "empty body");
      lastError = new Error(`获取二维码 key 失败（${hint}）`);
      noteQrLoginStep("ne:qr:key:empty", { attempt, code: Number(body.code) || 0, hint });
    }
    noteQrLoginStep("ne:qr:key:failed", { message: lastError ? lastError.message : "获取二维码 key 失败" });
    throw lastError || new Error("获取二维码 key 失败");
  }
  async function handleLoginQrCreate(key) {
    if (!key) throw new Error("缺少二维码 key");
    const url = buildLoginQrUrl(key);
    noteQrLoginStep("ne:qr:create:start");
    let img = "";
    try {
      img = buildQrDataUrl(url);
      noteQrLoginStep("ne:qr:create:ok", { local: true });
    } catch (err) {
      noteQrLoginStep("ne:qr:create:fallback", { message: err && err.message ? err.message : String(err) });
      throw Error("Local QR encoder unavailable");
    }
    return { img, qrimg: img, url };
  }
  async function handleLoginQrCheck(key) {
    key = String(key || "").trim();
    if (!key) return { code: 800, message: "缺少二维码 key", loggedIn: false };
    let body = {};
    let setCookies = [];
    try {
      const raw = await neteaseQrEapi("/api/login/qrcode/client/login", { key, type: 3 });
      body = raw.body || {};
      setCookies = raw.setCookies || [];
    } catch (err) {
      noteQrLoginStep("ne:qr:check:error", { message: err && err.message ? err.message : String(err) });
      return {
        code: 801,
        error: err && err.message ? err.message : "扫码状态查询失败",
        message: err && err.message ? err.message : "扫码状态查询失败",
        loggedIn: false
      };
    }
    const code = Number(body.code || 0);
    if (code !== 801) {
      noteQrLoginStep("ne:qr:check", {
        code,
        hasCookie: Boolean(body.cookie),
        setCookieCount: setCookies.length
      });
    }
    const profile = body.profile || body.data && body.data.profile || {};
    let cookieText = "";
    if (Array.isArray(body.cookie)) cookieText = body.cookie.filter(Boolean).join("; ");
    else cookieText = String(body.cookie || body.data && body.data.cookie || "").trim();
    if (!cookieText && setCookies.length) cookieText = cookieHeaderFromSetCookieList(setCookies);
    if (code === 803) {
      if (cookieText) {
        await setBrowserCookies("https://music.163.com/", cookieText);
        await saveProviderCookie("netease", cookieText);
        try {
          const obj = parseCookieString(cookieText);
          if (obj.MUSIC_U) {
            await accountChrome.cookies.set({
              url: "https://music.163.com/",
              name: "MUSIC_U",
              value: obj.MUSIC_U,
              path: "/",
              secure: true,
              httpOnly: true
            }).catch(() => null);
          }
        } catch (_) {
        }
      }
      const cookie = await getNeteaseCookie();
      let info = await getLoginInfo(cookie);
      if (!info.loggedIn && cookieText) {
        info = {
          loggedIn: true,
          pendingProfile: true,
          nickname: profile.nickname || body.nickname || "网易云用户",
          avatar: profile.avatarUrl || body.avatarUrl || "",
          hasCookie: true
        };
      }
      return Object.assign({}, info, {
        code: 803,
        cookie: cookieText || cookie,
        message: body.message || "授权登录成功",
        nickname: profile.nickname || body.nickname || info.nickname || "网易云用户",
        avatar: profile.avatarUrl || body.avatarUrl || info.avatar || "",
        loggedIn: !!(info.loggedIn || cookieText),
        hasCookie: !!(info.loggedIn || cookieText || hasNeteaseLogin(cookie))
      });
    }
    return {
      code,
      message: body.message || ({
        800: "二维码已过期",
        801: "等待扫码",
        802: "已扫码，待确认"
      }[code] || ""),
      nickname: profile.nickname || body.nickname || "",
      avatar: profile.avatarUrl || body.avatarUrl || "",
      loggedIn: false,
      hasCookie: false
    };
  }

  // nativeBridge/api/kugou.js
  var KG_UA_MOBILE = "Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.149 Mobile Safari/537.36";
  var KG_UA_PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
  var KG_DEMO_UA = "Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Mobile Safari/537.36 KGMusic/9.3.0";
  var KG_ANDROID_UA = "Android15-1070-11083-46-0-DiscoveryDRADProtocol-wifi";
  var KG_LITE_APPID = 3116;
  var KG_LITE_CLIENTVER = 11440;
  var KG_ANDROID_APPID = KG_LITE_APPID;
  var KG_ANDROID_CLIENTVER = KG_LITE_CLIENTVER;
  var KG_PLATFORM = "lite";
  var KG_PLATFORM_MIGRATION_KEY = "kgPlatformMigration";
  var KG_PLATFORM_MIGRATION_VERSION = "lite-v1";
  var KG_DEVICE_STORAGE_KEY = "kgLiteDevice";
  var KG_LOGIN_STORAGE_KEY = "kgLoginPersist";
  function buildKuGooCookieValue(patch) {
    const userId = String(patch.KugooID || patch.userid || "").trim();
    const token = String(patch.token || patch.t || "").trim();
    if (!userId || !token) return "";
    const parts = [`KugooID=${userId}`, `t=${token}`];
    if (patch.NickName) parts.push(`NickName=${patch.NickName}`);
    if (patch.pic) parts.push(`Pic=${patch.pic}`);
    if (patch.vip_type) parts.push(`vip_type=${patch.vip_type}`);
    if (patch.vip_token) parts.push(`vip_token=${patch.vip_token}`);
    return parts.join("&");
  }
  async function saveKGLoginPersist(patch) {
    const userId = String(patch.userid || patch.KugooID || "").trim();
    const token = String(patch.token || patch.t || "").trim();
    if (!userId || !token) return;
    const kuGoo = buildKuGooCookieValue(patch);
    const payload = {
      userid: userId,
      KugooID: userId,
      token,
      t: token,
      savedAt: Date.now()
    };
    if (patch.NickName) payload.NickName = patch.NickName;
    if (patch.pic) payload.pic = patch.pic;
    if (patch.vip_type) payload.vip_type = String(patch.vip_type);
    if (patch.vip_token) payload.vip_token = String(patch.vip_token);
    if (patch.t1) payload.t1 = String(patch.t1);
    if (patch.KUGOU_API_PLATFORM) payload.KUGOU_API_PLATFORM = String(patch.KUGOU_API_PLATFORM);
    if (patch.KUGOU_API_GUID) payload.KUGOU_API_GUID = String(patch.KUGOU_API_GUID);
    if (patch.KUGOU_API_MID) payload.KUGOU_API_MID = String(patch.KUGOU_API_MID);
    if (patch.KUGOU_API_DEV) payload.KUGOU_API_DEV = String(patch.KUGOU_API_DEV);
    if (patch.KUGOU_API_MAC) payload.KUGOU_API_MAC = String(patch.KUGOU_API_MAC);
    if (patch.KUGOU_API_WEBGL) payload.KUGOU_API_WEBGL = String(patch.KUGOU_API_WEBGL);
    if (kuGoo) payload.KuGoo = kuGoo;
    try {
      await accountChrome.storage.local.set({ [KG_LOGIN_STORAGE_KEY]: payload });
    } catch (_) {
    }
  }
  async function restoreKGLoginPersistIfNeeded() {
    let header = "";
    try {
      header = await getKGCookie2();
    } catch (_) {
    }
    if (kgCookieUserId(header) && kgCookieToken(header)) return false;
    let stored = null;
    try {
      const hit = await accountChrome.storage.local.get([KG_LOGIN_STORAGE_KEY]);
      stored = hit && hit[KG_LOGIN_STORAGE_KEY];
    } catch (_) {
    }
    const userId = String(stored && (stored.userid || stored.KugooID) || "").trim();
    const token = String(stored && (stored.token || stored.t) || "").trim();
    if (!userId || !token) return false;
    const cookiePatch = {
      ...buildKGDeviceCookiePatch(await getKGDeviceIdentity()),
      userid: userId,
      KugooID: userId,
      token,
      t: token
    };
    if (stored.NickName) cookiePatch.NickName = stored.NickName;
    if (stored.pic) cookiePatch.pic = stored.pic;
    if (stored.vip_type) cookiePatch.vip_type = String(stored.vip_type);
    if (stored.vip_token) cookiePatch.vip_token = String(stored.vip_token);
    if (stored.t1) cookiePatch.t1 = String(stored.t1);
    if (stored.KUGOU_API_PLATFORM) cookiePatch.KUGOU_API_PLATFORM = String(stored.KUGOU_API_PLATFORM);
    if (stored.KUGOU_API_GUID) cookiePatch.KUGOU_API_GUID = String(stored.KUGOU_API_GUID);
    if (stored.KUGOU_API_MID) cookiePatch.KUGOU_API_MID = String(stored.KUGOU_API_MID);
    if (stored.KUGOU_API_DEV) cookiePatch.KUGOU_API_DEV = String(stored.KUGOU_API_DEV);
    if (stored.KUGOU_API_MAC) cookiePatch.KUGOU_API_MAC = String(stored.KUGOU_API_MAC);
    if (stored.KUGOU_API_WEBGL) cookiePatch.KUGOU_API_WEBGL = String(stored.KUGOU_API_WEBGL);
    const kuGoo = stored.KuGoo || buildKuGooCookieValue(cookiePatch);
    if (kuGoo) cookiePatch.KuGoo = kuGoo;
    try {
      await setBrowserCookies("https://www.kugou.com/", cookiePatch);
      await setBrowserCookies("https://m.kugou.com/", cookiePatch);
    } catch (_) {
      return false;
    }
    clearCookieCache();
    return true;
  }
  async function ensureKGCookie() {
    clearCookieCache();
    let header = await getKGCookie2();
    if (kgCookieUserId(header) && kgCookieToken(header)) return header;
    const restored = await restoreKGLoginPersistIfNeeded();
    if (!restored) return header;
    clearCookieCache();
    return getKGCookie2();
  }
  async function persistKGLoginCookies(patch) {
    const kuGoo = buildKuGooCookieValue(patch);
    const cookiePatch = Object.assign(
      {},
      buildKGDeviceCookiePatch(await getKGDeviceIdentity()),
      patch || {}
    );
    if (kuGoo && !cookiePatch.KuGoo) cookiePatch.KuGoo = kuGoo;
    try {
      await setBrowserCookies("https://www.kugou.com/", cookiePatch);
      await setBrowserCookies("https://m.kugou.com/", cookiePatch);
    } catch (_) {
    }
    await saveProviderCookie("kg", cookiePatch);
    await saveKGLoginPersist(cookiePatch);
  }
  var KG_TRACKER_CLIENTVER = 11430;
  var KG_SONG_PAGE_ID = 967177915;
  var KG_SONG_PPID = "356753938,823673182,967485191";
  var KG_SONG_PID = 411;
  var KG_WEB_CLIENTVER = KG_ANDROID_CLIENTVER;
  var KG_SRCAPPID = 2919;
  var KG_QR_KEY_APPID = 1001;
  var KG_ANDROID_SIGN_SALT = "LnT6xpN3khm36zse0QzvmgTZ3waWdRSA";
  var KG_CLOUDLIST_GATEWAY = "https://gateway.kugou.com";
  var KG_CLOUDLIST_ROUTER = { "x-router": "cloudlist.service.kugou.com" };
  var KG_PRODUCT_VIP_TYPE = { tvip: 6, vip: 6, svip: 33, qvip: 6, dvip: 6, mvip: 3 };
  var KG_TRACKER_SECRET = "185672dd44712f60bb1736df5a377e82";
  var KG_SESSION_CACHE_TTL_MS = 5 * 60 * 1e3;
  var KG_PLAY_URL_CACHE_TTL_MS = 4 * 60 * 1e3;
  var KG_VIP_STORAGE_TTL_MS = 6 * 60 * 60 * 1e3;
  var KG_AUTH_REFRESH_TTL_MS = 50 * 60 * 1e3;
  var KG_VIP_TOKEN_REFRESH_INTERVAL_MS = 5 * 60 * 1e3;
  var kgVipTokenRefreshAt = 0;
  var KG_USER_VIP_PROBE_INTERVAL_MS = 5 * 60 * 1e3;
  var KG_CONCEPT_CLAIM_INTERVAL_MS = 10 * 60 * 1e3;
  var KG_AUTH_REFRESH_BASE_DEADLINE_MS = 8e3;
  var KG_LOGIN_AES_KEY = "c24f74ca2820225badc01946dba4fdf7";
  var KG_LOGIN_AES_IV = "adc01946dba4fdf7";
  var KG_LITE_T2_KEY = "fd14b35e3f81af3817a20ae7adae7020";
  var KG_LITE_T2_IV = "17a20ae7adae7020";
  var KG_LITE_T1_KEY = "5e4ef500e9597fe004bd09a46d8add98";
  var KG_LITE_T1_IV = "04bd09a46d8add98";
  var KG_RSA_MODULUS = BigInt(
    "0xc40a2d0da76511f3bb1cc2bbd3afbd8bea83b4d6b05b6c13eb8920c53f1af7679b32ba0d0edb843240ef1b836efed3ee240734c14c1399fd6594d16af22f52525d14d72e0155c6dcc8638d4f7bb94f3a0b1f4c29f991972f2a160a25eb0a9e724336be7f69bbd319ffab1c6dd8470b021dc434f3faba89f4a2a01b33bdbdd08b"
  );
  var KG_RSA_EXP = BigInt(65537);
  var KG_RSA_KEY_BYTES = 128;
  var kgMidCache = "";
  var kgDeviceCache = null;
  var kgPlatformMigrationPromise = null;
  var kgSessionCache = { key: "", at: 0, session: null };
  var kgVipSessionCache = {
    userId: "",
    vipType: 0,
    vipToken: "",
    vipLabel: "",
    expireTime: "",
    isVip: false,
    appToken: "",
    sourceToken: "",
    authAt: 0,
    at: 0
  };
  var kgAuthRefreshPromise = null;
  var kgPlayUrlCache = /* @__PURE__ */ new Map();
  function md5(text) {
    return crypto_es_default.MD5(String(text || "")).toString();
  }
  function kgRandomString(len) {
    const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
    let out = "";
    for (let i = 0; i < (len || 16); i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    return out;
  }
  function kgRandomHex(len) {
    const alphabet = "0123456789ABCDEF";
    let out = "";
    for (let i = 0; i < (len || 16); i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    return out;
  }
  function buildKGLiteDeviceIdentity() {
    const guid = (() => {
      var _a;
      try {
        if ((_a = globalThis.crypto) == null ? void 0 : _a.randomUUID) return globalThis.crypto.randomUUID().replace(/-/g, "").toUpperCase();
      } catch (_) {
      }
      return `${kgRandomHex(8)}-${kgRandomHex(4)}-4${kgRandomHex(3)}-${kgRandomHex(4)}-${kgRandomHex(12)}`.replace(/-/g, "");
    })();
    const mid = BigInt(`0x${md5(guid)}`).toString(10);
    const mac = Array.from({ length: 6 }, () => kgRandomHex(2)).join(":");
    return {
      platform: KG_PLATFORM,
      guid,
      mid,
      dev: kgRandomHex(10),
      mac,
      webgl: BigInt(`0x${kgRandomHex(16)}`).toString(10)
    };
  }
  async function loadKGDeviceIdentity() {
    if (kgDeviceCache) return kgDeviceCache;
    try {
      const stored = await accountChrome.storage.local.get([KG_DEVICE_STORAGE_KEY]);
      const candidate = stored && stored[KG_DEVICE_STORAGE_KEY];
      if (candidate && candidate.guid && candidate.mid && candidate.dev && candidate.mac && candidate.webgl) {
        kgDeviceCache = { ...candidate, platform: KG_PLATFORM };
        return kgDeviceCache;
      }
    } catch (_) {
    }
    kgDeviceCache = buildKGLiteDeviceIdentity();
    try {
      await accountChrome.storage.local.set({ [KG_DEVICE_STORAGE_KEY]: kgDeviceCache });
    } catch (_) {
    }
    return kgDeviceCache;
  }
  async function getKGDeviceIdentity(cookieHeader) {
    await ensureKGLitePlatformMigration();
    const device = await loadKGDeviceIdentity();
    const parsed = parseCookieString(cookieHeader || "");
    return {
      platform: KG_PLATFORM,
      guid: String(parsed.KUGOU_API_GUID || device.guid),
      mid: String(parsed.KUGOU_API_MID || device.mid),
      dev: String(parsed.KUGOU_API_DEV || device.dev),
      mac: String(parsed.KUGOU_API_MAC || device.mac),
      webgl: String(parsed.KUGOU_API_WEBGL || device.webgl)
    };
  }
  function buildKGDeviceCookiePatch(device) {
    return {
      KUGOU_API_PLATFORM: device.platform,
      KUGOU_API_GUID: device.guid,
      KUGOU_API_MID: device.mid,
      KUGOU_API_DEV: device.dev,
      KUGOU_API_MAC: device.mac,
      KUGOU_API_WEBGL: device.webgl
    };
  }
  var KG_COOKIE_URLS = ["https://www.kugou.com/", "https://m.kugou.com/", "https://kugou.com/"];
  var KG_LEGACY_COOKIE_KEYS = [
    "userid",
    "token",
    "KugooID",
    "KuGoo",
    "Kugoo",
    "NickName",
    "nickname",
    "dfid",
    "DFID",
    "KToken",
    "t",
    "t1",
    "KugooPwd",
    "vip_type",
    "vip_token",
    "VIPType",
    "VipType",
    "musicvip",
    "MusicPack",
    "musicpack",
    "is_vip",
    "IsVIP",
    "isVIP",
    "su_vip",
    "m_type",
    "y_type",
    "music_vip",
    "VipLevel",
    "vip_level",
    "vip_endtime",
    "vip_end_time",
    "su_vip_end_time",
    "m_end_time"
  ];
  async function clearLegacyKugouPlatformSession() {
    try {
      await Promise.all(KG_COOKIE_URLS.flatMap((url) => KG_LEGACY_COOKIE_KEYS.map((name) => accountChrome.cookies.remove({ url, name }).catch(() => null))));
    } catch (_) {
    }
    try {
      await accountChrome.storage.local.remove([
        KG_LOGIN_STORAGE_KEY,
        KG_DEVICE_STORAGE_KEY,
        "kgMid",
        "kgVipSession",
        "foliaBridgeKgCookie"
      ]);
    } catch (_) {
    }
    try {
      [
        "online_provider:kugou:cookie",
        "online_provider:kugou:token",
        "online_provider:kugou:userid",
        "online_provider:kugou:dfid",
        "online_provider:kugou:vip_token",
        "online_provider:kugou:vip_type"
      ].forEach((key) => localStorage.removeItem(key));
    } catch (_) {
    }
    clearCookieCache();
    kgMidCache = "";
    kgDeviceCache = null;
    kgSessionCache = { key: "", at: 0, session: null };
    kgVipSessionCache = {
      userId: "",
      vipType: 0,
      vipToken: "",
      vipLabel: "",
      expireTime: "",
      isVip: false,
      appToken: "",
      sourceToken: "",
      authAt: 0,
      at: 0
    };
    kgAuthRefreshPromise = null;
    kgVipTokenRefreshAt = 0;
    kgPlayUrlCache.clear();
  }
  async function ensureKGLitePlatformMigration() {
    if (kgPlatformMigrationPromise) return kgPlatformMigrationPromise;
    kgPlatformMigrationPromise = (async () => {
      try {
        const stored = await accountChrome.storage.local.get([KG_PLATFORM_MIGRATION_KEY]);
        if (stored && stored[KG_PLATFORM_MIGRATION_KEY] === KG_PLATFORM_MIGRATION_VERSION) return;
      } catch (_) {
        try {
          if (localStorage.getItem(KG_PLATFORM_MIGRATION_KEY) === KG_PLATFORM_MIGRATION_VERSION) return;
        } catch (_2) {
        }
      }
      noteLibraryStep("kugou", "platform:migration:start", { from: "legacy", to: KG_PLATFORM });
      await clearLegacyKugouPlatformSession();
      try {
        await accountChrome.storage.local.set({ [KG_PLATFORM_MIGRATION_KEY]: KG_PLATFORM_MIGRATION_VERSION });
      } catch (_) {
        try {
          localStorage.setItem(KG_PLATFORM_MIGRATION_KEY, KG_PLATFORM_MIGRATION_VERSION);
        } catch (_2) {
        }
      }
      noteLibraryStep("kugou", "platform:migration:done", { platform: KG_PLATFORM });
    })().finally(() => {
      kgPlatformMigrationPromise = null;
    });
    return kgPlatformMigrationPromise;
  }
  async function getKGCookie2() {
    await ensureKGLitePlatformMigration();
    return getKGCookie();
  }
  function kgModPow(base, exp, mod) {
    let result = BigInt(1);
    let b = base % mod;
    let e = exp;
    while (e > BigInt(0)) {
      if (e % BigInt(2) === BigInt(1)) result = result * b % mod;
      b = b * b % mod;
      e /= BigInt(2);
    }
    return result;
  }
  function kgAesEncryptHex(data, key, iv) {
    const text = typeof data === "object" ? JSON.stringify(data) : String(data || "");
    const encrypted = crypto_es_default.AES.encrypt(
      crypto_es_default.enc.Utf8.parse(text),
      crypto_es_default.enc.Utf8.parse(key),
      { iv: crypto_es_default.enc.Utf8.parse(iv), mode: crypto_es_default.mode.CBC, padding: crypto_es_default.pad.Pkcs7 }
    );
    return crypto_es_default.enc.Hex.stringify(encrypted.ciphertext);
  }
  function kgAesEncryptParams(data) {
    const tempKey = kgRandomString(16);
    const key = md5(tempKey).substring(0, 32);
    const iv = key.substring(16);
    return { str: kgAesEncryptHex(data == null ? {} : data, key, iv), key: tempKey };
  }
  function kgAesDecryptParams(hex, tempKey) {
    const key = md5(String(tempKey || "")).substring(0, 32);
    const iv = key.substring(16);
    const cipherParams = crypto_es_default.lib.CipherParams.create({ ciphertext: crypto_es_default.enc.Hex.parse(String(hex || "")) });
    const decrypted = crypto_es_default.AES.decrypt(cipherParams, crypto_es_default.enc.Utf8.parse(key), {
      iv: crypto_es_default.enc.Utf8.parse(iv),
      mode: crypto_es_default.mode.CBC,
      padding: crypto_es_default.pad.Pkcs7
    });
    const text = decrypted.toString(crypto_es_default.enc.Utf8);
    try {
      return JSON.parse(text);
    } catch (_) {
      return text;
    }
  }
  function kgRsaEncryptRaw(data) {
    const text = typeof data === "object" ? JSON.stringify(data) : String(data || "");
    const bytes = new TextEncoder().encode(text);
    if (bytes.length > KG_RSA_KEY_BYTES) throw new Error("KG_RSA_OVERFLOW");
    const padded = new Uint8Array(KG_RSA_KEY_BYTES);
    padded.set(bytes);
    let x = BigInt(0);
    for (let i = 0; i < padded.length; i++) x = (x << BigInt(8)) + BigInt(padded[i]);
    const y = kgModPow(x, KG_RSA_EXP, KG_RSA_MODULUS);
    return y.toString(16).padStart(KG_RSA_KEY_BYTES * 2, "0");
  }
  function buildKGAuthHeaders(token) {
    token = String(token || "").trim();
    if (!token) return {};
    return { Authorization: `KugooToken ${token}` };
  }
  async function loadKGVipSessionCache(userId) {
    userId = String(userId || "").trim();
    if (!userId) return null;
    if (kgVipSessionCache.userId === userId && Date.now() - kgVipSessionCache.at < KG_VIP_STORAGE_TTL_MS) {
      return kgVipSessionCache;
    }
    try {
      const stored = await accountChrome.storage.local.get(["kgVipSession"]);
      const data = stored && stored.kgVipSession;
      if (data && String(data.userId || "") === userId && Date.now() - Number(data.at || 0) < KG_VIP_STORAGE_TTL_MS) {
        kgVipSessionCache = {
          userId,
          vipType: Number(data.vipType) || 0,
          vipToken: String(data.vipToken || ""),
          vipLabel: String(data.vipLabel || ""),
          expireTime: String(data.expireTime || ""),
          appToken: String(data.appToken || ""),
          sourceToken: String(data.sourceToken || ""),
          authAt: Number(data.authAt) || 0,
          isVip: !!data.isVip,
          at: Number(data.at) || Date.now()
        };
        return kgVipSessionCache;
      }
    } catch (_) {
    }
    return null;
  }
  async function clearKGVipAppToken(userId) {
    userId = String(userId || "").trim();
    if (!userId) return;
    const prev = await loadKGVipSessionCache(userId);
    if (!prev || !prev.appToken) return;
    const next = Object.assign({}, prev, { appToken: "", sourceToken: "", authAt: 0, at: Date.now() });
    kgVipSessionCache = next;
    try {
      await accountChrome.storage.local.set({ kgVipSession: next });
    } catch (_) {
    }
  }
  async function saveKGVipSessionCache(userId, patch) {
    userId = String(userId || "").trim();
    if (!userId || !patch) return;
    const prev = await loadKGVipSessionCache(userId) || {
      userId,
      vipType: 0,
      vipToken: "",
      vipLabel: "",
      expireTime: "",
      isVip: false,
      appToken: "",
      sourceToken: "",
      authAt: 0,
      at: 0
    };
    const next = {
      userId,
      vipType: Number(patch.vipType) || prev.vipType || 0,
      vipToken: String(patch.vipToken != null && patch.vipToken !== "" ? patch.vipToken : prev.vipToken || ""),
      vipLabel: String(patch.vipLabel || prev.vipLabel || ""),
      expireTime: String(patch.expireTime || prev.expireTime || ""),
      appToken: String(patch.appToken != null && patch.appToken !== "" ? patch.appToken : prev.appToken || ""),
      sourceToken: String(patch.sourceToken != null ? patch.sourceToken : prev.sourceToken || ""),
      authAt: Number(patch.authAt) || prev.authAt || 0,
      isVip: !!(patch.isVip || prev.isVip || Number(patch.vipType) > 0 || prev.vipToken || patch.vipToken),
      at: Date.now()
    };
    if (!next.isVip && next.vipToken) next.isVip = true;
    if (next.isVip && !next.vipType) next.vipType = 6;
    if (next.isVip && !next.vipLabel) next.vipLabel = "VIP";
    kgVipSessionCache = next;
    try {
      await accountChrome.storage.local.set({ kgVipSession: next });
    } catch (_) {
    }
    return next;
  }
  async function syncKGVipCacheWithCookie(cookieHeader) {
    const userId = kgCookieUserId(cookieHeader);
    const cookieToken = kgCookieWebToken(cookieHeader) || kgCookieToken(cookieHeader);
    if (!userId || !cookieToken) return null;
    const cached = await loadKGVipSessionCache(userId);
    if (!cached) return null;
    if (cached.sourceToken && cached.sourceToken !== cookieToken && cached.appToken && cached.appToken !== cookieToken) {
      await clearKGVipAppToken(userId);
      return loadKGVipSessionCache(userId);
    }
    return cached;
  }
  function harvestKGVipToken(payload, depth) {
    if (!payload || depth > 4) return "";
    if (typeof payload === "string") return "";
    if (Array.isArray(payload)) {
      for (const item of payload) {
        const hit = harvestKGVipToken(item, (depth || 0) + 1);
        if (hit) return hit;
      }
      return "";
    }
    if (typeof payload !== "object") return "";
    const direct = String(
      payload.vip_token || payload.vipToken || payload.VipToken || payload.viptoken || payload.VIPToken || payload.vip_key || ""
    ).trim();
    if (direct) return direct;
    for (const key of ["data", "info", "user_vip", "userVip", "vip", "detail", "result"]) {
      if (payload[key]) {
        const hit = harvestKGVipToken(payload[key], (depth || 0) + 1);
        if (hit) return hit;
      }
    }
    return "";
  }
  async function enrichKGCookieHeader(cookieHeader, opts) {
    opts = opts || {};
    cookieHeader = String(cookieHeader || "");
    const userId = kgCookieUserId(cookieHeader);
    const fromCookieToken = kgCookieWebToken(cookieHeader) || kgCookieToken(cookieHeader);
    const fromCookieVipToken = kgCookieVipToken(cookieHeader);
    const fromCookieVipType = kgCookieVipType(cookieHeader);
    const cached = userId ? await syncKGVipCacheWithCookie(cookieHeader) : null;
    const appToken = cached && cached.appToken || "";
    const preferApp = !!opts.preferAppToken;
    const token = preferApp && appToken ? appToken : fromCookieToken;
    const vipToken = fromCookieVipToken || cached && cached.vipToken || "";
    const vipType = fromCookieVipType || cached && cached.vipType || 0;
    const parts = [];
    const devicePatch = buildKGDeviceCookiePatch(await getKGDeviceIdentity(cookieHeader));
    Object.entries(devicePatch).forEach(([key, value]) => {
      if (!new RegExp(`(?:^|;)\\s*${key}=`, "i").test(cookieHeader)) parts.push(`${key}=${value}`);
    });
    if (userId && !/(?:^|;\s*)userid=/i.test(cookieHeader)) parts.push(`userid=${userId}`);
    if (userId && !/(?:^|;\s*)KugooID=/i.test(cookieHeader)) parts.push(`KugooID=${userId}`);
    if (token) {
      parts.push(`token=${token}`);
      parts.push(`t=${token}`);
    }
    if (vipToken) parts.push(`vip_token=${vipToken}`);
    if (vipType > 0) parts.push(`vip_type=${vipType}`);
    return parts.length ? `${cookieHeader}${cookieHeader ? "; " : ""}${parts.join("; ")}` : cookieHeader;
  }
  async function refreshKGLoginByToken(cookieHeader) {
    cookieHeader = String(cookieHeader || "");
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieWebToken(cookieHeader) || kgCookieToken(cookieHeader);
    if (!userId || !token) return null;
    const dateNow = Date.now();
    const clienttime = Math.floor(dateNow / 1e3);
    let encryptParams;
    let bodyData;
    try {
      encryptParams = kgAesEncryptParams({});
      const device = await getKGDeviceIdentity(cookieHeader);
      const cookie = parseCookieString(cookieHeader);
      const t2 = kgAesEncryptHex(
        `${device.guid}|0f607264fc6318a92b9e13c65db7cd3c|${device.mac}|${device.dev}|${dateNow}`,
        KG_LITE_T2_KEY,
        KG_LITE_T2_IV
      );
      const t1 = kgAesEncryptHex(
        `${cookie.t1 || ""}|${dateNow}`,
        KG_LITE_T1_KEY,
        KG_LITE_T1_IV
      );
      bodyData = {
        dfid: kgCookieDfid(cookieHeader) || "-",
        p3: kgAesEncryptHex({ clienttime, token }, KG_LOGIN_AES_KEY, KG_LOGIN_AES_IV),
        plat: 1,
        t1,
        t2,
        t3: "MCwwLDAsMCwwLDAsMCwwLDA=",
        pk: kgRsaEncryptRaw({ clienttime_ms: dateNow, key: encryptParams.key }),
        params: encryptParams.str,
        userid: userId,
        clienttime_ms: dateNow,
        dev: device.dev
      };
    } catch (_) {
      return null;
    }
    const bases = [
      { base: "https://gateway.kugou.com", headers: { "x-router": "login.user.kugou.com" } },
      { base: "http://login.user.kugou.com", headers: {} }
    ];
    for (const entry of bases) {
      const base = entry.base;
      const refreshStartedAt = Date.now();
      const refreshHost = (() => {
        try {
          return new URL(base).host;
        } catch (_) {
          return base;
        }
      })();
      noteLibraryStep("kugou", "auth:refresh:request", { host: refreshHost });
      try {
        const body = await Promise.race([
          kgPostAndroidSigned(base, "/v5/login_by_token", cookieHeader, bodyData, {}, entry.headers, { preferAppToken: false }),
          new Promise((resolve) => setTimeout(() => resolve(null), KG_AUTH_REFRESH_BASE_DEADLINE_MS))
        ]);
        if (!body) {
          noteLibraryStep("kugou", "auth:refresh:timeout", { host: refreshHost, ms: Date.now() - refreshStartedAt });
          continue;
        }
        const bodyStatus = Number(body && body.status) || 0;
        noteLibraryStep("kugou", "auth:refresh:attempt", {
          host: refreshHost,
          ms: Date.now() - refreshStartedAt,
          status: bodyStatus,
          errCode: Number(body && (body.error_code || body.errcode)) || void 0
        });
        if (!body || bodyStatus !== 1) continue;
        let data = body.data || {};
        if (data.secu_params) {
          const decrypted = kgAesDecryptParams(data.secu_params, encryptParams.key);
          if (decrypted && typeof decrypted === "object") {
            data = Object.assign({}, data, decrypted);
            noteLibraryStep("kugou", "auth:refresh:secu", { kind: "object", keys: Object.keys(decrypted).slice(0, 16).join(",") });
          } else if (typeof decrypted === "string" && decrypted) {
            data.token = decrypted;
            noteLibraryStep("kugou", "auth:refresh:secu", { kind: "string" });
          } else {
            noteLibraryStep("kugou", "auth:refresh:secu", { kind: "failed" });
          }
        } else {
          noteLibraryStep("kugou", "auth:refresh:secu", {
            kind: "absent",
            keys: Object.keys(data).slice(0, 16).join(",")
          });
        }
        const nextToken = String(data.token || data.t || "").trim();
        const vipToken = String(data.vip_token || data.vipToken || "").trim();
        const vipType = Number(data.vip_type || data.vipType || 0) || 0;
        const isVipFlag = data.is_vip === true || Number(data.is_vip) === 1 || Number(data.svip_level) > 0 || Number(data.su_vip_end_time) > Date.now() || Number(data.vip_begin_time) > 0 && Number(data.m_end_time || data.vip_end_time || data.su_vip_end_time || 0) > Date.now();
        const effectiveVipType = vipType || (vipToken ? 6 : isVipFlag ? 6 : 0);
        let conceptVipType = 0;
        if (!vipToken && effectiveVipType === 0) {
          try {
            conceptVipType = kgConceptVipTypeOf(await getKGYouthUnionVip(cookieHeader));
          } catch (error) {
            noteLibraryStep("kugou", "auth:refresh:concept-vip:error", { message: error instanceof Error ? error.message : String(error) });
          }
        }
        const resolvedVipType = effectiveVipType || conceptVipType;
        if (!resolvedVipType && !vipToken) {
          noteLibraryStep("kugou", "auth:refresh:concept-vip:miss", {
            hasVipToken: !!vipToken,
            vipFlag: isVipFlag,
            conceptVipType
          });
        }
        if (!nextToken && !vipToken) continue;
        try {
          const cookiePatch = {};
          if (data.t1) cookiePatch.t1 = String(data.t1);
          if (vipToken) cookiePatch.vip_token = vipToken;
          if (vipType) cookiePatch.vip_type = String(vipType);
          if (Object.keys(cookiePatch).length) await setBrowserCookies("https://www.kugou.com/", cookiePatch);
        } catch (_) {
        }
        await saveKGVipSessionCache(userId, {
          appToken: nextToken || "",
          sourceToken: token,
          vipToken,
          vipType: resolvedVipType,
          isVip: !!(resolvedVipType > 0 || vipToken || isVipFlag),
          vipLabel: resolvedVipType === 33 || resolvedVipType === 4 ? "超级VIP" : resolvedVipType ? "VIP" : "",
          authAt: Date.now()
        });
        noteLibraryStep("kugou", "auth:refresh:ok", {
          host: refreshHost,
          hasVipToken: !!vipToken,
          vipType: resolvedVipType,
          vipFlag: isVipFlag,
          conceptVipType,
          dataKeys: Object.keys(data || {}).slice(0, 20).join(",")
        });
        return {
          token: nextToken || token,
          vipToken,
          vipType,
          userId: String(data.userid || userId),
          raw: data
        };
      } catch (error) {
        noteLibraryStep("kugou", "auth:refresh:error", {
          host: refreshHost,
          ms: Date.now() - refreshStartedAt,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
    noteLibraryStep("kugou", "auth:refresh:fail");
    return null;
  }
  async function ensureKGAndroidAuth(cookieHeader, opts) {
    opts = opts || {};
    cookieHeader = String(cookieHeader || "");
    const userId = kgCookieUserId(cookieHeader);
    const cookieToken = kgCookieWebToken(cookieHeader) || kgCookieToken(cookieHeader);
    if (!userId || !cookieToken) {
      return { cookieHeader, vipToken: "", token: "", refreshed: false, hasAppToken: false };
    }
    await syncKGVipCacheWithCookie(cookieHeader);
    const cached = await loadKGVipSessionCache(userId);
    const vipToken = resolveKGEffectiveVipToken(cookieHeader, cached);
    const appToken = cached && cached.appToken || "";
    const sourceOk = !cached || !cached.sourceToken || cached.sourceToken === cookieToken;
    const authFresh = cached && cached.authAt && Date.now() - Number(cached.authAt) < KG_AUTH_REFRESH_TTL_MS;
    const preferApp = !!opts.requireAppToken || !!opts.preferAppToken;
    if (!opts.force && preferApp && appToken && sourceOk && (authFresh || !!vipToken)) {
      const enriched2 = await enrichKGCookieHeader(cookieHeader, { preferAppToken: true });
      return {
        cookieHeader: enriched2,
        vipToken,
        token: appToken,
        refreshed: false,
        hasAppToken: true
      };
    }
    if (!opts.force && !preferApp) {
      const enriched2 = await enrichKGCookieHeader(cookieHeader, { preferAppToken: false });
      return { cookieHeader: enriched2, vipToken, token: cookieToken, refreshed: false, hasAppToken: !!appToken };
    }
    if (!kgAuthRefreshPromise) {
      kgAuthRefreshPromise = refreshKGLoginByToken(cookieHeader).finally(() => {
        kgAuthRefreshPromise = null;
      });
    }
    const refreshed = await kgAuthRefreshPromise;
    const nextCached = await loadKGVipSessionCache(userId);
    const nextApp = nextCached && nextCached.appToken || "";
    const enriched = await enrichKGCookieHeader(cookieHeader, {
      preferAppToken: !!nextApp
    });
    return {
      cookieHeader: enriched,
      vipToken: resolveKGEffectiveVipToken(enriched, nextCached),
      token: nextApp || cookieToken,
      refreshed: !!refreshed,
      hasAppToken: !!nextApp,
      auth: refreshed
    };
  }
  function resolveKGEffectiveVipToken(cookieHeader, cached) {
    return kgCookieVipToken(cookieHeader) || cached && cached.vipToken || "";
  }
  function buildKGRequestHeaders(cookieHeader, token) {
    return Object.assign(
      { Cookie: cookieHeader || "" },
      buildKGAuthHeaders(token || kgCookieToken(cookieHeader))
    );
  }
  function mapKGUserCenterVipType(vipTypeRaw) {
    const t = Number(vipTypeRaw) || 0;
    if (t === 4) return 33;
    if (t === 7) return 3;
    if (t === 2) return 6;
    return t;
  }
  function kgConceptVipTypeOf(body) {
    const data = body && body.data || body || {};
    const direct = Number(data.vip_type || data.vipType || 0) || 0;
    if (direct > 0) return mapKGUserCenterVipType(direct);
    if (data.is_vip === true || Number(data.is_vip) === 1) return 6;
    const business = Array.isArray(data.busi_vip) ? data.busi_vip : [];
    return business.some((entry) => Number(entry && (entry.is_vip || entry.vip_type)) > 0) ? 6 : 0;
  }
  function kgApiBodyOk(body) {
    if (!body || typeof body !== "object") return false;
    if (Number(body.status) === 1) return true;
    if (Number(body.error_code) === 0 && body.data) return true;
    if (Number(body.errcode) === 0 && body.data) return true;
    return !!(body.data && typeof body.data === "object" && (body.userid || body.data.userid || body.data.vip_type != null));
  }
  function parseKGUserCenterVipEnd(data) {
    const raw = data.vip_endtime || data.vip_end_time || data.su_vip_end_time || data.m_end_time || "";
    if (!raw) return { endMs: 0, hasEnd: false };
    const num = Number(raw);
    if (Number.isFinite(num) && num > 0) {
      return { endMs: num > 1e11 ? num : num * 1e3, hasEnd: true };
    }
    const endMs = Date.parse(String(raw).replace(/-/g, "/"));
    return { endMs: Number.isFinite(endMs) ? endMs : 0, hasEnd: Number.isFinite(endMs) };
  }
  function formatKGExpireTime(endMs) {
    if (!endMs || endMs <= 0) return "";
    return new Date(endMs).toISOString().slice(0, 19).replace("T", " ");
  }
  function parseKGUserCenterVip(data) {
    if (!data || typeof data !== "object") {
      return { vipType: 0, isVip: false, vipLabel: "", expireTime: "" };
    }
    const extracted = extractKGVipFromPayload(data);
    const meta = resolveKGVipMeta(data);
    let vipType = Number(extracted.vipType) || 0;
    let isVip = !!(extracted.isVip || meta.vipLabel);
    let vipLabel = meta.vipLabel || "";
    let expireTime = meta.expireTime || "";
    if (!isVip) {
      let vipTypeRaw = Number(data.vip_type || data.vipType || 0) || 0;
      if (!vipTypeRaw) {
        if (Number(data.su_vip) > 0) vipTypeRaw = 4;
        else if (Number(data.m_type) > 0) vipTypeRaw = 7;
        else if (Number(data.y_type) > 0 || Number(data.music_vip) > 0) vipTypeRaw = 2;
        else if (Number(data.is_vip) === 1 || Number(data.MusicPack) === 1) vipTypeRaw = 2;
      }
      const mapped = mapKGUserCenterVipType(vipTypeRaw);
      const { endMs, hasEnd } = parseKGUserCenterVipEnd(data);
      if (vipTypeRaw > 0 && (!hasEnd || endMs > Date.now())) {
        isVip = true;
        vipType = Math.max(vipType, mapped || 6);
        expireTime = expireTime || formatKGExpireTime(endMs);
        if (!vipLabel) {
          if (vipTypeRaw === 4) vipLabel = "超级VIP";
          else if (vipTypeRaw === 7) vipLabel = "音乐包";
          else if (vipTypeRaw === 2) vipLabel = "豪华VIP";
          else vipLabel = "VIP";
        }
      }
    }
    if (isVip && !vipType) vipType = 6;
    if (isVip && !vipLabel) vipLabel = "VIP";
    return { vipType, isVip, vipLabel, expireTime };
  }
  function parseKGUserCenterBody(body) {
    if (!kgApiBodyOk(body)) return null;
    const data = body.data || body;
    if (!data || typeof data !== "object") return null;
    const vip = parseKGUserCenterVip(data);
    return {
      ...vip,
      nickname: stripKGHighlightHtml(data.nickname || data.nick_name || data.username || ""),
      avatar: normalizeKGCover(data.pic || data.user_pic || data.avatar || "", 180),
      detail: data
    };
  }
  function signatureKGAndroidParams(params, data) {
    const paramsString = Object.keys(params).sort().map((key) => `${key}=${typeof params[key] === "object" ? JSON.stringify(params[key]) : params[key]}`).join("");
    return md5(`${KG_ANDROID_SIGN_SALT}${paramsString}${data || ""}${KG_ANDROID_SIGN_SALT}`);
  }
  var KG_WEB_SIGN_SALT = "NVPh5oo715z5DIWAeQlhMDsWXXQV4hwt";
  function signatureKGWebParams(params) {
    const paramsString = Object.keys(params).map((key) => `${key}=${params[key]}`).sort().join("");
    return md5(`${KG_WEB_SIGN_SALT}${paramsString}${KG_WEB_SIGN_SALT}`);
  }
  function buildKGLeanCookie(cookieHeader) {
    const parsed = parseCookieString(cookieHeader);
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader) || "-";
    const vipToken = kgCookieVipToken(cookieHeader);
    const parts = [];
    if (userId) {
      parts.push(`userid=${userId}`);
      parts.push(`KugooID=${userId}`);
    }
    if (token) {
      parts.push(`token=${token}`);
      parts.push(`t=${token}`);
    }
    if (dfid && dfid !== "-") parts.push(`dfid=${dfid}`);
    if (vipToken) parts.push(`vip_token=${vipToken}`);
    if (parsed.t1) parts.push(`t1=${parsed.t1}`);
    ["KUGOU_API_PLATFORM", "KUGOU_API_GUID", "KUGOU_API_MID", "KUGOU_API_DEV", "KUGOU_API_MAC", "KUGOU_API_WEBGL"].forEach((key) => {
      if (parsed[key]) parts.push(`${key}=${parsed[key]}`);
    });
    return parts.join("; ");
  }
  async function kgFetchAndroidSigned(baseURL, urlPath, cookieHeader, extraParams, extraHeaders, opts) {
    opts = opts || {};
    extraParams = extraParams || {};
    extraHeaders = extraHeaders || {};
    cookieHeader = await enrichKGCookieHeader(cookieHeader, opts);
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if (!userId || !token) return null;
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader) || "-";
    const clienttime = Math.floor(Date.now() / 1e3);
    const leanCookie = buildKGLeanCookie(cookieHeader);
    const params = Object.assign({
      dfid,
      mid,
      uuid: "-",
      appid: KG_ANDROID_APPID,
      clientver: KG_ANDROID_CLIENTVER,
      clienttime,
      token,
      userid: userId
    }, extraParams);
    params.signature = signatureKGAndroidParams(params);
    const qs = Object.keys(params).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join("&");
    const url = `${String(baseURL || "").replace(/\/$/, "")}${urlPath.startsWith("/") ? urlPath : `/${urlPath}`}?${qs}`;
    return kgFetchJSON(url, {
      mobile: true,
      referer: "https://www.kugou.com/",
      headers: Object.assign({
        Cookie: leanCookie,
        "User-Agent": KG_ANDROID_UA,
        dfid: String(dfid),
        clienttime: String(clienttime),
        mid: String(mid),
        "kg-rc": "1",
        "kg-thash": "5d816a0",
        "kg-rec": "1",
        "kg-rf": "B9EDA08A64250DEFFBCADDEE00F8F25F"
      }, buildKGAuthHeaders(token), extraHeaders)
    });
  }
  async function kgPostAndroidSigned(baseURL, urlPath, cookieHeader, bodyData, extraParams, extraHeaders, opts) {
    opts = opts || {};
    extraParams = extraParams || {};
    extraHeaders = extraHeaders || {};
    cookieHeader = await enrichKGCookieHeader(cookieHeader, opts);
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if ((!userId || !token) && !opts.allowAnonymous) return null;
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader) || "-";
    const clienttime = Math.floor(Date.now() / 1e3);
    const leanCookie = buildKGLeanCookie(cookieHeader);
    const bodyJson = bodyData === void 0 ? "" : opts.rawBody ? String(bodyData) : JSON.stringify(bodyData || {});
    const params = Object.assign({
      dfid,
      mid,
      uuid: "-",
      appid: KG_ANDROID_APPID,
      clientver: KG_ANDROID_CLIENTVER,
      clienttime,
      ...token ? { token } : {},
      ...userId ? { userid: userId } : {}
    }, extraParams);
    params.signature = signatureKGAndroidParams(params, bodyJson);
    const qs = Object.keys(params).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join("&");
    const url = `${String(baseURL || "").replace(/\/$/, "")}${urlPath.startsWith("/") ? urlPath : `/${urlPath}`}?${qs}`;
    const request = {
      mobile: true,
      method: "POST",
      referer: "https://www.kugou.com/",
      headers: Object.assign({
        Cookie: leanCookie,
        "User-Agent": KG_ANDROID_UA,
        "Content-Type": "application/json",
        dfid: String(dfid),
        clienttime: String(clienttime),
        mid: String(mid),
        "kg-rc": "1",
        "kg-thash": "5d816a0",
        "kg-rec": "1",
        "kg-rf": "B9EDA08A64250DEFFBCADDEE00F8F25F"
      }, buildKGAuthHeaders(token), extraHeaders),
      body: bodyJson
    };
    if (opts.responseBytes) return await kgFetchBytes(url, request);
    return kgFetchJSON(url, Object.assign({ trace: opts.trace }, request));
  }
  async function getKGYouthUnionVip(cookieHeader) {
    cookieHeader = cookieHeader || await getKGCookie2();
    noteLibraryStep("kugou", "youth:union:start");
    const body = await kgFetchAndroidSigned(
      "https://kugouvip.kugou.com",
      "/v1/get_union_vip",
      cookieHeader,
      {
        appid: KG_LITE_APPID,
        clientver: KG_LITE_CLIENTVER,
        busi_type: "concept",
        opt_product_types: "dvip,qvip",
        product_type: "svip"
      },
      {}
    );
    const unionData = body && body.data || {};
    noteLibraryStep("kugou", "youth:union:done", {
      status: body && body.status,
      errorCode: body && body.error_code,
      // 只记字段名不记值：概念版会员字段在不同版本里换过名字，报告要能看出实际下发的是哪些。
      dataKeys: Object.keys(unionData).slice(0, 20).join(","),
      busiVip: Array.isArray(unionData.busi_vip) ? unionData.busi_vip.length : 0
    });
    return body || { status: 0, error_code: 401, data: {} };
  }
  var kgFavoriteListIdCache = { key: "", listId: "", at: 0 };
  function kgCloudlistOk(body) {
    if (!body || typeof body !== "object") return false;
    const status = Number(body.status);
    const err = Number(body.error_code);
    if (status === 1) return true;
    if (err === 0 && status !== 0) return true;
    return false;
  }
  function extractKGCloudLists(body) {
    if (!body) return [];
    if (Array.isArray(body)) return body;
    if (Array.isArray(body.data)) return body.data;
    const data = body.data && typeof body.data === "object" ? body.data : null;
    const candidates = [
      data && data.info,
      data && data.files,
      data && data.songs,
      data && data.list,
      data && data.lists,
      data && data.playlist,
      data && data.playlists,
      data && data.list_info,
      data && data.listInfo,
      data && data.info_list,
      data && data.collection_list,
      data && data.collections,
      data && data.data && data.data.info,
      data && data.data && data.data.list,
      data && data.data && data.data.files,
      body.info,
      body.list,
      body.lists,
      body.files
    ];
    for (const item of candidates) {
      if (Array.isArray(item) && item.length) return item;
    }
    for (const item of candidates) {
      if (Array.isArray(item)) return item;
    }
    return [];
  }
  function kgPlaylistSongCount(item) {
    item = item || {};
    return Number(item.count || item.song_count || item.songcount || item.count_total || item.total || item.song_num || item.trackCount || item.track_count || 0) || 0;
  }
  function isKGFavoriteName(name) {
    return /我喜欢|默认收藏|红心|^favorite$/i.test(String(name || ""));
  }
  function scoreKGFavoriteList(item) {
    if (!item) return -1;
    const name = String(item.name || item.listname || item.specialname || item.list_name || "");
    const count = kgPlaylistSongCount(item);
    let score = 0;
    if (/^我喜欢$/i.test(name.trim())) score += 1e3;
    else if (/我喜欢/.test(name)) score += 800;
    else if (Number(item.is_favorite) === 1) score += 700;
    else if (Number(item.is_default) === 1) score += 500;
    else if (/默认收藏|红心|^favorite$/i.test(name)) score += 300;
    else if (String(kgPlaylistListId(item)) === "2" && Number(item.type) !== 1) score += 200;
    else return -1;
    score += Math.min(500, count);
    return score;
  }
  function pickKGFavoriteList(lists) {
    const arr = Array.isArray(lists) ? lists : [];
    let best = null;
    let bestScore = -1;
    arr.forEach((item) => {
      const score = scoreKGFavoriteList(item);
      if (score > bestScore) {
        best = item;
        bestScore = score;
      }
    });
    return best;
  }
  function kgPlaylistListId(item) {
    item = item || {};
    const direct = item.listid ?? item.list_id ?? item.global_list_id ?? item.listId;
    if (direct != null && String(direct).trim() !== "") return String(direct).trim();
    const globalId = String(item.global_collection_id || item.globalCollectionId || item.gid || "").trim();
    const m = globalId.match(/^collection_\d+_\d+_(\d+)_\d+$/i);
    if (m) return m[1];
    return "";
  }
  function kgPlaylistGlobalId(item) {
    item = item || {};
    return String(item.global_collection_id || item.globalCollectionId || item.gid || "").trim();
  }
  async function fetchKGFavoriteListId(cookieHeader, forceRefresh) {
    const cacheKey = buildKGSessionCacheKey(cookieHeader);
    if (!forceRefresh && kgFavoriteListIdCache.key === cacheKey && kgFavoriteListIdCache.listId && Date.now() - kgFavoriteListIdCache.at < KG_SESSION_CACHE_TTL_MS) {
      return kgFavoriteListIdCache.listId;
    }
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if (!userId || !token) return "";
    let listId = "";
    try {
      const fetched = await fetchKGUserPlaylistOfficial(cookieHeader, 1, 100);
      const fav = pickKGFavoriteList(fetched.lists || []);
      listId = String(kgPlaylistListId(fav) || "").trim();
    } catch (_) {
    }
    if (!listId) {
      for (const listType of [2, 0]) {
        try {
          const body = await kgPostAndroidSigned(
            "https://gateway.kugou.com",
            "/v7/get_all_list",
            cookieHeader,
            { userid: userId, token, total_ver: 979, type: listType, page: 1, pagesize: 50 },
            { plat: 1, userid: Number(userId) || userId, token },
            KG_CLOUDLIST_ROUTER
          );
          const fav = pickKGFavoriteList(extractKGCloudLists(body));
          listId = String(kgPlaylistListId(fav) || "").trim();
          if (listId) break;
        } catch (_) {
        }
      }
    }
    if (!listId) return "";
    kgFavoriteListIdCache = { key: cacheKey, listId, at: Date.now() };
    return listId;
  }
  function normalizeKGCover(url, size) {
    url = String(url || "").trim();
    if (!url || /^null$/i.test(url) || url === "0" || url === "undefined") return "";
    if (/\/softhead\/(?:\{size\}\/)?(?:0+|default)/i.test(url) && !/\/[a-f0-9]{16,}/i.test(url)) return "";
    url = url.replace(/\{size\}/gi, String(size || 240));
    if (url.startsWith("//")) url = `https:${url}`;
    if (url.startsWith("http://")) url = `https://${url.slice(7)}`;
    return url;
  }
  function extractKGPlaylistCover(item, size) {
    item = item || {};
    const candidates = [
      item.pic,
      item.pic_cover,
      item.cover,
      item.imgurl,
      item.img,
      item.flexible_cover,
      item.list_pic,
      item.list_pic_url,
      item.pic_url,
      item.cover_url,
      item.heats_pic,
      item.sound,
      item.ico,
      item.icon,
      item.list_cover,
      item.collect_pic,
      item.user_cover
    ];
    for (const raw of candidates) {
      const cover = normalizeKGCover(raw, size || 240);
      if (cover) return cover;
    }
    return "";
  }
  function normalizeKGDuration(value, fromSearch) {
    const n = Number(value) || 0;
    if (!n) return 0;
    if (fromSearch || n < 1e4) return Math.round(n * 1e3);
    return Math.round(n);
  }
  function stripKGHighlightHtml(value) {
    return String(value || "").replace(/<\/?em>/gi, "").replace(/<[^>]+>/g, "").trim();
  }
  function extractKGFee(item) {
    item = item || {};
    const payType = Number(item.PayType ?? item.pay_type ?? 0);
    const privilege = Number(item.Privilege ?? item.privilege ?? 0);
    if (payType === 1 || payType === 2 || payType === 4) return 1;
    if ((privilege & 2) === 2) return 1;
    return 0;
  }
  function extractKGCover(item, size) {
    item = item || {};
    const trans = item.trans_param || item.TransParam || {};
    const album = item.album_info || item.albumInfo || {}, audio = item.audio_info || item.audioInfo || {};
    for (const candidate of [
      item.Image,
      item.img,
      item.album_img,
      item.album_sizable_cover,
      item.albumimg,
      item.AlbumImage,
      album.sizable_cover,
      album.album_sizable_cover,
      album.cover,
      album.imgurl,
      album.img,
      audio.album_img,
      audio.cover,
      trans.union_cover,
      trans.unionCover,
      trans.album_img,
      trans.imgurl,
      item.cover,
      item.cover_url,
      item.imgurl,
      item.pic
    ]) {
      const cover = normalizeKGCover(candidate, size || 240);
      if (/^https:\/\//i.test(cover)) return cover;
    }
    return "";
  }
  function stripKGAudioExt(text) {
    return String(text || "").replace(/\.(mp3|flac|m4a|ape|wav|ogg|aac|wma|mp4|mkv)(\?.*)?$/i, "").trim();
  }
  function kugouSongAlbumName(item) {
    item = item || {};
    const albumInfo = [
      item.album_info,
      item.albumInfo,
      item.albuminfo
    ].find((value) => value && typeof value === "object") || {};
    return stripKGHighlightHtml(
      item.AlbumName || item.album_name || item.albumName || item.albumname || albumInfo.name || albumInfo.album_name || albumInfo.albumName || (typeof item.album === "string" ? item.album : "") || ""
    );
  }
  function mapKGSong(item, fromSearch) {
    item = item || {};
    const audio = item.audio_info || item.audioInfo || item.base || item.base_info || {};
    const goods = Array.isArray(item.relate_goods) ? item.relate_goods[0] : null;
    const nested = goods && typeof goods === "object" ? goods : {};
    const hash128 = String(
      item["128hash"] || item.FileHash || item.hash || item.HASH || item.filehash || audio.hash || audio.FileHash || nested.hash || nested.FileHash || ""
    ).trim().toLowerCase();
    const hash320 = String(
      item["320hash"] || item.HQFileHash || item.h320hash || item.hash_320 || audio.hash_320 || audio["320hash"] || nested.hash_320 || ""
    ).trim().toLowerCase();
    const hashSq = String(
      item.sqhash || item.SQFileHash || item.hash_flac || item.hash_sq || audio.sqhash || nested.sqhash || ""
    ).trim().toLowerCase();
    const hash = hash128 || hash320 || hashSq;
    const albumId = String(
      item.AlbumID || item.album_id || item.albumid || item.AlbumId || audio.album_id || nested.album_id || ""
    ).trim();
    const albumAudioId = String(
      item.MixSongID || item.mixsongid || item.mixSongId || item.album_audio_id || item.AlbumAudioID || item.audio_id || audio.album_audio_id || audio.mixsongid || nested.album_audio_id || item.ID || ""
    ).trim();
    const fee = extractKGFee(item);
    const authorArrays = [
      ["authors", item.authors, false],
      ["singerinfo", item.singerinfo, true],
      ["Singers", item.Singers, true],
      ["SingerList", item.SingerList, false],
      ["singers", item.singers, false]
    ];
    const authorEntry = authorArrays.find(([, value]) => Array.isArray(value) && value.length > 0);
    const authors = authorEntry ? authorEntry[1] : [];
    const authorAllowsGenericId = authorEntry ? authorEntry[2] : false;
    const authorRefs = (Array.isArray(authors) ? authors : []).map((a) => {
      if (!a || typeof a !== "object") return { id: "", name: stripKGHighlightHtml(a) };
      const name2 = stripKGHighlightHtml(a.author_name || a.singername || a.name || a.AuthorName || "");
      const base = a.base && typeof a.base === "object" ? a.base : a;
      const id = String(
        base.author_id || base.singerid || base.singer_id || (authorAllowsGenericId ? base.id : "") || a.author_id || a.singerid || "" || ""
      ).trim();
      return { id, name: name2 };
    }).filter((artist2) => artist2.name);
    const authorNames = authorRefs.map((artist2) => artist2.name);
    const authorIds = authorRefs.map((artist2) => artist2.id).filter(Boolean);
    let rawName = stripKGHighlightHtml(item.SongName || item.songname || item.song_name || "");
    let name = stripKGAudioExt(rawName);
    let artist = stripKGHighlightHtml(
      item.SingerName || item.singername || item.author_name || item.singer || authorNames.join(" / ") || ""
    );
    const filename = stripKGAudioExt(stripKGHighlightHtml(item.filename || item.FileName || item.name || item.file_name || ""));
    if ((!name || name === filename) && filename) {
      if (filename.includes(" - ")) {
        const parts = filename.split(" - ");
        if (!artist) artist = parts[0].trim();
        name = stripKGAudioExt(parts.slice(1).join(" - ").trim() || filename);
      } else if (!name) {
        name = filename;
      }
    }
    if (!artist && (rawName.includes(" - ") || filename.includes(" - "))) {
      const parts = (rawName.includes(" - ") ? rawName : filename).split(" - ");
      artist = parts[0].trim();
      name = stripKGAudioExt(parts.slice(1).join(" - ").trim() || name || rawName);
    }
    name = stripKGAudioExt(name);
    const singerId = String(
      item.SingerId || item.singerid || item.singer_id || item.SingerID || item.author_id || authorIds[0] || ""
    ).trim();
    const albumName = kugouSongAlbumName(item);
    return {
      provider: "kg",
      source: "kg",
      type: "kg",
      id: hash,
      hash,
      hash128,
      hash320,
      hashSq,
      albumId,
      albumAudioId,
      singerId,
      artistId: singerId,
      artists: authorRefs,
      name,
      artist,
      album: albumName,
      album_name: albumName,
      cover: extractKGCover(item, 240),
      duration: normalizeKGDuration(
        item.Duration || item.duration || item.timelength || item.timelen || item.time_length || audio.timelength || audio.duration || nested.timelength,
        fromSearch
      ),
      fee,
      privilege: Number(item.Privilege ?? item.privilege ?? 0) || 0,
      payType: Number(item.PayType ?? item.pay_type ?? 0) || 0,
      playable: fee === 0
    };
  }
  function mapKGPlaylist(item, userId) {
    item = item || {};
    const listId = kgPlaylistListId(item);
    const globalId = kgPlaylistGlobalId(item);
    const id = listId || globalId || String(item.specialid || item.special_id || item.id || "").trim();
    const name = stripKGHighlightHtml(
      item.name || item.list_name || item.listname || item.specialname || item.special_name || ""
    );
    const typeNum = Number(item.type);
    const ownerId = String(
      item.list_create_userid || item.create_userid || item.userid || item.uid || item.ownerid || ""
    ).trim();
    const isFavorite = isKGFavoriteName(name) || Number(item.is_default) === 1 || Number(item.is_favorite) === 1;
    const subscribed = !isFavorite && (typeNum === 1 || Number(item.is_collect) === 1 || Number(item.collected) === 1);
    return {
      provider: "kg",
      source: "kg",
      type: "playlist",
      id,
      listId: listId || id,
      globalCollectionId: globalId,
      name: name || (isFavorite ? "我喜欢" : "未命名歌单"),
      cover: extractKGPlaylistCover(item, 240),
      trackCount: Number(item.count || item.song_count || item.songcount || item.count_total || item.total || item.song_num || 0) || 0,
      creator: item.nickname || item.username || item.create_username || item.list_create_username || "酷狗音乐",
      ownerId,
      subscribed,
      isFavorite,
      listType: Number.isFinite(typeNum) ? typeNum : subscribed ? 1 : 0,
      ownedByMe: !ownerId || !userId || String(ownerId) === String(userId) || subscribed || isFavorite
    };
  }
  function isKGAlbumCollection(item) {
    if (!item || typeof item !== "object") return false;
    if (Number(item.source) === 2) return true;
    const musiclibId = item.musiclib_id ?? item.musicLibId;
    if (musiclibId !== void 0 && musiclibId !== null && String(musiclibId).trim() !== "") return true;
    const albumId = item.album_id ?? item.albumid ?? item.albumId ?? item.AlbumID;
    const playlistId = item.global_collection_id ?? item.globalCollectionId ?? item.gid ?? item.listid ?? item.list_id ?? item.specialid ?? item.special_id;
    const hasAlbumId = albumId !== void 0 && albumId !== null && String(albumId).trim() !== "";
    const hasPlaylistId = playlistId !== void 0 && playlistId !== null && String(playlistId).trim() !== "";
    return hasAlbumId && !hasPlaylistId;
  }
  function kgAlbumIdOf(item) {
    item = item || {};
    const candidates = [
      item.musiclib_id,
      item.musicLibId,
      item.album_id,
      item.albumid,
      item.albumId,
      item.AlbumID,
      item.list_create_listid
    ];
    for (const value of candidates) {
      if (value !== void 0 && value !== null && String(value).trim() !== "") return String(value).trim();
    }
    const fallback = item.specialid ?? item.special_id ?? item.id;
    return fallback !== void 0 && fallback !== null ? String(fallback).trim() : "";
  }
  function mapKGAlbum(item) {
    item = item || {};
    const id = kgAlbumIdOf(item);
    const name = stripKGHighlightHtml(
      item.album_name || item.albumname || item.name || item.listname || item.specialname || ""
    );
    const authorName = stripKGHighlightHtml(
      item.author_name || item.singername || item.singer_name || item.nickname || ""
    );
    return {
      provider: "kg",
      source: "kg",
      type: "album",
      id,
      albumId: id,
      name: name || "未命名专辑",
      cover: extractKGPlaylistCover(item, 240),
      trackCount: kgPlaylistSongCount(item),
      ...authorName ? { artists: [{ name: authorName }] } : {},
      creator: authorName || "酷狗音乐",
      ownerId: String(item.list_create_userid || item.create_userid || "").trim(),
      subscribed: true,
      ownedByMe: false
    };
  }
  function mapKGUserCollection(item, userId) {
    return isKGAlbumCollection(item) ? mapKGAlbum(item) : mapKGPlaylist(item, userId);
  }
  function keepKGUserCollection(pl, userId) {
    if (!pl) return false;
    if (pl.type === "album") return Boolean(pl.id);
    return keepKGUserPlaylist(pl, userId);
  }
  function keepKGUserPlaylist(pl, userId) {
    if (!pl || !pl.id) return false;
    if (pl.isFavorite || pl.subscribed) return true;
    if (!userId) return true;
    if (pl.ownerId) return String(pl.ownerId) === String(userId);
    return /^\d+$/.test(String(pl.listId || "")) && Number(pl.listType) !== 1;
  }
  function kgFetchResponse(url, opts) {
    opts = opts || {};
    return accountFetch(url, {
      method: opts.method || "GET",
      headers: Object.assign({
        "User-Agent": opts.mobile ? KG_UA_MOBILE : KG_UA_PC,
        Referer: opts.referer || "https://www.kugou.com/",
        Accept: "application/json, text/plain, */*"
      }, opts.headers || {}),
      body: opts.body,
      // 长轮询端点要单独放宽安卓桥的 15 秒上限（见 nativeAndroidBridge 的 foliaTimeoutMs）。
      ...Number(opts.timeoutMs) > 0 ? { foliaTimeoutMs: Number(opts.timeoutMs) } : {}
    });
  }
  async function kgFetchBytes(url, opts) {
    return new Uint8Array(await (await kgFetchResponse(url, opts)).arrayBuffer());
  }
  async function kgFetchJSON(url, opts) {
    opts = opts || {};
    const resp = await kgFetchResponse(url, opts);
    const text = await resp.text();
    const cleaned = String(text || "").replace(/<!--[\s\S]*?-->/g, "").trim();
    try {
      return JSON.parse(cleaned || text);
    } catch (_) {
      if (opts.trace) {
        noteLibraryStep("kugou", `${opts.trace}:raw`, {
          status: resp.status,
          chars: cleaned.length,
          head: cleaned.slice(0, 160)
        });
      }
      return null;
    }
  }
  async function getKGMid(cookieHeader) {
    const device = await getKGDeviceIdentity(cookieHeader);
    kgMidCache = String(device.mid);
    return kgMidCache;
  }
  function buildKGTrackerKey(hash, mid, userId, appid) {
    hash = String(hash || "").trim().toLowerCase();
    userId = String(userId || "0").replace(/\D/g, "") || "0";
    appid = String(appid || KG_ANDROID_APPID);
    return md5(`${hash}${KG_TRACKER_SECRET}${appid}${mid}${userId}`);
  }
  async function fetchKGAndroidFastSongUrl(hash, albumId, albumAudioId, cookieHeader, loginVipType, quality) {
    hash = String(hash || "").trim().toLowerCase();
    if (!hash) return "";
    cookieHeader = await enrichKGCookieHeader(cookieHeader, { preferAppToken: true });
    const userId = kgCookieUserId(cookieHeader) || "0";
    const token = kgCookieToken(cookieHeader) || "";
    if (!userId || userId === "0" || !token) return "";
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader) || kgRandomString(24);
    const clienttime = Math.floor(Date.now() / 1e3);
    const cached = await loadKGVipSessionCache(userId);
    const params = {
      album_id: Number(albumId) || 0,
      area_code: 1,
      hash,
      ssa_flag: "is_fromtrack",
      version: KG_TRACKER_CLIENTVER,
      page_id: KG_SONG_PAGE_ID,
      quality: quality || 128,
      album_audio_id: Number(albumAudioId) || 0,
      behavior: "play",
      pid: KG_SONG_PID,
      cmd: 26,
      pidversion: 3001,
      IsFreePart: 0,
      ppage_id: KG_SONG_PPID,
      cdnBackup: 1,
      module: "",
      clientver: KG_TRACKER_CLIENTVER,
      dfid,
      mid,
      uuid: "-",
      appid: KG_ANDROID_APPID,
      clienttime,
      token,
      userid: userId
    };
    params.key = buildKGTrackerKey(hash, mid, userId, KG_ANDROID_APPID);
    params.signature = signatureKGAndroidParams(params);
    const qs = Object.keys(params).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join("&");
    const url = `https://gateway.kugou.com/v5/url?${qs}`;
    const startedAt = Date.now();
    noteLibraryStep("kugou", "url:http:start", { name: "android-fast-v5", host: "gateway.kugou.com" });
    try {
      const body = await kgFetchJSON(url, {
        mobile: true,
        referer: "https://www.kugou.com/",
        headers: {
          Cookie: buildKGLeanCookie(cookieHeader),
          "User-Agent": KG_ANDROID_UA,
          dfid: String(dfid),
          clienttime: String(clienttime),
          mid: String(mid),
          "kg-rc": "1",
          "kg-thash": "5d816a0",
          "kg-rec": "1",
          "kg-rf": "B9EDA08A64250DEFFBCADDEE00F8F25F",
          "x-router": "trackercdn.kugou.com"
        }
      });
      noteLibraryStep("kugou", "url:http:done", {
        name: "android-fast-v5",
        host: "gateway.kugou.com",
        ms: Date.now() - startedAt,
        status: body && body.status
      });
      if (!body || Number(body.status) !== 1 || Number(body.is_free_part) > 0 || Number(body.trial) > 0) return "";
      return parseKGPlayUrl(body);
    } catch (error) {
      noteLibraryStep("kugou", "url:http:error", {
        name: "android-fast-v5",
        host: "gateway.kugou.com",
        ms: Date.now() - startedAt,
        error: error instanceof Error ? error.message : String(error)
      });
      return "";
    }
  }
  function parseKGPlayUrl(body) {
    if (!body) return "";
    const candidates = [
      body.url,
      body.backupUrl,
      body.backup_url,
      body.data && body.data.url,
      body.data && body.data.backupUrl,
      body.data && body.data.backup_url
    ];
    for (const urls of candidates) {
      if (Array.isArray(urls)) {
        const hit = urls.find((item) => item && /^https?:\/\//i.test(item));
        if (hit) return hit;
      }
      if (typeof urls === "string" && /^https?:\/\//i.test(urls)) return urls;
    }
    return "";
  }
  function isExpiredKGVipTime(value) {
    const ts = Date.parse(String(value || "").replace(/-/g, "/"));
    return Number.isFinite(ts) ? ts < Date.now() : false;
  }
  function parseKGVipFromData(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return { vipType: 0, isVip: false };
    const nestedRaw = data.vip || data.user_vip || data.userVip || data.music_vip || {};
    const nested = nestedRaw && typeof nestedRaw === "object" && !Array.isArray(nestedRaw) ? nestedRaw : {};
    const vipEnd = data.vip_end_time || data.vipEndTime || nested.vip_end_time || data.expire_time || data.expireTime;
    let vipType = Number(
      data.vip_type || data.vipType || data.VIPType || data.VipType || nested.vip_type || nested.vipType || nested.type || 0
    ) || 0;
    const productType = String(data.product_type || nested.product_type || data.busi_type || nested.busi_type || "").toLowerCase();
    const isVipFlag = Number(data.is_vip ?? data.isVip ?? nested.is_vip ?? nested.isVip ?? data.isVipUser ?? -1);
    let isVip = !!(vipType > 0 && (!vipEnd || !isExpiredKGVipTime(vipEnd)) || isVipFlag === 1 || Number(data.vip) === 1 || Number(nested.vip) === 1 || Number(data.MusicPack) === 1 || Number(data.musicpack) === 1 || Number(data.y_type) > 0 || Number(data.music_vip) > 0 || productType && !/^(free|none|0|normal)$/.test(productType) && Number(data.is_vip) === 1 || vipEnd && !isExpiredKGVipTime(vipEnd) || data.svip_end_time && !isExpiredKGVipTime(data.svip_end_time) || data.musicvip_end_time && !isExpiredKGVipTime(data.musicvip_end_time) || nested.vip_end_time && !isExpiredKGVipTime(nested.vip_end_time));
    if (Number(data.is_vip) === 1 && data.vip_end_time && !isExpiredKGVipTime(data.vip_end_time)) {
      isVip = true;
      vipType = Math.max(vipType, KG_PRODUCT_VIP_TYPE[productType] || 6);
    }
    if (Number(data.m_type) > 0 && data.m_end_time && !isExpiredKGVipTime(data.m_end_time)) {
      isVip = true;
      vipType = Math.max(vipType, Number(data.m_type) || 6);
    }
    if (Number(data.su_vip) > 0 || data.su_vip_end_time && !isExpiredKGVipTime(data.su_vip_end_time)) {
      isVip = true;
      vipType = Math.max(vipType, 33);
    }
    return { vipType: vipType || (isVip ? 6 : 0), isVip };
  }
  function pushKGVipQueueItem(queue, value) {
    if (!value) return;
    if (Array.isArray(value)) queue.push(...value);
    else queue.push(value);
  }
  function extractKGVipFromPayload(payload) {
    let best = parseKGVipFromData(payload);
    const queue = [];
    pushKGVipQueueItem(queue, payload);
    if (payload && typeof payload === "object" && !Array.isArray(payload)) {
      ["busi_vip", "busiVip", "vip_info", "vipInfo", "music_vip", "svip", "data", "info", "user_vip"].forEach((key) => {
        pushKGVipQueueItem(queue, payload[key]);
      });
      if (Array.isArray(payload.list)) queue.push(...payload.list);
      if (Array.isArray(payload.vip_list)) queue.push(...payload.vip_list);
    }
    queue.forEach((item) => {
      const hit = parseKGVipFromData(item);
      if (hit.isVip && (!best.isVip || hit.vipType >= best.vipType)) best = hit;
    });
    return best;
  }
  function resolveKGVipMeta(data) {
    if (!data || typeof data !== "object") return { vipLabel: "", expireTime: "" };
    if (Number(data.m_type) > 0 && data.m_end_time && !isExpiredKGVipTime(data.m_end_time)) {
      return { vipLabel: "豪华VIP", expireTime: String(data.m_end_time) };
    }
    if (Number(data.su_vip) > 0 || data.su_vip_end_time && !isExpiredKGVipTime(data.su_vip_end_time)) {
      return { vipLabel: "超级VIP", expireTime: String(data.su_vip_end_time || data.vip_end_time || "") };
    }
    const items = Array.isArray(data.busi_vip) ? data.busi_vip : Array.isArray(data.busiVip) ? data.busiVip : [];
    let bestItem = null;
    items.forEach((item) => {
      if (!item || Number(item.is_vip) !== 1) return;
      if (item.vip_end_time && isExpiredKGVipTime(item.vip_end_time)) return;
      if (!bestItem || String(item.vip_end_time || "") > String(bestItem.vip_end_time || "")) bestItem = item;
    });
    if (bestItem) {
      const pt = String(bestItem.product_type || "").toLowerCase();
      const label = pt === "svip" ? "超级VIP" : pt === "mvip" ? "音乐包" : pt === "tvip" || pt === "vip" || pt === "qvip" || pt === "dvip" || pt ? "豪华VIP" : "VIP";
      return { vipLabel: label, expireTime: String(bestItem.vip_end_time || "") };
    }
    if (Number(data.vip_type) > 0 && data.vip_end_time && !isExpiredKGVipTime(data.vip_end_time)) {
      return { vipLabel: "豪华VIP", expireTime: String(data.vip_end_time) };
    }
    return { vipLabel: "", expireTime: "" };
  }
  async function fetchKGUserVipDetailOnce(cookieHeader, busiType) {
    cookieHeader = await enrichKGCookieHeader(cookieHeader);
    const extra = busiType ? { busi_type: busiType } : {};
    const attempts = [
      () => kgFetchAndroidSigned("https://kugouvip.kugou.com", "/v1/get_union_vip", cookieHeader, extra),
      () => kgFetchAndroidSigned(
        "https://gateway.kugou.com",
        "/v1/get_union_vip",
        cookieHeader,
        extra,
        { "x-router": "kugouvip.kugou.com" }
      ),
      () => kgFetchAndroidSigned(
        "https://gateway.kugou.com/kugouvip.service",
        "/v1/get_union_vip",
        cookieHeader,
        extra,
        { "x-router": "kugouvip.kugou.com" }
      )
    ];
    for (const run of attempts) {
      try {
        const body = await run();
        if (!body) continue;
        const err = Number(body.error_code ?? body.errcode ?? body.err_code ?? 0);
        if (err && err !== 0 && Number(body.status) !== 1) continue;
        const data = body.data || body.info || body;
        if (!data || typeof data !== "object") continue;
        const vip = extractKGVipFromPayload(data);
        const meta = resolveKGVipMeta(data);
        const rootVip = Number(data.is_vip ?? data.isVip ?? 0) === 1 && !(data.vip_end_time && isExpiredKGVipTime(data.vip_end_time));
        const isVip = !!(vip.isVip || meta.vipLabel || rootVip);
        if (!isVip && !meta.expireTime && !Array.isArray(data.busi_vip) && !Array.isArray(data.busiVip)) {
          if (Number(body.status) === 1 || err === 0) {
            return {
              vipType: 0,
              isVip: false,
              vipLabel: "",
              expireTime: "",
              vipToken: harvestKGVipToken(body) || harvestKGVipToken(data),
              detail: data,
              busiType: busiType || "",
              empty: true
            };
          }
          continue;
        }
        let vipType = vip.vipType || 0;
        if (!vipType && isVip) {
          const pt = String(data.product_type || (meta.vipLabel === "超级VIP" ? "svip" : "vip")).toLowerCase();
          vipType = KG_PRODUCT_VIP_TYPE[pt] || 6;
        }
        return {
          vipType: vipType || (isVip ? 6 : 0),
          isVip,
          vipLabel: meta.vipLabel || (isVip ? String(data.product_type || "").toLowerCase() === "svip" ? "超级VIP" : "豪华VIP" : ""),
          expireTime: meta.expireTime || String(data.vip_end_time || data.su_vip_end_time || data.m_end_time || ""),
          vipToken: harvestKGVipToken(body) || harvestKGVipToken(data),
          detail: data,
          busiType: busiType || "",
          empty: false
        };
      } catch (_) {
      }
    }
    return null;
  }
  async function fetchKGUserVipDetail(cookieHeader) {
    const busiTypes = ["concept", "music", ""];
    let best = null;
    for (const busiType of busiTypes) {
      const hit = await fetchKGUserVipDetailOnce(cookieHeader, busiType);
      if (!hit) continue;
      if (!best) best = hit;
      if (hit.isVip) {
        best = hit;
        break;
      }
      if (!best.detail && hit.detail) best = hit;
    }
    return best;
  }
  function mergeKGVipState(base, extra) {
    base = base || { vipType: 0, isVip: false };
    extra = extra || { vipType: 0, isVip: false };
    const vipType = Math.max(Number(base.vipType) || 0, Number(extra.vipType) || 0);
    const isVip = !!(base.isVip || extra.isVip || vipType > 0);
    return { vipType: vipType || (isVip ? 6 : 0), isVip };
  }
  function buildKGSessionCacheKey(cookieHeader) {
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    return `${userId}|${token ? token.slice(0, 12) : ""}|${kgCookieVipType(cookieHeader)}`;
  }
  var KG_QUALITY_OPTIONS = [
    { level: "lossless", label: "无损 SQ", br: 999e3 },
    { level: "exhigh", label: "极高 HQ", br: 32e4 },
    { level: "standard", label: "标准", br: 128e3 }
  ];
  function normalizeQualityPreference3(value) {
    const raw = String(value || "").toLowerCase().trim();
    if (["jymaster", "master", "studio", "svip", "highest"].includes(raw)) return "jymaster";
    if (["hires", "hi-res", "highres", "zhenyin", "spatial"].includes(raw)) return "hires";
    if (["lossless", "flac", "sq"].includes(raw)) return "lossless";
    if (["exhigh", "high", "320", "320k", "hq"].includes(raw)) return "exhigh";
    if (["standard", "normal", "128", "128k", "std"].includes(raw)) return "standard";
    return "hires";
  }
  function qualityCandidatesFrom2(target, candidates) {
    target = normalizeQualityPreference3(target);
    let start = candidates.findIndex((item) => item.level === target);
    if (start < 0) start = 0;
    return candidates.slice(start);
  }
  function extractKGQualityMap(extra, baseHash) {
    extra = extra || {};
    return {
      lossless: String(extra.sqhash || extra.SQFileHash || "").trim().toLowerCase(),
      exhigh: String(extra["320hash"] || extra.HQFileHash || "").trim().toLowerCase(),
      standard: String(extra["128hash"] || extra.FileHash || baseHash || "").trim().toLowerCase()
    };
  }
  function pickKGHashForQuality(extra, baseHash, qualityPreference) {
    const map = extractKGQualityMap(extra, baseHash);
    const order = qualityCandidatesFrom2(normalizeQualityPreference3(qualityPreference), KG_QUALITY_OPTIONS);
    for (const item of order) {
      const hash = map[item.level];
      if (hash) return { hash, level: item.level, label: item.label, br: item.br };
    }
    const fallback = map.standard || String(baseHash || "").trim().toLowerCase();
    return { hash: fallback, level: "standard", label: "标准", br: 128e3 };
  }
  function buildKGPlayUrlCacheKey(hash, albumId, albumAudioId, qualityLevel) {
    return `${hash}|${albumId || "0"}|${albumAudioId || ""}|${qualityLevel || ""}`;
  }
  function readKGPlayUrlCache(key) {
    const hit = kgPlayUrlCache.get(key);
    if (!hit) return "";
    if (Date.now() - hit.at > KG_PLAY_URL_CACHE_TTL_MS) {
      kgPlayUrlCache.delete(key);
      return "";
    }
    return hit.url;
  }
  function writeKGPlayUrlCache(key, url) {
    if (!url) return;
    kgPlayUrlCache.set(key, { url, at: Date.now() });
    if (kgPlayUrlCache.size > 80) {
      const oldest = kgPlayUrlCache.keys().next().value;
      if (oldest) kgPlayUrlCache.delete(oldest);
    }
  }
  function rememberKGPlaySession(cookieHeader, session) {
    kgSessionCache = {
      key: buildKGSessionCacheKey(cookieHeader),
      at: Date.now(),
      session
    };
  }
  async function fetchKGUserCenterVip(cookieHeader) {
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if (!userId || !token) return null;
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader) || "-";
    const clienttime = String(Date.now());
    const commonParams = {
      userid: userId,
      token,
      appid: String(KG_ANDROID_APPID),
      clientver: String(KG_WEB_CLIENTVER),
      mid,
      dfid,
      uuid: "-",
      clienttime
    };
    const attempts = [
      {
        base: "https://apis.user.kugou.com/usercenter/v2/user/info",
        params: commonParams,
        headers: Object.assign({
          "User-Agent": KG_DEMO_UA,
          Accept: "application/json, text/plain, */*"
        }, buildKGRequestHeaders(cookieHeader, token))
      },
      {
        base: "https://apis.user.kugou.com/usercenter/v2/user/info",
        params: { userid: userId },
        headers: Object.assign({
          "User-Agent": KG_DEMO_UA,
          Accept: "application/json, text/plain, */*"
        }, buildKGRequestHeaders(cookieHeader, token))
      },
      {
        base: "https://gateway.kugou.com/usercenter.service/v2/user/info",
        params: commonParams,
        headers: Object.assign({
          "User-Agent": KG_DEMO_UA,
          mid: String(mid),
          dfid: String(dfid),
          clienttime,
          "kg-rc": "1",
          "kg-rec": "1"
        }, buildKGRequestHeaders(cookieHeader, token))
      }
    ];
    for (const attempt of attempts) {
      const u = new URL(attempt.base);
      Object.entries(attempt.params).forEach(([key, value]) => {
        if (value != null && value !== "") u.searchParams.set(key, String(value));
      });
      try {
        const body = await kgFetchJSON(u.toString(), {
          referer: "https://www.kugou.com/",
          headers: attempt.headers
        });
        const parsed = parseKGUserCenterBody(body);
        if (parsed) return parsed;
      } catch (_) {
      }
    }
    try {
      const body = await kgFetchAndroidSigned(
        "https://gateway.kugou.com/usercenter.service",
        "/v2/user/info",
        cookieHeader,
        { clientver: String(KG_WEB_CLIENTVER) },
        { "x-router": "usercenter.service.kugou.com" }
      );
      const parsed = parseKGUserCenterBody(body);
      if (parsed) return parsed;
    } catch (_) {
    }
    return null;
  }
  async function resolveKGSessionVip(cookieHeader, seed) {
    seed = seed || {};
    cookieHeader = await enrichKGCookieHeader(cookieHeader);
    const userId = kgCookieUserId(cookieHeader);
    const cached = userId ? await loadKGVipSessionCache(userId) : null;
    let vipType = Number(seed.vipType) || kgCookieVipType(cookieHeader) || cached && cached.vipType || 0;
    let isVip = !!(seed.isVip || kgCookieHasVipSession(cookieHeader) || cached && cached.isVip);
    let vipLabel = seed.vipLabel || cached && cached.vipLabel || (isVip ? "VIP" : "无VIP");
    let expireTime = seed.expireTime || cached && cached.expireTime || "";
    let nickname = seed.nickname || "";
    let avatar = seed.avatar || "";
    let vipToken = resolveKGEffectiveVipToken(cookieHeader, cached);
    const [userCenter, vipDetail, profile, union, mobileVip] = await Promise.all([
      fetchKGUserCenterVip(cookieHeader),
      fetchKGUserVipDetail(cookieHeader),
      fetchKGUserProfile(cookieHeader),
      fetchKGUnionVip(cookieHeader),
      fetchKGMobileVipInfo(cookieHeader)
    ]);
    const payloads = [userCenter, vipDetail, profile, union, mobileVip].map((item) => item && (item.detail || item)).filter(Boolean);
    for (const payload of payloads) {
      const harvested = harvestKGVipToken(payload);
      if (harvested) {
        vipToken = harvested;
        break;
      }
    }
    if (userCenter) {
      ({ vipType, isVip } = mergeKGVipState({ vipType, isVip }, userCenter));
      if (userCenter.vipLabel) vipLabel = userCenter.vipLabel;
      if (userCenter.expireTime) expireTime = userCenter.expireTime;
      if (userCenter.nickname) nickname = userCenter.nickname;
      if (userCenter.avatar) avatar = userCenter.avatar;
    }
    if (vipDetail) {
      ({ vipType, isVip } = mergeKGVipState({ vipType, isVip }, vipDetail));
      if (vipDetail.vipLabel) vipLabel = vipDetail.vipLabel;
      if (vipDetail.expireTime) expireTime = vipDetail.expireTime;
    }
    if (profile) {
      if (profile.nickname) nickname = profile.nickname;
      if (profile.avatar) avatar = profile.avatar;
      ({ vipType, isVip } = mergeKGVipState({ vipType, isVip }, profile));
    }
    if (union) ({ vipType, isVip } = mergeKGVipState({ vipType, isVip }, union));
    if (mobileVip) ({ vipType, isVip } = mergeKGVipState({ vipType, isVip }, mobileVip));
    if (!isVip && (kgCookieHasVipSession(cookieHeader) || vipToken || cached && cached.isVip)) {
      vipType = vipType || cached && cached.vipType || 6;
      isVip = true;
      vipLabel = vipLabel === "无VIP" ? cached && cached.vipLabel || "VIP" : vipLabel;
    }
    if (isVip && vipLabel === "无VIP") vipLabel = "VIP";
    if (userId && (isVip || vipToken || vipType > 0)) {
      await saveKGVipSessionCache(userId, { vipType, isVip, vipLabel, expireTime, vipToken });
    }
    return { vipType, isVip, vipLabel, expireTime, nickname, avatar, vipToken, vipResolved: true };
  }
  async function fetchKGUserProfile(cookieHeader) {
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if (!userId || !token) return null;
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader);
    const buildUrl = (secure) => {
      const u = new URL(`${secure ? "https" : "http"}://userinfo.user.kugou.com/v2/get_user_info`);
      u.searchParams.set("appid", "1005");
      u.searchParams.set("clientver", String(KG_WEB_CLIENTVER));
      u.searchParams.set("mid", mid);
      u.searchParams.set("userid", userId);
      u.searchParams.set("token", token);
      u.searchParams.set("dfid", dfid);
      u.searchParams.set("plat", "0");
      u.searchParams.set("clienttime", String(Date.now()));
      return u.toString();
    };
    const headers = Object.assign({
      "User-Agent": KG_DEMO_UA,
      Accept: "application/json, text/plain, */*"
    }, buildKGRequestHeaders(cookieHeader, token));
    for (const url of [buildUrl(true), buildUrl(false)]) {
      try {
        const body = await kgFetchJSON(url, {
          referer: "https://www.kugou.com/",
          headers
        });
        if (!kgApiBodyOk(body)) continue;
        const data = body.data || body.info;
        if (!data || typeof data !== "object") continue;
        const vip = extractKGVipFromPayload(data);
        return {
          nickname: stripKGHighlightHtml(data.nickname || data.nick_name || data.username || data.user_name || ""),
          avatar: normalizeKGCover(data.pic || data.Pic || data.user_pic || data.avatar || data.userpic || "", 180),
          vipType: vip.vipType,
          isVip: vip.isVip
        };
      } catch (_) {
      }
    }
    return null;
  }
  async function fetchKGUnionVip(cookieHeader) {
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    const loginPwd = kgCookieLoginPwd(cookieHeader);
    if (!userId || !token) return null;
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader);
    const common = `appid=1005&clientver=9108&mid=${encodeURIComponent(mid)}&userid=${encodeURIComponent(userId)}&token=${encodeURIComponent(token)}&dfid=${encodeURIComponent(dfid)}`;
    const pwdPart = loginPwd ? `&pwd=${encodeURIComponent(loginPwd)}&KugooPwd=${encodeURIComponent(loginPwd)}` : "";
    const urls = [
      `https://mobileservice.kugou.com/api/v5/vip_info?${common}${pwdPart}&format=json`,
      `https://mobileservice.kugou.com/api/v5/vip_status?${common}${pwdPart}`,
      `http://mobileservice.kugou.com/api/v5/vip_info?${common}${pwdPart}&format=json`,
      `http://mobileservice.kugou.com/api/v5/vip_status?${common}${pwdPart}`,
      `https://kugouvip.kugou.com/v1/get_union_vip?busi_type=concept&${common}`,
      `https://kugouvip.kugou.com/v1/get_union_vip?busi_type=music&${common}`,
      `https://kugouvip.kugou.com/v1/get_union_vip?${common}`,
      `https://vip.kugou.com/recharge/getUserVip?kugouid=${encodeURIComponent(userId)}&clienttoken=${encodeURIComponent(token)}&appid=1005${loginPwd ? `&KugooPwd=${encodeURIComponent(loginPwd)}` : ""}`,
      `https://mobilecdn.kugou.com/api/v3/user/vip?userid=${encodeURIComponent(userId)}&token=${encodeURIComponent(token)}&appid=1005&mid=${encodeURIComponent(mid)}${loginPwd ? `&KugooPwd=${encodeURIComponent(loginPwd)}` : ""}`
    ];
    const headers = Object.assign({
      "User-Agent": KG_DEMO_UA,
      Accept: "application/json, text/plain, */*"
    }, buildKGRequestHeaders(cookieHeader, token));
    let best = { vipType: 0, isVip: false };
    for (const url of urls) {
      try {
        const body = await kgFetchJSON(url, {
          referer: "https://www.kugou.com/",
          headers
        });
        if (!body) continue;
        const vip = extractKGVipFromPayload(body.data || body.info || body);
        if (vip.isVip) best = mergeKGVipState(best, vip);
      } catch (_) {
      }
    }
    return best.isVip ? best : null;
  }
  async function fetchKGMobileVipInfo(cookieHeader) {
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if (!userId || !token) return null;
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader);
    const common = `userid=${encodeURIComponent(userId)}&token=${encodeURIComponent(token)}&appid=1005&clientver=9108&mid=${encodeURIComponent(mid)}&dfid=${encodeURIComponent(dfid)}`;
    const urls = [
      `http://mobilecdn.kugou.com/api/v3/user/vipinfo?${common}`,
      `http://mobileservice.kugou.com/api/v3/user/vip?${common}`,
      `http://mobileservice.kugou.com/api/v5/user/vip?${common}`
    ];
    let best = { vipType: 0, isVip: false };
    for (const url of urls) {
      try {
        const body = await kgFetchJSON(url, {
          mobile: true,
          referer: "https://www.kugou.com/",
          headers: buildKGRequestHeaders(cookieHeader, token)
        });
        if (!body) continue;
        const vip = extractKGVipFromPayload(body.data || body.info || body);
        if (vip.isVip) best = mergeKGVipState(best, vip);
      } catch (_) {
      }
    }
    return best.isVip ? best : null;
  }
  async function getKGLoginStatus(cookieHeader) {
    cookieHeader = cookieHeader || await ensureKGCookie();
    noteLibraryStep("kugou", "platform:ready", { platform: KG_PLATFORM });
    if (kgCookieUserId(cookieHeader) && kgCookieToken(cookieHeader)) {
      try {
        await syncKGVipCacheWithCookie(cookieHeader);
        const auth = await ensureKGAndroidAuth(cookieHeader, { requireAppToken: true });
        cookieHeader = await enrichKGCookieHeader(auth.cookieHeader || cookieHeader, { preferAppToken: false });
      } catch (_) {
        cookieHeader = await enrichKGCookieHeader(cookieHeader, { preferAppToken: false });
      }
    } else {
      cookieHeader = await enrichKGCookieHeader(cookieHeader, { preferAppToken: false });
    }
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    const loggedIn = !!(userId && token);
    const cached = loggedIn ? await loadKGVipSessionCache(userId) : null;
    let nickname = kgCookieNickname(cookieHeader);
    let avatar = kgCookieAvatar(cookieHeader);
    let vipType = kgCookieVipType(cookieHeader) || cached && cached.vipType || 0;
    let isVip = kgCookieHasVipSession(cookieHeader) || !!(cached && cached.isVip);
    let vipLabel = isVip ? cached && cached.vipLabel || "VIP" : "无VIP";
    let expireTime = cached && cached.expireTime || "";
    if (loggedIn) {
      const vipInfo = await resolveKGSessionVip(cookieHeader, { vipType, isVip, vipLabel, nickname, avatar, expireTime });
      ({ vipType, isVip, vipLabel, expireTime } = vipInfo);
      if (vipInfo.nickname) nickname = vipInfo.nickname;
      if (vipInfo.avatar) avatar = vipInfo.avatar;
      rememberKGPlaySession(cookieHeader, { loggedIn, userId, vipType, isVip, vipLabel, vipResolved: true });
    }
    return {
      provider: "kg",
      loggedIn,
      hasCookie: !!cookieHeader,
      userId,
      nickname: nickname || (loggedIn ? `酷狗 ${userId}` : "酷狗音乐"),
      avatar,
      vipType,
      isVip,
      vipLevel: isVip ? vipType >= 33 ? "svip" : "vip" : "none",
      vipLabel,
      expireTime,
      hasVipToken: !!resolveKGEffectiveVipToken(cookieHeader, cached),
      session: analyzeKGCookieSession(cookieHeader),
      hasKuGooSession: !!(parseKGCookieObject(cookieHeader).KugooID || parseKGCookieObject(cookieHeader).KugooID),
      message: !loggedIn ? "未检测到酷狗登录 Cookie（需要 KuGoo 或 userid+token）。你目前可能只有统计/路由 Cookie，请在 www.kugou.com 用手机号或微信完整登录。" : !isVip ? "已登录（KuGoo 有效）。PC 站 Cookie 往往不含会员字段，已尝试从酷狗会员接口同步；若仍显示普通账号，请确认会员未过期后点「刷新登录状态」。" : ""
    };
  }
  async function fetchKGPlayInfo(hash, albumAudioId, cookieHeader) {
    const u = new URL("https://m.kugou.com/app/i/getSongInfo.php");
    u.searchParams.set("cmd", "playInfo");
    u.searchParams.set("hash", String(hash || "").trim());
    if (albumAudioId) u.searchParams.set("album_audio_id", String(albumAudioId));
    return kgFetchJSON(u.toString(), {
      mobile: true,
      referer: "https://m.kugou.com/",
      headers: buildKGRequestHeaders(cookieHeader)
    });
  }
  var KG_PLAY_STRATEGY_DEADLINE_MS = 9e3;
  var KG_FAST_SONG_URL_DEADLINE_MS = 8500;
  async function runKGPlayStrategy(name, run, deadlineMs = KG_PLAY_STRATEGY_DEADLINE_MS) {
    const startedAt = Date.now();
    noteLibraryStep("kugou", "url:strategy:start", { name });
    let timer = null;
    try {
      const result = await Promise.race([
        Promise.resolve().then(run),
        new Promise((resolve) => {
          timer = setTimeout(() => resolve({ __timedOut: true }), deadlineMs);
        })
      ]);
      const ms = Date.now() - startedAt;
      if (result && result.__timedOut) {
        noteLibraryStep("kugou", "url:strategy:timeout", { name, ms });
        return null;
      }
      noteLibraryStep("kugou", "url:strategy:done", { name, ms, hasUrl: Boolean(result && result.url) });
      return result;
    } catch (error) {
      noteLibraryStep("kugou", "url:strategy:error", {
        name,
        ms: Date.now() - startedAt,
        error: error instanceof Error ? error.message : String(error)
      });
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  var kgPlayUrlResolutionInFlight = /* @__PURE__ */ new Map();
  async function resolveKGSongPlayUrlUncached(hash, albumId, albumAudioId, cookieHeader, login, qualityCode) {
    const vipType = login && login.vipType;
    const q = Number(qualityCode) || 128;
    const cached = await loadKGVipSessionCache(kgCookieUserId(cookieHeader));
    const hasVipEntitlement = Number(vipType) > 0 || !!resolveKGEffectiveVipToken(cookieHeader, cached);
    noteLibraryStep("kugou", "url:fast-attempt", { hasVipEntitlement });
    const fastHit = await runKGPlayStrategy(
      "lite-v5",
      () => fetchKGAndroidFastSongUrl(hash, albumId, albumAudioId, cookieHeader, vipType, q).then((url) => url ? { url, source: "android-fast-v5" } : null),
      KG_FAST_SONG_URL_DEADLINE_MS
    );
    if (fastHit && fastHit.url) return fastHit;
    return null;
  }
  async function resolveKGSongPlayUrl(hash, albumId, albumAudioId, cookieHeader, login, qualityCode) {
    const cacheKey = [
      String(hash || "").trim().toLowerCase(),
      String(albumId || ""),
      String(albumAudioId || ""),
      Number(qualityCode) || 128,
      buildKGSessionCacheKey(cookieHeader)
    ].join("|");
    const existing = kgPlayUrlResolutionInFlight.get(cacheKey);
    if (existing) return existing;
    const request = resolveKGSongPlayUrlUncached(hash, albumId, albumAudioId, cookieHeader, login, qualityCode);
    kgPlayUrlResolutionInFlight.set(cacheKey, request);
    try {
      return await request;
    } finally {
      if (kgPlayUrlResolutionInFlight.get(cacheKey) === request) {
        kgPlayUrlResolutionInFlight.delete(cacheKey);
      }
    }
  }
  function describeKGSchemeAndHost(url) {
    try {
      const parsed = new URL(String(url || ""), "https://www.kugou.com/");
      return `${parsed.protocol}//${parsed.host}`;
    } catch (_) {
      return "unparseable";
    }
  }
  function normalizePlayUrl(url) {
    url = String(url || "").trim();
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    if (url.startsWith("//")) return "http:" + url;
    if (url.startsWith("/")) return "http://fs.open.kugou.com" + url;
    return "http://fs.open.kugou.com/" + url.replace(/^\/+/, "");
  }
  async function handleKGSongUrl(hash, albumId, albumAudioId, quality, cookieHeader, qualityHashes) {
    hash = String(hash || "").trim().toLowerCase();
    albumId = String(albumId || "").trim();
    albumAudioId = String(albumAudioId || "").trim();
    qualityHashes = qualityHashes || {};
    const hash320 = String(qualityHashes.hash320 || "").trim().toLowerCase();
    const hashSq = String(qualityHashes.hashSq || "").trim().toLowerCase();
    if (!hash) {
      return { provider: "kg", url: "", playable: false, error: "MISSING_HASH", message: "Missing Kugou song hash" };
    }
    cookieHeader = cookieHeader || await getKGCookie2();
    await syncKGVipCacheWithCookie(cookieHeader);
    const auth = await ensureKGAndroidAuth(cookieHeader, { requireAppToken: true });
    cookieHeader = auth.cookieHeader || await enrichKGCookieHeader(cookieHeader, { preferAppToken: true });
    const requestedQuality = normalizeQualityPreference3(quality);
    const extra = { "128hash": hash };
    if (hash320) extra["320hash"] = hash320;
    if (hashSq) extra.sqhash = hashSq;
    const desiredLevels = qualityCandidatesFrom2(requestedQuality, KG_QUALITY_OPTIONS).map((item) => item.level);
    const desiredLevel = desiredLevels[0] || "standard";
    const qualityMap = extractKGQualityMap(extra, hash);
    if (!qualityMap[desiredLevel]) {
      try {
        const playInfo = await fetchKGPlayInfo(hash, albumAudioId, cookieHeader);
        Object.assign(extra, playInfo && playInfo.extra || {});
        if (playInfo && playInfo.hash) extra["128hash"] = String(playInfo.hash).trim().toLowerCase();
        if (!albumAudioId && playInfo) {
          albumAudioId = String(playInfo.mixsongid || playInfo.album_audio_id || playInfo.audio_id || "").trim();
        }
        if (!albumId && playInfo) {
          albumId = String(playInfo.albumid || playInfo.album_id || "").trim();
        }
      } catch (_) {
      }
    }
    const picked = pickKGHashForQuality(extra, hash, requestedQuality);
    const playHash = picked.hash;
    if (!playHash) {
      return { provider: "kg", url: "", playable: false, error: "MISSING_HASH", message: "Missing Kugou song hash" };
    }
    const qualityCode = picked.level === "lossless" ? "flac" : picked.level === "exhigh" ? 320 : 128;
    const cacheKey = buildKGPlayUrlCacheKey(playHash, albumId, albumAudioId, picked.level);
    const userId = kgCookieUserId(cookieHeader);
    const login = { userId, loggedIn: !!(userId && kgCookieToken(cookieHeader)), vipType: kgCookieVipType(cookieHeader) };
    if (!login.loggedIn) return { loggedIn: false, playable: false };
    const hasVipToken = !!resolveKGEffectiveVipToken(cookieHeader, await loadKGVipSessionCache(login.userId));
    const successPayload = (url, source) => ({
      provider: "kg",
      url: normalizePlayUrl(url),
      playable: true,
      loggedIn: login.loggedIn,
      isVip: login.isVip,
      vipType: login.vipType,
      vipLabel: login.vipLabel,
      hasVipToken,
      level: picked.level,
      quality: picked.label,
      br: picked.br,
      requestedQuality,
      playHash,
      source
    });
    const cachedUrl = readKGPlayUrlCache(cacheKey);
    if (cachedUrl) return successPayload(cachedUrl, "cache");
    let trackerResult = { url: "", status: 0, blocked: false };
    const resolveStartedAt = Date.now();
    noteLibraryStep("kugou", "url:start", {
      hash: playHash.slice(0, 8),
      quality: qualityCode,
      level: picked.level,
      loggedIn: login.loggedIn,
      isVip: login.isVip
    });
    try {
      const hit = await resolveKGSongPlayUrl(playHash, albumId, albumAudioId, cookieHeader, login, qualityCode);
      if (hit && hit.url) {
        writeKGPlayUrlCache(cacheKey, hit.url);
        if (hit.tracker) trackerResult = hit.tracker;
        noteLibraryStep("kugou", "url:hit", {
          source: hit.source,
          ms: Date.now() - resolveStartedAt,
          target: describeKGSchemeAndHost(hit.url)
        });
        return successPayload(hit.url, hit.source);
      }
      if (hit && hit.tracker) trackerResult = hit.tracker;
      noteLibraryStep("kugou", "url:miss", {
        ms: Date.now() - resolveStartedAt,
        status: trackerResult.status || 0,
        blocked: !!trackerResult.blocked,
        loggedIn: login.loggedIn
      });
    } catch (_) {
    }
    const blocked = trackerResult.blocked || trackerResult.status === 2;
    const likelyVipSong = blocked || trackerResult.status === 2;
    const vipCacheNow = await loadKGVipSessionCache(login.userId);
    const vipTokenNow = !!resolveKGEffectiveVipToken(cookieHeader, vipCacheNow);
    const hasAppToken = !!(vipCacheNow && vipCacheNow.appToken);
    noteLibraryStep("kugou", "url:fail", {
      ms: Date.now() - resolveStartedAt,
      error: !login.loggedIn ? "LOGIN_REQUIRED" : likelyVipSong ? "VIP_REQUIRED" : "URL_UNAVAILABLE",
      trackerStatus: trackerResult.status || 0,
      loggedIn: login.loggedIn,
      hasVipToken: vipTokenNow,
      hasAppToken
    });
    return {
      provider: "kg",
      url: "",
      playable: false,
      loggedIn: login.loggedIn,
      isVip: login.isVip,
      vipType: login.vipType,
      vipLabel: login.vipLabel,
      hasVipToken: vipTokenNow,
      hasAppToken,
      error: !login.loggedIn ? "LOGIN_REQUIRED" : likelyVipSong ? "VIP_REQUIRED" : "URL_UNAVAILABLE",
      reason: !login.loggedIn ? "login_required" : likelyVipSong ? "vip_required" : "url_unavailable",
      message: !login.loggedIn ? "酷狗会员歌曲需要登录后播放" : likelyVipSong ? vipTokenNow ? "酷狗会员歌曲取链失败。请确认会员未过期，或在官网重新登录后再试" : "未拿到 vip_token（网页 Cookie 换安卓凭证失败）。请在 www.kugou.com 重新完整登录后点「刷新登录状态」" : "酷狗未返回播放地址，请确认账号会员有效并在官网重新登录",
      trackerStatus: trackerResult.status || 0
    };
  }
  async function fetchKGUserPlaylistOfficial(cookieHeader, page, pagesize, opts) {
    opts = opts || {};
    const preferApp = opts.preferAppToken !== false;
    cookieHeader = await enrichKGCookieHeader(cookieHeader, { preferAppToken: preferApp });
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if (!userId || !token) {
      return { ok: false, lists: [], attempts: [], error: "NOT_LOGGED_IN" };
    }
    page = Math.max(1, Number(page) || 1);
    pagesize = Math.max(1, Math.min(100, Number(pagesize) || 50));
    const attempts = [];
    const merged = [];
    const seen = /* @__PURE__ */ new Set();
    const endpoints = [
      { base: KG_CLOUDLIST_GATEWAY, path: "/v7/get_all_list", headers: KG_CLOUDLIST_ROUTER }
    ];
    for (const listType of [2, 0, 1]) {
      for (let p = page; p <= page + 8; p += 1) {
        let pageLists = [];
        let pageOk = false;
        for (const endpoint of endpoints) {
          try {
            const body = await kgPostAndroidSigned(
              endpoint.base,
              endpoint.path,
              cookieHeader,
              {
                userid: userId,
                token,
                total_ver: 979,
                type: listType,
                page: p,
                pagesize
              },
              { plat: 1, userid: Number(userId) || userId, token },
              KG_CLOUDLIST_ROUTER,
              { preferAppToken: preferApp }
            );
            const lists = extractKGCloudLists(body);
            attempts.push({
              path: `${endpoint.base}${endpoint.path}`,
              page: p,
              type: listType,
              ok: kgCloudlistOk(body),
              status: body && body.status,
              error_code: body && body.error_code,
              count: Array.isArray(lists) ? lists.length : 0
            });
            if (Array.isArray(lists) && lists.length) {
              pageLists = lists.map((item) => Object.assign({}, item, {
                type: item.type != null ? item.type : listType
              }));
              pageOk = true;
              break;
            }
            if (kgCloudlistOk(body)) {
              pageOk = true;
              pageLists = [];
              break;
            }
          } catch (err) {
            attempts.push({
              path: `${endpoint.base}${endpoint.path}`,
              page: p,
              type: listType,
              ok: false,
              error: err && err.message ? err.message : String(err || "error")
            });
          }
        }
        if (!pageOk && !pageLists.length) break;
        pageLists.forEach((item) => {
          const key = String(kgPlaylistListId(item) || kgPlaylistGlobalId(item) || item.specialid || item.id || "");
          if (!key || seen.has(key)) return;
          seen.add(key);
          merged.push(item);
        });
        if (pageLists.length < pagesize) break;
      }
      if (listType === 2 && merged.length) break;
    }
    return {
      ok: merged.length > 0,
      lists: merged,
      attempts,
      error: merged.length ? "" : "KG_PLAYLIST_EMPTY"
    };
  }
  async function fetchKGWebSignedLists(cookieHeader) {
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieWebToken(cookieHeader) || kgCookieToken(cookieHeader);
    cookieHeader = await enrichKGCookieHeader(cookieHeader, { preferAppToken: false });
    if (!userId || !token) return { lists: [], attempts: [] };
    const mid = await getKGMid(cookieHeader);
    const dfid = kgCookieDfid(cookieHeader) || "-";
    const leanCookie = buildKGLeanCookie(cookieHeader);
    const attempts = [];
    const merged = /* @__PURE__ */ new Map();
    const endpoints = [
      { base: "https://wwwapi.kugou.com", path: "/cloudlist.service/v1/get_all_list", appid: 1014, clientver: 9003 },
      { base: "https://wwwapi.kugou.com", path: "/cloudlist/v1/get_all_list", appid: 1014, clientver: 9003 },
      { base: "https://gateway.kugou.com", path: "/cloudlist.service/v1/get_all_list", appid: 1014, clientver: 9003 }
    ];
    for (const endpoint of endpoints) {
      for (const listType of [2, 0, 1]) {
        try {
          const clienttime = Math.floor(Date.now() / 1e3);
          const params = {
            appid: endpoint.appid,
            clientver: endpoint.clientver,
            clienttime,
            mid,
            uuid: mid,
            dfid,
            userid: userId,
            token,
            type: listType,
            page: 1,
            pagesize: 100,
            plat: 1
          };
          params.signature = signatureKGWebParams(params);
          const qs = Object.keys(params).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join("&");
          const body = await kgFetchJSON(`${endpoint.base}${endpoint.path}?${qs}`, {
            referer: "https://www.kugou.com/",
            headers: {
              Cookie: leanCookie,
              "User-Agent": KG_UA_PC,
              Accept: "application/json, text/plain, */*"
            }
          });
          const lists = extractKGCloudLists(body);
          attempts.push({
            path: `${endpoint.base}${endpoint.path}`,
            type: listType,
            ok: kgCloudlistOk(body) || !!(lists && lists.length),
            status: body && body.status,
            error_code: body && (body.error_code || body.errcode || body.error),
            count: Array.isArray(lists) ? lists.length : 0
          });
          (Array.isArray(lists) ? lists : []).forEach((item) => {
            const pl = mapKGUserCollection(Object.assign({}, item, {
              type: item.type != null ? item.type : listType
            }), userId);
            if (!keepKGUserCollection(pl, userId)) return;
            const key = `${pl.type}:${pl.listId || pl.globalCollectionId || pl.id}`;
            const prev = merged.get(key);
            if (!prev) merged.set(key, pl);
            else {
              merged.set(key, Object.assign({}, prev, pl, {
                trackCount: Math.max(prev.trackCount || 0, pl.trackCount || 0),
                subscribed: !!(prev.subscribed || pl.subscribed),
                isFavorite: !!(prev.isFavorite || pl.isFavorite)
              }));
            }
          });
        } catch (err) {
          attempts.push({
            path: `${endpoint.base}${endpoint.path}`,
            type: listType,
            ok: false,
            error: err && err.message ? err.message : String(err || "error")
          });
        }
      }
      if (merged.size) break;
    }
    return { lists: Array.from(merged.values()), attempts };
  }
  async function fetchKGPlaylistCoverFromTracks(listId, globalCollectionId, cookieHeader) {
    listId = String(listId || "").trim();
    globalCollectionId = String(globalCollectionId || "").trim();
    const pickCover = (arr) => {
      for (const item of Array.isArray(arr) ? arr : []) {
        const song = item && item.hash ? item : mapKGSong(item, false);
        const cover = normalizeKGCover(song && song.cover || extractKGCover(item, 240), 240);
        if (cover) return cover;
      }
      return "";
    };
    cookieHeader = await enrichKGCookieHeader(cookieHeader, { preferAppToken: true });
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    if (listId && userId && token) {
      try {
        const body = await kgPostAndroidSigned(
          "https://gateway.kugou.com",
          "/v4/get_list_all_file",
          cookieHeader,
          {
            listid: Number(listId) || listId,
            userid: Number(userId) || userId,
            token,
            area_code: 1,
            show_relate_goods: 0,
            pagesize: 8,
            allplatform: 1,
            show_cover: 1,
            type: 0,
            page: 1
          },
          {},
          KG_CLOUDLIST_ROUTER,
          { preferAppToken: true }
        );
        const cover = pickCover(extractKGCloudLists(body));
        if (cover) return cover;
      } catch (_) {
      }
    }
    if (globalCollectionId) {
      try {
        const body = await kgFetchAndroidSigned(
          "https://gateway.kugou.com",
          "/pubsongs/v2/get_other_list_file_nofilt",
          cookieHeader,
          {
            area_code: 1,
            begin_idx: 0,
            plat: 1,
            type: 1,
            mode: 1,
            personal_switch: 1,
            pagesize: 8,
            global_collection_id: globalCollectionId
          },
          {}
        );
        const cover = pickCover(extractKGCloudLists(body));
        if (cover) return cover;
      } catch (_) {
      }
    }
    return "";
  }
  async function enrichKGFavoritePlaylist(playlists, cookieHeader, userId) {
    let list = (Array.isArray(playlists) ? playlists : []).filter((pl) => keepKGUserCollection(pl, userId));
    const favCandidates = list.filter((pl) => pl && (pl.isFavorite || isKGFavoriteName(pl.name) || String(pl.listId) === "2" || String(pl.id) === "2"));
    let bestFav = pickKGFavoriteList(favCandidates.map((pl) => ({
      name: pl.name,
      listid: pl.listId || pl.id,
      count: pl.trackCount,
      is_default: pl.isFavorite ? 1 : 0,
      is_favorite: pl.isFavorite ? 1 : 0,
      type: pl.listType,
      global_collection_id: pl.globalCollectionId
    })));
    let realFavId = String(kgPlaylistListId(bestFav) || bestFav && (bestFav.listid || bestFav.listId) || "").trim();
    let realFavCount = kgPlaylistSongCount(bestFav);
    let realFavGlobal = String(bestFav && (bestFav.global_collection_id || bestFav.globalCollectionId) || "").trim();
    if (!realFavId) {
      try {
        realFavId = String(await fetchKGFavoriteListId(cookieHeader, true) || "").trim();
      } catch (_) {
      }
    }
    if (!realFavId && favCandidates.length) {
      favCandidates.sort((a, b) => (Number(b.trackCount) || 0) - (Number(a.trackCount) || 0));
      realFavId = String(favCandidates[0].listId || favCandidates[0].id || "").trim();
      realFavCount = Number(favCandidates[0].trackCount) || 0;
      realFavGlobal = String(favCandidates[0].globalCollectionId || "").trim();
    }
    if (!realFavGlobal && realFavId && userId) {
      realFavGlobal = `collection_3_${userId}_${realFavId}_0`;
    }
    if (realFavId) {
      let cover = (favCandidates.find((pl) => pl.cover) || {}).cover || "";
      const maxCount = Math.max(
        realFavCount,
        ...favCandidates.map((pl) => Number(pl.trackCount) || 0),
        0
      );
      const creator = (favCandidates.find((pl) => pl.creator) || {}).creator || "酷狗音乐";
      if (!cover && maxCount > 0) {
        try {
          cover = await fetchKGPlaylistCoverFromTracks(realFavId, realFavGlobal, cookieHeader);
        } catch (_) {
        }
      }
      list = list.filter((pl) => !(pl && (pl.isFavorite || isKGFavoriteName(pl.name) || String(pl.listId) === "2" || String(pl.id) === "2")));
      list.unshift({
        provider: "kg",
        source: "kg",
        type: "playlist",
        id: realFavId,
        listId: realFavId,
        globalCollectionId: realFavGlobal,
        name: "我喜欢",
        cover,
        trackCount: maxCount,
        creator,
        ownerId: String(userId || ""),
        subscribed: false,
        isFavorite: true,
        listType: 0,
        ownedByMe: true
      });
    }
    list.sort((a, b) => {
      const af = Number(!!(a && a.isFavorite));
      const bf = Number(!!(b && b.isFavorite));
      if (af !== bf) return bf - af;
      const as = Number(!!(a && a.subscribed));
      const bs = Number(!!(b && b.subscribed));
      if (as !== bs) return as - bs;
      return 0;
    });
    return list;
  }
  function summarizeKGPlaylistAttempts(attempts) {
    const fails = (attempts || []).filter((a) => a && !a.ok).slice(0, 3);
    if (!fails.length) return "";
    return fails.map((a) => {
      const code = a.error_code != null ? a.error_code : a.error || a.status || "?";
      return `${a.path || "api"}@t${a.type}:${code}`;
    }).join(" | ");
  }
  async function handleKGUserPlaylists(cookieHeader) {
    cookieHeader = cookieHeader || await getKGCookie2();
    await syncKGVipCacheWithCookie(cookieHeader);
    const userId = kgCookieUserId(cookieHeader);
    const webToken = kgCookieWebToken(cookieHeader) || kgCookieToken(cookieHeader);
    if (!userId || !webToken) {
      return { provider: "kg", loggedIn: false, playlists: [], message: "未登录酷狗，无法获取歌单" };
    }
    const cachedAuth = await loadKGVipSessionCache(userId);
    const auth = await ensureKGAndroidAuth(cookieHeader, {
      requireAppToken: true,
      force: !(cachedAuth && cachedAuth.appToken && cachedAuth.sourceToken === webToken)
    });
    cookieHeader = auth.cookieHeader || cookieHeader;
    const hasAppToken = !!(auth && auth.hasAppToken);
    let playlists = [];
    let source = "empty";
    let attempts = [];
    attempts.push({
      path: "login_by_token",
      type: "-",
      ok: hasAppToken,
      error_code: hasAppToken ? 0 : "NO_APP_TOKEN"
    });
    if (hasAppToken) {
      try {
        const official = await fetchKGUserPlaylistOfficial(cookieHeader, 1, 50, { preferAppToken: true });
        attempts = attempts.concat(official.attempts || []);
        playlists = (official.lists || []).map((item) => mapKGUserCollection(item, userId)).filter((pl) => keepKGUserCollection(pl, userId));
        if (playlists.length) source = "user/playlist";
      } catch (_) {
      }
    }
    if (!playlists.length) {
      try {
        const web = await fetchKGWebSignedLists(cookieHeader);
        attempts = attempts.concat(web.attempts || []);
        let webLists = (web.lists || []).filter((pl) => keepKGUserPlaylist(pl, userId));
        if (!webLists.length && web.lists && web.lists.length) {
          webLists = web.lists.filter((pl) => pl && /^\d+$/.test(String(pl.listId || pl.id || "")));
        }
        if (webLists.length) {
          playlists = webLists;
          source = "web-signed";
        }
      } catch (_) {
      }
    }
    playlists = await enrichKGFavoritePlaylist(playlists, cookieHeader, userId);
    const created = playlists.filter((pl) => pl && !pl.subscribed && !pl.isFavorite).length;
    const collected = playlists.filter((pl) => pl && pl.subscribed).length;
    const hint = summarizeKGPlaylistAttempts(attempts);
    const code20017 = (attempts || []).some((a) => Number(a.error_code) === 20017);
    let message = "";
    if (!playlists.length) {
      if (!hasAppToken) {
        message = "网页登录凭证无法换成安卓 token（会员歌/云歌单都需要）。请在 www.kugou.com 退出后重新完整登录，再点「刷新登录状态」";
      } else if (code20017) {
        message = `酷狗鉴权失败 20017，安卓 token 可能无效。请重新登录酷狗后再试${hint ? `（${hint}）` : ""}`;
      } else {
        message = `未获取到酷狗歌单，请在 www.kugou.com 重新登录后再刷新${hint ? `（${hint}）` : ""}`;
      }
    }
    return {
      provider: "kg",
      loggedIn: true,
      userId,
      playlists,
      count: playlists.length,
      createdCount: created,
      collectedCount: collected,
      source,
      hasAppToken,
      hasVipToken: !!auth.vipToken,
      attempts: attempts.slice(0, 20),
      message
    };
  }
  async function fetchKGCloudlistTracks(listId, cookieHeader) {
    listId = String(listId || "").trim();
    if (!listId) return [];
    cookieHeader = await enrichKGCookieHeader(cookieHeader, { preferAppToken: true });
    const userId = kgCookieUserId(cookieHeader);
    const token = kgCookieToken(cookieHeader);
    const pageSize = 300;
    const attempts = [
      { base: KG_CLOUDLIST_GATEWAY, path: "/v4/get_list_all_file", headers: KG_CLOUDLIST_ROUTER },
      { base: KG_CLOUDLIST_GATEWAY, path: "/v2/get_list_all_file", headers: KG_CLOUDLIST_ROUTER }
    ];
    for (const listType of [0, 1]) {
      for (const endpoint of attempts) {
        let page = 1;
        let total = Infinity;
        const tracks = [];
        while (tracks.length < total && page <= 30) {
          const body = await kgPostAndroidSigned(
            endpoint.base,
            endpoint.path,
            cookieHeader,
            {
              listid: Number(listId) || listId,
              userid: Number(userId) || userId,
              token,
              area_code: 1,
              show_relate_goods: 0,
              pagesize: pageSize,
              allplatform: 1,
              show_cover: 1,
              type: listType,
              page
            },
            {},
            endpoint.headers,
            { preferAppToken: true }
          );
          if (!body) break;
          if (Number(body.status) === 0 && Number(body.error_code) !== 0) break;
          const info = extractKGCloudLists(body);
          const arr = Array.isArray(info) ? info : [];
          total = Number(body.data && (body.data.total || body.data.count || body.data.list_count) || body.total || arr.length) || arr.length;
          arr.forEach((item) => {
            const song = mapKGSong(item, false);
            if (song.hash) tracks.push(song);
          });
          if (!arr.length) break;
          page += 1;
        }
        if (tracks.length) return tracks;
      }
    }
    return [];
  }
  async function handleKGPlaylistTracks(id, cookieHeader, globalCollectionId) {
    id = String(id || "").trim();
    globalCollectionId = String(globalCollectionId || "").trim();
    if (!id && !globalCollectionId) return { provider: "kg", error: "Missing playlist id", tracks: [] };
    cookieHeader = cookieHeader || await getKGCookie2();
    await syncKGVipCacheWithCookie(cookieHeader);
    const auth = await ensureKGAndroidAuth(cookieHeader, { requireAppToken: true });
    cookieHeader = await enrichKGCookieHeader(auth.cookieHeader || cookieHeader, { preferAppToken: true });
    const loginUserId = kgCookieUserId(cookieHeader);
    const loggedIn = !!(loginUserId && kgCookieToken(cookieHeader));
    let tracks = [];
    let source = "cloudlist";
    let resolvedId = id || globalCollectionId;
    if (id === "fav" || id === "favorite" || isKGFavoriteName(id)) {
      try {
        const favId = String(await fetchKGFavoriteListId(cookieHeader, true) || "").trim();
        if (favId) resolvedId = favId;
      } catch (_) {
      }
    }
    const tryLoad = async (listOrGlobal) => {
      const key = String(listOrGlobal || "").trim();
      if (!key) return { tracks: [], id: key, source: "" };
      if (/^collection_/i.test(key) || !/^\d+$/.test(key) && key.includes("_")) {
        const m = key.match(/^collection_\d+_\d+_(\d+)_\d+$/i);
        if (m && m[1]) {
          const cloud2 = await fetchKGCloudlistTracks(m[1], cookieHeader);
          if (cloud2.length) return { tracks: cloud2, id: m[1], source: "cloudlist" };
        }
        const pub = await fetchKGGlobalCollectionTracks(key, cookieHeader);
        if (pub.length) return { tracks: pub, id: key, source: "pubsongs" };
        return { tracks: [], id: key, source: "" };
      }
      const cloud = await fetchKGCloudlistTracks(key, cookieHeader);
      if (cloud.length) return { tracks: cloud, id: key, source: "cloudlist" };
      if (loginUserId) {
        const globalId = `collection_3_${loginUserId}_${key}_0`;
        const pub = await fetchKGGlobalCollectionTracks(globalId, cookieHeader);
        if (pub.length) return { tracks: pub, id: key, source: "pubsongs" };
      }
      return { tracks: [], id: key, source: "" };
    };
    try {
      if (globalCollectionId) {
        const got = await tryLoad(globalCollectionId);
        if (got.tracks.length) {
          tracks = got.tracks;
          resolvedId = got.id || resolvedId;
          source = got.source;
        }
      }
      if (!tracks.length && resolvedId) {
        const got = await tryLoad(resolvedId);
        tracks = got.tracks;
        if (got.id) resolvedId = got.id;
        if (got.source) source = got.source;
      }
    } catch (_) {
    }
    if (!tracks.length) {
      try {
        const favId = String(await fetchKGFavoriteListId(cookieHeader, true) || "").trim();
        if (favId && favId !== resolvedId) {
          const got = await tryLoad(favId);
          if (got.tracks.length) {
            tracks = got.tracks;
            resolvedId = got.id || favId;
            source = got.source || "cloudlist-fav";
          }
        }
      } catch (_) {
      }
    }
    const cover = (() => {
      for (const song of tracks) {
        const c = normalizeKGCover(song && song.cover, 240);
        if (c) return c;
      }
      return "";
    })();
    const playlist = {
      id: resolvedId,
      provider: "kg",
      trackCount: tracks.length,
      source,
      cover,
      globalCollectionId: globalCollectionId || (loginUserId && /^\d+$/.test(String(resolvedId)) ? `collection_3_${loginUserId}_${resolvedId}_0` : "")
    };
    return { provider: "kg", loggedIn, playlist, tracks };
  }
  async function fetchKGGlobalCollectionTracks(globalId, cookieHeader) {
    globalId = String(globalId || "").trim();
    if (!globalId) return [];
    const pageSize = 100;
    let page = 1;
    let total = Infinity;
    const tracks = [];
    while (tracks.length < total && page <= 30) {
      const begin = (page - 1) * pageSize;
      const body = await kgFetchAndroidSigned(
        "https://gateway.kugou.com",
        "/pubsongs/v2/get_other_list_file_nofilt",
        cookieHeader,
        {
          area_code: 1,
          begin_idx: begin,
          plat: 1,
          type: 1,
          mode: 1,
          personal_switch: 1,
          pagesize: pageSize,
          global_collection_id: globalId
        },
        {}
      );
      const info = extractKGCloudLists(body);
      const arr = Array.isArray(info) ? info : [];
      total = Number(body && body.data && (body.data.total || body.data.count) || body.total || arr.length) || arr.length;
      arr.forEach((item) => {
        const song = mapKGSong(item, false);
        if (song.hash) tracks.push(song);
      });
      if (!arr.length) break;
      page += 1;
    }
    return tracks;
  }
  async function kgFetchWebSignedGet(baseURL, urlPath, extraParams, fetchOptions) {
    const mid = await getKGMid("");
    const clienttime = Math.floor(Date.now() / 1e3);
    const params = Object.assign({
      dfid: "-",
      mid,
      uuid: mid,
      clientver: KG_ANDROID_CLIENTVER,
      clienttime
    }, extraParams || {});
    params.signature = signatureKGWebParams(params);
    const qs = Object.keys(params).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join("&");
    const url = `${String(baseURL || "").replace(/\/$/, "")}${urlPath.startsWith("/") ? urlPath : `/${urlPath}`}?${qs}`;
    return kgFetchJSON(url, Object.assign({
      referer: "https://www.kugou.com/",
      headers: {
        "User-Agent": KG_UA_PC,
        Accept: "application/json, text/plain, */*"
      }
    }, fetchOptions || {}));
  }
  async function kgBuildQrDataUrl(text) {
    text = String(text || "").trim();
    if (!text) return "";
    try {
      return buildQrDataUrl(text);
    } catch (_) {
      return "";
    }
  }
  async function handleKGLoginQrKey() {
    const body = await kgFetchWebSignedGet("https://login-user.kugou.com", "/v2/qrcode", {
      appid: KG_QR_KEY_APPID,
      type: 1,
      plat: 4,
      qrcode_txt: `https://h5.kugou.com/apps/loginQRCode/html/index.html?appid=${KG_ANDROID_APPID}&`,
      srcappid: KG_SRCAPPID
    });
    const key = String(
      body && body.data && (body.data.qrcode || body.data.qrcode_key || body.data.key) || body && (body.qrcode || body.key) || ""
    ).trim();
    return {
      provider: "kg",
      code: key ? 200 : 500,
      unikey: key,
      key,
      status: body && body.status,
      error_code: body && body.error_code,
      message: key ? "" : "酷狗二维码 key 获取失败",
      raw: body
    };
  }
  async function handleKGLoginQrCreate(key) {
    key = String(key || "").trim();
    if (!key) return { provider: "kg", code: 400, error: "MISSING_KEY", message: "缺少二维码 key" };
    const url = `https://h5.kugou.com/apps/loginQRCode/html/index.html?qrcode=${encodeURIComponent(key)}`;
    const qrimg = await kgBuildQrDataUrl(url);
    return {
      provider: "kg",
      code: 200,
      data: { url, qrimg },
      url,
      qrimg
    };
  }
  var KG_QR_CHECK_TIMEOUT_MS = 45e3;
  var KG_QR_CHECK_MAX_CONSECUTIVE_TIMEOUTS = 3;
  var kgQrCheckTimeouts = /* @__PURE__ */ new Map();
  var resolveKgQrTimeoutAsWaiting = (consecutiveTimeouts, maxTimeouts = KG_QR_CHECK_MAX_CONSECUTIVE_TIMEOUTS) => Number(consecutiveTimeouts) < maxTimeouts;
  async function handleKGLoginQrCheck(key) {
    key = String(key || "").trim();
    if (!key) return { provider: "kg", status: 0, code: 0, message: "缺少二维码 key" };
    let body;
    try {
      body = await kgFetchWebSignedGet("https://login-user.kugou.com", "/v2/get_userinfo_qrcode", {
        plat: 4,
        appid: KG_ANDROID_APPID,
        srcappid: KG_SRCAPPID,
        qrcode: key
      }, { timeoutMs: KG_QR_CHECK_TIMEOUT_MS });
      kgQrCheckTimeouts.delete(key);
    } catch (error) {
      const attempts = (kgQrCheckTimeouts.get(key) || 0) + 1;
      kgQrCheckTimeouts.set(key, attempts);
      if (!resolveKgQrTimeoutAsWaiting(attempts)) {
        kgQrCheckTimeouts.delete(key);
        throw error;
      }
      noteLibraryStep("kugou", "qr:check:timeout", { attempts, retryAsWaiting: true });
      return {
        provider: "kg",
        status: 1,
        code: 1,
        message: "请用酷狗 App 扫码",
        loggedIn: false,
        timedOut: true
      };
    }
    const data = body && body.data || {};
    const status = Number(data.status != null ? data.status : body && body.status) || 0;
    const message = status === 0 ? "二维码已过期，请刷新" : status === 1 ? "请用酷狗 App 扫码" : status === 2 ? "已扫码，请在手机确认" : status === 4 ? "登录成功" : "等待扫码";
    if (status !== 4) {
      return {
        provider: "kg",
        status,
        code: status,
        message,
        loggedIn: false,
        error_code: body && body.error_code
      };
    }
    const userId = String(data.userid || data.user_id || data.KugooID || "").trim();
    const token = String(data.token || data.t || "").trim();
    if (!userId || !token) {
      return {
        provider: "kg",
        status: 4,
        code: 4,
        loggedIn: false,
        error: "QR_NO_TOKEN",
        message: "扫码成功但未返回 token，请刷新二维码重试",
        raw: data
      };
    }
    const nickname = stripKGHighlightHtml(data.nickname || data.nick_name || data.username || "");
    const avatar = normalizeKGCover(data.pic || data.user_pic || data.avatar || data.headimg || "", 180);
    const vipToken = String(data.vip_token || data.vipToken || "").trim();
    const vipType = Number(data.vip_type || data.vipType || 0) || (vipToken ? 6 : 0);
    const cookiePatch = {
      userid: userId,
      KugooID: userId,
      token,
      t: token
    };
    if (nickname) cookiePatch.NickName = nickname;
    if (avatar) cookiePatch.pic = avatar;
    if (vipToken) cookiePatch.vip_token = vipToken;
    if (vipType) cookiePatch.vip_type = String(vipType);
    try {
      await persistKGLoginCookies(cookiePatch);
    } catch (_) {
    }
    await saveKGVipSessionCache(userId, {
      appToken: token,
      sourceToken: token,
      vipToken,
      vipType,
      isVip: !!(vipType > 0 || vipToken),
      vipLabel: vipType === 33 || vipType === 4 ? "超级VIP" : vipType || vipToken ? "VIP" : "",
      authAt: Date.now()
    });
    const cookieHeader = await ensureKGCookie();
    const info = await getKGLoginStatus(cookieHeader);
    return {
      provider: "kg",
      status: 4,
      code: 4,
      loggedIn: true,
      message: "登录成功",
      userId,
      token,
      hasAppToken: true,
      hasVipToken: !!resolveKGEffectiveVipToken(cookieHeader, await loadKGVipSessionCache(userId)),
      ...info,
      nickname: info.nickname || nickname || `酷狗 ${userId}`,
      avatar: info.avatar || avatar
    };
  }

  // nativeBridge/api/login.js
  var PROVIDERS = /* @__PURE__ */ new Set(["netease", "qq", "kugou"]);
  function encodeKey(value) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(value || {}))));
  }
  function decodeKey(value) {
    try {
      return JSON.parse(decodeURIComponent(escape(atob(String(value || "")))));
    } catch (_) {
      return {};
    }
  }
  function normalizeProvider(provider) {
    const normalized = String(provider || "").trim().toLowerCase();
    if (!PROVIDERS.has(normalized)) throw new Error(`Unknown provider: ${provider}`);
    return normalized;
  }
  async function getNeteaseStatus() {
    const info = await getLoginInfo(await getNeteaseCookie());
    return {
      provider: "netease",
      loggedIn: !!(info == null ? void 0 : info.loggedIn),
      userId: (info == null ? void 0 : info.userId) || "",
      nickname: (info == null ? void 0 : info.nickname) || "",
      avatar: (info == null ? void 0 : info.avatar) || "",
      vipLabel: (info == null ? void 0 : info.vipLabel) || ""
    };
  }
  async function getQqStatus() {
    const info = await getQQLoginStatus();
    return {
      provider: "qq",
      loggedIn: !!(info == null ? void 0 : info.loggedIn),
      userId: (info == null ? void 0 : info.uin) || (info == null ? void 0 : info.userId) || "",
      nickname: (info == null ? void 0 : info.nickname) || "",
      avatar: (info == null ? void 0 : info.avatar) || (info == null ? void 0 : info.avatarUrl) || "",
      vipLabel: (info == null ? void 0 : info.vipLabel) || ""
    };
  }
  async function getKugouStatus() {
    const info = await getKGLoginStatus(await ensureKGCookie());
    return {
      provider: "kugou",
      loggedIn: !!(info == null ? void 0 : info.loggedIn),
      userId: (info == null ? void 0 : info.userId) || (info == null ? void 0 : info.userid) || "",
      nickname: (info == null ? void 0 : info.nickname) || "",
      avatar: (info == null ? void 0 : info.avatar) || (info == null ? void 0 : info.avatarUrl) || "",
      vipLabel: (info == null ? void 0 : info.vipLabel) || ""
    };
  }
  async function startProviderLogin(rawProvider) {
    var _a;
    const provider = normalizeProvider(rawProvider);
    if (provider === "netease") {
      const key2 = await handleLoginQrKey();
      const qr2 = await handleLoginQrCreate(key2.key);
      return {
        provider,
        key: encodeKey({ key: key2.key }),
        qrimg: qr2.qrimg || qr2.img || "",
        message: "请使用网易云音乐 App 扫码"
      };
    }
    if (provider === "qq") {
      const qr2 = await handleQQLoginQrCreate();
      return {
        provider,
        key: encodeKey({ qrsig: qr2.qrsig, ptqrtoken: qr2.ptqrtoken }),
        qrimg: qr2.qrimg || qr2.img || "",
        message: "请使用手机 QQ 扫码"
      };
    }
    const key = await handleKGLoginQrKey();
    const qr = await handleKGLoginQrCreate(key.key || key.unikey);
    return {
      provider,
      key: encodeKey({ key: key.key || key.unikey }),
      qrimg: qr.qrimg || ((_a = qr.data) == null ? void 0 : _a.qrimg) || "",
      message: "请使用酷狗音乐 App 扫码"
    };
  }
  async function pollProviderLogin(rawProvider, encodedKey) {
    const provider = normalizeProvider(rawProvider);
    const key = decodeKey(encodedKey);
    if (provider === "netease") {
      const result2 = await handleLoginQrCheck(key.key);
      const code = Number(result2 == null ? void 0 : result2.code);
      if (code === 803) {
        return { state: "confirmed", message: result2.message || "登录成功", user: await getNeteaseStatus() };
      }
      if (code === 800) return { state: "expired", message: result2.message || "二维码已过期" };
      if (code === 802) return { state: "scanned", message: result2.message || "已扫码，请在手机上确认" };
      if (code === 801) return { state: "waiting", message: result2.message || "等待扫码" };
      return { state: "error", message: (result2 == null ? void 0 : result2.message) || (result2 == null ? void 0 : result2.error) || "登录检查失败" };
    }
    if (provider === "qq") {
      const result2 = await handleQQLoginQrCheck(key.qrsig, key.ptqrtoken);
      if ((result2 == null ? void 0 : result2.isOk) || (result2 == null ? void 0 : result2.loggedIn)) {
        return { state: "confirmed", message: result2.message || "登录成功", user: await getQqStatus() };
      }
      if (result2 == null ? void 0 : result2.refresh) return { state: "expired", message: result2.message || "二维码已过期" };
      if ((result2 == null ? void 0 : result2.status) === "scanned" || Number(result2 == null ? void 0 : result2.code) === 67) {
        return { state: "scanned", message: result2.message || "已扫码，请在手机上确认" };
      }
      return { state: "waiting", message: (result2 == null ? void 0 : result2.message) || "等待扫码" };
    }
    const result = await handleKGLoginQrCheck(key.key);
    const status = Number((result == null ? void 0 : result.status) ?? (result == null ? void 0 : result.code));
    if (status === 4 || (result == null ? void 0 : result.loggedIn)) {
      return { state: "confirmed", message: result.message || "登录成功", user: await getKugouStatus() };
    }
    if (status === 0) return { state: "expired", message: result.message || "二维码已过期" };
    if (status === 2 || status === 3) return { state: "scanned", message: result.message || "已扫码，请在手机上确认" };
    if (status === 1) return { state: "waiting", message: result.message || "等待扫码" };
    return { state: "error", message: (result == null ? void 0 : result.message) || "登录检查失败" };
  }

  // nativeBridge/api/qq-mqtt.js
  var MQTT_HOST = "mu.y.qq.com";
  var MQTT_INITIAL_PATH = "/ws/handshake";
  var textEncoder = new TextEncoder();
  var textDecoder = new TextDecoder("utf-8");
  var concatBytes = (chunks) => {
    const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      out.set(chunk, offset);
      offset += chunk.length;
    }
    return out;
  };
  function encodeVariableInteger(input) {
    let value = input;
    const bytes = [];
    do {
      let digit = value % 128;
      value = Math.floor(value / 128);
      if (value > 0) digit |= 128;
      bytes.push(digit);
    } while (value > 0);
    return new Uint8Array(bytes);
  }
  function decodeVariableInteger(buffer, offset = 0) {
    let multiplier = 1;
    let value = 0;
    for (let index = 0; index < 4; index += 1) {
      if (offset + index >= buffer.length) return null;
      const digit = buffer[offset + index];
      value += (digit & 127) * multiplier;
      if ((digit & 128) === 0) return { value, bytes: index + 1 };
      multiplier *= 128;
    }
    throw new Error("Malformed MQTT variable integer");
  }
  function encodeUtf8(value) {
    const data = textEncoder.encode(String(value));
    return concatBytes([new Uint8Array([data.length >> 8 & 255, data.length & 255]), data]);
  }
  function readUtf8(buffer, offset) {
    const length = buffer[offset] << 8 | buffer[offset + 1];
    const start = offset + 2;
    return { value: textDecoder.decode(buffer.subarray(start, start + length)), next: start + length };
  }
  function encodeProperties(authMethod, properties) {
    const chunks = [];
    if (authMethod) chunks.push(new Uint8Array([21]), encodeUtf8(authMethod));
    for (const [key, value] of properties) {
      chunks.push(new Uint8Array([38]), encodeUtf8(key), encodeUtf8(value));
    }
    const data = concatBytes(chunks);
    return concatBytes([encodeVariableInteger(data.length), data]);
  }
  var wrapPacket = (header, body) => concatBytes([
    new Uint8Array([header]),
    encodeVariableInteger(body.length),
    body
  ]);
  function buildConnectPacket(clientId, qrcodeId) {
    const properties = encodeProperties("pass", [
      ["tmeAppID", "qqmusic"],
      ["business", "management"],
      ["hashTag", qrcodeId],
      ["clientTag", "management.user"],
      ["userID", qrcodeId]
    ]);
    return wrapPacket(16, concatBytes([
      encodeUtf8("MQTT"),
      // 协议级别 5（MQTT 5）+ 连接标志 0x02（clean start）。
      new Uint8Array([5, 2]),
      new Uint8Array([0, 45]),
      // keepalive
      properties,
      encodeUtf8(clientId)
    ]));
  }
  function buildSubscribePacket(qrcodeId) {
    const properties = encodeProperties(null, [
      ["authorization", "tmelogin"],
      ["pubsub", "unicast"]
    ]);
    return wrapPacket(130, concatBytes([
      new Uint8Array([0, 1]),
      // packet id
      properties,
      encodeUtf8(`management.qrcode_login/${qrcodeId}`),
      new Uint8Array([0])
      // requested QoS 0
    ]));
  }
  function skipProperty(buffer, offset, id) {
    if ([3, 8, 18, 21, 26, 28, 31].includes(id)) return readUtf8(buffer, offset).next;
    if ([19, 33, 34, 35].includes(id)) return offset + 2;
    if ([2, 17, 24, 39].includes(id)) return offset + 4;
    if ([1, 23, 25, 36, 37, 40, 41, 42].includes(id)) return offset + 1;
    if ([9, 22].includes(id)) return offset + 2 + (buffer[offset] << 8 | buffer[offset + 1]);
    if (id === 11) {
      const value = decodeVariableInteger(buffer, offset);
      if (!value) throw new Error("Truncated MQTT subscription identifier");
      return offset + value.bytes;
    }
    throw new Error(`Unsupported MQTT property 0x${id.toString(16)}`);
  }
  function parseProperties(buffer, offset) {
    const length = decodeVariableInteger(buffer, offset);
    if (!length) throw new Error("Truncated MQTT properties");
    let cursor = offset + length.bytes;
    const end = cursor + length.value;
    const userProperties = {};
    const values = { userProperties };
    while (cursor < end) {
      const id = buffer[cursor];
      cursor += 1;
      if (id === 38) {
        const key = readUtf8(buffer, cursor);
        const value = readUtf8(buffer, key.next);
        userProperties[key.value] = value.value;
        cursor = value.next;
      } else if (id === 28 || id === 31) {
        const value = readUtf8(buffer, cursor);
        values[id === 28 ? "serverReference" : "reasonString"] = value.value;
        cursor = value.next;
      } else {
        cursor = skipProperty(buffer, cursor, id);
      }
    }
    return { values, next: end };
  }
  function splitPackets(buffer) {
    const packets = [];
    let cursor = 0;
    while (cursor < buffer.length) {
      const remaining = decodeVariableInteger(buffer, cursor + 1);
      if (!remaining) break;
      const end = cursor + 1 + remaining.bytes + remaining.value;
      if (end > buffer.length) break;
      packets.push(buffer.subarray(cursor, end));
      cursor = end;
    }
    return { packets, rest: buffer.subarray(cursor) };
  }
  function parseConnack(packet) {
    const remaining = decodeVariableInteger(packet, 1);
    if (!remaining) throw new Error("Truncated MQTT CONNACK");
    const offset = 1 + remaining.bytes;
    return { reasonCode: packet[offset + 1], ...parseProperties(packet, offset + 2).values };
  }
  function parsePublish(packet) {
    const remaining = decodeVariableInteger(packet, 1);
    if (!remaining) throw new Error("Truncated MQTT PUBLISH");
    let cursor = 1 + remaining.bytes;
    cursor = readUtf8(packet, cursor).next;
    if ((packet[0] >> 1 & 3) > 0) cursor += 2;
    const properties = parseProperties(packet, cursor);
    const users = properties.values.userProperties || {};
    const raw = textDecoder.decode(packet.subarray(properties.next));
    let payload = null;
    if (raw) {
      try {
        payload = JSON.parse(raw);
      } catch (_) {
        payload = null;
      }
    }
    return { type: typeof users.type === "string" ? users.type : null, payload };
  }
  var createPacketQueue = () => {
    let buffered = new Uint8Array(0);
    const packets = [];
    const waiters = [];
    let terminalError = null;
    const settle = () => {
      while (waiters.length && packets.length) waiters.shift().resolve(packets.shift());
      while (terminalError && waiters.length) waiters.shift().reject(terminalError);
    };
    return {
      handlers: {
        message: (value) => {
          const incoming = value instanceof Uint8Array ? value : new Uint8Array(value);
          const split = splitPackets(concatBytes([buffered, incoming]));
          buffered = split.rest;
          packets.push(...split.packets);
          settle();
        },
        error: () => {
          terminalError = new Error("MQTT WebSocket error");
          settle();
        },
        close: () => {
          terminalError = new Error("MQTT WebSocket closed");
          settle();
        }
      },
      next(timeoutMs) {
        if (packets.length) return Promise.resolve(packets.shift());
        if (terminalError) return Promise.reject(terminalError);
        return new Promise((resolve, reject) => {
          const waiter = { resolve, reject };
          waiters.push(waiter);
          const timer = setTimeout(() => {
            const index = waiters.indexOf(waiter);
            if (index >= 0) waiters.splice(index, 1);
            reject(new Error("MQTT packet timeout"));
          }, timeoutMs);
          waiter.resolve = (packet) => {
            clearTimeout(timer);
            resolve(packet);
          };
          waiter.reject = (error) => {
            clearTimeout(timer);
            reject(error);
          };
        });
      }
    };
  };
  var openWebSocket = (url, handlers) => new Promise((resolve, reject) => {
    let socket;
    try {
      socket = new WebSocket(url, "mqtt");
    } catch (error) {
      reject(new Error(`MQTT WebSocket open failed: ${error && error.message || error}`));
      return;
    }
    socket.binaryType = "arraybuffer";
    const timer = setTimeout(() => {
      try {
        socket.close();
      } catch (_) {
      }
      reject(new Error("MQTT handshake timeout"));
    }, 2e4);
    socket.onopen = () => {
      clearTimeout(timer);
      socket.onmessage = (event) => handlers.message(event.data);
      socket.onerror = () => handlers.error(new Error("MQTT WebSocket error"));
      socket.onclose = () => handlers.close();
      resolve({
        send: (data) => socket.send(data),
        close: () => {
          try {
            socket.close();
          } catch (_) {
          }
        }
      });
    };
    socket.onerror = () => {
      clearTimeout(timer);
      reject(new Error("MQTT handshake failed"));
    };
  });
  var redirectPath = (path, reference) => {
    const parts = path.replace(/\/$/, "").split("/");
    if (parts[parts.length - 1] && parts[parts.length - 1].includes(":")) parts[parts.length - 1] = reference;
    else parts.push(reference);
    return parts.join("/");
  };
  async function connectMqtt(qrcodeId) {
    let path = MQTT_INITIAL_PATH;
    for (let redirects = 0; redirects <= 3; redirects += 1) {
      const { handlers, next } = createPacketQueue();
      const socket = await openWebSocket(`wss://${MQTT_HOST}${path}`, handlers);
      const clientId = `${Date.now()}${Math.floor(Math.random() * 1e4)}`;
      socket.send(buildConnectPacket(clientId, qrcodeId));
      const connack = parseConnack(await next(2e4));
      const reasonCode = Number(connack.reasonCode);
      if (reasonCode === 0) return { socket, next };
      socket.close();
      const reference = String(connack.serverReference || "");
      if (![156, 157].includes(reasonCode) || !reference || redirects === 3) {
        throw new Error(`MQTT CONNACK rejected: 0x${reasonCode.toString(16)}`);
      }
      path = redirectPath(path, reference);
    }
    throw new Error("MQTT redirect limit exceeded");
  }
  var createQrMqttListener = (qrcodeId, onEvent, timeoutMs) => {
    let activeSocket = null;
    let readySettled = false;
    let resolveReady = () => void 0;
    let rejectReady = () => void 0;
    const ready = new Promise((resolve, reject) => {
      resolveReady = resolve;
      rejectReady = reject;
    });
    const done = (async () => {
      let socket = null;
      let ping = null;
      let closed = false;
      try {
        const connection = await connectMqtt(qrcodeId);
        socket = connection.socket;
        activeSocket = socket;
        ping = setInterval(() => {
          if (closed || !socket) return;
          try {
            socket.send(new Uint8Array([192, 0]));
          } catch (_) {
            closed = true;
          }
        }, 3e4);
        socket.send(buildSubscribePacket(qrcodeId));
        for (; ; ) {
          const packet = await connection.next(2e4);
          if (packet[0] >> 4 === 9) {
            const reasonCode = packet[packet.length - 1] ?? 128;
            if (reasonCode >= 128) throw new Error(`MQTT SUBACK rejected: 0x${reasonCode.toString(16)}`);
            break;
          }
          if (packet[0] >> 4 === 3) onEvent(parsePublish(packet));
        }
        onEvent({ type: "waiting", payload: null });
        readySettled = true;
        resolveReady();
        const deadline = Date.now() + timeoutMs;
        while (Date.now() < deadline) {
          const packet = await connection.next(Math.max(1, deadline - Date.now()));
          if (packet[0] >> 4 !== 3) continue;
          const event = parsePublish(packet);
          onEvent(event);
          if (["cookies", "canceled", "timeout", "loginFailed"].includes(event.type || "")) return;
        }
        onEvent({ type: "timeout", payload: null });
      } catch (error) {
        if (!readySettled) rejectReady(error instanceof Error ? error : new Error(String(error)));
        throw error;
      } finally {
        closed = true;
        if (ping) clearInterval(ping);
        if (socket) socket.close();
      }
    })();
    void done.catch(() => void 0);
    return { ready, done, close: () => {
      if (activeSocket) activeSocket.close();
    } };
  };

  // nativeBridge/api/qq-native-login.js
  var QQ_MOBILE_LOGIN_TYPE2 = 6;
  var NATIVE_QR_TTL_MS = 3 * 60 * 1e3;
  var nativeQrSessions = /* @__PURE__ */ new Map();
  var dropSession = (qrcodeId) => {
    var _a, _b;
    const session = nativeQrSessions.get(qrcodeId);
    if (!session) return;
    try {
      (_b = (_a = session.listener) == null ? void 0 : _a.close) == null ? void 0 : _b.call(_a);
    } catch (_) {
    }
    nativeQrSessions.delete(qrcodeId);
  };
  var exchangeNativeCredential = async (session, payload) => {
    var _a, _b;
    const cookies = payload && payload.cookies || {};
    const musicid = String((cookies.qqmusic_uin || {}).value || "").trim();
    const token = String((cookies.qqmusic_key || {}).value || "").trim();
    noteQrLoginStep("native:cookies", { hasMusicId: Boolean(musicid), hasToken: Boolean(token) });
    if (!musicid || !token) {
      session.state = "failed";
      session.error = "扫码回调缺少凭据（qqmusic_uin / qqmusic_key）";
      return;
    }
    const result = await qqAnonymousMusicuCall(
      "music.login.LoginServer",
      "Login",
      { musicid: Number.isSafeInteger(Number(musicid)) ? Number(musicid) : musicid, qrCodeID: session.qrcodeId, token },
      { tmeLoginType: QQ_MOBILE_LOGIN_TYPE2 }
    );
    const data = result.data && typeof result.data === "object" ? result.data : {};
    const musickey = String(data.musickey || "").trim();
    const musicId = String(data.str_musicid || Number.isSafeInteger(Number(data.musicid)) && data.musicid || musicid).replace(/\D/g, "");
    noteQrLoginStep("native:exchange", {
      ok: result.ok,
      code: result.code,
      subcode: result.subcode,
      hasMusicKey: Boolean(musickey)
    });
    if (!result.ok || !musickey || !musicId) {
      session.state = "failed";
      session.error = `换票失败（code ${result.code ?? "n/a"}）`;
      return;
    }
    const cookie = [
      `uin=o${musicId}`,
      `qqmusic_uin=o${musicId}`,
      `qm_keyst=${musickey}`,
      `qqmusic_key=${musickey}`,
      `str_musicid=${musicId}`,
      "tmeLoginType=" + (Number(data.loginType ?? ((_a = cookies.tmeLoginType) == null ? void 0 : _a.value)) === 1 ? 1 : 6),
      "login_type=" + (Number(data.loginType ?? ((_b = cookies.tmeLoginType) == null ? void 0 : _b.value)) === 1 ? 2 : 1)
    ].join("; ");
    const loginSession = buildLoginSession(cookie);
    await writeSessionCookies(loginSession);
    session.credential = loginSession;
    session.state = "confirmed";
    noteQrLoginStep("native:session", { cookieCount: loginSession.cookieList.length });
  };
  var handleNativeEvent = (session, event) => {
    const type = String(event && event.type || "");
    noteQrLoginStep("native:event", { type });
    if (type === "waiting" || session.state === "exchanging" || session.state === "confirmed") return;
    if (type === "scanned") {
      session.state = "scanned";
      return;
    }
    if (type === "cookies" || type === "authorized") {
      session.state = "exchanging";
      notifyQqConfirmation();
      void exchangeNativeCredential(session, event.payload).catch((error) => {
        session.state = "failed";
        session.error = String(error && error.message || error);
      });
      return;
    }
    if (type === "canceled") {
      session.state = "canceled";
      return;
    }
    if (type === "timeout") {
      session.state = "expired";
      return;
    }
    if (type === "loginFailed") {
      session.state = "failed";
      session.error = "手机端登录失败";
    }
  };
  async function qqNativeCreateLoginQr() {
    const result = await qqAnonymousMusicuCall(
      "music.login.LoginServer",
      "CreateQRCode",
      { tmeAppID: "qqmusic", ct: 11, cv: 14090008 },
      { ct: 23, cv: 0 }
    );
    const data = result.data && typeof result.data === "object" ? result.data : {};
    const qrcodeId = String(data.qrcodeID || "").trim();
    const encoded = String(data.qrcode || "").split(",").pop().trim();
    noteQrLoginStep("native:create", {
      ok: result.ok,
      code: result.code,
      hasQrcodeId: Boolean(qrcodeId),
      imageChars: encoded.length
    });
    if (!result.ok || !qrcodeId || !encoded) {
      throw new Error(`QQ CreateQRCode failed (code ${result.code ?? "n/a"})`);
    }
    const session = {
      qrcodeId,
      state: "waiting",
      error: "",
      credential: null,
      expiresAt: Date.now() + NATIVE_QR_TTL_MS
    };
    const listener = createQrMqttListener(
      qrcodeId,
      (event) => handleNativeEvent(session, event),
      NATIVE_QR_TTL_MS
    );
    session.listener = listener;
    nativeQrSessions.set(qrcodeId, session);
    try {
      await listener.ready;
    } catch (e) {
      dropSession(qrcodeId);
      throw e;
    }
    listener.done.catch(() => {
      if (["waiting", "scanned"].includes(session.state)) session.state = "failed";
    });
    noteQrLoginStep("native:ready", { qrcodeIdTail: qrcodeId.slice(-4) });
    return { qrcodeId, qrimg: `data:image/png;base64,${encoded}` };
  }
  async function qqNativeCheckLoginQr(qrcodeId) {
    const session = nativeQrSessions.get(String(qrcodeId || ""));
    if (!session) return { refresh: true, message: "二维码已失效，请重新获取" };
    if (session.state === "confirmed" && session.credential) {
      dropSession(session.qrcodeId);
      return {
        isOk: true,
        loggedIn: true,
        message: "登录成功",
        session: session.credential
      };
    }
    if (session.state === "failed") {
      const reason = session.error || "登录失败";
      dropSession(session.qrcodeId);
      return {
        status: "error",
        retryable: false,
        failureStage: "native-login",
        failureReason: reason,
        message: reason
      };
    }
    if (session.state === "canceled") {
      dropSession(session.qrcodeId);
      return { refresh: true, message: "已取消登录" };
    }
    if (session.state === "expired" || Date.now() > session.expiresAt) {
      dropSession(session.qrcodeId);
      return { refresh: true, message: "二维码已过期" };
    }
    if (session.state === "exchanging") return { message: "正在换取凭证…" };
    if (session.state === "scanned") return { status: "scanned", message: "已扫码，请在手机上确认" };
    return { message: "等待扫码" };
  }

  // nativeBridge/platforms.mjs
  async function resolvePlayback(provider, input) {
    const quality = ["standard", "exhigh", "lossless", "hires"][input.quality] || "standard";
    const error = (reason) => ({ kind: "error", reason });
    let result;
    if (!input.id || !input.uid) return error("session");
    if (provider === "qq" && /^[a-zA-Z0-9]+$/.test(input.id)) {
      const cookie = await getQQCookie();
      if (!qqCookiePlaybackKey(cookie) || qqCookieUin(cookie) !== input.uid) return error("session");
      result = await handleQQSongUrl(input.id, input.mediaMid, quality, cookie);
    } else if (provider === "netease" && /^\d+$/.test(input.id)) {
      const cookie = await getNeteaseCookie();
      if (!cookie) return error("session");
      result = await handleSongUrl(input.id, cookie, quality);
    } else if (provider === "kugou" && /^[a-f0-9]{32}$/i.test(input.id)) {
      const cookie = await ensureKGCookie();
      if (!cookie) return error("session");
      result = await handleKGSongUrl(
        input.id,
        input.albumId,
        input.albumAudioId,
        quality === "hires" ? "lossless" : quality,
        cookie,
        { hash320: input.hash320, hashSq: input.hashSq }
      );
    } else return error("unavailable");
    if ((result == null ? void 0 : result.loggedIn) === false || (result == null ? void 0 : result.reason) === "login_required") return error("session");
    if ((result == null ? void 0 : result.trial) || (result == null ? void 0 : result.preview) || (result == null ? void 0 : result.restriction) || (result == null ? void 0 : result.reason) === "vip_required") return error("restricted");
    if ((result == null ? void 0 : result.loggedIn) !== true || (result == null ? void 0 : result.playable) !== true || !result.url) return error("unavailable");
    return { kind: "stream", url: result.url };
  }
  async function startProviderLogin2(provider) {
    if (provider !== "qq") return startProviderLogin(provider);
    const { qrcodeId, qrimg } = await qqNativeCreateLoginQr();
    return { key: qrcodeId, qrimg };
  }
  async function pollProviderLogin2(provider, key) {
    if (provider !== "qq") return pollProviderLogin(provider, key);
    const reply = await qqNativeCheckLoginQr(key);
    if (reply.refresh) return { state: "expired" };
    if (reply.status === "error") return { state: "error" };
    if (!reply.loggedIn) return { state: reply.status === "scanned" ? "scanned" : "waiting" };
    const session = await getQQCookie();
    if (!qqCookiePlaybackKey(session) || !qqCookieUin(session)) return { state: "error" };
    const user = await getQQLoginStatus(session);
    if (!(user == null ? void 0 : user.loggedIn) || String(user.userId || user.uin) !== qqCookieUin(session)) return { state: "error" };
    return { state: "confirmed", user };
  }
  async function readLibrary(provider, known) {
    let user, result;
    if (provider === "netease") {
      const session = await getNeteaseCookie();
      result = await handleUserPlaylists(session, 1e3);
      user = result;
    } else if (provider === "qq") {
      const session = await getQQCookie();
      user = known || await getQQLoginStatus(session);
      if (user.loggedIn) result = await handleQQUserPlaylists(session);
    } else if (provider === "kugou") {
      const session = await ensureKGCookie();
      user = known || await getKGLoginStatus(session);
      if (user.loggedIn) result = await handleKGUserPlaylists(session);
    }
    return { user, result };
  }
  async function readTracks(provider, list) {
    if (provider === "netease") return handlePlaylistTracks(list.id, await getNeteaseCookie());
    if (provider === "qq") {
      const cookie = await getQQCookie();
      const result = await handleQQPlaylistTracks(list.id, cookie, { dirid: list.dirid });
      const missing = ((result == null ? void 0 : result.tracks) || (result == null ? void 0 : result.songs) || []).filter((t) => (t == null ? void 0 : t.mid) && !t.cover);
      if (missing.length) await qqSongDetailsBatch(missing.slice(0, 200), cookie).catch(() => {
      });
      return result;
    }
    if (provider === "kugou") return handleKGPlaylistTracks(list.id, await ensureKGCookie(), list.globalId);
    throw Error("unknown platform");
  }
  return __toCommonJS(platforms_exports);
})();
