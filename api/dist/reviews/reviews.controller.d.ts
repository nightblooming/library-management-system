import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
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
    create(bookId: number, req: any, dto: CreateReviewDto): Promise<{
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
