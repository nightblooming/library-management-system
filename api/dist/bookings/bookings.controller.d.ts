import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    create(req: any, dto: CreateBookingDto): Promise<{
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        space: {
            name: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            capacity: number;
            location: string | null;
            description: string | null;
        };
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: Date;
        endTime: Date;
    }>;
    findMine(req: any): Promise<({
        space: {
            name: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            capacity: number;
            location: string | null;
            description: string | null;
        };
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: Date;
        endTime: Date;
    })[]>;
    findAll(): Promise<({
        user: {
            name: string | null;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        space: {
            name: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            capacity: number;
            location: string | null;
            description: string | null;
        };
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: Date;
        endTime: Date;
    })[]>;
}
