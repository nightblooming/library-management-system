"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const allowedOrigins = [
    'http://localhost:5173',
    process.env.FRONTEND_URL,
].filter(Boolean);
app.enableCors({
    origin: allowedOrigins,
    credentials: true,
});
void bootstrap();
//# sourceMappingURL=main.js.map