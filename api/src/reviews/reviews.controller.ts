// api/src/reviews/reviews.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  listByBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.listByBook(bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() req: any,
    @Body() dto: CreateReviewDto,
  ) {
    const userId = req.user?.userId ?? req.user?.sub ?? req.user?.id;
    return this.reviewsService.create(Number(userId), bookId, dto);
  }
}