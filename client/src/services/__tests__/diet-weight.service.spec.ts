import { dietWeightService } from '../diet-weight.service';
import { apiService } from '../api';

jest.mock('../api', () => ({
  apiService: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('DietWeightService', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  describe('getAll', () => {
    it('should fetch weight entries with pagination', async () => {
      const mockResult = {
        data: [{ id: 1, weight_kg: 75.5 }],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      };
      (apiService.get as jest.Mock).mockResolvedValue(mockResult);

      const result = await dietWeightService.getAll(1, 20);
      expect(result).toEqual(mockResult);
      expect(apiService.get).toHaveBeenCalledWith('/diet-weight?page=1&limit=20');
    });
  });

  describe('getById', () => {
    it('should fetch a single entry', async () => {
      const mockItem = { id: 1, weight_kg: 75.5 };
      (apiService.get as jest.Mock).mockResolvedValue(mockItem);

      const result = await dietWeightService.getById(1);
      expect(result).toEqual(mockItem);
      expect(apiService.get).toHaveBeenCalledWith('/diet-weight/1');
    });
  });

  describe('create', () => {
    it('should create a new entry', async () => {
      const dto = { weight_kg: 75.5 };
      (apiService.post as jest.Mock).mockResolvedValue({ id: 1, ...dto });

      const result = await dietWeightService.create(dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(apiService.post).toHaveBeenCalledWith('/diet-weight', dto);
    });
  });

  describe('update', () => {
    it('should update an entry', async () => {
      const dto = { weight_kg: 80.0 };
      const mockUpdated = { id: 1, weight_kg: 80.0 };
      (apiService.put as jest.Mock).mockResolvedValue(mockUpdated);

      const result = await dietWeightService.update(1, dto);
      expect(result).toEqual(mockUpdated);
      expect(apiService.put).toHaveBeenCalledWith('/diet-weight/1', dto);
    });
  });

  describe('delete', () => {
    it('should delete an entry', async () => {
      (apiService.delete as jest.Mock).mockResolvedValue(undefined);
      await dietWeightService.delete(1);
      expect(apiService.delete).toHaveBeenCalledWith('/diet-weight/1');
    });
  });
});
