import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
export declare class BorrowRequestsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: number, dto: CreateBorrowRequestDto): Promise<({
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
            totalCopies: number;
            isbn: string;
            publishedAt: Date | null;
            genreId: number;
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
            totalCopies: number;
            isbn: string;
            publishedAt: Date | null;
            genreId: number;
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
            totalCopies: number;
            isbn: string;
            publishedAt: Date | null;
            genreId: number;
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
    findMine(userId: number): Promise<({
        book: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            author: string;
            totalCopies: number;
            isbn: string;
            publishedAt: Date | null;
            genreId: number;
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
            totalCopies: number;
            isbn: string;
            publishedAt: Date | null;
            genreId: number;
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
