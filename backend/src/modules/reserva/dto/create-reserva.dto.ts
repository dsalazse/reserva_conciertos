import { IsInt, IsArray, IsOptional } from 'class-validator';

export class CreateReservaDto {
  @IsInt()
  eventoId!: number;

  @IsInt()
  clienteId!: number;

  @IsInt()
  @IsOptional()
  transaccionId?: number;

  @IsArray()
  @IsInt({ each: true })
  ubicacionesIds!: number[];
}