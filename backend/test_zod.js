"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const schema = zod_1.z.object({
    name: zod_1.z.string(),
});
try {
    schema.parse({ name: 123 });
}
catch (error) {
    if (error instanceof zod_1.z.ZodError) {
        console.log('HAS_ISSUES:', 'issues' in error);
        console.log('HAS_ERRORS:', 'errors' in error);
        if ('issues' in error) {
            console.log('First Issue Message:', error.issues[0].message);
        }
    }
}
