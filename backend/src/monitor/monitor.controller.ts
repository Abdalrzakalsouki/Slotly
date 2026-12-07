import { Controller, Get } from "@nestjs/common";
import { MonitorService } from "./monitor.service.js";

@Controller()
export class MonitorController {
    constructor(private readonly monitorService:MonitorService) {}
     
    @Get("health")
    checkHealth() {
        return {status: 'ok'}
    }

    @Get("ready")
    checkDatabaseConnection() {
       return this.monitorService.checkDatabaseConnection();
    }

}