#!/usr/bin/env node
"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable no-console */
var ts_morph_1 = require("ts-morph");
var fs = require("node:fs");
var path = require("node:path");
/**
 * CLI args:
 *   --out <dir>          Output directory (default: ./rust_enums)
 *   --drop-prefix <txt>  If provided, removes this leading prefix from enum names when generating Rust names
 *                        Example: ParkSpotVehicleType -> VehicleType  (drop-prefix=ParkSpot)
 */
var args = process.argv.slice(2);
function readArg(flag, def) {
    var i = args.indexOf(flag);
    return i >= 0 && args[i + 1] ? args[i + 1] : def;
}
var OUT_DIR = readArg('--out', 'rust_enums');
var DROP_PREFIX = readArg('--drop-prefix', ''); // e.g. "ParkSpot"
function ensureDir(p) {
    if (!fs.existsSync(p))
        fs.mkdirSync(p, { recursive: true });
}
function pascalToSnake(name) {
    // VehicleType -> vehicle_type
    return name
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1_$2')
        .toLowerCase();
}
function dropPrefix(name, prefix) {
    if (!prefix)
        return name;
    return name.startsWith(prefix) ? name.slice(prefix.length) : name;
}
function rustFileHeader() {
    return [
        '// AUTO-GENERATED from TS enums by ts-enums-to-rust (ts-morph). Do not edit.',
        'use std::fmt;',
        'use std::str::FromStr;',
        '',
    ].join('\n');
}
function genRustEnumBlock(rustName, variants) {
    var enumDerive = '#[derive(Debug, Clone, PartialEq, Eq)]';
    var enumDecl = "pub enum ".concat(rustName, " {\n") +
        variants.map(function (v) { return "    ".concat(v.ident, ","); }).join('\n') +
        "\n}\n";
    var displayImpl = "impl fmt::Display for ".concat(rustName, " {\n") +
        "    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {\n" +
        "        let s = match self {\n" +
        variants
            .map(function (v) { return "            ".concat(rustName, "::").concat(v.ident, " => \"").concat(v.value, "\","); })
            .join('\n') +
        "\n        };\n" +
        "        write!(f, \"{}\", s)\n" +
        "    }\n" +
        "}\n";
    var fromStrImpl = "impl FromStr for ".concat(rustName, " {\n") +
        "    type Err = String;\n" +
        "    fn from_str(s: &str) -> Result<Self, Self::Err> {\n" +
        "        match s {\n" +
        variants
            .map(function (v) { return "            \"".concat(v.value, "\" => Ok(").concat(rustName, "::").concat(v.ident, "),"); })
            .join('\n') +
        "            other => Err(format!(\"Invalid ".concat(rustName, ": {}\", other)),\n") +
        "        }\n" +
        "    }\n" +
        "}\n";
    return [enumDerive, enumDecl, displayImpl, fromStrImpl].join('\n');
}
function isExportedEnum(e) {
    return e.hasModifier(ts_morph_1.SyntaxKind.ExportKeyword);
}
function allMembersAreStringLiterals(e) {
    return e.getMembers().every(function (m) {
        var init = m.getInitializer();
        return !!init && init.getKind() === ts_morph_1.SyntaxKind.StringLiteral;
    });
}
function tsIdentToRustVariant(tsIdent) {
    // Keep as-is (assumes TS enum keys are PascalCase/UpperCamelCase).
    // If you need to sanitize further, add rules here.
    return tsIdent.replace(/[^A-Za-z0-9_]/g, '_');
}
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var project, sourceFiles, converted, skippedNonString, skippedNotExported, _i, sourceFiles_1, sf, enums, _a, enums_1, e, tsName, rustName, variants, code, fileName, outPath;
        return __generator(this, function (_b) {
            ensureDir(OUT_DIR);
            project = new ts_morph_1.Project({
                // If you have a tsconfig.json, you can use tsConfigFilePath to improve type resolution:
                // tsConfigFilePath: "tsconfig.json",
                skipAddingFilesFromTsConfig: true,
            });
            // Add all .ts/.tsx files (except node_modules, dist, build)
            project.addSourceFilesAtPaths([
                '**/*.ts',
                '**/*.tsx',
                '!node_modules/**',
                '!dist/**',
                '!build/**',
                '!coverage/**',
                '!**/*.d.ts',
            ]);
            sourceFiles = project.getSourceFiles();
            converted = 0, skippedNonString = 0, skippedNotExported = 0;
            for (_i = 0, sourceFiles_1 = sourceFiles; _i < sourceFiles_1.length; _i++) {
                sf = sourceFiles_1[_i];
                enums = sf.getEnums();
                for (_a = 0, enums_1 = enums; _a < enums_1.length; _a++) {
                    e = enums_1[_a];
                    if (!isExportedEnum(e)) {
                        skippedNotExported++;
                        continue;
                    }
                    if (!allMembersAreStringLiterals(e)) {
                        skippedNonString++;
                        continue;
                    }
                    tsName = e.getName();
                    rustName = dropPrefix(tsName, DROP_PREFIX) || tsName;
                    variants = e.getMembers().map(function (m) {
                        var ident = tsIdentToRustVariant(m.getName());
                        var init = m.getInitializer();
                        var val = init.getLiteralText(); // gets 'car' from 'car'
                        return { ident: ident, value: val };
                    });
                    code = rustFileHeader() + '\n' + genRustEnumBlock(rustName, variants) + '\n';
                    fileName = "".concat(pascalToSnake(rustName), ".rs");
                    outPath = path.join(OUT_DIR, fileName);
                    fs.writeFileSync(outPath, code, 'utf8');
                    converted++;
                    console.log("\u2714 Generated ".concat(outPath, " from ").concat(tsName));
                }
            }
            console.log("\nDone. Enums converted: ".concat(converted, ". Skipped (non-string members): ").concat(skippedNonString, ". Skipped (not exported): ").concat(skippedNotExported, ". Output: ").concat(OUT_DIR));
            return [2 /*return*/];
        });
    });
}
main().catch(function (err) {
    console.error(err);
    process.exit(1);
});
