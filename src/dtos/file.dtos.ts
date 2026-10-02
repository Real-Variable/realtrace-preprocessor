import { IsString } from 'class-validator';
export class FileDto {
  
  @IsString()
  public docType: string;
  public file: any;
}
