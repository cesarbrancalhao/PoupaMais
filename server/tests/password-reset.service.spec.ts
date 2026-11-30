import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PasswordResetService } from '../src/auth/password-reset.service';
import { DatabaseService } from '../src/database/database.service';
import { EmailService } from '../src/email/email.service';
import { EmailRateLimiterService } from '../src/common/rate-limit/email-rate-limiter.service';
import { AuditLogService } from '../src/common/audit/audit-log.service';

describe('PasswordResetService', () => {
  let service: PasswordResetService;
  let databaseService: { query: jest.Mock };
  let emailService: jest.Mocked<EmailService>;
  let emailRateLimiter: jest.Mocked<EmailRateLimiterService>;
  let auditLog: jest.Mocked<AuditLogService>;

  const mockUser = {
    id: 1,
    name: 'John',
    language: 'english',
  };

  beforeEach(async () => {
    const mockDatabaseService = { query: jest.fn() };
    const mockEmailService = { sendPasswordResetEmail: jest.fn() };
    const mockRateLimiter = { enforce: jest.fn() };
    const mockAuditLog = { record: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PasswordResetService,
        { provide: DatabaseService, useValue: mockDatabaseService },
        { provide: EmailService, useValue: mockEmailService },
        { provide: EmailRateLimiterService, useValue: mockRateLimiter },
        { provide: AuditLogService, useValue: mockAuditLog },
      ],
    }).compile();

    service = module.get(PasswordResetService);
    databaseService = module.get(DatabaseService) as unknown as { query: jest.Mock };
    emailService = module.get(EmailService) as jest.Mocked<EmailService>;
    emailRateLimiter = module.get(
      EmailRateLimiterService,
    ) as jest.Mocked<EmailRateLimiterService>;
    auditLog = module.get(AuditLogService) as jest.Mocked<AuditLogService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('requestPasswordReset', () => {
    it('should query the users table for language, not a config table', async () => {
      databaseService.query
        .mockResolvedValueOnce({ rows: [mockUser] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      await service.requestPasswordReset('user@example.com');

      expect(databaseService.query).toHaveBeenCalledWith(
        expect.stringContaining('FROM users'),
        ['user@example.com'],
      );
      for (const call of databaseService.query.mock.calls) {
        expect(String(call[0])).not.toMatch(/config/i);
      }
    });

    it('should send the email using the user language', async () => {
      databaseService.query
        .mockResolvedValueOnce({ rows: [mockUser] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      await service.requestPasswordReset('user@example.com');

      expect(emailService.sendPasswordResetEmail).toHaveBeenCalledWith(
        'user@example.com',
        expect.any(String),
        'John',
        'english',
      );
    });

    it('should default to portuguese when the user has no language', async () => {
      databaseService.query
        .mockResolvedValueOnce({ rows: [{ id: 1, name: 'John', language: null }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      await service.requestPasswordReset('user@example.com');

      expect(emailService.sendPasswordResetEmail).toHaveBeenCalledWith(
        'user@example.com',
        expect.any(String),
        'John',
        'portuguese',
      );
    });

    it('should throw BadRequestException when the email is unknown', async () => {
      databaseService.query.mockResolvedValueOnce({ rows: [] });

      await expect(service.requestPasswordReset('unknown@example.com')).rejects.toThrow(
        BadRequestException,
      );
      expect(emailService.sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it('should record an audit event on success', async () => {
      databaseService.query
        .mockResolvedValueOnce({ rows: [mockUser] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      await service.requestPasswordReset('user@example.com');

      expect(auditLog.record).toHaveBeenCalledWith({
        event: 'password_reset_code_sent',
        email: 'user@example.com',
        userId: 1,
        outcome: 'success',
      });
    });
  });

  describe('verifyResetCode', () => {
    const mockRecovery = {
      id: 1,
      email: 'user@example.com',
      code: 'ABC123',
      expires_at: new Date(Date.now() + 5 * 60 * 1000),
      attempts: 0,
      user_id: 1,
    };

    it('should return true for a valid code', async () => {
      databaseService.query.mockResolvedValueOnce({ rows: [mockRecovery] });

      await expect(service.verifyResetCode('user@example.com', 'abc123')).resolves.toBe(true);
    });

    it('should reject an invalid code and record failure audit', async () => {
      databaseService.query
        .mockResolvedValueOnce({ rows: [mockRecovery] })
        .mockResolvedValueOnce({ rows: [] });

      await expect(service.verifyResetCode('user@example.com', 'WRONG1')).rejects.toThrow(
        UnauthorizedException,
      );
      expect(auditLog.record).toHaveBeenCalledWith({
        event: 'password_reset_code_failed',
        email: 'user@example.com',
        outcome: 'failure',
        reason: 'invalid_code',
      });
    });

    it('should reject an expired code', async () => {
      databaseService.query
        .mockResolvedValueOnce({
          rows: [{ ...mockRecovery, expires_at: new Date(Date.now() - 1000) }],
        })
        .mockResolvedValueOnce({ rows: [] });

      await expect(service.verifyResetCode('user@example.com', 'ABC123')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should reject when too many attempts were made', async () => {
      databaseService.query
        .mockResolvedValueOnce({ rows: [{ ...mockRecovery, attempts: 5 }] })
        .mockResolvedValueOnce({ rows: [] });

      await expect(service.verifyResetCode('user@example.com', 'ABC123')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('resetPassword', () => {
    it('should update the user password and record audit', async () => {
      databaseService.query
        .mockResolvedValueOnce({
          rows: [
            {
              id: 1,
              email: 'user@example.com',
              code: 'ABC123',
              expires_at: new Date(Date.now() + 5 * 60 * 1000),
              attempts: 0,
              user_id: 1,
            },
          ],
        })
        .mockResolvedValueOnce({ rows: [{ user_id: 1 }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      await service.resetPassword('user@example.com', 'ABC123', 'NewPassw0rd!');

      expect(databaseService.query).toHaveBeenCalledWith(
        'UPDATE users SET password = $1 WHERE id = $2',
        [expect.any(String), 1],
      );
      expect(auditLog.record).toHaveBeenCalledWith({
        event: 'password_reset_completed',
        email: 'user@example.com',
        userId: 1,
        outcome: 'success',
      });
    });
  });
});
