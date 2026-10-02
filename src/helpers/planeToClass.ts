import { plainToClass } from 'class-transformer';


export default class ConvertPlaneToClass {

    // Dynamic mapping function
    mapDataToModel<T>(modelClass: new () => T, data: Record<string, any>): T {
        return plainToClass(modelClass, data, { excludeExtraneousValues: true });
    }
}