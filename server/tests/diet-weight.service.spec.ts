import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DietWeightService } from '../src/diet-weight/diet-weight.service';
import { DatabaseService } from '../src/database/database.service';

describe('DietWeightService', () => {
  let service: DietWeightService;
  let db: jest.Mocked<DatabaseService>;

  const mockEntry = {
    id: 1,
    weight_kg: 75.5,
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
      providers: [DietWeightService, { provide: DatabaseService, useValue: mockDB }],
    }).compile();

    service = module.get<DietWeightService>(DietWeightService);
    db = module.get(DatabaseService) as jest.Mocked<DatabaseService>;
    db.getClient.mockResolvedValue(mockClient as any);
  });

  afterEach(() => { jest.clearAllMocks(); });

  describe('create', () => {
    it('should create a weight entry successfully', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [mockEntry] })
        .mockResolvedValueOnce(undefined);

      const result = await service.create(1, { weight_kg: 75.5 });
      expect(result).toEqual(mockEntry);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
      expect(mockClient.release).toHaveBeenCalled();
    });

    it('should throw BadRequestException when user does not exist', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [] });
      mockClient.query.mockResolvedValueOnce(undefined);

      await expect(service.create(999, { weight_kg: 75.5 }))
        .rejects.toThrow(BadRequestException);
      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated weight entries', async () => {
      (db.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [mockEntry], command: '', rowCount: 1, oid: 0, fields: [] })
        .mockResolvedValueOnce({ rows: [{ count: '1' }], command: '', rowCount: 1, oid: 0, fields: [] });

      const result = await service.findAll(1, 1, 20);
      expect(result.data).toHaveLength(1);
      expect(result.pagination.total).toBe(1);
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
    it('should return a weight entry by id and userId', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockEntry] });
      const result = await service.findOne(1, 1);
      expect(result).toEqual(mockEntry);
      expect(db.query).toHaveBeenCalledWith(
        'SELECT * FROM diet_weight WHERE id = $1 AND user_id = $2',
        [1, 1],
      );
    });

    it('should throw NotFoundException when not found', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      await expect(service.findOne(999, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a weight entry', async () => {
      const updated = { ...mockEntry, weight_kg: 80.0 };
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [updated] })
        .mockResolvedValueOnce(undefined);

      const result = await service.update(1, 1, { weight_kg: 80.0 });
      expect(result.weight_kg).toBe(80.0);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });

    it('should throw NotFoundException when entry not found', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [] });
      mockClient.query.mockResolvedValueOnce(undefined);

      await expect(service.update(999, 1, { weight_kg: 80.0 }))
        .rejects.toThrow(NotFoundException);
      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    });
  });

  describe('remove', () => {
    it('should delete a weight entry', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [], rowCount: 1 });
      const result = await service.remove(1, 1);
      expect(result.message).toBe('Weight entry deleted successfully');
    });

    it('should throw NotFoundException when not found', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [], rowCount: 0 });
      await expect(service.remove(999, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('user scoping', () => {
    it('should not allow user A to access user B entries', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      await expect(service.findOne(1, 2)).rejects.toThrow(NotFoundException);
    });
  });
});
