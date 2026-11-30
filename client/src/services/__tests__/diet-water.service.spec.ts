import { dietWaterService } from '../diet-water.service';
import { apiService } from '../api';

jest.mock('../api', () => ({
  apiService: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('DietWaterService', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  describe('getAll', () => {
    it('should fetch water intake entries', async () => {
      const mockResult = {
        data: [{ id: 1, amount_ml: 500 }],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      };
      (apiService.get as jest.Mock).mockResolvedValue(mockResult);

      const result = await dietWaterService.getAll(1, 20);
      expect(result).toEqual(mockResult);
      expect(apiService.get).toHaveBeenCalledWith('/diet-water?page=1&limit=20');
    });
  });

  describe('getById', () => {
    it('should fetch a single entry', async () => {
      const mockItem = { id: 1, amount_ml: 500 };
      (apiService.get as jest.Mock).mockResolvedValue(mockItem);

      const result = await dietWaterService.getById(1);
      expect(result).toEqual(mockItem);
      expect(apiService.get).toHaveBeenCalledWith('/diet-water/1');
    });
  });

  describe('getDailyTotal', () => {
    it('should fetch daily total', async () => {
      const mockTotal = { total_ml: 1500 };
      (apiService.get as jest.Mock).mockResolvedValue(mockTotal);

      const result = await dietWaterService.getDailyTotal('2025-06-14');
      expect(result).toEqual(mockTotal);
      expect(apiService.get).toHaveBeenCalledWith('/diet-water/daily?date=2025-06-14');
    });
  });

  describe('getGoal', () => {
    it('should fetch water goal', async () => {
      const mockGoal = { id: 1, goal_ml: 2500 };
      (apiService.get as jest.Mock).mockResolvedValue(mockGoal);

      const result = await dietWaterService.getGoal();
      expect(result).toEqual(mockGoal);
      expect(apiService.get).toHaveBeenCalledWith('/diet-water/goal');
    });
  });

  describe('upsertGoal', () => {
    it('should upsert water goal', async () => {
      const dto = { goal_ml: 2500 };
      (apiService.put as jest.Mock).mockResolvedValue(dto);

      await dietWaterService.upsertGoal(dto);
      expect(apiService.put).toHaveBeenCalledWith('/diet-water/goal', dto);
    });
  });

  describe('create', () => {
    it('should create a new entry', async () => {
      const dto = { amount_ml: 500 };
      (apiService.post as jest.Mock).mockResolvedValue({ id: 1, ...dto });

      const result = await dietWaterService.create(dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(apiService.post).toHaveBeenCalledWith('/diet-water', dto);
    });
  });

  describe('update', () => {
    it('should update an entry', async () => {
      const dto = { amount_ml: 750 };
      (apiService.put as jest.Mock).mockResolvedValue({ id: 1, ...dto });

      const result = await dietWaterService.update(1, dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(apiService.put).toHaveBeenCalledWith('/diet-water/1', dto);
    });
  });

  describe('delete', () => {
    it('should delete an entry', async () => {
      (apiService.delete as jest.Mock).mockResolvedValue(undefined);
      await dietWaterService.delete(1);
      expect(apiService.delete).toHaveBeenCalledWith('/diet-water/1');
    });
  });
});
