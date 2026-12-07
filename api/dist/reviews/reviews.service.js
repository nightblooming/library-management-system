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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReviewsService = class ReviewsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async listByBook(bookId) {
        const book = await this.prisma.book.findUnique({ where: { id: bookId } });
        if (!book) {
            throw new common_1.NotFoundException(`Book #${bookId} not found`);
        }
        const reviews = await this.prisma.review.findMany({
            where: { bookId },
            include: {
                user: { select: { id: true, name: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        const averageRating = reviews.length > 0
            ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
            : 0;
        return { averageRating, count: reviews.length, reviews };
    }
    async create(userId, bookId, dto) {
        const book = await this.prisma.book.findUnique({ where: { id: bookId } });
        if (!book) {
            throw new common_1.NotFoundException(`Book #${bookId} not found`);
        }
        const existing = await this.prisma.review.findUnique({
            where: { userId_bookId: { userId, bookId } },
        });
        if (existing) {
            throw new common_1.ConflictException('You have already reviewed this book');
        }
        return this.prisma.review.create({
            data: {
                userId,
                bookId,
                rating: dto.rating,
                comment: dto.comment.trim(),
            },
            include: {
                user: { select: { id: true, name: true } },
            },
        });
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map