import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TimelineService } from './timeline.service';
import { TimelineController } from './timeline.controller';
import { TimelineEvent, TimelineEventSchema } from './entities/timeline-event.entity';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: TimelineEvent.name, schema: TimelineEventSchema }]),
    EventsModule,
  ],
  controllers: [TimelineController],
  providers: [TimelineService],
  exports: [TimelineService],
})
export class TimelineModule {}
