import { dietMacroService } from '../diet-macro.service';
import { apiService } from '../api';

jest.mock('../api', () => ({
  apiService: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('DietMacroService', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  describe('getAll', () => {
    it('should fetch all macro splits', async () => {
      const mockSplits = [{ id: 1, day_type: 'training', protein_pct: 40, carbs_pct: 40, fat_pct: 20 }];
      (apiService.get as jest.Mock).mockResolvedValue(mockSplits);

      const result = await dietMacroService.getAll();
      expect(result).toEqual(mockSplits);
      expect(apiService.get).toHaveBeenCalledWith('/diet-macro');
    });
  });

  describe('getById', () => {
    it('should fetch a single split', async () => {
      const mockSplit = { id: 1, day_type: 'training', protein_pct: 40 };
      (apiService.get as jest.Mock).mockResolvedValue(mockSplit);

      const result = await dietMacroService.getById(1);
      expect(result).toEqual(mockSplit);
      expect(apiService.get).toHaveBeenCalledWith('/diet-macro/1');
    });
  });

  describe('create', () => {
    it('should create a new split', async () => {
      const dto = { day_type: 'training', protein_pct: 40, carbs_pct: 40, fat_pct: 20 };
      (apiService.post as jest.Mock).mockResolvedValue({ id: 1, ...dto });

      const result = await dietMacroService.create(dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(apiService.post).toHaveBeenCalledWith('/diet-macro', dto);
    });
  });

  describe('seedDefaults', () => {
    it('should seed default macro splits', async () => {
      (apiService.post as jest.Mock).mockResolvedValue(undefined);
      await dietMacroService.seedDefaults();
      expect(apiService.post).toHaveBeenCalledWith('/diet-macro/seed');
    });
  });

  describe('update', () => {
    it('should update a split', async () => {
      const dto = { protein_pct: 45 };
      (apiService.put as jest.Mock).mockResolvedValue({ id: 1, protein_pct: 45 });

      const result = await dietMacroService.update(1, dto);
      expect(result).toEqual({ id: 1, protein_pct: 45 });
      expect(apiService.put).toHaveBeenCalledWith('/diet-macro/1', dto);
    });
  });

  describe('delete', () => {
    it('should delete a split', async () => {
      (apiService.delete as jest.Mock).mockResolvedValue(undefined);
      await dietMacroService.delete(1);
      expect(apiService.delete).toHaveBeenCalledWith('/diet-macro/1');
    });
  });
});
