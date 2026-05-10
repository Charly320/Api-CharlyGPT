import { Test, TestingModule } from '@nestjs/testing';
import { OracleSqlChatController } from './oracle-sql-chat.controller';
import { OracleSqlChatService } from '../service/oracle-sql-chat.service';
import { OracleSqlChatRequestDto } from '../dto/oracle-sql-chat-request.dto';

describe('OracleSqlChatController', () => {
  let controller: OracleSqlChatController;
  let service: OracleSqlChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OracleSqlChatController],
      providers: [
        {
          provide: OracleSqlChatService,
          useValue: {
            generateResponse: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<OracleSqlChatController>(OracleSqlChatController);
    service = module.get<OracleSqlChatService>(OracleSqlChatService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate to OracleSqlChatService', async () => {
    const dto: OracleSqlChatRequestDto = {
      question: 'Explica LEFT JOIN vs INNER JOIN',
    };
    const response = { answer: 'ok' };

    const generateResponseMock = jest
      .spyOn(service, 'generateResponse')
      .mockResolvedValue(response);

    await expect(controller.chat(dto)).resolves.toEqual(response);
    expect(generateResponseMock).toHaveBeenCalledWith(dto);
  });
});
