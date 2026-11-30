import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DietMacroService } from '../src/diet-macro/diet-macro.service';
import { DatabaseService } from '../src/database/database.service';

describe('DietMacroService', () => {
  let service: DietMacroService;
  let db: jest.Mocked<DatabaseService>;

  const mockSplit = {
    id: 1,
    day_type: 'training',
    protein_pct: 40,
    carbs_pct: 40,
    fat_pct: 20,
    created_at: new Date('2025-06-14'),
    user_id: 1,
  };

  const mockClient = {
    query: jest.fn(),
    release: jest.fn(),
  };

  beforeEach(async () => {
    const mockDB = { query: jest.fn(), getClient: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [DietMacroService, { provide: DatabaseService, useValue: mockDB }],
    }).compile();

    service = module.get<DietMacroService>(DietMacroService);
    db = module.get(DatabaseService) as jest.Mocked<DatabaseService>;
    db.getClient.mockResolvedValue(mockClient as any);
  });

  afterEach(() => { jest.clearAllMocks(); });

  describe('create', () => {
    it('should create a macro split successfully', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [mockSplit] })
        .mockResolvedValueOnce(undefined);

      const result = await service.create(1, {
        day_type: 'training', protein_pct: 40, carbs_pct: 40, fat_pct: 20,
      });
      expect(result).toEqual(mockSplit);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });
  });

  describe('findAll', () => {
    it('should return all splits for a user', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockSplit] });
      const result = await service.findAll(1);
      expect(result).toHaveLength(1);
    });
  });

  describe('findOne', () => {
    it('should return a split by id and userId', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockSplit] });
      const result = await service.findOne(1, 1);
      expect(result).toEqual(mockSplit);
    });

    it('should throw NotFoundException when not found', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      await expect(service.findOne(999, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a macro split', async () => {
      const updated = { ...mockSplit, protein_pct: 45, carbs_pct: 35 };
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [updated] })
        .mockResolvedValueOnce(undefined);

      const result = await service.update(1, 1, { protein_pct: 45, carbs_pct: 35 });
      expect(result.protein_pct).toBe(45);
      expect(result.carbs_pct).toBe(35);
    });
  });

  describe('remove', () => {
    it('should delete a macro split', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [], rowCount: 1 });
      const result = await service.remove(1, 1);
      expect(result.message).toBe('Macro split deleted successfully');
    });

    it('should throw NotFoundException when not found', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [], rowCount: 0 });
      await expect(service.remove(999, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('calculateMacros', () => {
    it('should calculate macros from tdee and split', () => {
      const result = service.calculateMacros(2500, 40, 40, 20);
      expect(result.protein_g).toBe(250);
      expect(result.carbs_g).toBe(250);
      expect(result.fat_g).toBeCloseTo(55.6, 0);
    });
  });

  describe('seedDefaults', () => {
    it('should seed default macro splits for a new user', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [{ count: 0 }] })
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined);

      await service.seedDefaults(1);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });
  });
});
