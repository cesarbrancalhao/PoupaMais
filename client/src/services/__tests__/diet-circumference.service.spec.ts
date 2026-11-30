import { dietCircumferenceService } from '../diet-circumference.service';
import { apiService } from '../api';

jest.mock('../api', () => ({
  apiService: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('DietCircumferenceService', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  describe('getAll', () => {
    it('should fetch circumference entries', async () => {
      const mockResult = {
        data: [{ id: 1, waist_cm: 85.0 }],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      };
      (apiService.get as jest.Mock).mockResolvedValue(mockResult);

      const result = await dietCircumferenceService.getAll(1, 20);
      expect(result).toEqual(mockResult);
      expect(apiService.get).toHaveBeenCalledWith('/diet-circumference?page=1&limit=20');
    });
  });

  describe('getById', () => {
    it('should fetch a single entry', async () => {
      const mockItem = { id: 1, waist_cm: 85.0 };
      (apiService.get as jest.Mock).mockResolvedValue(mockItem);

      const result = await dietCircumferenceService.getById(1);
      expect(result).toEqual(mockItem);
      expect(apiService.get).toHaveBeenCalledWith('/diet-circumference/1');
    });
  });

  describe('getLbm', () => {
    it('should fetch LBM calculation', async () => {
      const mockLbm = { body_fat_pct: 18.5, formula: 'US Navy (male)' };
      (apiService.get as jest.Mock).mockResolvedValue(mockLbm);

      const result = await dietCircumferenceService.getLbm(1);
      expect(result).toEqual(mockLbm);
      expect(apiService.get).toHaveBeenCalledWith('/diet-circumference/lbm/1');
    });
  });

  describe('create', () => {
    it('should create a new entry', async () => {
      const dto = { neck_cm: 38.5, waist_cm: 85.0, height_cm: 175.0 };
      (apiService.post as jest.Mock).mockResolvedValue({ id: 1, ...dto });

      const result = await dietCircumferenceService.create(dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(apiService.post).toHaveBeenCalledWith('/diet-circumference', dto);
    });
  });

  describe('update', () => {
    it('should update an entry', async () => {
      const dto = { waist_cm: 82.0 };
      (apiService.put as jest.Mock).mockResolvedValue({ id: 1, ...dto });

      const result = await dietCircumferenceService.update(1, dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(apiService.put).toHaveBeenCalledWith('/diet-circumference/1', dto);
    });
  });

  describe('delete', () => {
    it('should delete an entry', async () => {
      (apiService.delete as jest.Mock).mockResolvedValue(undefined);
      await dietCircumferenceService.delete(1);
      expect(apiService.delete).toHaveBeenCalledWith('/diet-circumference/1');
    });
  });
});
