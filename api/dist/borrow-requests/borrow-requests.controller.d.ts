import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
export declare class BorrowRequestsController {
    private readonly borrowRequestsService;
    constructor(borrowRequestsService: BorrowRequestsService);
    create(req: any, dto: CreateBorrowRequestDto): Promise<({
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        book: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            author: string;
            isbn: string;
            totalCopies: number;
            genreId: number;
            publishedAt: Date | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        bookId: number;
        dueDate: Date | null;
        status: import("@prisma/client").$Enums.BorrowStatus;
        returnedAt: Date | null;
        fineAmount: number;
        userId: number;
    }) | ({
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        book: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            author: string;
            isbn: string;
            totalCopies: number;
            genreId: number;
            publishedAt: Date | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        bookId: number;
        dueDate: Date | null;
        status: import("@prisma/client").$Enums.BorrowStatus;
        returnedAt: Date | null;
        fineAmount: number;
        userId: number;
    })[]>;
    findMine(req: any): Promise<({
        book: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            author: string;
            isbn: string;
            totalCopies: number;
            genreId: number;
            publishedAt: Date | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        bookId: number;
        dueDate: Date | null;
        status: import("@prisma/client").$Enums.BorrowStatus;
        returnedAt: Date | null;
        fineAmount: number;
        userId: number;
    })[]>;
    findAll(): Promise<({
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        book: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            author: string;
            isbn: string;
            totalCopies: number;
            genreId: number;
            publishedAt: Date | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        bookId: number;
        dueDate: Date | null;
        status: import("@prisma/client").$Enums.BorrowStatus;
        returnedAt: Date | null;
        fineAmount: number;
        userId: number;
    })[]>;
    updateStatus(id: number, dto: UpdateBorrowRequestDto): Promise<{
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        book: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            author: string;
            isbn: string;
            totalCopies: number;
            genreId: number;
            publishedAt: Date | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        bookId: number;
        dueDate: Date | null;
        status: import("@prisma/client").$Enums.BorrowStatus;
        returnedAt: Date | null;
        fineAmount: number;
        userId: number;
    }>;
}
