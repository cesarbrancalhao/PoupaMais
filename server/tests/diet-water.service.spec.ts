import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DietWaterService } from '../src/diet-water/diet-water.service';
import { DatabaseService } from '../src/database/database.service';

describe('DietWaterService', () => {
  let service: DietWaterService;
  let db: jest.Mocked<DatabaseService>;

  const mockIntake = {
    id: 1,
    amount_ml: 500,
    date: new Date('2025-06-14'),
    created_at: new Date('2025-06-14'),
    user_id: 1,
  };

  const mockGoal = {
    id: 1,
    goal_ml: 2500,
    user_id: 1,
  };

  const mockClient = {
    query: jest.fn(),
    release: jest.fn(),
  };

  beforeEach(async () => {
    const mockDB = { query: jest.fn(), getClient: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [DietWaterService, { provide: DatabaseService, useValue: mockDB }],
    }).compile();

    service = module.get<DietWaterService>(DietWaterService);
    db = module.get(DatabaseService) as jest.Mocked<DatabaseService>;
    db.getClient.mockResolvedValue(mockClient as any);
  });

  afterEach(() => { jest.clearAllMocks(); });

  describe('create', () => {
    it('should create a water intake entry successfully', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [mockIntake] })
        .mockResolvedValueOnce(undefined);

      const result = await service.create(1, { amount_ml: 500 });
      expect(result).toEqual(mockIntake);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated entries', async () => {
      (db.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [mockIntake], command: '', rowCount: 1, oid: 0, fields: [] })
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
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockIntake] });
      const result = await service.findOne(1, 1);
      expect(result).toEqual(mockIntake);
    });

    it('should throw NotFoundException when not found', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      await expect(service.findOne(999, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an entry', async () => {
      const updated = { ...mockIntake, amount_ml: 750 };
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [updated] })
        .mockResolvedValueOnce(undefined);

      const result = await service.update(1, 1, { amount_ml: 750 });
      expect(result.amount_ml).toBe(750);
    });
  });

  describe('remove', () => {
    it('should delete an entry', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [], rowCount: 1 });
      const result = await service.remove(1, 1);
      expect(result.message).toBe('Water intake entry deleted successfully');
    });
  });

  describe('getDailyTotal', () => {
    it('should return total water for a date', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [{ total_ml: '1500' }] });
      const result = await service.getDailyTotal(1, '2025-06-14');
      expect(result.total_ml).toBe(1500);
    });

    it('should return 0 when no entries', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [{ total_ml: null }] });
      const result = await service.getDailyTotal(1, '2025-06-14');
      expect(result.total_ml).toBe(0);
    });
  });

  describe('water goal', () => {
    it('should upsert water goal', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [mockGoal] })
        .mockResolvedValueOnce(undefined);

      const result = await service.upsertGoal(1, { goal_ml: 2500 });
      expect(result).toEqual(mockGoal);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });

    it('should get water goal', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockGoal] });
      const result = await service.getGoal(1);
      expect(result).toEqual(mockGoal);
    });

    it('should return null when no goal set', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      const result = await service.getGoal(1);
      expect(result).toBeNull();
    });
  });
});
