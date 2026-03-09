import { Controller, Get, Param, Query, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { TimelineService } from './timeline.service';
import { TimelineEvent } from './entities/timeline-event.entity';

@Controller('timeline')
export class TimelineController {
  constructor(private readonly timelineService: TimelineService) {}

  @Get(':orderId')
  async getOrderTimeline(
    @Param('orderId') orderId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(50), ParseIntPipe) pageSize: number,
  ): Promise<{ events: TimelineEvent[]; total: number; page: number; pageSize: number }> {
    return this.timelineService.getOrderTimeline(orderId, page, pageSize);
  }

  @Get()
  async getAllTimelines(): Promise<Record<string, TimelineEvent[]>> {
    return this.timelineService.getAllTimelines();
  }
}
