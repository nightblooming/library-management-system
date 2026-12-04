import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const DEFAULT_FINE_RATE_PER_DAY = 1.5;
const DEFAULT_LOAN_DAYS = 14;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const targetBookIds =
      dto.bookIds && dto.bookIds.length > 0
        ? Array.from(new Set(dto.bookIds))
        : dto.bookId
          ? [dto.bookId]
          : [];

    if (targetBookIds.length === 0) {
      throw new BadRequestException(
        'Provide either bookId or a non-empty bookIds array from your reading list',
      );
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: targetBookIds } },
    });

    if (books.length !== targetBookIds.length) {
      const foundIds = new Set(books.map((b) => b.id));
      const missingIds = targetBookIds.filter((id) => !foundIds.has(id));
      throw new NotFoundException(
        `Book(s) not found with ID(s): ${missingIds.join(', ')}`,
      );
    }

    const defaultDueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);

    const createdRequests = await Promise.all(
      targetBookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            status: BorrowStatus.PENDING,
            dueDate: defaultDueDate,
            fineAmount: 0,
          },
          include: {
            book: true,
            user: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        }),
      ),
    );

    return createdRequests.length === 1 ? createdRequests[0] : createdRequests;
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        book: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request #${id} not found`);
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : existing.dueDate ??
        new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);

    let returnedAt = existing.returnedAt;
    let fineAmount = existing.fineAmount;

    if (dto.status === BorrowStatus.APPROVED && !existing.dueDate && !dto.dueDate) {
      // Keep default dueDate set above
    }

    if (dto.status === BorrowStatus.RETURNED) {
      returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
      fineAmount = calculateFine(dueDate, returnedAt, DEFAULT_FINE_RATE_PER_DAY);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate,
        returnedAt,
        fineAmount,
      },
      include: {
        book: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}