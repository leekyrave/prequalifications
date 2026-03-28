import { Module } from "@nestjs/common";
import { ResultController } from "./result.controller";
import { ResultService } from "./result.service";

@Module({
    providers: [ResultService],
    controllers: [ResultController],
    exports: [ResultService],
})
export class ResultModule {}
