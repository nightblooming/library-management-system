import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Library Management System API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let patronToken: string;
  let librarianToken: string;
  let testGenreId: number;
  let testBookId: number;
  let testSpaceId: number;
  let createdBorrowRequestId: number;

  const uniqueSuffix = Date.now();
  const patronEmail = `patron_${uniqueSuffix}@library.test`;
  const librarianEmail = `librarian_${uniqueSuffix}@library.test`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();
    prisma = app.get(PrismaService);

    // 1. Register Patron and Librarian accounts
    const patronRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'E2E Patron',
        email: patronEmail,
        password: 'password123',
      })
      .expect(201);
    patronToken = patronRes.body.access_token;

    const librarianRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'E2E Librarian',
        email: librarianEmail,
        password: 'password123',
        role: 'LIBRARIAN',
      })
      .expect(201);
    librarianToken = librarianRes.body.access_token;

    // 2. Seed Genre, Book, and Space for transactional tests
    const genre = await prisma.genre.create({
      data: { name: `E2E Genre ${uniqueSuffix}` },
    });
    testGenreId = genre.id;

    const book = await prisma.book.create({
      data: {
        title: `E2E Test Book ${uniqueSuffix}`,
        author: 'Test Author',
        isbn: `978${String(uniqueSuffix).slice(-10)}`,
        totalCopies: 3,
        genreId: testGenreId,
      },
    });
    testBookId = book.id;

    const space = await prisma.space.create({
      data: {
        name: `E2E Study Room ${uniqueSuffix}`,
        capacity: 4,
      },
    });
    testSpaceId = space.id;
  });

  afterAll(async () => {
    // Clean up test records created during E2E run
    await prisma.booking.deleteMany({ where: { spaceId: testSpaceId } });
    await prisma.borrowRequest.deleteMany({ where: { bookId: testBookId } });
    await prisma.review.deleteMany({ where: { bookId: testBookId } });
    await prisma.book.deleteMany({ where: { id: testBookId } });
    await prisma.genre.deleteMany({ where: { id: testGenreId } });
    await prisma.space.deleteMany({ where: { id: testSpaceId } });
    await prisma.user.deleteMany({
      where: { email: { in: [patronEmail, librarianEmail] } },
    });

    await app.close();
  });

  describe('Auth & RBAC Protection', () => {
    it('blocks unauthenticated requests to /borrow-requests with 401', async () => {
      await request(app.getHttpServer()).get('/borrow-requests').expect(401);
    });

    it('blocks PATRON users from librarian-only GET /borrow-requests with 403', async () => {
      await request(app.getHttpServer())
        .get('/borrow-requests')
        .set('Authorization', `Bearer ${patronToken}`)
        .expect(403);
    });
  });

  describe('Borrow Requests & Late Fine Calculation', () => {
    it('allows an authenticated patron to create a borrow request', async () => {
      const dueDate = new Date('2026-12-10T00:00:00.000Z').toISOString();

      const res = await request(app.getHttpServer())
        .post('/borrow-requests')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ bookId: testBookId, dueDate })
        .expect(201);

      expect(res.body.bookId).toBe(testBookId);
      expect(res.body.status).toBe('PENDING');
      createdBorrowRequestId = res.body.id;
    });

    it('allows a LIBRARIAN to mark a request RETURNED and computes fineAmount when late', async () => {
      const lateReturnDate = new Date('2026-12-14T00:00:00.000Z').toISOString(); // 4 days late

      const res = await request(app.getHttpServer())
        .patch(`/borrow-requests/${createdBorrowRequestId}`)
        .set('Authorization', `Bearer ${librarianToken}`)
        .send({
          status: 'RETURNED',
          returnedAt: lateReturnDate,
        })
        .expect(200);

      expect(res.body.status).toBe('RETURNED');
      expect(res.body.fineAmount).toBeGreaterThan(0);
    });
  });

  describe('Space Bookings & Overlap Conflict Check', () => {
    it('creates a confirmed booking for an open time slot', async () => {
      const res = await request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({
          spaceId: testSpaceId,
          date: '2026-12-20',
          startTime: '10:00',
          endTime: '12:00',
        })
        .expect(201);

      expect(res.body.spaceId).toBe(testSpaceId);
      expect(res.body.status).toBe('CONFIRMED');
    });

    it('rejects an overlapping booking on the same space and date with 409 Conflict', async () => {
      await request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${librarianToken}`)
        .send({
          spaceId: testSpaceId,
          date: '2026-12-20',
          startTime: '11:00',
          endTime: '13:00',
        })
        .expect(409);
    });

    it('allows a non-overlapping booking immediately after the existing slot', async () => {
      await request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${librarianToken}`)
        .send({
          spaceId: testSpaceId,
          date: '2026-12-20',
          startTime: '12:00',
          endTime: '14:00',
        })
        .expect(201);
    });
  });
});