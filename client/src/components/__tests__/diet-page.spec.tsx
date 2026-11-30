import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DietPage from '@/app/diet/page';
import { useAuth } from '@/contexts/AuthContext';
import { dietWeightService } from '@/services/diet-weight.service';
import { dietCircumferenceService } from '@/services/diet-circumference.service';
import { dietBmrService } from '@/services/diet-bmr.service';
import { dietMacroService } from '@/services/diet-macro.service';
import { dietWaterService } from '@/services/diet-water.service';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/app/terminology/LanguageContext', () => ({
  useLanguage: () => ({
    t: <T,>(translations: Record<string, T>) => Object.values(translations)[0] ?? '',
    language: 'en',
    setLanguage: jest.fn(),
  }),
}));

jest.mock('@/services/diet-weight.service', () => ({
  dietWeightService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('@/services/diet-circumference.service', () => ({
  dietCircumferenceService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getLbm: jest.fn(),
  },
}));

jest.mock('@/services/diet-bmr.service', () => ({
  dietBmrService: {
    get: jest.fn(),
    getCalculation: jest.fn(),
    upsert: jest.fn(),
  },
}));

jest.mock('@/services/diet-macro.service', () => ({
  dietMacroService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    seedDefaults: jest.fn(),
  },
}));

jest.mock('@/services/diet-water.service', () => ({
  dietWaterService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getDailyTotal: jest.fn(),
    getGoal: jest.fn(),
    upsertGoal: jest.fn(),
  },
}));

jest.mock('@/components/sidebar', () => ({
  __esModule: true,
  default: () => <div data-testid="sidebar-mock">Sidebar</div>,
}));

jest.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="chart-mock">Chart</div>,
}));

const mockPagination = { page: 1, limit: 20, total: 0, totalPages: 0 };

describe('DietPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({
      isAuthenticated: true,
      loading: false,
      user: { id: 1, currency: 'real' },
    });
    (dietWeightService.getAll as jest.Mock).mockResolvedValue({ data: [], pagination: mockPagination });
    (dietCircumferenceService.getAll as jest.Mock).mockResolvedValue({ data: [], pagination: mockPagination });
    (dietBmrService.get as jest.Mock).mockResolvedValue(null);
    (dietBmrService.getCalculation as jest.Mock).mockResolvedValue(null);
    (dietMacroService.getAll as jest.Mock).mockResolvedValue([]);
    (dietWaterService.getAll as jest.Mock).mockResolvedValue({ data: [], pagination: mockPagination });
    (dietWaterService.getDailyTotal as jest.Mock).mockResolvedValue({ total_ml: 0 });
    (dietWaterService.getGoal as jest.Mock).mockResolvedValue(null);
  });

  it('should show loading state initially', () => {
    (dietWeightService.getAll as jest.Mock).mockReturnValue(new Promise(() => {}));
    render(<DietPage />);
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('should render the page with tabs after loading', async () => {
    render(<DietPage />);
    await waitFor(() => {
      expect(screen.getByTestId('diet-page')).toBeInTheDocument();
    });
  });

  it('should show weight tracker section with empty state', async () => {
    render(<DietPage />);
    await waitFor(() => {
      expect(screen.getByTestId('weight-section')).toBeInTheDocument();
    });
  });

  it('should show circumference tracker section when tab clicked', async () => {
    render(<DietPage />);
    await waitFor(() => { expect(screen.getByTestId('weight-section')).toBeInTheDocument(); });
    await userEvent.click(screen.getByText('Circumference'));
    await waitFor(() => {
      expect(screen.getByTestId('circumference-section')).toBeInTheDocument();
    });
  });

  it('should show TDEE & BMR section when tab clicked', async () => {
    render(<DietPage />);
    await waitFor(() => { expect(screen.getByTestId('weight-section')).toBeInTheDocument(); });
    await userEvent.click(screen.getByText('TDEE & BMR'));
    await waitFor(() => {
      expect(screen.getByTestId('bmr-section')).toBeInTheDocument();
    });
  });

  it('should show macronutrients section when tab clicked', async () => {
    render(<DietPage />);
    await waitFor(() => { expect(screen.getByTestId('weight-section')).toBeInTheDocument(); });
    await userEvent.click(screen.getByText('Macronutrients'));
    await waitFor(() => {
      expect(screen.getByTestId('macro-section')).toBeInTheDocument();
    });
  });

  it('should show water intake section when tab clicked', async () => {
    render(<DietPage />);
    await waitFor(() => { expect(screen.getByTestId('weight-section')).toBeInTheDocument(); });
    await userEvent.click(screen.getByText('Water'));
    await waitFor(() => {
      expect(screen.getByTestId('water-section')).toBeInTheDocument();
    });
  });

  it('should handle error state', async () => {
    (dietWeightService.getAll as jest.Mock).mockRejectedValue(new Error('Network error'));
    render(<DietPage />);
    await waitFor(() => {
      expect(screen.getByTestId('error-state')).toBeInTheDocument();
    });
  });

  it('should render weight entries when data is available', async () => {
    (dietWeightService.getAll as jest.Mock).mockResolvedValue({
      data: [{ id: 1, weight_kg: 75.5, date: '2025-06-14' }],
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });
    render(<DietPage />);
    await waitFor(() => {
      expect(screen.getByText('75.5 kg')).toBeInTheDocument();
    });
  });
});
