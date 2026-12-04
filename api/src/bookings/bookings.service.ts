import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private buildDateTime(dateStr: string, timeStr: string): Date {
    // Supports ISO timestamps or "HH:mm" / "HH:mm:ss" time strings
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

  private getDayRange(dateStr: string): { startOfDay: Date; endOfDay: Date } {
    const baseDate = new Date(dateStr);
    const startOfDay = new Date(
      Date.UTC(
        baseDate.getUTCFullYear(),
        baseDate.getUTCMonth(),
        baseDate.getUTCDate(),
        0,
        0,
        0,
        0,
      ),
    );
    const endOfDay = new Date(
      Date.UTC(
        baseDate.getUTCFullYear(),
        baseDate.getUTCMonth(),
        baseDate.getUTCDate(),
        23,
        59,
        59,
        999,
      ),
    );
    return { startOfDay, endOfDay };
  }

  async create(userId: number, dto: CreateBookingDto) {
    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) {
      throw new NotFoundException(`Space #${dto.spaceId} not found`);
    }

    const { startOfDay, endOfDay } = this.getDayRange(dto.date);
    const startDateTime = this.buildDateTime(dto.date, dto.startTime);
    const endDateTime = this.buildDateTime(dto.date, dto.endTime);

    if (
      Number.isNaN(startDateTime.getTime()) ||
      Number.isNaN(endDateTime.getTime()) ||
      endDateTime <= startDateTime
    ) {
      throw new BadRequestException('endTime must be later than startTime');
    }

    // Two intervals [A_start, A_end) and [B_start, B_end) overlap iff A_start < B_end AND A_end > B_start
    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        startTime: { lt: endDateTime },
        endTime: { gt: startDateTime },
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        'This space is already booked for the selected date and time range',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: startOfDay,
        startTime: startDateTime,
        endTime: endDateTime,
        status: BookingStatus.CONFIRMED,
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

  async findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: { startTime: 'asc' },
    });
  }
}