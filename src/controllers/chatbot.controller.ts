import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import chatbotService from '../services/chatbot.service';
import { sendSuccess, sendError } from '../utils/response';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatRequest {
  message: string;
  conversationHistory?: ChatMessage[];
}

/**
 * Process a chat message
 * POST /api/chatbot/message
 */
export const processChatMessage = asyncHandler(async (req: Request, res: Response) => {
  const { message, conversationHistory = [] }: ChatRequest = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    sendError(res, new AppError(400, 'fail', 'Tin nhắn là bắt buộc và không được để trống'));
    return;
  }

  // Validate conversation history if provided
  if (conversationHistory && !Array.isArray(conversationHistory)) {
    sendError(res, new AppError(400, 'fail', 'Lịch sử trò chuyện phải là một mảng'));
    return;
  }

  try {
    const response = await chatbotService.processMessage(message, conversationHistory);

    sendSuccess(res, {
      response,
      timestamp: new Date(),
    });
  } catch (error) {
    logger.error('Error processing chat message:', error);
    sendError(res, new AppError(500, 'error', 'Không thể xử lý tin nhắn. Vui lòng thử lại.'), 500);
  }
});

/**
 * Get conversation starters
 * GET /api/chatbot/starters
 */
export const getConversationStarters = asyncHandler(async (_req: Request, res: Response) => {
  const starters = chatbotService.getConversationStarters();

  sendSuccess(res, { starters });
});


