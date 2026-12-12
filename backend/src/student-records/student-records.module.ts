import { Module } from '@nestjs/common';
import { StudentRecordsController } from './student-records.controller.js';
import { StudentRecordsService } from './student-records.service.js';

@Module({
  controllers: [StudentRecordsController],
  providers: [StudentRecordsService],
})
export class StudentRecordsModule {}