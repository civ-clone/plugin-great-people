"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.playerGoldenAge = exports.getAdditionalData = exports.cityGreatPeople = void 0;
__exportStar(require("./EngineerSpecialist"), exports);
__exportStar(require("./engineers"), exports);
__exportStar(require("./generals"), exports);
__exportStar(require("./goldenAges"), exports);
__exportStar(require("./names"), exports);
__exportStar(require("./numbers"), exports);
__exportStar(require("./points"), exports);
__exportStar(require("./registerRules"), exports);
var registerAdditionalData_1 = require("./registerAdditionalData");
Object.defineProperty(exports, "cityGreatPeople", { enumerable: true, get: function () { return registerAdditionalData_1.cityGreatPeople; } });
Object.defineProperty(exports, "getAdditionalData", { enumerable: true, get: function () { return registerAdditionalData_1.getAdditionalData; } });
Object.defineProperty(exports, "playerGoldenAge", { enumerable: true, get: function () { return registerAdditionalData_1.playerGoldenAge; } });
//# sourceMappingURL=index.js.map