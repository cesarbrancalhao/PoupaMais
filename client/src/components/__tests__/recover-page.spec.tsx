import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecoverPage from '@/app/recover/page';
import { apiService } from '@/services/api';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: { alt: string; src: string; width: number; height: number }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={props.alt} src={props.src} width={props.width} height={props.height} />
  ),
}));

jest.mock('@/app/terminology/useAuthLanguage', () => ({
  useAuthLanguage: () => ({
    language: 'en',
    setLanguage: jest.fn(),
    isLoaded: true,
    t: <T,>(translations: Record<string, T>): T => translations['en'],
  }),
}));

jest.mock('@/services/api', () => ({
  apiService: {
    post: jest.fn(),
  },
}));

jest.mock('@/components/passwordRecoveryModal', () => ({
  __esModule: true,
  default: ({ isOpen, email }: { isOpen: boolean; email: string }) =>
    isOpen ? <div data-testid="recovery-modal" data-email={email} /> : null,
}));

jest.mock('@/components/newPasswordModal', () => ({
  __esModule: true,
  default: () => null,
}));

describe('RecoverPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the send email button', () => {
    render(<RecoverPage />);
    expect(screen.getByRole('button', { name: 'Send Email' })).toBeInTheDocument();
  });

  it('should show a sending message instead of "Logging in..." while submitting', async () => {
    const user = userEvent.setup();
    let resolveRequest: (value: unknown) => void;
    (apiService.post as jest.Mock).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    render(<RecoverPage />);

    await user.type(screen.getByPlaceholderText('Enter your email'), 'user@example.com');
    await user.click(screen.getByRole('button', { name: 'Send Email' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Sending email...' })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: 'Logging in...' })).not.toBeInTheDocument();

    resolveRequest!({});
    await waitFor(() => {
      expect(screen.getByTestId('recovery-modal')).toBeInTheDocument();
    });
  });

  it('should open the recovery modal with the email on success', async () => {
    const user = userEvent.setup();
    (apiService.post as jest.Mock).mockResolvedValue({});

    render(<RecoverPage />);

    await user.type(screen.getByPlaceholderText('Enter your email'), 'user@example.com');
    await user.click(screen.getByRole('button', { name: 'Send Email' }));

    await waitFor(() => {
      expect(screen.getByTestId('recovery-modal')).toHaveAttribute(
        'data-email',
        'user@example.com',
      );
    });
    expect(apiService.post).toHaveBeenCalledWith('/auth/request-password-reset', {
      email: 'user@example.com',
    });
  });

  it('should show an error message when the request fails', async () => {
    const user = userEvent.setup();
    (apiService.post as jest.Mock).mockRejectedValue(new Error('Email not found'));

    render(<RecoverPage />);

    await user.type(screen.getByPlaceholderText('Enter your email'), 'user@example.com');
    await user.click(screen.getByRole('button', { name: 'Send Email' }));

    await waitFor(() => {
      expect(screen.getByText('Email not found')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Send Email' })).toBeInTheDocument();
  });

  it('should require an email before submitting', async () => {
    const user = userEvent.setup();

    render(<RecoverPage />);

    await user.click(screen.getByRole('button', { name: 'Send Email' }));

    expect(apiService.post).not.toHaveBeenCalled();
    expect(screen.getByPlaceholderText('Enter your email')).toBeRequired();
  });
});
