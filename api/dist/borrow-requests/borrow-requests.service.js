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
exports.BorrowRequestsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const fine_calculator_1 = require("./fine-calculator");
const DEFAULT_FINE_RATE_PER_DAY = 1.5;
const DEFAULT_LOAN_DAYS = 14;
let BorrowRequestsService = class BorrowRequestsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        const targetBookIds = dto.bookIds && dto.bookIds.length > 0
            ? Array.from(new Set(dto.bookIds))
            : dto.bookId
                ? [dto.bookId]
                : [];
        if (targetBookIds.length === 0) {
            throw new common_1.BadRequestException('Provide either bookId or a non-empty bookIds array from your reading list');
        }
        const books = await this.prisma.book.findMany({
            where: { id: { in: targetBookIds } },
        });
        if (books.length !== targetBookIds.length) {
            const foundIds = new Set(books.map((b) => b.id));
            const missingIds = targetBookIds.filter((id) => !foundIds.has(id));
            throw new common_1.NotFoundException(`Book(s) not found with ID(s): ${missingIds.join(', ')}`);
        }
        const defaultDueDate = dto.dueDate
            ? new Date(dto.dueDate)
            : new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);
        const createdRequests = await Promise.all(targetBookIds.map((bookId) => this.prisma.borrowRequest.create({
            data: {
                userId,
                bookId,
                status: client_1.BorrowStatus.PENDING,
                dueDate: defaultDueDate,
                fineAmount: 0,
            },
            include: {
                book: true,
                user: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
        })));
        return createdRequests.length === 1 ? createdRequests[0] : createdRequests;
    }
    async findAll() {
        return this.prisma.borrowRequest.findMany({
            include: {
                book: true,
                user: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findMine(userId) {
        return this.prisma.borrowRequest.findMany({
            where: { userId },
            include: { book: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateStatus(id, dto) {
        const existing = await this.prisma.borrowRequest.findUnique({
            where: { id },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Borrow request #${id} not found`);
        }
        const dueDate = dto.dueDate
            ? new Date(dto.dueDate)
            : existing.dueDate ??
                new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);
        let returnedAt = existing.returnedAt;
        let fineAmount = existing.fineAmount;
        if (dto.status === client_1.BorrowStatus.APPROVED && !existing.dueDate && !dto.dueDate) {
        }
        if (dto.status === client_1.BorrowStatus.RETURNED) {
            returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
            fineAmount = (0, fine_calculator_1.calculateFine)(dueDate, returnedAt, DEFAULT_FINE_RATE_PER_DAY);
        }
        return this.prisma.borrowRequest.update({
            where: { id },
            data: {
                status: dto.status,
                dueDate,
                returnedAt,
                fineAmount,
            },
            include: {
                book: true,
                user: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
        });
    }
};
exports.BorrowRequestsService = BorrowRequestsService;
exports.BorrowRequestsService = BorrowRequestsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BorrowRequestsService);
//# sourceMappingURL=borrow-requests.service.js.map