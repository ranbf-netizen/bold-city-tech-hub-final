import { z } from 'zod';

export const CreateOrderSchema = z.object({
  serviceId: z.string().uuid('Invalid service'),
  quantity: z.number().int().min(1).max(100),
  notes: z.string().max(1000).optional(),
  couponCode: z.string().max(50).optional(),
});

export const UpdateOrderStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'WAITING_FOR_CLIENT',
    'COMPLETED',
    'CANCELLED',
    'REFUNDED',
  ]),
  adminNotes: z.string().max(1000).optional(),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof UpdateOrderStatusSchema>;
