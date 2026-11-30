import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DietCircumferenceService } from '../src/diet-circumference/diet-circumference.service';
import { DatabaseService } from '../src/database/database.service';

describe('DietCircumferenceService', () => {
  let service: DietCircumferenceService;
  let db: jest.Mocked<DatabaseService>;

  const mockEntry = {
    id: 1,
    neck_cm: 38.5,
    waist_cm: 85.0,
    hip_cm: 100.0,
    height_cm: 175.0,
    date: new Date('2025-06-14'),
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
      providers: [DietCircumferenceService, { provide: DatabaseService, useValue: mockDB }],
    }).compile();

    service = module.get<DietCircumferenceService>(DietCircumferenceService);
    db = module.get(DatabaseService) as jest.Mocked<DatabaseService>;
    db.getClient.mockResolvedValue(mockClient as any);
  });

  afterEach(() => { jest.clearAllMocks(); });

  describe('create', () => {
    it('should create a circumference entry successfully', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [mockEntry] })
        .mockResolvedValueOnce(undefined);

      const result = await service.create(1, {
        neck_cm: 38.5, waist_cm: 85.0, height_cm: 175.0,
      });
      expect(result).toEqual(mockEntry);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated entries', async () => {
      (db.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [mockEntry], command: '', rowCount: 1, oid: 0, fields: [] })
        .mockResolvedValueOnce({ rows: [{ count: '1' }], command: '', rowCount: 1, oid: 0, fields: [] });

      const result = await service.findAll(1, 1, 20);
      expect(result.data).toHaveLength(1);
    });

    it('should cap limit at 2000', async () => {
      (db.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [], command: '', rowCount: 0, oid: 0, fields: [] })
        .mockResolvedValueOnce({ rows: [{ count: '0' }], command: '', rowCount: 1, oid: 0, fields: [] });

      await service.findAll(1, 1, 5000);
      expect((db.query as jest.Mock).mock.calls[0][1][1]).toBe(2000);
    });
  });

  describe('findOne', () => {
    it('should return an entry by id and userId', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockEntry] });
      const result = await service.findOne(1, 1);
      expect(result).toEqual(mockEntry);
    });

    it('should throw NotFoundException when not found', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      await expect(service.findOne(999, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an entry', async () => {
      const updated = { ...mockEntry, waist_cm: 82.0 };
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [updated] })
        .mockResolvedValueOnce(undefined);

      const result = await service.update(1, 1, { waist_cm: 82.0 });
      expect(result.waist_cm).toBe(82.0);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });
  });

  describe('remove', () => {
    it('should delete an entry', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [], rowCount: 1 });
      const result = await service.remove(1, 1);
      expect(result.message).toBe('Circumference entry deleted successfully');
    });
  });

  describe('calculateLbm', () => {
    it('should calculate LBM for male using US Navy formula', async () => {
      const maleEntry = { ...mockEntry, hip_cm: null };
      (db.query as jest.Mock).mockResolvedValue({ rows: [maleEntry] });
      const result = await service.calculateLbm(1, 1);
      expect(result.body_fat_pct).toBeDefined();
      expect(result.formula).toBe('US Navy (male)');
    });

    it('should throw NotFoundException when entry not found', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      await expect(service.calculateLbm(999, 1)).rejects.toThrow(NotFoundException);
    });
  });
});
