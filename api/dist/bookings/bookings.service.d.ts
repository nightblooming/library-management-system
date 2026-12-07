import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
export declare class BookingsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private buildDateTime;
    private getDayRange;
    create(userId: number, dto: CreateBookingDto): Promise<{
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        space: {
            name: string;
            id: number;
            createdAt: Date;
            updatedAt: Date;
            capacity: number;
            location: string | null;
            description: string | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: Date;
        endTime: Date;
    }>;
    findAll(): Promise<({
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        space: {
            name: string;
            id: number;
            createdAt: Date;
            updatedAt: Date;
            capacity: number;
            location: string | null;
            description: string | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: Date;
        endTime: Date;
    })[]>;
    findMine(userId: number): Promise<({
        space: {
            name: string;
            id: number;
            createdAt: Date;
            updatedAt: Date;
            capacity: number;
            location: string | null;
            description: string | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: Date;
        endTime: Date;
    })[]>;
}
