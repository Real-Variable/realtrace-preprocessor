import { IsString } from 'class-validator';

export class CreateFileUploadsDto {
  
  @IsString()
  public id: string;

  @IsString()
  public docHash: string;

  @IsString()
  public docType: string;

  @IsString()
  public uploadedBy: string;

  @IsString()
  public uploadedDate: string;

  @IsString()
  public status: string;

  @IsString()
  public remarks: string;

}
