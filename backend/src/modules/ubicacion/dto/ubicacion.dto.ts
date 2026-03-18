import { IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateUbicacionDto {
  @IsNumber()
  eventoId!: number;

  @IsNumber()
  zonaId!: number;

  @IsNumber()
  coordenadaX!: number;

  @IsNumber()
  coordenadaY!: number;

  @IsNumber()
  @IsOptional()
  tipoId?: number;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  etiqueta?: string;
}