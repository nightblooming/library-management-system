"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let BookingsService = class BookingsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    buildDateTime(dateStr, timeStr) {
        if (timeStr.includes('T')) {
            return new Date(timeStr);
        }
        const baseDate = new Date(dateStr);
        const yyyy = baseDate.getUTCFullYear();
        const mm = String(baseDate.getUTCMonth() + 1).padStart(2, '0');
        const dd = String(baseDate.getUTCDate()).padStart(2, '0');
        const normalizedTime = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
        return new Date(`${yyyy}-${mm}-${dd}T${normalizedTime}.000Z`);
    }
    getDayRange(dateStr) {
        const baseDate = new Date(dateStr);
        const startOfDay = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate(), 0, 0, 0, 0));
        const endOfDay = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate(), 23, 59, 59, 999));
        return { startOfDay, endOfDay };
    }
    async create(userId, dto) {
        const space = await this.prisma.space.findUnique({
            where: { id: dto.spaceId },
        });
        if (!space) {
            throw new common_1.NotFoundException(`Space #${dto.spaceId} not found`);
        }
        const { startOfDay, endOfDay } = this.getDayRange(dto.date);
        const startDateTime = this.buildDateTime(dto.date, dto.startTime);
        const endDateTime = this.buildDateTime(dto.date, dto.endTime);
        if (Number.isNaN(startDateTime.getTime()) ||
            Number.isNaN(endDateTime.getTime()) ||
            endDateTime <= startDateTime) {
            throw new common_1.BadRequestException('endTime must be later than startTime');
        }
        const conflictingBooking = await this.prisma.booking.findFirst({
            where: {
                spaceId: dto.spaceId,
                status: client_1.BookingStatus.CONFIRMED,
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
                startTime: { lt: endDateTime },
                endTime: { gt: startDateTime },
            },
        });
        if (conflictingBooking) {
            throw new common_1.ConflictException('This space is already booked for the selected date and time range');
        }
        return this.prisma.booking.create({
            data: {
                userId,
                spaceId: dto.spaceId,
                date: startOfDay,
                startTime: startDateTime,
                endTime: endDateTime,
                status: client_1.BookingStatus.CONFIRMED,
            },
            include: {
                space: true,
                user: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
        });
    }
    async findAll() {
        return this.prisma.booking.findMany({
            include: {
                space: true,
                user: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
            orderBy: { startTime: 'asc' },
        });
    }
    async findMine(userId) {
        return this.prisma.booking.findMany({
            where: { userId },
            include: { space: true },
            orderBy: { startTime: 'asc' },
        });
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map