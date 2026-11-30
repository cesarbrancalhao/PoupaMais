import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DietBmrService } from '../src/diet-bmr/diet-bmr.service';
import { DatabaseService } from '../src/database/database.service';

describe('DietBmrService', () => {
  let service: DietBmrService;
  let db: jest.Mocked<DatabaseService>;

  const mockParams = {
    id: 1,
    age: 30,
    height_cm: 175.0,
    weight_kg: 75.0,
    gender: 'male',
    activity_level: 'moderate',
    updated_at: new Date('2025-06-14'),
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
      providers: [DietBmrService, { provide: DatabaseService, useValue: mockDB }],
    }).compile();

    service = module.get<DietBmrService>(DietBmrService);
    db = module.get(DatabaseService) as jest.Mocked<DatabaseService>;
    db.getClient.mockResolvedValue(mockClient as any);
  });

  afterEach(() => { jest.clearAllMocks(); });

  describe('upsert', () => {
    it('should create params when none exist', async () => {
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockParams] })
        .mockResolvedValueOnce(undefined);

      const result = await service.upsert(1, {
        age: 30, height_cm: 175.0, weight_kg: 75.0,
        gender: 'male', activity_level: 'moderate',
      });
      expect(result).toEqual(mockParams);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });

    it('should update existing params', async () => {
      const updated = { ...mockParams, weight_kg: 78.0 };
      mockClient.query
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] })
        .mockResolvedValueOnce({ rows: [mockParams] })
        .mockResolvedValueOnce({ rows: [updated] })
        .mockResolvedValueOnce(undefined);

      const result = await service.upsert(1, {
        age: 30, height_cm: 175.0, weight_kg: 78.0,
        gender: 'male', activity_level: 'moderate',
      });
      expect(result.weight_kg).toBe(78.0);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });
  });

  describe('get', () => {
    it('should return params for a user', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockParams] });
      const result = await service.get(1);
      expect(result).toEqual(mockParams);
    });

    it('should return null when no params exist', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      const result = await service.get(1);
      expect(result).toBeNull();
    });
  });

  describe('calculate', () => {
    it('should calculate BMR using Mifflin-St Jeor for male', () => {
      const result = service.calculateBmr(75, 175, 30, 'male');
      expect(result).toBeGreaterThan(0);
    });

    it('should calculate BMR for female', () => {
      const result = service.calculateBmr(65, 165, 25, 'female');
      expect(result).toBeGreaterThan(0);
    });

    it('should calculate TDEE from BMR and activity level', () => {
      const bmr = 1700;
      expect(service.calculateTdee(bmr, 'sedentary')).toBeCloseTo(bmr * 1.2);
      expect(service.calculateTdee(bmr, 'moderate')).toBeCloseTo(bmr * 1.55);
      expect(service.calculateTdee(bmr, 'very_active')).toBeCloseTo(bmr * 1.9);
    });

    it('should return full calculation from stored params', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [mockParams] });
      const result = await service.getCalculation(1);
      expect(result.bmr).toBeGreaterThan(0);
      expect(result.tdee).toBeGreaterThan(0);
      expect(result.activity_level).toBe('moderate');
    });

    it('should return null when no params exist', async () => {
      (db.query as jest.Mock).mockResolvedValue({ rows: [] });
      const result = await service.getCalculation(1);
      expect(result).toBeNull();
    });
  });
});
