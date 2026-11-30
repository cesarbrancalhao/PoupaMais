import { dietBmrService } from '../diet-bmr.service';
import { apiService } from '../api';

jest.mock('../api', () => ({
  apiService: {
    get: jest.fn(),
    put: jest.fn(),
  },
}));

describe('DietBmrService', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  describe('get', () => {
    it('should fetch BMR params', async () => {
      const mockParams = { id: 1, age: 30, height_cm: 175.0, weight_kg: 75.0, gender: 'male', activity_level: 'moderate' };
      (apiService.get as jest.Mock).mockResolvedValue(mockParams);

      const result = await dietBmrService.get();
      expect(result).toEqual(mockParams);
      expect(apiService.get).toHaveBeenCalledWith('/diet-bmr');
    });
  });

  describe('getCalculation', () => {
    it('should fetch BMR calculation', async () => {
      const mockCalc = { bmr: 1700, tdee: 2635 };
      (apiService.get as jest.Mock).mockResolvedValue(mockCalc);

      const result = await dietBmrService.getCalculation();
      expect(result).toEqual(mockCalc);
      expect(apiService.get).toHaveBeenCalledWith('/diet-bmr/calculate');
    });
  });

  describe('upsert', () => {
    it('should upsert BMR params', async () => {
      const dto = { age: 30, height_cm: 175.0, weight_kg: 75.0, gender: 'male', activity_level: 'moderate' };
      (apiService.put as jest.Mock).mockResolvedValue({ id: 1, ...dto });

      const result = await dietBmrService.upsert(dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(apiService.put).toHaveBeenCalledWith('/diet-bmr', dto);
    });
  });
});
