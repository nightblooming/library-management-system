import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
export interface FindAllBooksQuery {
    genreId?: string;
    search?: string;
    page?: string;
    limit?: string;
}
export declare class BooksService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createBookDto: CreateBookDto): Promise<{
        genre: {
            name: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
        };
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        title: string;
        author: string;
        totalCopies: number;
        isbn: string;
        publishedAt: Date | null;
        genreId: number;
    }>;
    findAll(query: FindAllBooksQuery): Promise<{
        data: ({
            genre: {
                name: string;
                createdAt: Date;
                updatedAt: Date;
                id: number;
            };
        } & {
            createdAt: Date;
            updatedAt: Date;
            id: number;
            title: string;
            author: string;
            totalCopies: number;
            isbn: string;
            publishedAt: Date | null;
            genreId: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: number): Promise<{
        genre: {
            name: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
        };
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        title: string;
        author: string;
        totalCopies: number;
        isbn: string;
        publishedAt: Date | null;
        genreId: number;
    }>;
    update(id: number, updateBookDto: UpdateBookDto): Promise<{
        genre: {
            name: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
        };
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        title: string;
        author: string;
        totalCopies: number;
        isbn: string;
        publishedAt: Date | null;
        genreId: number;
    }>;
    remove(id: number): Promise<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        title: string;
        author: string;
        totalCopies: number;
        isbn: string;
        publishedAt: Date | null;
        genreId: number;
    }>;
}
