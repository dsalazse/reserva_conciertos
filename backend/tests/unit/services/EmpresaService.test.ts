import { EmpresaService } from '@/services/EmpresaService';
import { EmpresaRepository } from '@/repositories/EmpresaRepository';
import { prisma } from '@/config/database';

jest.mock('@/repositories/EmpresaRepository');
jest.mock('@/config/database', () => ({
  prisma: {
    $disconnect: jest.fn(),
  },
}));

describe('EmpresaService', () => {
  let empresaService: EmpresaService;
  let mockEmpresaRepository: jest.Mocked<EmpresaRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockEmpresaRepository = new EmpresaRepository(prisma) as jest.Mocked<EmpresaRepository>;
    empresaService = new EmpresaService();
    (empresaService as any).empresaRepository = mockEmpresaRepository;
  });

  describe('createEmpresa', () => {
    it('should create an empresa successfully', async () => {
      const empresaData = { nombre: 'Test Empresa' };
      const expectedEmpresa = { id: 1, nombre: 'Test Empresa' };

      mockEmpresaRepository.create.mockResolvedValue(expectedEmpresa);

      const result = await empresaService.createEmpresa(empresaData);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(expectedEmpresa);
      expect(result.message).toBe('Empresa creada exitosamente');
    });

    it('should return error when nombre is empty', async () => {
      const empresaData = { nombre: '' };

      const result = await empresaService.createEmpresa(empresaData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('El nombre de la empresa es requerido');
    });

    it('should return error when nombre exceeds 255 characters', async () => {
      const empresaData = { nombre: 'a'.repeat(256) };

      const result = await empresaService.createEmpresa(empresaData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('El nombre de la empresa no puede exceder 255 caracteres');
    });
  });

  describe('getEmpresaById', () => {
    it('should return empresa when found', async () => {
      const expectedEmpresa = { id: 1, nombre: 'Test Empresa' };
      mockEmpresaRepository.findById.mockResolvedValue(expectedEmpresa);

      const result = await empresaService.getEmpresaById(1);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(expectedEmpresa);
    });

    it('should return error when empresa not found', async () => {
      mockEmpresaRepository.findById.mockResolvedValue(null);

      const result = await empresaService.getEmpresaById(999);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Empresa no encontrada');
    });

    it('should return error when id is invalid', async () => {
      const result = await empresaService.getEmpresaById(0);

      expect(result.success).toBe(false);
      expect(result.error).toBe('ID de empresa inválido');
    });
  });
});
