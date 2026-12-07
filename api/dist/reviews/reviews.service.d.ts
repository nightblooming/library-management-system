import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
export declare class ReviewsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listByBook(bookId: number): Promise<{
        averageRating: number;
        count: number;
        reviews: ({
            user: {
                name: string | null;
                id: number;
            };
        } & {
            id: number;
            createdAt: Date;
            bookId: number;
            userId: number;
            rating: number;
            comment: string;
        })[];
    }>;
    create(userId: number, bookId: number, dto: CreateReviewDto): Promise<{
        user: {
            name: string | null;
            id: number;
        };
    } & {
        id: number;
        createdAt: Date;
        bookId: number;
        userId: number;
        rating: number;
        comment: string;
    }>;
}
