import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;

  const mockPrisma = {
    space: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('throws NotFoundException when the requested space does not exist', async () => {
    mockPrisma.space.findUnique.mockResolvedValue(null);

    await expect(
      service.create(1, {
        spaceId: 999,
        date: '2026-12-15',
        startTime: '10:00',
        endTime: '12:00',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws BadRequestException when endTime is earlier than or equal to startTime', async () => {
    mockPrisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Study Room A' });

    await expect(
      service.create(1, {
        spaceId: 1,
        date: '2026-12-15',
        startTime: '14:00',
        endTime: '13:00',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws ConflictException when an overlapping CONFIRMED booking exists', async () => {
    mockPrisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Study Room A' });
    mockPrisma.booking.findFirst.mockResolvedValue({
      id: 42,
      spaceId: 1,
      status: BookingStatus.CONFIRMED,
    });

    await expect(
      service.create(2, {
        spaceId: 1,
        date: '2026-12-15',
        startTime: '11:00',
        endTime: '13:00',
      }),
    ).rejects.toThrow(ConflictException);

    expect(mockPrisma.booking.create).not.toHaveBeenCalled();
  });

  it('creates a confirmed booking when no overlapping booking exists', async () => {
    mockPrisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Study Room A' });
    mockPrisma.booking.findFirst.mockResolvedValue(null);
    mockPrisma.booking.create.mockResolvedValue({
      id: 10,
      userId: 2,
      spaceId: 1,
      status: BookingStatus.CONFIRMED,
    });

    const result = await service.create(2, {
      spaceId: 1,
      date: '2026-12-15',
      startTime: '14:00',
      endTime: '16:00',
    });

    expect(result.status).toBe(BookingStatus.CONFIRMED);
    expect(mockPrisma.booking.create).toHaveBeenCalledTimes(1);
  });
});